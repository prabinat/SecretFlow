from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, crud, security
from app.rate_limiter import limiter

router = APIRouter(prefix="/api/public", tags=["Public Secrets"])

@router.get("/s/{secret_key}/info")
def get_public_secret_info(
    secret_key: str,
    request: Request,
    db: Session = Depends(get_db)
):
    limiter.check_rate_limit(request, key="public_secret_info", max_requests=15, window_seconds=60)
    meta = crud.get_secret_metadata_by_key(db, secret_key)
    now = datetime.now(timezone.utc).replace(tzinfo=None)

    if not meta:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Secret link not found or has already been burned."
        )

    exp_time = crud.make_naive(meta.expiration_time)
    if exp_time and now >= exp_time:
        if meta.status == "Active":
            crud.update_secret_status(db, meta, "Expired")
        raise HTTPException(
            status_code=status.HTTP_410_GONE,
            detail="This secret link has expired."
        )

    if meta.status != "Active" or not meta.encrypted_content:
        raise HTTPException(
            status_code=status.HTTP_410_GONE,
            detail="This secret payload has already been retrieved and permanently burned."
        )

    return {
        "secret_key": meta.secret_key,
        "has_passphrase": meta.has_passphrase,
        "secret_type": meta.secret_type,
        "created_by": meta.created_by_username,
        "created_at": meta.created_at
    }

@router.get("/s/{secret_key}")
def get_public_secret(
    secret_key: str,
    request: Request,
    passphrase: Optional[str] = None,
    db: Session = Depends(get_db)
):
    limiter.check_rate_limit(request, key="public_secret_reveal", max_requests=10, window_seconds=60)
    client_ip = request.client.host if request.client else "127.0.0.1"
    meta = crud.get_secret_metadata_by_key(db, secret_key)
    
    now = datetime.now(timezone.utc).replace(tzinfo=None)

    if not meta:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Secret link not found or has already been viewed and permanently destroyed."
        )

    # Check expiration
    exp_time = crud.make_naive(meta.expiration_time)
    if exp_time and now >= exp_time:
        if meta.status == "Active":
            crud.update_secret_status(db, meta, "Expired")
        raise HTTPException(
            status_code=status.HTTP_410_GONE,
            detail="This secret link has expired."
        )

    # Check if already burned/viewed
    if meta.status != "Active" or not meta.encrypted_content:
        raise HTTPException(
            status_code=status.HTTP_410_GONE,
            detail="This secret payload has already been retrieved and permanently burned."
        )

    # Check Passphrase protection
    if meta.has_passphrase and meta.passphrase_hash:
        if not passphrase:
            return {
                "passphrase_required": True,
                "secret_type": meta.secret_type,
                "created_by": meta.created_by_username
            }
        if not security.verify_password(passphrase, meta.passphrase_hash):
            crud.log_audit_action(
                db=db,
                username="Public Recipient",
                action="Public Recipient Secret Access",
                ip_address=client_ip,
                object_target=f"Secret Key: {meta.secret_key}",
                result="Denied",
                details="Incorrect passphrase provided"
            )
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect passphrase provided."
            )

    # Decrypt payload
    try:
        plain_text = security.decrypt_secret_payload(meta.encrypted_content, meta.secret_key)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to decrypt secret payload."
        )

    # BURN ON READ: Immediately wipe ciphertext & mark as Viewed
    viewed_time = now
    meta.encrypted_content = None
    meta.status = "Viewed"
    meta.viewed_at = viewed_time
    db.commit()

    crud.log_audit_action(
        db=db,
        username="Public Recipient",
        action="Public Recipient Viewed Secret",
        ip_address=client_ip,
        object_target=f"Secret Key: {meta.secret_key}",
        result="Success",
        details="Payload retrieved and permanently burned"
    )

    return {
        "passphrase_required": False,
        "secret_content": plain_text,
        "secret_type": meta.secret_type,
        "created_by": meta.created_by_username,
        "created_at": meta.created_at,
        "viewed_at": viewed_time
    }
