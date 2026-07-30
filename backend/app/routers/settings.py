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
    
    ots_url = db_settings.get("ots_api_url", config.settings.OTS_API_URL)
    ots_email = db_settings.get("ots_email", config.settings.OTS_EMAIL)
    ots_key = db_settings.get("ots_api_key", config.settings.OTS_API_KEY)
    region = db_settings.get("ots_region", "EU (eu.onetimesecret.com)")
    default_ttl = int(db_settings.get("default_ttl", config.settings.DEFAULT_TTL))
    default_type = db_settings.get("default_secret_type", config.settings.DEFAULT_SECRET_TYPE)
    app_name = db_settings.get("app_name", config.settings.APP_NAME)

    return schemas.SettingsResponse(
        ots_region=region,
        ots_api_url=ots_url,
        ots_email=ots_email,
        ots_api_key_configured=bool(ots_key),
        default_ttl=default_ttl,
        default_secret_type=default_type,
        app_name=app_name
    )

@router.post("", response_model=schemas.SettingsResponse)
def update_settings(
    payload: schemas.SettingsUpdateRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_roles(["Admin"]))
):
    client_ip = request.client.host if request.client else "127.0.0.1"

    if payload.ots_region is not None:
        crud.set_app_setting(db, "ots_region", payload.ots_region)
    if payload.ots_api_url is not None:
        crud.set_app_setting(db, "ots_api_url", payload.ots_api_url)
    if payload.ots_email is not None:
        crud.set_app_setting(db, "ots_email", payload.ots_email)
    if payload.ots_api_key is not None and payload.ots_api_key != "":
        crud.set_app_setting(db, "ots_api_key", payload.ots_api_key)
    if payload.default_ttl is not None:
        crud.set_app_setting(db, "default_ttl", str(payload.default_ttl))
    if payload.default_secret_type is not None:
        crud.set_app_setting(db, "default_secret_type", payload.default_secret_type)
    if payload.app_name is not None:
        crud.set_app_setting(db, "app_name", payload.app_name)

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
