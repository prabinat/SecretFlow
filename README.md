# SecretFlow - Secure Secret Sharing Platform (v1.2.0)

> Professional self-hosted single-use credential sharing platform with native AES-256-GCM encryption, automatic burn-on-read destruction, and session inactivity protection.

[![Version](https://img.shields.io/badge/version-v1.2.0-amber.svg)](https://github.com/prabinat/SecretFlow)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Status](https://img.shields.io/badge/build-passing-brightgreen.svg)]()

---

## 🌟 Key Features & Capabilities

- **100% Self-Hosted Engine**: Zero external third-party API dependencies or rate limits.
- **Native AES-256-GCM Cryptography**: Secret payloads are encrypted natively using AES-256 ciphers before database storage.
- **Single-Use Delivery (`/s/:key`)**: Recipient link serves payload once and **immediately wipes ciphertext from database**.
- **Idle Session Timeout Protection**: Monitors user activity (`mousemove`, `keydown`, `click`, `scroll`, `touch`) and prompts with a 60-second warning countdown modal before automatic logout.
- **Integrated Entropy Password Generator**: Customizable length (8 to 64 chars) with toggles for uppercase, lowercase, numbers, and symbols.
- **User Account Management**: Full CRUD controls with Add User, Edit Email, Delete User, and Reset Password actions via custom React modals.
- **Role-Based Access Control (RBAC)**: `Admin`, `Technician`, `Viewer` roles.
- **Security Audit Logging**: Immutable security tracking for logins, secret creation, recipient retrieval, and manual burns with IP telemetry.
- **Rich Responsive UI Animations**: Smooth keyframe transitions, card hover elevation, and clean single-scrollbar modal dialogs.
- **Custom Branding & Identity**: Clean and modern SecretFlow interface customized for secure credential sharing.

---

## 🔖 Versioning & Release History

### **v1.2.0** (Current Release)
- **Session Timeout & Inactivity Protection**: Added automatic idle detection with warning countdown modal and session expired redirect.
- **UI Animation System**: Integrated smooth CSS keyframes, card hover lift, and modal entry transitions.
- **System Versioning & Active Features Grid**: Added live version badge (`v1.2.0`) in Sidebar and Settings page feature matrix.
- **How It Works Modal**: Added architecture & workflow interactive overview dialog.

### **v1.1.0**
- Added Password & Token Generator widget with entropy sliders.
- Added Receipts & Burn-on-Read confirmation dialogs.
- Added RBAC permission controls for User Management and Audit Logs.

### **v1.0.0**
- Initial self-hosted release with AES-256-GCM zero-knowledge encryption and secret sharing links.

---

## 🌐 DNS & Domain Setup Guide (`secretflow.yourdomain.com`)

To route your custom domain to your server / Docker container:

### 1. DNS Record Configuration (Cloudflare / Namecheap / Route 53)
Add an **A Record** pointing to your server's public IP address:

| Type | Host / Name | Value / Target | Proxy Status | TTL |
|---|---|---|---|---|
| **A** | `hostname` | `YOUR_PUBLIC_IP` | Proxied (Orange Cloud) | Auto |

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

## 🔐 Administrator Credentials and Deployment Security

**Security warning:** Do not use publicly documented or shared administrator credentials on any deployed instance.

Before exposing SecretFlow to a network, inspect the application’s account initialization and authentication configuration. Ensure the administrator password is unique, strong, and changed before accepting real secrets. Restrict access until this is verified.

- Do not commit passwords, API keys, tokens, or real credentials to the repository.
- Use a supported secure secret-injection method for deployment configuration, and keep secret files out of version control.
- Verify that default or test accounts cannot be used to sign in to a deployed instance.
- Review access controls, TLS, rate limits, audit logging, and backup handling before production use.

**Note:** This documentation update does not change application code or prove that default credentials are disabled. Deployment operators must verify the actual authentication behavior.
