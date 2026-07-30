from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app import schemas, crud, models, auth

router = APIRouter(prefix="/api/audit", tags=["Audit Logs"])

@router.get("", response_model=List[schemas.AuditLogResponse])
def get_audit_logs(
    search: Optional[str] = Query(None),
    action: Optional[str] = Query(None),
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_roles(["Admin"]))
):
    logs = crud.get_audit_logs(db, skip=skip, limit=limit, search=search, action_filter=action)
    return logs
