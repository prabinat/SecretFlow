import uuid
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app import schemas, crud, models, auth, security
from app.rate_limiter import limiter

router = APIRouter(prefix="/api/secrets", tags=["Secrets"])

@router.post("/create", response_model=schemas.SecretCreateResponse)
def create_secret(
    payload: schemas.SecretCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_roles(["Admin", "Technician"]))
):
    limiter.check_rate_limit(request, key="create_secret", max_requests=20, window_seconds=60)
    client_ip = request.client.host if request.client else "127.0.0.1"

    # Generate unique self-hosted secret token & metadata key
    secret_key = uuid.uuid4().hex[:20]
    metadata_key = f"meta_{secret_key}"

    # Build canonical share URL using request host/domain or configured domain
    host_url = str(request.base_url).rstrip("/")
    # Force https if behind reverse proxy
    if host_url.startswith("http://") and "localhost" not in host_url and "127.0.0.1" not in host_url:
        host_url = host_url.replace("http://", "https://")
    
    share_url = f"{host_url}/s/{secret_key}"

    # Encrypt secret payload natively with AES-256
    encrypted_payload = security.encrypt_secret_payload(payload.secret_content, secret_key)

    # Hash optional passphrase
    passphrase_hash = security.get_password_hash(payload.passphrase) if payload.passphrase else None

    # Save to SQLite database
    meta = crud.create_secret_metadata(
        db=db,
        secret_key=secret_key,
        metadata_key=metadata_key,
        creator=current_user,
        secret_type=payload.secret_type,
        ttl_seconds=payload.ttl,
        share_url=share_url,
        encrypted_content=encrypted_payload,
        passphrase_hash=passphrase_hash,
        recipient_email=payload.recipient_email,
        has_passphrase=bool(payload.passphrase)
    )

    crud.log_audit_action(
        db=db,
        username=current_user.username,
        user_id=current_user.id,
        action="Created Secret",
        ip_address=client_ip,
        object_target=f"Secret Key: {meta.secret_key}",
        result="Success",
        details=f"Type: {meta.secret_type}, TTL: {meta.ttl_seconds}s, Recipient: {meta.recipient_email or 'None'}"
    )

    return schemas.SecretCreateResponse(
        id=meta.id,
        secret_key=meta.secret_key,
        share_url=meta.share_url,
        secret_type=meta.secret_type,
        ttl_seconds=meta.ttl_seconds,
        expiration_time=meta.expiration_time,
        recipient_email=meta.recipient_email,
        status=meta.status,
        created_at=meta.created_at
    )

@router.get("", response_model=List[schemas.SecretMetadataResponse])
def list_secrets(
    status: Optional[str] = Query(None, description="Active, Viewed, Expired, Failed"),
    secret_type: Optional[str] = Query(None),
    creator: Optional[str] = Query(None),
    recipient: Optional[str] = Query(None),
    date_range: Optional[str] = Query(None, description="24h, 7d, 30d"),
    search: Optional[str] = Query(None),
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    secrets = crud.search_secrets(
        db=db,
        status=status,
        secret_type=secret_type,
        creator=creator,
        recipient=recipient,
        date_range=date_range,
        query_str=search,
        skip=skip,
        limit=limit
    )
    return secrets

@router.get("/{id}", response_model=schemas.SecretMetadataResponse)
def get_secret(
    id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    meta = crud.get_secret_metadata_by_id(db, id)
    if not meta:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Secret record not found")
    return meta

@router.get("/{id}/status", response_model=schemas.SecretReceiptResponse)
def check_secret_status(
    id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    client_ip = request.client.host if request.client else "127.0.0.1"
    meta = crud.get_secret_metadata_by_id(db, id)
    if not meta:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Secret record not found")

    now = datetime.now(timezone.utc).replace(tzinfo=None)
    exp_time = crud.make_naive(meta.expiration_time)

    # Auto update expiration
    if meta.status == "Active" and exp_time and now >= exp_time:
        meta = crud.update_secret_status(db, meta, "Expired")

    crud.log_audit_action(
        db=db,
        username=current_user.username,
        user_id=current_user.id,
        action="Checked Receipt",
        ip_address=client_ip,
        object_target=f"Secret Key: {meta.secret_key}",
        result="Success",
        details=f"Status: {meta.status}"
    )

    return schemas.SecretReceiptResponse(
        secret_key=meta.secret_key,
        status=meta.status,
        created_at=meta.created_at,
        expiration_time=meta.expiration_time,
        viewed_at=meta.viewed_at,
        received=(meta.status == "Viewed")
    )

@router.post("/{id}/burn", response_model=schemas.SecretMetadataResponse)
def burn_secret(
    id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_roles(["Admin", "Technician"]))
):
    client_ip = request.client.host if request.client else "127.0.0.1"
    meta = crud.get_secret_metadata_by_id(db, id)
    if not meta:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Secret record not found")

    meta.encrypted_content = None
    meta = crud.update_secret_status(db, meta, "Expired")

    crud.log_audit_action(
        db=db,
        username=current_user.username,
        user_id=current_user.id,
        action="Burned Secret Payload",
        ip_address=client_ip,
        object_target=f"Secret Key: {meta.secret_key}",
        result="Success"
    )

    return meta

@router.delete("/{id}")
def delete_secret(
    id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_roles(["Admin", "Technician"]))
):
    client_ip = request.client.host if request.client else "127.0.0.1"
    meta = crud.get_secret_metadata_by_id(db, id)
    if not meta:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Secret record not found")

    crud.delete_secret_metadata(db, meta)

    crud.log_audit_action(
        db=db,
        username=current_user.username,
        user_id=current_user.id,
        action="Deleted Secret Record",
        ip_address=client_ip,
        object_target=f"Secret Key: {meta.secret_key}",
        result="Success"
    )

    return {"message": "Secret metadata record deleted permanently"}
