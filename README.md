# Secret Flow - Self-Hosted One-Time Secret Engine

> Professional internal & client-facing single-use credential sharing portal with native AES-256-GCM encryption and automatic burn-on-read destruction.

---

## 🌟 Key Features

- **100% Self-Hosted Engine**: Zero external third-party API dependencies or rate limits.
- **Native AES-256 Cryptography**: Secret payloads are encrypted natively using AES-256 ciphers before database storage.
- **Single-Use Delivery (`/s/:key`)**: Recipient link serves payload once and **immediately wipes ciphertext from database**.
- **Passphrase Protection**: Optional explicit passphrases set by creators. Link status detection checks passphrase requirement *before* burning the secret.
- **Integrated Password Generator**: Customizable length (8 to 64 chars) with toggles for uppercase, lowercase, numbers, and symbols.
- **User Account Management**: Full CRUD controls with Add User, Edit Email, Delete User, and Reset Password actions via custom React modals (no browser alerts).
- **Role-Based Access Control (RBAC)**: `Admin`, `Technician`, `Viewer` roles.
- **Audit Logging**: Immutable security tracking for logins, secret creation, recipient retrieval, and manual burns.
- **Yellow & Gold Theme**: Elegant, warm enterprise dashboard and login UI styling.
- **Custom Branding & Marketing Badge**: Seamless pill badge (`Deployed by OpsSphereTech ↗`) linking to your website.

---

## 🌐 DNS & Domain Setup Guide (`secretflow.yourdomain.com`)

To route your custom domain to your server / Docker container:

### 1. DNS Record Configuration (Cloudflare / Namecheap / Route 53)
Add an **A Record** pointing to your server's public IP address:

| Type | Host / Name | Value / Target | Proxy Status | TTL |
|---|---|---|---|---|
| **A** | `secretflow` | `YOUR_PUBLIC_IP` | Proxied (Orange Cloud) | Auto |

---

### 2. Reverse Proxy Setup (Cloudflare Tunnel / NGINX)

#### Option A: Port Forwarding / Cloudflare Tunnel
- Route incoming HTTPS requests (`443`) for `secretflow.yourdomain.com` to internal port **`3080`** (Frontend web server container).

#### Option B: NGINX Reverse Proxy (`/etc/nginx/sites-available/secretflow`)
```nginx
server {
    listen 80;
    server_name secretflow.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 🚀 Quick Start Deployment (Docker Compose)

```bash
# 1. Clone repository
git clone https://github.com/prabinat/SecretFlow.git
cd SecretFlow

# 2. Build and start containers in background
docker compose up -d --build

# 3. Access Portal
# Web Dashboard: http://localhost:3080 (or your configured domain)
```

---

## 🔑 Initial Default Admin Account

| Username | Email | Role | Default Password |
|---|---|---|---|
| `Admin` | `admin@test.com` | Admin | `AdminPass123!` |

*Change password immediately after first login via the user profile footer or Users page.*
