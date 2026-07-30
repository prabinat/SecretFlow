import httpx
import logging
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from app.config import settings
from app import models

logger = logging.getLogger("ots_client")

def get_ots_credentials(db: Optional[Session] = None) -> tuple[str, str, str]:
    """Retrieve OTS credentials from database settings override or config defaults."""
    email = settings.OTS_EMAIL
    api_key = settings.OTS_API_KEY
    api_url = settings.OTS_API_URL

    if db:
        db_email = db.query(models.AppSetting).filter(models.AppSetting.key == "ots_email").first()
        if db_email and db_email.value:
            email = db_email.value

        db_key = db.query(models.AppSetting).filter(models.AppSetting.key == "ots_api_key").first()
        if db_key and db_key.value:
            api_key = db_key.value

        db_url = db.query(models.AppSetting).filter(models.AppSetting.key == "ots_api_url").first()
        if db_url and db_url.value:
            api_url = db_url.value

    return email, api_key, api_url.rstrip("/")

class OnetimeSecretClient:
    @staticmethod
    def create_secret(
        secret_content: str,
        ttl: int = 3600,
        passphrase: Optional[str] = None,
        recipient: Optional[str] = None,
        db: Optional[Session] = None
    ) -> Dict[str, Any]:
        email, api_key, base_url = get_ots_credentials(db)

        # If credentials are not set, return simulated response for testing/demo mode
        if not email or not api_key:
            import uuid
            fake_key = uuid.uuid4().hex[:12]
            logger.warning("OTS_EMAIL or OTS_API_KEY not configured. Running in demo mode.")
            return {
                "secret_key": fake_key,
                "metadata_key": f"meta_{fake_key}",
                "share_url": f"https://eu.onetimesecret.com/secret/{fake_key}",
                "state": "received",
                "ttl": ttl,
                "is_demo": True
            }

        url = f"{base_url}/share"
        data = {
            "secret": secret_content,
            "ttl": ttl
        }
        if passphrase:
            data["passphrase"] = passphrase
        if recipient:
            data["recipient"] = recipient

        auth = (email, api_key)

        try:
            with httpx.Client(timeout=10.0) as client:
                response = client.post(url, data=data, auth=auth)
                response.raise_for_status()
                res_data = response.json()
                secret_key = res_data.get("secret_key")
                metadata_key = res_data.get("metadata_key")
                
                # Derive canonical share URL
                base_domain = base_url.replace("/api/v1", "").replace("https://api.", "https://")
                if "onetimesecret.com" in base_domain:
                    share_url = f"https://eu.onetimesecret.com/secret/{secret_key}"
                else:
                    share_url = f"{base_domain}/secret/{secret_key}"

                return {
                    "secret_key": secret_key,
                    "metadata_key": metadata_key,
                    "share_url": share_url,
                    "state": res_data.get("state", "received"),
                    "ttl": res_data.get("ttl", ttl),
                    "raw_response": res_data
                }
        except httpx.HTTPStatusError as exc:
            logger.error(f"OTS API HTTP error: {exc.response.status_code} - {exc.response.text}")
            raise RuntimeError(f"Onetime Secret API error ({exc.response.status_code}): {exc.response.text}")
        except Exception as exc:
            logger.error(f"OTS API connection error: {str(exc)}")
            raise RuntimeError(f"Failed to communicate with Onetime Secret API: {str(exc)}")

    @staticmethod
    def get_secret_receipt(metadata_key: str, secret_key: str, db: Optional[Session] = None) -> Dict[str, Any]:
        email, api_key, base_url = get_ots_credentials(db)

        if not email or not api_key:
            return {"state": "received", "is_demo": True}

        # Try metadata key or secret key for status check
        target_key = metadata_key or secret_key
        url = f"{base_url}/private/{target_key}"
        auth = (email, api_key)

        try:
            with httpx.Client(timeout=10.0) as client:
                response = client.post(url, auth=auth)
                if response.status_code == 404:
                    return {"state": "expired_or_not_found", "status": "Expired"}
                response.raise_for_status()
                res_data = response.json()
                state = res_data.get("state")
                return {
                    "state": state,
                    "received_at": res_data.get("received"),
                    "viewed_at": res_data.get("viewed"),
                    "raw": res_data
                }
        except Exception as exc:
            logger.error(f"OTS status check error: {str(exc)}")
            return {"state": "unknown", "error": str(exc)}

    @staticmethod
    def burn_secret(secret_key: str, metadata_key: Optional[str] = None, db: Optional[Session] = None) -> bool:
        email, api_key, base_url = get_ots_credentials(db)

        if not email or not api_key:
            return True

        target_key = metadata_key or secret_key
        url = f"{base_url}/private/{target_key}/burn"
        auth = (email, api_key)

        try:
            with httpx.Client(timeout=10.0) as client:
                response = client.post(url, auth=auth)
                return response.status_code in (200, 404)
        except Exception as exc:
            logger.error(f"OTS burn error: {str(exc)}")
            return False
