# SecretFlow - Self-Hosted One-Time Secret Engine

> Professional internal & client-facing single-use credential sharing portal with native AES-256-GCM encryption and automatic burn-on-read destruction.

---

## 🌟 Key Features

- **100% Self-Hosted Engine**: No external third-party API dependencies or rate limits.
- **Native AES-256 Cryptography**: Secret payloads are encrypted natively using AES-256 ciphers before database storage.
- **Single-Use Delivery (`/s/:key`)**: Recipient link serves payload once and **immediately wipes ciphertext from database**.
- **Integrated Password Generator**: Customizable length (8 to 64 chars) with toggles for uppercase, lowercase, numbers, and symbols.
- **Role-Based Access Control (RBAC)**: `Admin`, `Technician`, `Viewer` roles with password change options.
- **Audit Logging**: Immutable security tracking for logins, secret creation, recipient retrieval, and manual burns.
- **Light & Dark Minimal Themes**: Sleek Amber & Gold themed enterprise dashboard UI.

---

## 🌐 DNS & Domain Setup Guide (`secretflow.opsspheretech.in`)

To route your domain to your Raspberry Pi / Docker container:

### 1. DNS Record Configuration (Cloudflare / Namecheap / Route 53)
Add an **A Record** pointing to your server's public IP address:

| Type | Host / Name | Value / Target | Proxy Status | TTL |
|---|---|---|---|---|
| **A** | `secretflow` | `YOUR_PI_PUBLIC_IP` | Proxied (Orange Cloud) | Auto |

*(If using a root domain, set Host to `@`)*

---

### 2. Reverse Proxy Setup (Cloudflare Tunnel / NGINX / NGINX Proxy Manager)

#### Option A: Port Forwarding / Cloudflare Tunnel
- Route incoming HTTPS requests (`443`) for `secretflow.opsspheretech.in` to internal port **`3080`** (Frontend web server container).

#### Option B: NGINX Reverse Proxy (`/etc/nginx/sites-available/secretflow`)
```nginx
server {
    listen 80;
    server_name secretflow.opsspheretech.in;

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

## ⚙️ Environment Variables Reference (`.env`)

| Variable | Default Value | Description |
|---|---|---|
| `SECRET_KEY` | *(Generated random hex)* | Master JWT & AES-256 key |
| `DATABASE_URL` | `sqlite:////app/data/secret_portal.db` | SQLite database path |
| `DEFAULT_TTL` | `3600` | Default expiration time in seconds (1 Hour) |
| `DEFAULT_SECRET_TYPE` | `Administrator Password` | Pre-selected secret category |

---

## 🚀 Quick Deployment (Docker Compose)

```bash
# 1. Clone repository
git clone https://github.com/prabinat/SecretFlow.git
cd SecretFlow

# 2. Start containers
docker compose up -d --build
```

- **Web Portal**: `http://localhost:3080` (or `https://secretflow.opsspheretech.in`)
- **Backend API**: `http://localhost:8088/api/health`

---

## 🔑 Default Credentials

| Username | Role | Default Password |
|---|---|---|
| `Prabin` | Admin | `AdminPass123!` |
| `Gilbert` | Technician | `TechPass123!` |
| `Ibrahim` | Viewer | `ViewerPass123!` |

*Change passwords immediately after first login via the user profile footer.*
