import {
  User,
  SecretMetadata,
  SecretCreatePayload,
  SecretCreateResult,
  ReceiptData,
  DashboardStats,
  AuditLog,
  AppSettings,
  PublicSecretPayload
} from '../types';

const API_BASE = '/api';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('ots_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handleResponse<T>(response: Response, isPublic: boolean = false): Promise<T> {
  if (response.status === 401 && !isPublic) {
    localStorage.removeItem('ots_token');
    localStorage.removeItem('ots_user');
    window.location.href = '/login';
    throw new Error('Unauthorized session expired');
  }

  if (!response.ok) {
    const errData = await response.json().catch(() => ({ detail: 'An unexpected error occurred' }));
    throw new Error(errData.detail || `Server error (${response.status})`);
  }

  return response.json();
}

export const api = {
  // Auth
  async login(username: string, password: string): Promise<{ access_token: string; user: User }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    return handleResponse<{ access_token: string; user: User }>(res);
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE}/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify({ current_password: currentPassword, new_password: newPassword })
    });
    return handleResponse<{ message: string }>(res);
  },

  async getMe(): Promise<User> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { ...getAuthHeader() }
    });
    return handleResponse<User>(res);
  },

  // Dashboard
  async getDashboardStats(): Promise<DashboardStats> {
    const res = await fetch(`${API_BASE}/dashboard/stats`, {
      headers: { ...getAuthHeader() }
    });
    return handleResponse<DashboardStats>(res);
  },

  // Secrets
  async createSecret(payload: SecretCreatePayload): Promise<SecretCreateResult> {
    const res = await fetch(`${API_BASE}/secrets/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify(payload)
    });
    return handleResponse<SecretCreateResult>(res);
  },

  async getSecrets(params?: {
    status?: string;
    secret_type?: string;
    creator?: string;
    recipient?: string;
    date_range?: string;
    search?: string;
  }): Promise<SecretMetadata[]> {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.secret_type) query.append('secret_type', params.secret_type);
    if (params?.creator) query.append('creator', params.creator);
    if (params?.recipient) query.append('recipient', params.recipient);
    if (params?.date_range) query.append('date_range', params.date_range);
    if (params?.search) query.append('search', params.search);

    const res = await fetch(`${API_BASE}/secrets?${query.toString()}`, {
      headers: { ...getAuthHeader() }
    });
    return handleResponse<SecretMetadata[]>(res);
  },

  async checkSecretStatus(id: number): Promise<ReceiptData> {
    const res = await fetch(`${API_BASE}/secrets/${id}/status`, {
      headers: { ...getAuthHeader() }
    });
    return handleResponse<ReceiptData>(res);
  },

  async getPublicSecretInfo(key: string): Promise<{
    secret_key: string;
    has_passphrase: boolean;
    secret_type: string;
    created_by: string;
    created_at: string;
  }> {
    const res = await fetch(`${API_BASE}/public/s/${key}/info`);
    return handleResponse(res, true);
  },

  async getPublicSecret(key: string, passphrase?: string): Promise<PublicSecretPayload> {
    const query = passphrase ? `?passphrase=${encodeURIComponent(passphrase)}` : '';
    const res = await fetch(`${API_BASE}/public/s/${key}${query}`);
    return handleResponse<PublicSecretPayload>(res, true);
  },

  async viewPublicSecret(key: string, passphrase?: string): Promise<PublicSecretPayload> {
    return this.getPublicSecret(key, passphrase);
  },

  async burnSecret(id: number): Promise<SecretMetadata> {
    const res = await fetch(`${API_BASE}/secrets/${id}/burn`, {
      method: 'POST',
      headers: { ...getAuthHeader() }
    });
    return handleResponse<SecretMetadata>(res);
  },

  async deleteSecret(id: number): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE}/secrets/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() }
    });
    return handleResponse<{ message: string }>(res);
  },

  // Users
  async getUsers(): Promise<User[]> {
    const res = await fetch(`${API_BASE}/users`, {
      headers: { ...getAuthHeader() }
    });
    return handleResponse<User[]>(res);
  },

  async createUser(userData: { username: string; email: string; password: string; role: string }): Promise<User> {
    const res = await fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify(userData)
    });
    return handleResponse<User>(res);
  },

  async updateUser(userId: number, userData: Partial<User & { password?: string }>): Promise<User> {
    const res = await fetch(`${API_BASE}/users/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify(userData)
    });
    return handleResponse<User>(res);
  },

  async deleteUser(userId: number): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE}/users/${userId}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() }
    });
    return handleResponse<{ message: string }>(res);
  },

  // Audit Logs
  async getAuditLogs(params?: { search?: string; action?: string }): Promise<AuditLog[]> {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.action) query.append('action', params.action);

    const res = await fetch(`${API_BASE}/audit?${query.toString()}`, {
      headers: { ...getAuthHeader() }
    });
    return handleResponse<AuditLog[]>(res);
  },

  // Settings
  async getSettings(): Promise<AppSettings> {
    const res = await fetch(`${API_BASE}/settings`, {
      headers: { ...getAuthHeader() }
    });
    return handleResponse<AppSettings>(res);
  },

  async updateSettings(settingsData: Partial<AppSettings>): Promise<AppSettings> {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify(settingsData)
    });
    return handleResponse<AppSettings>(res);
  }
};
