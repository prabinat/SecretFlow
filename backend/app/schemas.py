from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field

# --- AUTH & USER ---
class LoginRequest(BaseModel):
    username: str
    password: str

class ChangePasswordRequest(BaseModel):
    current_password: str = Field(..., min_length=1)
    new_password: str = Field(..., min_length=6)

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserResponse"

class TokenData(BaseModel):
    username: Optional[str] = None
    role: Optional[str] = None

class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6)
    role: str = Field("Technician", description="Admin, Technician, or Viewer")

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    role: Optional[str] = None
    password: Optional[str] = None
    is_active: Optional[bool] = None

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    role: str
    is_active: bool
    is_default_password: Optional[bool] = False
    created_at: datetime

    class Config:
        from_attributes = True

# --- SECRET METADATA ---
class SecretCreateRequest(BaseModel):
    secret_content: str = Field(..., min_length=1, description="Raw secret text to pass to Onetime Secret")
    secret_type: str = Field(..., description="Administrator Password, VPN Credentials, API Token, Client Credential, Temporary Access, Other")
    ttl: int = Field(3600, description="TTL in seconds: 900 (15m), 3600 (1h), 14400 (4h), 86400 (24h), 604800 (7d), or custom integer")
    passphrase: Optional[str] = Field(None, description="Optional passphrase required to view secret")
    recipient_email: Optional[str] = Field(None, description="Optional recipient email")

class SecretCreateResponse(BaseModel):
    id: int
    secret_key: str
    share_url: str
    secret_type: str
    ttl_seconds: int
    expiration_time: datetime
    recipient_email: Optional[str] = None
    status: str
    created_at: datetime
    message: str = "Secret created successfully"

class SecretMetadataResponse(BaseModel):
    id: int
    secret_key: str
    metadata_key: Optional[str] = None
    created_by_username: str
    secret_type: str
    ttl_seconds: int
    expiration_time: datetime
    share_url: str
    recipient_email: Optional[str] = None
    has_passphrase: bool
    status: str
    created_at: datetime
    viewed_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class SecretReceiptResponse(BaseModel):
    secret_key: str
    status: str # Active, Viewed, Expired
    created_at: Optional[datetime] = None
    expiration_time: Optional[datetime] = None
    viewed_at: Optional[datetime] = None
    received: bool = False
    customer_id: Optional[str] = None

# --- DASHBOARD STATS ---
class TimeSeriesPoint(BaseModel):
    date: str
    count: int

class ExpirationDistPoint(BaseModel):
    label: str
    count: int

class DashboardStatsResponse(BaseModel):
    total_secrets: int
    active_secrets: int
    viewed_secrets: int
    expired_secrets: int
    time_series: List[TimeSeriesPoint]
    expiration_dist: List[ExpirationDistPoint]
    recent_activity: List[SecretMetadataResponse]

# --- AUDIT LOG ---
class AuditLogResponse(BaseModel):
    id: int
    username: str
    user_id: Optional[int] = None
    action: str
    timestamp: datetime
    ip_address: str
    object_target: str
    result: str
    details: Optional[str] = None

    class Config:
        from_attributes = True

# --- APP SETTINGS ---
class SettingsResponse(BaseModel):
    default_ttl: int
    default_secret_type: str
    app_name: str
    public_branding_enabled: bool = True
    public_branding_text: str = "Need to share passwords securely with clients or team members?"
    public_branding_url: str = "/"

class SettingsUpdateRequest(BaseModel):
    default_ttl: Optional[int] = None
    default_secret_type: Optional[str] = None
    app_name: Optional[str] = None
    public_branding_enabled: Optional[bool] = None
    public_branding_text: Optional[str] = None
    public_branding_url: Optional[str] = None
