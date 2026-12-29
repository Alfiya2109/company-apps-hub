# Tech Stack & Dependencies — Company Apps Hub

This file tracks all technologies, runtimes, and packages used in **18-Company-Apps-Hub**. Update this file whenever a new technology or dependency is added to the project.

---

## 1. Core Tech Stack & Runtime

| Layer | Technology | Version / Notes |
|---|---|---|
| **Frontend** | ReactJS + Vite | React `^19.0.0`, Vite `^6.0.1` |
| **Backend** | Node.js + Express | Node `v24.19.0`, Express `^4.21.1` |
| **Database** | PostgreSQL | Connected via `pg` driver |
| **Package Manager** | npm | `11.17.0` |

---

## 2. Backend Dependencies (`backend/package.json`)

| Package | Version | Purpose |
|---|---|---|
| `express` | `^4.21.1` | REST API server & routing |
| `pg` | `^8.13.1` | PostgreSQL client & connection pooling |
| `cors` | `^2.8.5` | Cross-Origin Resource Sharing for frontend-backend communication |
| `dotenv` | `^16.4.5` | Environment variable management (`.env`) |
| `jsonwebtoken` | `^9.0.2` | JWT token generation & verification for authentication |
| `bcryptjs` | `^2.4.3` | Password hashing & verification |

---

## 3. Frontend Dependencies (`frontend/package.json`)

### Production Dependencies
| Package | Version | Purpose |
|---|---|---|
| `react` | `^19.0.0` | Core UI library |
| `react-dom` | `^19.0.0` | React DOM rendering |
| `react-router-dom` | `^7.1.1` | Client-side routing, protected routes & unified app workspace |
| `lucide-react` | `^0.460.0` | Icon library for app cards & portal UI |

### Dev Dependencies
| Package | Version | Purpose |
|---|---|---|
| `vite` | `^6.0.1` | Frontend build tool & dev server |
| `@vitejs/plugin-react` | `^4.3.4` | Official React plugin for Vite |

---

## 4. Database Schema (`backend/database/schema.sql`)

- `departments` — Company departments
- `users` — Employees, managers, and admins
- `applications` — Registered company applications (slug, name, category, URL, status)
- `user_app_access` — Role/access mapping between users and apps
- `app_launch_logs` — Audit log of application launches
- `leave_requests` — HRMS leave applications & approval status
- `attendance_logs` — Daily login/logout tracking with 8-hour auto-absent rule
- `salary_structures` — Employee base salary, attendance bonus & minimum daily hours
- `payroll_records` — Monthly salary calculation, absent deductions & automated bonuses

---

## 5. Planned / Future Additions
*(Add new libraries here as we implement them — e.g., JWT/bcrypt for Auth, React Router for multi-page navigation, Tailwind CSS, etc.)*
