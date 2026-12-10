# ⌚ CHRONOS — Haute Horlogerie

> A luxury wristwatch e-commerce web application with an animated dark/gold UI and a full-featured admin panel.

![Next.js](https://img.shields.io/badge/Next.js-14-000000?logo=nextdotjs)
![Express](https://img.shields.io/badge/Express-4-404040?logo=express)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791?logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Built with Korveniq](https://img.shields.io/badge/Built%20with-Korveniq%20AI%20Desktop%20%2B%20CLI-E4B849)

## 🤖 Built with Korveniq

This entire project was created by **Korveniq AI Desktop** together with **Korveniq AI CLI**:

- 🏗️ Architecture and project structure
- 🧠 Backend: Express API, PostgreSQL schema, Redis caching, JWT auth, seed data
- 🎨 Frontend: Next.js storefront, animated luxury UI, cart and checkout
- 🛠️ Admin panel: dashboard, inventory and order management
- 🖼️ Branding: SVG logo, favicon, Open Graph and Twitter preview images
- 📝 Docker setup, environment files and this documentation
- 🐞 Debugging and fixes during development

Every step, from the first prompt to the running dev servers, was done by the Korveniq AI Desktop agent with Korveniq AI CLI.

## ✨ Features

**Storefront**
- Animated hero section with a champagne-gold glassmorphism look
- Catalog with search, brand, movement and material filters, price sorting and pagination
- Watch detail pages with full specifications and stock status
- Shopping cart drawer (persisted in localStorage) and checkout
- SEO: Open Graph, Twitter Card, favicon and Apple touch icon

**Admin panel (`/admin`)**
- JWT-protected login
- Dashboard: revenue, orders, active watches, low-stock alerts, recent orders, top brands
- Watch management: add and delete timepieces
- Order management: Pending, Shipped, Delivered, Cancelled

**Backend**
- REST API with Express and TypeScript
- PostgreSQL with transactional order creation and stock locking
- Redis cache for the catalog and dashboard stats, plus IP rate limiting
- Seed data: Rolex, Patek Philippe, Audemars Piguet, Omega, Cartier, Vacheron Constantin

## 🧱 Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 14 (App Router), React 18, Tailwind CSS, Lucide icons |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL 15 |
| Cache | Redis 7 |
| Auth | JWT, bcrypt |
| Infra | Docker Compose |

## 📁 Structure

```text
.
├── backend/            # Express API (routes, middleware, schema.sql, seed.ts)
├── frontend/           # Next.js app (storefront + /admin)
├── docker-compose.yml  # postgres, redis, backend, frontend
└── package.json        # convenience scripts
```

## 🚀 Quick start (Docker)

```bash
docker compose up --build
```

- Storefront: http://localhost:3000
- Admin panel: http://localhost:3000/admin
- API health: http://localhost:5000/api/health

PostgreSQL is exposed on host port `5433` to avoid clashing with a local installation.

## 💻 Local development

1. Start PostgreSQL and Redis.
2. Copy the environment examples:
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env.local
   ```
3. Backend:
   ```bash
   cd backend && npm install && npm run seed && npm run dev
   ```
4. Frontend:
   ```bash
   cd frontend && npm install && npm run dev
   ```

## 🔐 Environment variables

| Variable | Where | Description |
| --- | --- | --- |
| `PORT` | backend | API port (default 5000) |
| `DATABASE_URL` | backend | PostgreSQL connection string |
| `REDIS_URL` | backend | Redis connection string |
| `JWT_SECRET` | backend | Secret used to sign admin tokens |
| `CORS_ORIGIN` | backend | Allowed frontend origin |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | backend | Admin account created by the seed |
| `NEXT_PUBLIC_API_URL` | frontend | Public API base URL |
| `NEXT_PUBLIC_SITE_URL` | frontend | Public site URL for Open Graph metadata |

> ⚠️ The default admin credentials in `.env.example` are for local demos only. Change `JWT_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` before any real deployment.

## 🔌 API overview

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/api/auth/login` | public |
| GET | `/api/watches`, `/api/watches/meta`, `/api/watches/:id` | public |
| POST / PUT / DELETE | `/api/watches` | admin |
| POST | `/api/orders` | public |
| GET | `/api/orders` | admin |
| PATCH | `/api/orders/:id/status` | admin |
| GET | `/api/stats` | admin |
| GET | `/api/health` | public |

---

Made with ⌚ by **Korveniq AI Desktop** + **Korveniq AI CLI** — KORVENIQ.
