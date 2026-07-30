from datetime import datetime, timedelta, timezone
from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import func, desc, or_, and_
from app import models, schemas, security

def make_naive(dt: Optional[datetime]) -> Optional[datetime]:
    if dt is None:
        return None
    if dt.tzinfo is not None:
        return dt.replace(tzinfo=None)
    return dt

def utc_now():
    return datetime.now(timezone.utc).replace(tzinfo=None)

# --- AUDIT LOGGING ---
def log_audit_action(
    db: Session,
    username: str,
    action: str,
    ip_address: str,
    object_target: str,
    result: str,
    user_id: Optional[int] = None,
    details: Optional[str] = None
) -> models.AuditLog:
    log_entry = models.AuditLog(
        username=username,
        user_id=user_id,
        action=action,
        timestamp=utc_now(),
        ip_address=ip_address,
        object_target=object_target,
        result=result,
        details=details
    )
    db.add(log_entry)
    db.commit()
    db.refresh(log_entry)
    return log_entry

def get_audit_logs(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    action_filter: Optional[str] = None
) -> List[models.AuditLog]:
    query = db.query(models.AuditLog)
    if search:
        term = f"%{search}%"
        query = query.filter(
            or_(
                models.AuditLog.username.like(term),
                models.AuditLog.action.like(term),
                models.AuditLog.object_target.like(term),
                models.AuditLog.ip_address.like(term)
            )
        )
    if action_filter:
        query = query.filter(models.AuditLog.action == action_filter)
    
    return query.order_by(desc(models.AuditLog.timestamp)).offset(skip).limit(limit).all()

# --- USERS ---
def get_user_by_username(db: Session, username: str) -> Optional[models.User]:
    return db.query(models.User).filter(models.User.username == username).first()

def get_user_by_email(db: Session, email: str) -> Optional[models.User]:
    return db.query(models.User).filter(models.User.email == email).first()

def get_user_by_id(db: Session, user_id: int) -> Optional[models.User]:
    return db.query(models.User).filter(models.User.id == user_id).first()

def get_users(db: Session, skip: int = 0, limit: int = 100) -> List[models.User]:
    return db.query(models.User).order_by(models.User.id).offset(skip).limit(limit).all()

