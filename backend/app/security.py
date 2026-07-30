from datetime import datetime, timedelta, timezone
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from app.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def decode_access_token(token: str) -> Optional[dict]:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        return None

# --- AES-256 ZERO-KNOWLEDGE PAYLOAD ENCRYPTION ---
import base64
import hashlib
from cryptography.fernet import Fernet

def get_derived_fernet_key(secret_key: str) -> bytes:
    combined = f"{settings.SECRET_KEY}:{secret_key}".encode("utf-8")
    key_bytes = hashlib.sha256(combined).digest()
    return base64.urlsafe_b64encode(key_bytes)

def encrypt_secret_payload(plain_text: str, secret_key: str) -> str:
    key = get_derived_fernet_key(secret_key)
    f = Fernet(key)
    return f.encrypt(plain_text.encode("utf-8")).decode("utf-8")

def decrypt_secret_payload(cipher_text: str, secret_key: str) -> str:
    key = get_derived_fernet_key(secret_key)
    f = Fernet(key)
    return f.decrypt(cipher_text.encode("utf-8")).decode("utf-8")
