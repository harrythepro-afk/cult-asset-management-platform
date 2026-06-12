# Cult Asset Management Platform

A premium, production-ready, full-stack Asset Management Platform built for modern organizations. This platform provides an all-in-one workspace to track inventory, handle bookings, manage issue/return cycles, orchestrate approvals, schedule maintenance, scan QR codes, and view real-time analytics.

## Tech Stack

### Frontend
- **Framework**: Next.js 15 (App Router, TypeScript)
- **Styling**: Tailwind CSS + shadcn/ui components (custom deep-slate dark theme)
- **State Management**: Context API + Custom Hooks
- **Realtime**: Socket.io-client for push notifications
- **Charts**: Recharts for high-fidelity interactive analytics
- **Scanning**: HTML5-QR Code Scanner integration

### Backend
- **Runtime**: Node.js & TypeScript
- **Framework**: Express.js
- **Database ORM**: Prisma ORM with PostgreSQL
- **Authentication**: Stateful JWT + Refresh Tokens (HttpOnly cookies / secure local storage)
- **Security**: Helmet, CORS, Express Rate Limiter, bcryptjs
- **Logging**: Morgan & Winston logger (rotated file logging + colorized console)
- **Realtime**: Socket.io Server

### DevOps & Infrastructure
- **Docker**: Single-command orchestrations with `docker-compose.yml`
- **Database**: PostgreSQL 16 container with automated healthcheck loops

---

## Directory Structure

```
cult-asset-management/
├── docker-compose.yml
├── .env.example
├── README.md
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── src/
│       ├── index.ts
│       ├── app.ts
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── repositories/
│       ├── routes/
│       ├── services/
│       ├── types/
│       ├── utils/
│       └── validators/
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── app/
        ├── components/
        ├── contexts/
        ├── hooks/
        ├── lib/
        └── types/
```

---

## Getting Started

### Prerequisites
- [Docker & Docker Compose](https://www.docker.com/products/docker-desktop/)
- [Node.js v20+](https://nodejs.org/)
- [npm](https://www.npmjs.com/)

### Running with Docker (Recommended)
1. **Clone and Navigate**:
   ```bash
   cd "Cult project"
   ```
2. **Setup Environment**:
   Copy the `.env.example` file:
   ```bash
   cp .env.example .env
   ```
3. **Spin Up Containers**:
   ```bash
   docker-compose up --build -d
   ```
   This command starts:
   - PostgreSQL (port `5432`)
   - Express Backend API (port `4000`)
   - Next.js Frontend (port `3000`)

### Running Locally (Development Mode)

If you wish to run components individually for debugging:

#### 1. Database
Ensure you have a local PostgreSQL instance running and set the `DATABASE_URL` in `backend/.env`.

#### 2. Backend
```bash
cd backend
npm install
npx prisma db push
npm run prisma:seed
npm run dev
```

#### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## Key Feature Flow

1. **Authentication**: Users register and login. Admins/Managers assign roles (`ADMIN`, `MANAGER`, `EMPLOYEE`, `VIEWER`).
2. **Asset Registry**: Admins register assets (assigning asset tags, serial numbers, locations, categories, and vendors). System auto-generates QR code links.
3. **Asset Booking**: Employees request bookings.
4. **Approval Workflow**: Managers or Admins review and Approve or Reject the booking requests.
5. **Issue/Return**: Once approved, Managers click "Issue" to check out the asset. When returned, Managers verify the return, checking condition status, which resets the asset status back to `AVAILABLE`.
6. **Analytics**: Real-time aggregated stats of total value, distribution by category, status counts, and booking trends over time.

---

## License
Closed Source - Enterprise Internal Asset Management.
