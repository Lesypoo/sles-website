from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from enum import Enum


class ProductType(str, Enum):
    digital = "digital"
    merch   = "merch"


class OrderStatus(str, Enum):
    pending   = "pending"
    paid      = "paid"
    fulfilled = "fulfilled"
    refunded  = "refunded"


# ── Auth ──────────────────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class GoogleAuthRequest(BaseModel):
    token: str  # Google ID token from frontend

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

class UserOut(BaseModel):
    id: str
    email: str
    is_admin: bool
    early_access: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ── Tracks ────────────────────────────────────────────────────────────────────

class TrackOut(BaseModel):
    id: str
    title: str
    genre: str
    duration: str
    release_date: str
    audio_url: Optional[str]
    cover_url: Optional[str]
    is_early: bool

    class Config:
        from_attributes = True


# ── Store ─────────────────────────────────────────────────────────────────────

class ProductOut(BaseModel):
    id: str
    name: str
    description: Optional[str]
    price: float
    product_type: ProductType
    cover_url: Optional[str]
    in_stock: bool
    sizes: Optional[str]      # JSON string e.g. '["S","M","L","XL"]'

    class Config:
        from_attributes = True

class CheckoutRequest(BaseModel):
    product_id: str
    size: Optional[str] = None        # merch only
    success_url: str
    cancel_url: str

class CheckoutResponse(BaseModel):
    session_url: str                  # Stripe checkout URL to redirect to

class OrderOut(BaseModel):
    id: str
    product_id: str
    status: OrderStatus
    amount_paid: float
    size: Optional[str]
    created_at: datetime
    download_url: Optional[str] = None  # presigned S3 URL — only after paid

    class Config:
        from_attributes = True


# ── Early Access ──────────────────────────────────────────────────────────────

class EarlyTrackOut(BaseModel):
    id: str
    title: str
    genre: str
    duration: str
    audio_url: str            # always present — gated at route level
    cover_url: Optional[str]
    teaser_note: Optional[str]

    class Config:
        from_attributes = True
