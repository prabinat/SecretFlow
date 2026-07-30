# Secure Secret Portal 🛡️
> Professional internal MSP management layer and dashboard for one-time credential links powered by the **Onetime Secret API** (`https://eu.onetimesecret.com/api/v1`).

---

## 🌟 Key Features & Zero-Knowledge Security

- **Zero-Knowledge Proxying**: Secret payloads (passwords, certificates, API tokens) are transmitted directly via HTTPS to Onetime Secret and **NEVER persisted** in the local database or logs.
- **Metadata Audit Tracking**: Local database stores secret keys, creation timestamps, expiration times, creator usernames, and recipient emails for compliance and security oversight.
- **SOC / Security Dashboard Theme**: Clean enterprise light theme built with React, Vite, Tailwind CSS, Lucide icons, and Recharts.
- **Live Receipt Verification**: Queries Onetime Secret's receipt status API to check if a secret payload has been opened or remains active.
- **RBAC & Internal Users**: Role-Based Access Controls for internal team members:
  - **Admin**: Full access (user management, audit log access, API configuration settings).
  - **Technician**: Secret creation, live receipt verification, history management.
  - **Viewer**: Read-only access to dashboard statistics and metadata.
- **Onetime Secret Credential Protection**: `OTS_EMAIL` and `OTS_API_KEY` are kept exclusively inside server-side environment variables and are **never exposed to frontend JavaScript**.

---

## 🚀 Quick Start with Docker Compose

### 1. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your Onetime Secret credentials:
```bash
cp .env.example .env
```
Edit `.env`:
```env
OTS_EMAIL=your_email@domain.com
OTS_API_KEY=your_onetime_secret_api_key
OTS_API_URL=https://eu.onetimesecret.com/api/v1
SECRET_KEY=your_custom_jwt_secret_key
```

### 2. Launch Services with Docker Compose
```bash
docker-compose up -d --build
```
Access the application:
- **Frontend Portal**: [http://localhost:3080](http://localhost:3080)
- **Backend FastAPI Docs**: [http://localhost:8088/docs](http://localhost:8088/docs)

---

## 🔑 Pre-seeded Internal User Accounts

On first startup, the portal automatically seeds initial technician accounts:

| Username | Role | Default Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Prabin** | `Admin` | `AdminPass123!` | Full admin access, user management, audit logs & settings |
| **Gilbert** | `Technician` | `TechPass123!` | Create secrets, view receipts & manage own history |
| **Ibrahim** | `Viewer` | `ViewerPass123!` | Read-only analytics dashboard |

*Note: Passwords can be updated by an Admin in the Users management panel.*

---

## 🛠️ Technology Stack

### Backend
- **Python 3.12** & **FastAPI**
- **SQLAlchemy ORM** & **SQLite Database**
- **Pydantic v2** validation
- **HTTPX** HTTP client for Onetime Secret API Basic Auth
- **Bcrypt** password hashing & **PyJWT** session tokens

### Frontend
- **React 18** + **TypeScript**
- **Vite** bundler
- **Tailwind CSS** SOC enterprise styling
- **Lucide React** icon suite
- **Recharts** interactive telemetry charts

---

## 📡 API Endpoints Summary

### Authentication & Users
- `POST /api/auth/login`: Authenticate and acquire session JWT.
- `GET /api/auth/me`: Fetch current active user profile.
- `GET /api/users`: List internal team members (*Admin only*).
- `POST /api/users`: Create new technician account (*Admin only*).
- `PUT /api/users/{id}`: Update user role or state (*Admin only*).

### Secrets Management
- `POST /api/secrets/create`: Create a new single-use secret link.
- `GET /api/secrets`: List secret metadata with search and filters.
- `GET /api/secrets/{id}`: Fetch detailed metadata for a secret.
- `GET /api/secrets/{id}/status`: Fetch live receipt status from Onetime Secret.
- `DELETE /api/secrets/{id}`: Burn secret on Onetime Secret and delete record.

### Dashboard & Security
- `GET /api/dashboard/stats`: Aggregated metrics, charts, and recent activity.
- `GET /api/audit`: Query immutable security audit log trail (*Admin only*).
- `GET/POST /api/settings`: Read and update system settings (*Admin only*).

---

## 🔒 Security Architecture Highlights

1. **No Content Logging**: Raw secret payloads are stripped before any log entries or database commits are processed.
2. **Security Headers**: API responses include `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy: strict-origin-when-cross-origin`.
3. **Receipt State Validation**: Live receipt checks indicate exact timestamp when recipient fetched payload.
