from sqlalchemy import create_engine, Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text, Enum
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime
import os
import enum

DATABASE_URL = os.getenv("DATABASE_URL", "mysql+pymysql://user:password@localhost/sles")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class ProductType(str, enum.Enum):
    digital = "digital"
    merch   = "merch"


class OrderStatus(str, enum.Enum):
    pending   = "pending"
    paid      = "paid"
    fulfilled = "fulfilled"
    refunded  = "refunded"


class User(Base):
    __tablename__ = "users"
    id             = Column(String, primary_key=True)          # UUID
    email          = Column(String, unique=True, nullable=False)
    hashed_password= Column(String, nullable=True)             # null for OAuth users
    google_id      = Column(String, nullable=True, unique=True)
    is_admin       = Column(Boolean, default=False)
    early_access   = Column(Boolean, default=False)
    created_at     = Column(DateTime, default=datetime.utcnow)
    orders         = relationship("Order", back_populates="user")


class Track(Base):
    __tablename__ = "tracks"
    id           = Column(String, primary_key=True)
    title        = Column(String, nullable=False)
    genre        = Column(String, nullable=False)
    duration     = Column(String, nullable=False)
    release_date = Column(String, nullable=False)
    audio_url    = Column(String, nullable=True)   # S3 URL — public for streaming
    cover_url    = Column(String, nullable=True)
    is_early     = Column(Boolean, default=False)  # early access only
    product_id   = Column(String, ForeignKey("products.id"), nullable=True)


class Product(Base):
    __tablename__ = "products"
    id               = Column(String, primary_key=True)
    name             = Column(String, nullable=False)
    description      = Column(Text, nullable=True)
    price            = Column(Float, nullable=False)
    product_type     = Column(Enum(ProductType), nullable=False)
    stripe_price_id  = Column(String, nullable=False)
    cover_url        = Column(String, nullable=True)
    download_url     = Column(String, nullable=True)  # S3 presigned — digital only
    in_stock         = Column(Boolean, default=True)
    sizes            = Column(String, nullable=True)  # JSON string for merch sizes
    created_at       = Column(DateTime, default=datetime.utcnow)
    tracks           = relationship("Track", backref="product")


class Order(Base):
    __tablename__ = "orders"
    id                 = Column(String, primary_key=True)
    user_id            = Column(String, ForeignKey("users.id"), nullable=False)
    product_id         = Column(String, ForeignKey("products.id"), nullable=False)
    stripe_session_id  = Column(String, nullable=False)
    status             = Column(Enum(OrderStatus), default=OrderStatus.pending)
    amount_paid        = Column(Float, nullable=False)
    size               = Column(String, nullable=True)  # merch size
    created_at         = Column(DateTime, default=datetime.utcnow)
    user               = relationship("User", back_populates="orders")
    product            = relationship("Product")
