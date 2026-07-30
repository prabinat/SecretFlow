from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app import schemas, crud, models, auth

router = APIRouter(prefix="/api/users", tags=["Users"])

@router.get("", response_model=List[schemas.UserResponse])
def list_users(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_roles(["Admin"]))
):
    return crud.get_users(db, skip=skip, limit=limit)

@router.post("", response_model=schemas.UserResponse)
def create_user(
    user_in: schemas.UserCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_roles(["Admin"]))
):
    client_ip = request.client.host if request.client else "127.0.0.1"

    if crud.get_user_by_username(db, user_in.username):
        raise HTTPException(status_code=400, detail="Username already exists")
    if crud.get_user_by_email(db, user_in.email):
        raise HTTPException(status_code=400, detail="Email already exists")

    new_user = crud.create_user(db, user_in)

    crud.log_audit_action(
        db=db,
        username=current_user.username,
        user_id=current_user.id,
        action="Created User Account",
        ip_address=client_ip,
        object_target=f"User: {new_user.username}",
        result="Success",
        details=f"Role: {new_user.role}"
    )

    return new_user

@router.put("/{user_id}", response_model=schemas.UserResponse)
def update_user(
    user_id: int,
    user_in: schemas.UserUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_roles(["Admin"]))
):
    client_ip = request.client.host if request.client else "127.0.0.1"
    target_user = crud.get_user_by_id(db, user_id)
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")

    updated_user = crud.update_user(db, target_user, user_in)

    crud.log_audit_action(
        db=db,
        username=current_user.username,
        user_id=current_user.id,
        action="Updated User Account",
        ip_address=client_ip,
        object_target=f"User: {updated_user.username}",
        result="Success"
    )

    return updated_user

@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_roles(["Admin"]))
):
    client_ip = request.client.host if request.client else "127.0.0.1"
    target_user = crud.get_user_by_id(db, user_id)
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")

    if target_user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own active admin account")

    db.delete(target_user)
    db.commit()

    crud.log_audit_action(
        db=db,
        username=current_user.username,
        user_id=current_user.id,
        action="Deleted User Account",
        ip_address=client_ip,
        object_target=f"User: {target_user.username}",
        result="Success"
    )

    return {"message": f"User account '{target_user.username}' deleted successfully"}
