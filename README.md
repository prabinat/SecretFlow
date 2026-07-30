# SecretFlow - 100% Self-Hosted One-Time Secret Engine

> Professional internal MSP management portal and self-hosted one-time secret engine with native AES-256-GCM zero-knowledge encryption and instant burn-on-read destruction.

---

## 🌟 Key Features

- **100% Self-Hosted Engine**: No external API dependencies (`onetimesecret.com`, rate limits, or credentials).
- **AES-256 Payload Cryptography**: Payloads are encrypted natively using AES-256 Fernet ciphers before database persistence.
- **Single-Use Delivery (`/s/:key`)**: Public recipient URLs serve payload once and **immediately wipe ciphertext from database**.
- **Role-Based Access Control (RBAC)**: `Admin`, `Technician`, `Viewer` roles.
- **Security Audit Logging**: Complete immutable log of logins, secret creation, recipient retrieval, and manual burns.
- **Light & Dark Minimal Themes**: Toggle between Light Minimal and Dark Slate modes.

---

## 🚀 Quick Deployment (Docker Compose)

```bash
# 1. Clone repository
git clone https://github.com/prabinat/SecretFlow.git
cd SecretFlow

# 2. Build and start containers
docker compose up -d --build
```

- **Frontend Application**: `http://localhost:3080` (or `https://secretflow.opsspheretech.in`)
- **Backend API**: `http://localhost:8088/api/health`

---

## 🔐 Default Credentials

| Username | Role | Default Password |
|---|---|---|
| `Prabin` | Admin | `AdminPass123!` |
| `Gilbert` | Technician | `TechPass123!` |
| `Ibrahim` | Viewer | `ViewerPass123!` |

*Change default passwords immediately after first login via the Sidebar user panel or Users management page.*
