# discordX-NestJs-Full-Stack

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma)](https://www.prisma.io/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-Realtime-010101?logo=socket.io)](https://socket.io/)
[![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-RTK_Query-764ABC?logo=redux)](https://redux-toolkit.js.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)

**DiscordX** is a production-oriented, Discord-inspired real-time communication platform built as a unified monorepo with a **Next.js 15 (App Router)** frontend and a **NestJS 11 Modular Monolith** backend powered by **PostgreSQL + Prisma ORM** and **Socket.IO**.

---

## Screenshots

| Login & Authentication | Friends & Direct Messages |
| :---: | :---: |
| ![DiscordX Login](docs/screenshots/01-login.png) | ![DiscordX Friends and DMs](docs/screenshots/02-friends-dm.png) |

| Real-Time Server & Channel Chat | DiscordX AI Assistant Drawer |
| :---: | :---: |
| ![DiscordX Server Chat](docs/screenshots/03-server-chat.png) | ![DiscordX AI Assistant](docs/screenshots/04-ai-assistant.png) |

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** (`Frontend/`) | Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, Redux Toolkit, RTK Query, Socket.IO Client, Framer Motion, Lucide React, React Hook Form, Zod |
| **Backend** (`Backend-NestJS/`) | NestJS 11, Node.js, TypeScript, Modular Monolith, Controller-Service-Repository Pattern, REST (`/api/v1`), Socket.IO Gateways, Swagger/OpenAPI, Helmet, Throttler, Argon2, JWT Rotation |
| **Database & Infra** | PostgreSQL (Neon), Prisma ORM 6, Redis Socket.IO Adapter (with in-memory fallback), LiveKit-compatible SFU token generation, S3-compatible presigned upload flow |

---

## Repository Structure

```text
discordX/
├── package.json                  # Unified monorepo scripts (build, dev, start, typecheck, lint, test)
├── Frontend/                     # Next.js App Router application
│   └── src/
│       ├── app/                  # /login, /register, /channels/me, /channels/[serverId]/[channelId], /discover, /settings, /admin
│       ├── components/           # UI primitives, ServerRail, UserPanel, AppShell, Modals, AI Drawer
│       ├── services/api/         # RTK Query baseApi + typed domain endpoints
│       ├── services/socket/      # Socket.IO client & namespace connectors
│       ├── store/                # Redux Toolkit store & auth/ui slices
│       └── types/                # Shared TypeScript contracts
├── Backend-NestJS/               # NestJS Modular Monolith API & WebSocket server
│   ├── prisma/                   # Prisma schema, migrations, and development seed
│   └── src/
│       ├── common/               # Guards (JWT, Roles, Permissions), filters, interceptors, decorators
│       ├── database/             # PrismaService & DatabaseModule
│       ├── gateways/             # Socket.IO Gateways (/messaging, /presence, /notifications, /voice) + RedisIoAdapter
│       └── modules/              # auth, users, profiles, friends, servers, channels, server-roles, messages,
│                                 # conversations, threads, search, voice, events, moderation, storage, ai,
│                                 # developer, subscriptions, admin, notifications, files, audit-logs, health
└── docs/
    ├── screenshots/              # Captured UI screenshots
    └── qa/
        └── VERIFICATION-REPORT.md
```

---

## Monorepo Quick Start

Run everything from the repository root (`discordX/`):

```bash
# 1. Install dependencies for both Backend-NestJS and Frontend
npm run install:all

# 2. Configure environment variables
cp Backend-NestJS/.env.example Backend-NestJS/.env
cp Frontend/.env.example Frontend/.env.local
# Update Backend-NestJS/.env with your PostgreSQL DATABASE_URL and JWT secrets

# 3. Run database migrations, generate Prisma client, and seed demo data
npm run prisma:migrate
npm run prisma:generate
npm run prisma:seed

# 4. Build both Backend-NestJS and Frontend in a single command
npm run build

# 5. Start both apps concurrently (dev or production)
npm run dev      # Backend on :5000, Frontend on :3000
# or
npm run start    # Runs compiled production builds concurrently
```

### Seeded Demo Credentials

- **Demo User:** `demo@discordx.dev` / `DemoPass123!` (or click **Fill Demo User** on `/login`)
- **API Base URL:** `http://localhost:5000/api/v1`
- **Swagger / OpenAPI Docs:** `http://localhost:5000/api/docs`
- **Frontend App:** `http://localhost:3000`

---

## Full System Check

Run all static, build, and automated test checks from the repository root:

```bash
npm run typecheck   # Runs tsc --noEmit in Backend-NestJS and Frontend
npm run lint        # Runs ESLint in Backend-NestJS and Frontend
npm run build       # Builds NestJS (dist/) and Next.js (.next/)
npm test            # Runs Backend-NestJS Jest unit test suite (12 suites, 44 tests)
```

### Verification Summary

| Check | Result | Scope |
| --- | --- | --- |
| Monorepo Build (`npm run build`) | **PASS** | `nest build` + `next build` (10/10 routes) |
| TypeScript (`npm run typecheck`) | **PASS** | Strict `tsc --noEmit` across Backend & Frontend |
| ESLint (`npm run lint`) | **PASS** | 0 errors in `Backend-NestJS` & `Frontend` |
| Backend Unit Tests (`npm test`) | **PASS** | 12/12 suites, 44/44 tests passing |
| Prisma Migrations & Seed | **PASS** | 3 migrations deployed on PostgreSQL + `seed.ts` verified |
| Live REST & WebSocket QA | **PASS** | 29/29 live HTTP & Socket.IO checks verified against PostgreSQL |

See the full QA report at [docs/qa/VERIFICATION-REPORT.md](docs/qa/VERIFICATION-REPORT.md).

---

## Tags & Topics

`discord-clone` · `nextjs` · `nestjs` · `typescript` · `postgresql` · `prisma` · `socketio` · `realtime-chat` · `redux-toolkit` · `rtk-query` · `tailwindcss` · `modular-monolith` · `rbac` · `jwt-authentication` · `webrtc` · `livekit` · `monorepo` · `full-stack`
