# Company Apps Hub (Unified Enterprise Portal)

A centralized platform that brings all of a company's internal applications (HRMS, CRM, Finance, Inventory, Support, Analytics, etc.) into one unified web application.

## Project Structure

```
company-apps-hub/
├── backend/                 # Node.js + Express + PostgreSQL API
│   ├── database/
│   │   ├── schema.sql       # PostgreSQL tables & indexes
│   │   └── seed.sql         # Initial sample company apps & roles
│   ├── src/
│   │   ├── config/db.js     # PostgreSQL connection pool
│   │   ├── controllers/     # Route handlers
│   │   ├── middleware/      # Auth & error middleware
│   │   ├── routes/          # Express API routes
│   │   └── server.js        # Backend entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/                # ReactJS (Vite) Unified Portal UI
    ├── src/
    │   ├── components/      # Reusable UI components
    │   ├── pages/           # Dashboard, App Launcher, Admin, Login
    │   ├── services/        # API client
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    └── package.json
```

## Getting Started

### 1. PostgreSQL Setup
Create a database in PostgreSQL (e.g., `company_apps_hub`), then run:
```bash
psql -U postgres -d company_apps_hub -f backend/database/schema.sql
psql -U postgres -d company_apps_hub -f backend/database/seed.sql
```

### 2. Backend Setup
```bash
cd backend
cp .env.example .env   # Update DB credentials inside .env
npm install
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
