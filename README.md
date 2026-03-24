# National Assembly Organization Chart

A full-stack internal web application for creating, maintaining, and viewing the organizational hierarchy of the National Assembly of Pakistan.

> **Status:** Internal-use system  
> **Deployment:** Currently deployed on the National Assembly of Pakistan local server/intranet.

---

## What this product is

This application provides a centralized way to manage organizational members and visualize reporting relationships in a chart view.

It has two main user experiences:

1. **Public/Viewer Chart (`/`)**  
   Users can view the organization chart and filter by branch.

2. **Admin Panel (`/admin`)**  
   Authorized internal users can:
   - create and edit members
   - assign hierarchy (parent-child)
   - upload or link profile images
   - manage BPS values
   - manage Branch values
   - view member list and perform edits/deletes

---

## Why it exists

The system was created for internal operational use at the National Assembly of Pakistan to:

- maintain an up-to-date organizational structure in one place
- reduce manual/fragmented record updates
- make chain-of-command and branch relationships easier to visualize
- support administrative data maintenance through a simple browser UI

---

## What it does (functional behavior)

### 1) Member Management

Admin users can create/update/delete member records with:

- member name
- designation
- BPS
- branch
- email
- contact number
- parent member (for hierarchy)
- image link or uploaded image file

### 2) Hierarchy Integrity

- Each member can reference one parent (`parentId`).
- Parent records maintain `childrenIds`.
- On update/delete, the backend keeps parent/child links synchronized.
- Deletion is blocked when a member still has children.

### 3) Metadata Management

Admins can manage:

- `BPS` scales (`/api/metadata/bps`)
- `Branches` (`/api/metadata/branches`)

Rules enforced by backend:

- cannot delete BPS if it is in use by members
- cannot delete Branch if it is in use by members
- renaming a branch updates member branch values accordingly

### 4) Authentication (Admin)

- Login endpoint: `POST /api/auth/login`
- On successful login, frontend stores token in `localStorage`
- Admin API calls send token via `x-admin-token` header
- Protected routes require valid admin token

### 5) Data Storage

- Backend uses **SQLite** (`better-sqlite3`)
- Tables are auto-created on server startup if missing:
  - `members`
  - `bps_scales`
  - `branches`
- Existing member data is used to backfill metadata tables where possible

---

## Tech stack

### Frontend (`client/`)

- React 18
- Vite
- React Router
- Axios
- `@xyflow/react` + `dagre` (chart rendering/layout)

### Backend (`server/`)

- Node.js + Express
- SQLite (`better-sqlite3`)
- Multer (image upload)
- CORS

### Deployment

- Docker + Docker Compose
- Supports persistent DB volume for server data

---

## Project structure

- `client/` — React frontend
- `server/` — Express backend + SQLite access
- `docker-compose.yml` — full stack local/container orchestration
- `sqlscript.sql` — SQL helper/migration script reference

---

## API overview

### Public routes

- `GET /` → all members
- `GET /api/members` → all members
- `GET /api/metadata/bps` → BPS list
- `GET /api/metadata/branches` → branch list

### Auth route

- `POST /api/auth/login`

### Protected admin routes (requires `x-admin-token`)

- `POST /api/members`
- `PUT /api/members/:id`
- `DELETE /api/members/:id`
- `POST /api/metadata/bps`
- `PUT /api/metadata/bps/:id`
- `DELETE /api/metadata/bps/:id`
- `POST /api/metadata/branches`
- `PUT /api/metadata/branches/:id`
- `DELETE /api/metadata/branches/:id`

---

## Environment variables

A root `.env` placeholder file is included.

Important variables:

### Server

- `PORT` (default: `8080`)
- `SQLITE_DB_PATH`
- `ADMIN_USERNAME` (default fallback: `admin`)
- `ADMIN_PASSWORD` (default fallback: `admin`)
- `ADMIN_TOKEN` (default fallback: `admin-token`)

### Client

- `VITE_API_URL` (default fallback: `http://localhost:8080`)

> **Security note:** For production/internal deployment, always override default admin credentials and token.

---

## How to run (Local development - without Docker)

### Prerequisites

- Node.js 18+ (Node.js 20 recommended)
- npm

### 1) Start backend

From `server/`:

- install dependencies: `npm install`
- run server: `npm start`

Server starts on: `http://localhost:8080`

### 2) Start frontend

From `client/`:

- install dependencies: `npm install`
- run dev server: `npm run dev`

Frontend starts on Vite default (usually `http://localhost:5173`).

### 3) Access application

- Chart page: `http://localhost:5173/`
- Admin page: `http://localhost:5173/admin`

Default admin credentials (if env vars are not overridden):

- username: `admin`
- password: `admin`

---

## How to run (Docker Compose)

From repository root:

1. Build and start containers:
   - `docker compose up --build`

2. Access services:
   - client: `http://localhost:3000`
   - server: `http://localhost:8080`

The compose setup includes a persistent volume for SQLite data (`server_data`).

---

## Uploads and static files

- Uploaded images are saved in `server/uploads/`
- Backend serves uploaded files from `/uploads/...`

---

## Internal deployment notes

This project is designed for internal organizational use and is currently deployed on the National Assembly of Pakistan local server environment.

Recommended operational controls:

- set strong admin credentials via environment variables
- restrict admin page access at network/firewall/reverse-proxy level
- back up SQLite database (`server/data/orgchart.db`) regularly
- monitor upload folder growth and storage limits

---

## Known defaults and assumptions

- Member IDs are generated as incrementing string numbers.
- Root-level members use empty/null parent.
- Hierarchy visualization and filtering are frontend-driven from API data.

---

## Future enhancements (optional)

- Role-based access control beyond single admin token
- Audit logging for admin changes
- Input validation hardening and rate limiting
- Automated backup and restore workflow
- HTTPS-only deployment behind internal reverse proxy

---

## License / Ownership

This codebase is maintained for internal use by/for the National Assembly of Pakistan organization.
