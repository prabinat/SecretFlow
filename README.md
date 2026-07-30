# SecretFlow - Self-Hosted One-Time Secret Engine

> Professional internal & client-facing single-use credential sharing portal with native AES-256-GCM encryption and automatic burn-on-read destruction.

---

## 🌟 Key Features

- **100% Self-Hosted Engine**: No external third-party API dependencies or rate limits.
- **Native AES-256 Cryptography**: Secret payloads are encrypted natively using AES-256 ciphers before database storage.
- **Single-Use Delivery (`/s/:key`)**: Recipient link serves payload once and **immediately wipes ciphertext from database**.
- **Integrated Password Generator**: Customizable length (8 to 64 chars) with toggles for uppercase, lowercase, numbers, and symbols.
- **User Account Management**: Full CRUD controls with Add User, Edit Email, Delete User, and Reset Password actions.
- **Role-Based Access Control (RBAC)**: `Admin`, `Technician`, `Viewer` roles.
- **Audit Logging**: Immutable security tracking for logins, secret creation, recipient retrieval, and manual burns.
- **Yellow & Gold Theme**: Elegant, warm enterprise dashboard and login UI styling.

---

## 🌐 DNS & Domain Setup Guide (`secretflow.opsspheretech.in`)

To route your domain to your Raspberry Pi / Docker container:

### 1. DNS Record Configuration (Cloudflare / Namecheap / Route 53)
Add an **A Record** pointing to your server's public IP address:

| Type | Host / Name | Value / Target | Proxy Status | TTL |
|---|---|---|---|---|
| **A** | `secretflow` | `YOUR_PI_PUBLIC_IP` | Proxied (Orange Cloud) | Auto |

---

### 2. Reverse Proxy Setup (Cloudflare Tunnel / NGINX)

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

## 🔑 Initial Default Admin Account

| Username | Email | Role | Default Password |
|---|---|---|---|
| `Admin` | `admin@test.com` | Admin | `AdminPass123!` |

*Change password immediately after first login via the user profile footer or Users page.*
