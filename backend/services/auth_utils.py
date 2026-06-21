import os
import uuid
from datetime import datetime, timedelta
from typing import Optional

from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests
from sqlalchemy.orm import Session

from models.database import get_db, User

SECRET_KEY     = os.getenv("JWT_SECRET", "change-me-in-production")
ALGORITHM      = "HS256"
ACCESS_EXPIRES = timedelta(days=7)
GOOGLE_CLIENT  = os.getenv("GOOGLE_CLIENT_ID", "")

pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2  = OAuth2PasswordBearer(tokenUrl="/auth/login", auto_error=False)


# ── Passwords ─────────────────────────────────────────────────────────────────

def hash_password(plain: str) -> str:
    return pwd_ctx.hash(plain)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_ctx.verify(plain, hashed)


# ── JWT ───────────────────────────────────────────────────────────────────────

def create_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.utcnow() + ACCESS_EXPIRES,
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def decode_token(token: str) -> Optional[str]:
    try:
        data = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return data.get("sub")
    except JWTError:
        return None


# ── Dependency — current user ─────────────────────────────────────────────────

def get_current_user(
    token: Optional[str] = Depends(oauth2),
    db: Session = Depends(get_db),
) -> User:
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    user_id = decode_token(token)
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user

def get_admin_user(current: User = Depends(get_current_user)) -> User:
    if not current.is_admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin only")
    return current

def get_early_access_user(current: User = Depends(get_current_user)) -> User:
    if not current.early_access and not current.is_admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Early access required")
    return current


# ── Google OAuth ──────────────────────────────────────────────────────────────

def verify_google_token(token: str) -> dict:
    """Returns Google user info dict or raises HTTPException."""
    try:
        info = id_token.verify_oauth2_token(token, google_requests.Request(), GOOGLE_CLIENT)
        return info
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid Google token")


# ── User helpers ──────────────────────────────────────────────────────────────

def get_or_create_google_user(db: Session, google_info: dict) -> User:
    google_id = google_info["sub"]
    email     = google_info["email"]
    user = db.query(User).filter(User.google_id == google_id).first()
    if not user:
        user = db.query(User).filter(User.email == email).first()
        if user:
            user.google_id = google_id
        else:
            user = User(id=str(uuid.uuid4()), email=email, google_id=google_id)
            db.add(user)
        db.commit()
        db.refresh(user)
    return user
