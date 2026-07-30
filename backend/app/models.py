from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database import Base

def utc_now():
    return datetime.now(timezone.utc)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(20), default="Technician", nullable=False) # Admin, Technician, Viewer
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    secrets = relationship("SecretMetadata", back_populates="creator")

class SecretMetadata(Base):
    __tablename__ = "secret_metadata"

    id = Column(Integer, primary_key=True, index=True)
    secret_key = Column(String(100), unique=True, index=True, nullable=False)
    metadata_key = Column(String(100), nullable=True)
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_by_username = Column(String(50), nullable=False)
    secret_type = Column(String(50), nullable=False)
    ttl_seconds = Column(Integer, nullable=False)
    expiration_time = Column(DateTime(timezone=True), nullable=False)
    share_url = Column(String(255), nullable=False)
    recipient_email = Column(String(100), nullable=True)
    has_passphrase = Column(Boolean, default=False)
    passphrase_hash = Column(String(255), nullable=True)
    encrypted_content = Column(Text, nullable=True) # AES-256 payload, permanently wiped on read!
    status = Column(String(20), default="Active", index=True) # Active, Viewed, Expired, Failed
    created_at = Column(DateTime(timezone=True), default=utc_now)
    viewed_at = Column(DateTime(timezone=True), nullable=True)

    creator = relationship("User", back_populates="secrets")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), nullable=False, index=True)
    user_id = Column(Integer, nullable=True)
    action = Column(String(100), nullable=False, index=True)
    timestamp = Column(DateTime(timezone=True), default=utc_now, index=True)
    ip_address = Column(String(45), nullable=False)
    object_target = Column(String(100), nullable=False)
    result = Column(String(20), nullable=False) # Success, Failed, Denied
    details = Column(Text, nullable=True)

class AppSetting(Base):
    __tablename__ = "app_settings"

    key = Column(String(50), primary_key=True, index=True)
    value = Column(Text, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)
