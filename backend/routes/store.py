import os
import uuid
import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Request, Header
from sqlalchemy.orm import Session
import stripe
import boto3
from botocore.exceptions import ClientError

from models.database import get_db, Product, Order, OrderStatus
from models.schemas import ProductOut, CheckoutRequest, CheckoutResponse, OrderOut
from services.auth_utils import get_current_user
from models.database import User

router = APIRouter()

stripe.api_key   = os.getenv("STRIPE_SECRET_KEY", "")
WEBHOOK_SECRET   = os.getenv("STRIPE_WEBHOOK_SECRET", "")
S3_BUCKET        = os.getenv("AWS_S3_BUCKET", "sles-audio")
AWS_REGION       = os.getenv("AWS_REGION", "us-east-1")


# ── Products ──────────────────────────────────────────────────────────────────

@router.get("/products", response_model=List[ProductOut])
def list_products(
    product_type: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """Public — list all in-stock products."""
    q = db.query(Product).filter(Product.in_stock == True)
    if product_type:
        q = q.filter(Product.product_type == product_type)
    return q.order_by(Product.created_at.desc()).all()


@router.get("/products/{product_id}", response_model=ProductOut)
def get_product(product_id: str, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


# ── Checkout ──────────────────────────────────────────────────────────────────

@router.post("/checkout", response_model=CheckoutResponse)
def create_checkout(
    body: CheckoutRequest,
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
):
    product = db.query(Product).filter(Product.id == body.product_id, Product.in_stock == True).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found or out of stock")

    metadata = {
        "user_id":    current.id,
        "product_id": product.id,
        "size":       body.size or "",
    }

    session = stripe.checkout.Session.create(
        payment_method_types=["card"],
        line_items=[{"price": product.stripe_price_id, "quantity": 1}],
        mode="payment",
        success_url=body.success_url + "?session_id={CHECKOUT_SESSION_ID}",
        cancel_url=body.cancel_url,
        customer_email=current.email,
        metadata=metadata,
    )

    # Pre-create pending order
    order = Order(
        id=str(uuid.uuid4()),
        user_id=current.id,
        product_id=product.id,
        stripe_session_id=session.id,
        status=OrderStatus.pending,
        amount_paid=product.price,
        size=body.size,
    )
    db.add(order)
    db.commit()

    return CheckoutResponse(session_url=session.url)


# ── Stripe Webhook ────────────────────────────────────────────────────────────

@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    stripe_signature: str = Header(None),
    db: Session = Depends(get_db),
):
    payload = await request.body()
    try:
        event = stripe.Webhook.construct_event(payload, stripe_signature, WEBHOOK_SECRET)
    except stripe.error.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Invalid webhook signature")

    if event["type"] == "checkout.session.completed":
        session  = event["data"]["object"]
        order    = db.query(Order).filter(Order.stripe_session_id == session["id"]).first()
        if order:
            order.status = OrderStatus.paid
            db.commit()

    return {"received": True}


# ── Orders & Downloads ────────────────────────────────────────────────────────

@router.get("/orders", response_model=List[OrderOut])
def my_orders(
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
):
    return db.query(Order).filter(Order.user_id == current.id).order_by(Order.created_at.desc()).all()


@router.get("/orders/{order_id}/download")
def download_link(
    order_id: str,
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
):
    """Generate a 1-hour presigned S3 download URL for paid digital orders."""
    order = db.query(Order).filter(Order.id == order_id, Order.user_id == current.id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.status != OrderStatus.paid:
        raise HTTPException(status_code=402, detail="Payment required")

    product = db.query(Product).filter(Product.id == order.product_id).first()
    if not product or product.product_type != "digital" or not product.download_url:
        raise HTTPException(status_code=400, detail="No download available for this product")

    # Generate presigned S3 URL (1-hour expiry)
    s3 = boto3.client("s3", region_name=AWS_REGION)
    try:
        url = s3.generate_presigned_url(
            "get_object",
            Params={"Bucket": S3_BUCKET, "Key": product.download_url},
            ExpiresIn=3600,
        )
    except ClientError as e:
        raise HTTPException(status_code=500, detail="Could not generate download link")

    return {"download_url": url, "expires_in": 3600}
