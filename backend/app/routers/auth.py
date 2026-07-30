from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app import schemas, crud, security, auth, models
from app.rate_limiter import limiter

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post("/login")
def login(login_req: schemas.LoginRequest, request: Request, db: Session = Depends(get_db)):
    limiter.check_rate_limit(request, key="login", max_requests=5, window_seconds=60)
    user = crud.get_user_by_username(db, username=login_req.username)
    client_ip = request.client.host if request.client else "127.0.0.1"

    if not user or not security.verify_password(login_req.password, user.hashed_password):
        crud.log_audit_action(
            db,
            username=login_req.username,
            action="User Login",
            ip_address=client_ip,
            object_target=f"User: {login_req.username}",
            result="Failed",
            details="Invalid username or password"
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        crud.log_audit_action(
            db,
            username=user.username,
            action="User Login",
            ip_address=client_ip,
            object_target=f"User: {user.username}",
            result="Denied",
            details="User account is deactivated"
        )
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account disabled")

    access_token = security.create_access_token(data={"sub": user.username, "role": user.role})

    crud.log_audit_action(
        db,
        username=user.username,
        user_id=user.id,
        action="User Login",
        ip_address=client_ip,
        object_target=f"User: {user.username}",
        result="Success"
    )

    user_resp = schemas.UserResponse.from_orm(user)
    user_resp.is_default_password = security.verify_password("AdminPass123!", user.hashed_password)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user_resp
    }

@router.get("/me", response_model=schemas.UserResponse)
def get_me(current_user: models.User = Depends(auth.get_current_user)):
    user_resp = schemas.UserResponse.from_orm(current_user)
    user_resp.is_default_password = security.verify_password("AdminPass123!", current_user.hashed_password)
    return user_resp

@router.post("/change-password")
def change_password(
    payload: schemas.ChangePasswordRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    client_ip = request.client.host if request.client else "127.0.0.1"

    if not security.verify_password(payload.current_password, current_user.hashed_password):
        crud.log_audit_action(
            db=db,
            username=current_user.username,
            user_id=current_user.id,
            action="Changed Password",
            ip_address=client_ip,
            object_target=f"User: {current_user.username}",
            result="Failed",
            details="Invalid current password provided"
        )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect"
        )

    current_user.hashed_password = security.get_password_hash(payload.new_password)
    db.commit()

    crud.log_audit_action(
        db=db,
        username=current_user.username,
        user_id=current_user.id,
        action="Changed Password",
        ip_address=client_ip,
        object_target=f"User: {current_user.username}",
        result="Success"
    )

    return {"message": "Password updated successfully"}
