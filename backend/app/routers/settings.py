from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app import schemas, crud, models, auth, config

router = APIRouter(prefix="/api/settings", tags=["Settings"])

@router.get("", response_model=schemas.SettingsResponse)
def get_settings(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    db_settings = crud.get_app_settings(db)
    
    default_ttl = int(db_settings.get("default_ttl", config.settings.DEFAULT_TTL))
    default_type = db_settings.get("default_secret_type", config.settings.DEFAULT_SECRET_TYPE)
    app_name = db_settings.get("app_name", config.settings.APP_NAME)
    branding_enabled = db_settings.get("public_branding_enabled", "true").lower() == "true"
    branding_text = db_settings.get("public_branding_text", config.settings.PUBLIC_BRANDING_TEXT)
    branding_url = db_settings.get("public_branding_url", config.settings.PUBLIC_BRANDING_URL)

    return schemas.SettingsResponse(
        default_ttl=default_ttl,
        default_secret_type=default_type,
        app_name=app_name,
        public_branding_enabled=branding_enabled,
        public_branding_text=branding_text,
        public_branding_url=branding_url
    )

@router.post("", response_model=schemas.SettingsResponse)
def update_settings(
    payload: schemas.SettingsUpdateRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_roles(["Admin"]))
):
    client_ip = request.client.host if request.client else "127.0.0.1"

    if payload.default_ttl is not None:
        crud.set_app_setting(db, "default_ttl", str(payload.default_ttl))
    if payload.default_secret_type is not None:
        crud.set_app_setting(db, "default_secret_type", payload.default_secret_type)
    if payload.app_name is not None:
        crud.set_app_setting(db, "app_name", payload.app_name)
    if payload.public_branding_enabled is not None:
        crud.set_app_setting(db, "public_branding_enabled", "true" if payload.public_branding_enabled else "false")
    if payload.public_branding_text is not None:
        crud.set_app_setting(db, "public_branding_text", payload.public_branding_text)
    if payload.public_branding_url is not None:
        crud.set_app_setting(db, "public_branding_url", payload.public_branding_url)

    crud.log_audit_action(
        db=db,
        username=current_user.username,
        user_id=current_user.id,
        action="Updated Settings",
        ip_address=client_ip,
        object_target="Application Configuration",
        result="Success"
    )

    return get_settings(db, current_user)