def create_user(db: Session, user_in: schemas.UserCreate) -> models.User:
    hashed_pwd = security.get_password_hash(user_in.password)
    user = models.User(
        username=user_in.username,
        email=user_in.email,
        hashed_password=hashed_pwd,
        role=user_in.role,
        is_active=True,
        created_at=utc_now()
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

def update_user(db: Session, user: models.User, user_in: schemas.UserUpdate) -> models.User:
    if user_in.email is not None:
        user.email = user_in.email
    if user_in.role is not None:
        user.role = user_in.role
    if user_in.is_active is not None:
        user.is_active = user_in.is_active
    if user_in.password:
        user.hashed_password = security.get_password_hash(user_in.password)
    db.commit()
    db.refresh(user)
    return user

# --- SECRET METADATA ---
def create_secret_metadata(
    db: Session,
    secret_key: str,
    metadata_key: str,
    creator: models.User,
    secret_type: str,
    ttl_seconds: int,
    share_url: str,
    encrypted_content: str,
    passphrase_hash: Optional[str] = None,
    recipient_email: Optional[str] = None,
    has_passphrase: bool = False
) -> models.SecretMetadata:
    expiration = utc_now() + timedelta(seconds=ttl_seconds)

    meta = models.SecretMetadata(
        secret_key=secret_key,
        metadata_key=metadata_key,
        created_by_id=creator.id,
        created_by_username=creator.username,
        secret_type=secret_type,
        ttl_seconds=ttl_seconds,
        expiration_time=expiration,
        share_url=share_url,
        encrypted_content=encrypted_content,
        passphrase_hash=passphrase_hash,
        recipient_email=recipient_email,
        has_passphrase=has_passphrase,
        status="Active",
        created_at=utc_now()
    )
    db.add(meta)
    db.commit()
    db.refresh(meta)
    return meta

def get_secret_metadata_by_id(db: Session, secret_id: int) -> Optional[models.SecretMetadata]:
    return db.query(models.SecretMetadata).filter(models.SecretMetadata.id == secret_id).first()

def get_secret_metadata_by_key(db: Session, secret_key: str) -> Optional[models.SecretMetadata]:
    return db.query(models.SecretMetadata).filter(models.SecretMetadata.secret_key == secret_key).first()

def search_secrets(
    db: Session,
    status: Optional[str] = None,
    secret_type: Optional[str] = None,
    creator: Optional[str] = None,
    recipient: Optional[str] = None,
    date_range: Optional[str] = None,
    query_str: Optional[str] = None,
    skip: int = 0,
    limit: int = 100
) -> List[models.SecretMetadata]:
    query = db.query(models.SecretMetadata)

    # First update auto-expired statuses based on time
    now = utc_now()

    if status:
        query = query.filter(models.SecretMetadata.status == status)
    if secret_type:
        query = query.filter(models.SecretMetadata.secret_type == secret_type)
    if creator:
        query = query.filter(models.SecretMetadata.created_by_username.like(f"%{creator}%"))
    if recipient:
        query = query.filter(models.SecretMetadata.recipient_email.like(f"%{recipient}%"))

    if date_range:
        if date_range == "24h":
            since = now - timedelta(hours=24)
            query = query.filter(models.SecretMetadata.created_at >= since)
        elif date_range == "7d":
            since = now - timedelta(days=7)
            query = query.filter(models.SecretMetadata.created_at >= since)
        elif date_range == "30d":
            since = now - timedelta(days=30)
            query = query.filter(models.SecretMetadata.created_at >= since)

    if query_str:
        term = f"%{query_str}%"
        query = query.filter(
            or_(
                models.SecretMetadata.secret_type.like(term),
                models.SecretMetadata.created_by_username.like(term),
                models.SecretMetadata.recipient_email.like(term),
                models.SecretMetadata.secret_key.like(term)
            )
        )

    secrets = query.order_by(desc(models.SecretMetadata.created_at)).offset(skip).limit(limit).all()

    # Check and update expired status dynamically with safe naive comparison
    for s in secrets:
        s_exp = make_naive(s.expiration_time)
        if s.status == "Active" and s_exp and s_exp < now:
            s.status = "Expired"
            db.add(s)
    db.commit()

    return secrets

def update_secret_status(db: Session, secret: models.SecretMetadata, new_status: str, viewed_at: Optional[datetime] = None) -> models.SecretMetadata:
    secret.status = new_status
    if viewed_at:
        secret.viewed_at = make_naive(viewed_at)
    db.commit()
    db.refresh(secret)
    return secret

def delete_secret_metadata(db: Session, secret: models.SecretMetadata):
    db.delete(secret)
    db.commit()

# --- DASHBOARD STATS ---
def get_dashboard_stats(db: Session) -> Dict[str, Any]:
    now = utc_now()
    
    # Auto-expire active secrets past expiration_time
    all_active = db.query(models.SecretMetadata).filter(models.SecretMetadata.status == "Active").all()
    for s in all_active:
        s_exp = make_naive(s.expiration_time)
        if s_exp and s_exp < now:
            s.status = "Expired"
            db.add(s)
    db.commit()

    total = db.query(models.SecretMetadata).count()
    active = db.query(models.SecretMetadata).filter(models.SecretMetadata.status == "Active").count()
    viewed = db.query(models.SecretMetadata).filter(models.SecretMetadata.status == "Viewed").count()
    expired = db.query(models.SecretMetadata).filter(models.SecretMetadata.status == "Expired").count()

    # Time series (created over last 7 days)
    time_series = []
    for i in range(6, -1, -1):
        day_date = (now - timedelta(days=i)).date()
        day_str = day_date.strftime("%b %d")
        start = datetime.combine(day_date, datetime.min.time()).replace(tzinfo=timezone.utc)
        end = datetime.combine(day_date, datetime.max.time()).replace(tzinfo=timezone.utc)
        cnt = db.query(models.SecretMetadata).filter(
            and_(models.SecretMetadata.created_at >= start, models.SecretMetadata.created_at <= end)
        ).count()
        time_series.append({"date": day_str, "count": cnt})

    # Expiration distribution breakdown
    dist = [
        {"label": "15 Mins", "count": db.query(models.SecretMetadata).filter(models.SecretMetadata.ttl_seconds == 900).count()},
        {"label": "1 Hour", "count": db.query(models.SecretMetadata).filter(models.SecretMetadata.ttl_seconds == 3600).count()},
        {"label": "4 Hours", "count": db.query(models.SecretMetadata).filter(models.SecretMetadata.ttl_seconds == 14400).count()},
        {"label": "24 Hours", "count": db.query(models.SecretMetadata).filter(models.SecretMetadata.ttl_seconds == 86400).count()},
        {"label": "7 Days", "count": db.query(models.SecretMetadata).filter(models.SecretMetadata.ttl_seconds == 604800).count()},
        {"label": "Custom", "count": db.query(models.SecretMetadata).filter(~models.SecretMetadata.ttl_seconds.in_([900, 3600, 14400, 86400, 604800])).count()}
    ]

    recent = db.query(models.SecretMetadata).order_by(desc(models.SecretMetadata.created_at)).limit(10).all()

    return {
        "total_secrets": total,
        "active_secrets": active,
        "viewed_secrets": viewed,
        "expired_secrets": expired,
        "time_series": time_series,
        "expiration_dist": dist,
        "recent_activity": recent
    }

# --- APP SETTINGS ---
def get_app_settings(db: Session) -> Dict[str, str]:
    settings_rows = db.query(models.AppSetting).all()
    res = {row.key: row.value for row in settings_rows}
    return res

def set_app_setting(db: Session, key: str, value: str):
    setting = db.query(models.AppSetting).filter(models.AppSetting.key == key).first()
    if not setting:
        setting = models.AppSetting(key=key, value=value, updated_at=utc_now())
        db.add(setting)
    else:
        setting.value = value
        setting.updated_at = utc_now()
    db.commit()
