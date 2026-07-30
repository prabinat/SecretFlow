export type UserRole = 'Admin' | 'Technician' | 'Viewer';

export interface User {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  is_default_password?: boolean;
  created_at: string;
}

export type SecretStatus = 'Active' | 'Viewed' | 'Expired' | 'Failed';

export interface SecretMetadata {
  id: number;
  secret_key: string;
  metadata_key?: string;
  created_by_username: string;
  secret_type: string;
  ttl_seconds: number;
  expiration_time: string;
  share_url: string;
  recipient_email?: string;
  has_passphrase: boolean;
  status: SecretStatus;
  created_at: string;
  viewed_at?: string;
}

export interface SecretCreatePayload {
  secret_content: string;
  secret_type: string;
  ttl: number;
  passphrase?: string;
  recipient_email?: string;
}

export interface SecretCreateResult {
  id: number;
  secret_key: string;
  share_url: string;
  secret_type: string;
  ttl_seconds: number;
  expiration_time: string;
  recipient_email?: string;
  status: SecretStatus;
  created_at: string;
  message?: string;
}

export interface ReceiptData {
  secret_key: string;
  status: SecretStatus;
  created_at?: string;
  expiration_time?: string;
  viewed_at?: string;
  received: boolean;
}

export interface TimeSeriesData {
  date: string;
  count: number;
}

export interface ExpirationDistData {
  label: string;
  count: number;
}

export interface DashboardStats {
  total_secrets: number;
  active_secrets: number;
  viewed_secrets: number;
  expired_secrets: number;
  time_series: TimeSeriesData[];
  expiration_dist: ExpirationDistData[];
  recent_activity: SecretMetadata[];
}

export interface AuditLog {
  id: number;
  username: string;
  user_id?: number;
  action: string;
  timestamp: string;
  ip_address: string;
  object_target: string;
  result: 'Success' | 'Failed' | 'Denied';
  details?: string;
}

export interface PublicSecretPayload {
  passphrase_required?: boolean;
  secret_content?: string;
  secret_type?: string;
  created_by?: string;
  created_at?: string;
  viewed_at?: string;
  status?: SecretStatus;
}

export interface AppSettings {
  default_ttl: number;
  default_secret_type: string;
  app_name: string;
  public_branding_enabled?: boolean;
  public_branding_text?: string;
  public_branding_url?: string;
}
