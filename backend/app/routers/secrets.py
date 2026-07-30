from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app import schemas, crud, models, auth
from app.ots_client import OnetimeSecretClient

router = APIRouter(prefix="/api/secrets", tags=["Secrets"])

@router.post("/create", response_model=schemas.SecretCreateResponse)
def create_secret(
    payload: schemas.SecretCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_roles(["Admin", "Technician"]))
):
    client_ip = request.client.host if request.client else "127.0.0.1"

    try:
        ots_res = OnetimeSecretClient.create_secret(
            secret_content=payload.secret_content,
            ttl=payload.ttl,
            passphrase=payload.passphrase,
            recipient=payload.recipient_email,
            db=db
        )
    except Exception as e:
        crud.log_audit_action(
            db=db,
            username=current_user.username,
            user_id=current_user.id,
            action="Created Secret",
            ip_address=client_ip,
            object_target=f"Type: {payload.secret_type}",
            result="Failed",
            details=str(e)
        )
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Onetime Secret API creation failed: {str(e)}"
        )

    # Save ONLY metadata locally
    meta = crud.create_secret_metadata(
        db=db,
        secret_key=ots_res["secret_key"],
        metadata_key=ots_res.get("metadata_key"),
        creator=current_user,
        secret_type=payload.secret_type,
        ttl_seconds=ots_res.get("ttl", payload.ttl),
        share_url=ots_res["share_url"],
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
    # Technicians and Admins can see secrets; Viewers can view list read-only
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

    receipt = OnetimeSecretClient.get_secret_receipt(
        metadata_key=meta.metadata_key,
        secret_key=meta.secret_key,
        db=db
    )

    ots_state = receipt.get("state")
    viewed_ts = receipt.get("viewed_at") or (receipt.get("raw", {}).get("viewed") if isinstance(receipt.get("raw"), dict) else None)
    
    new_status = meta.status
    viewed_at = meta.viewed_at
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    exp_time = crud.make_naive(meta.expiration_time)

    # If state is explicitly viewed or raw viewed timestamp > 0
    if ots_state in ("viewed", "received_and_viewed") or (viewed_ts and viewed_ts > 0):
        new_status = "Viewed"
        if not viewed_at:
            if isinstance(viewed_ts, (int, float)) and viewed_ts > 0:
                viewed_at = datetime.fromtimestamp(viewed_ts, timezone.utc).replace(tzinfo=None)
            else:
                viewed_at = now
    elif ots_state in ("burned", "expired_or_not_found"):
        if meta.status == "Active":
            # If OTS returns 404 before expiration time, recipient opened & destroyed payload!
            if exp_time and now < exp_time:
                new_status = "Viewed"
                if not viewed_at:
                    viewed_at = now
            else:
                new_status = "Expired"

    if new_status != meta.status or viewed_at != meta.viewed_at:
        meta = crud.update_secret_status(db, meta, new_status, viewed_at=viewed_at)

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

    OnetimeSecretClient.burn_secret(meta.secret_key, meta.metadata_key, db=db)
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

    # Burn on Onetime Secret if active
    OnetimeSecretClient.burn_secret(meta.secret_key, meta.metadata_key, db=db)
    
    key_str = meta.secret_key
    crud.delete_secret_metadata(db, meta)

    crud.log_audit_action(
        db=db,
        username=current_user.username,
        user_id=current_user.id,
        action="Deleted Secret Record",
        ip_address=client_ip,
        object_target=f"Secret Key: {key_str}",
        result="Success"
    )

    return {"message": "Secret record burned and metadata removed from system"}
