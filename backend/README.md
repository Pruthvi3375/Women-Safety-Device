# Women Safety Wearable — Backend API

Production-ready Node.js backend for a women safety wearable platform: JWT auth, guardians, SOS, GPS tracking, device pairing, tamper alerts, route monitoring, nearby emergency broadcast, and real-time Socket.IO alerts.

## Tech stack

| Layer | Technology |
|-------|------------|
| Runtime | Node.js 20+ |
| Framework | Express 5 + TypeScript |
| Database (dev) | SQLite via Prisma |
| Database (prod) | PostgreSQL via Prisma |
| Real-time | Socket.IO |
| Push | Firebase Cloud Messaging (mock when unset) |

## Folder structure

```
backend/
├── prisma/
│   ├── schema.prisma      # Data models
│   ├── seed.ts            # Demo users
│   └── migrations/
├── src/
│   ├── config/            # env, database, swagger
│   ├── application/
│   │   ├── services/      # Business logic
│   │   └── validators/    # Zod schemas
│   ├── infrastructure/
│   │   ├── notifications/ # FCM service
│   │   └── websocket/     # Socket.IO
│   ├── presentation/
│   │   ├── controllers/
│   │   ├── middleware/    # auth, validation, errors, rate limit
│   │   └── routes/
│   ├── shared/
│   │   ├── errors/
│   │   └── utils/
│   ├── app.ts
│   └── server.ts
├── docker-compose.yml     # API + PostgreSQL (production-like)
├── Dockerfile
└── .env.example
```

## Prerequisites

- [Node.js](https://nodejs.org/) 20 or later
- npm 10+

No AWS or paid services required for local development.

## Quick start (local development)

```bash
cd backend

# 1. Install dependencies
npm install

# 2. Copy environment (already provided as .env for dev)
cp .env.example .env

# 3. Generate Prisma client and apply schema (SQLite)
npm run db:generate
npm run db:push

# 4. Seed demo accounts
npm run db:seed

# 5. Start development server (hot reload)
npm run dev
```

Server URLs:

- API base: `http://localhost:3000/api/v1`
- Swagger UI: `http://localhost:3000/api-docs`
- Health: `http://localhost:3000/api/v1/health`

### Demo accounts (after seed)

| Email | Password | Role |
|-------|----------|------|
| admin@safety.local | Admin@123 | ADMIN |
| protection@safety.local | Admin@123 | PROTECTION_TEAM |
| user@safety.local | User@123 | USER |

## npm scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start with `tsx watch` |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled production build |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Push schema to SQLite (dev) |
| `npm run db:migrate` | Create/apply migrations |
| `npm run db:seed` | Seed demo data |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:reset` | Reset DB and re-seed |

## REST API overview

All protected routes require header: `Authorization: Bearer <accessToken>`

### Auth (`/api/v1/auth`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/register` | No | Register user |
| POST | `/login` | No | Login |
| POST | `/refresh` | No | Refresh tokens |
| POST | `/logout` | No | Revoke refresh token |
| GET | `/profile` | Yes | Current user profile |
| PATCH | `/fcm-token` | Yes | Save FCM device token |

### Guardians (`/api/v1/guardians`)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | List guardians |
| POST | `/` | Add guardian |
| PATCH | `/:id` | Update guardian |
| DELETE | `/:id` | Remove guardian |

### Emergency (`/api/v1/emergency`)

| Method | Path | Role | Description |
|--------|------|------|-------------|
| POST | `/sos` | USER | Trigger SOS |
| POST | `/tamper` | USER | Tamper alert |
| POST | `/nearby-broadcast` | USER | Alert nearby users |
| GET | `/incidents` | Any | List incidents |
| GET | `/incidents/:id` | Any | Get incident |
| PATCH | `/incidents/:id` | Owner/Admin/Protection | Update status |

### Devices (`/api/v1/devices`)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | List devices |
| POST | `/pair` | Pair wearable |
| PATCH | `/:id` | Update device |
| POST | `/:id/unpair` | Unpair |
| POST | `/:id/heartbeat` | Device heartbeat |

### Locations (`/api/v1/locations`)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/` | Record GPS point |
| GET | `/me` | Last known location |
| GET | `/me/history` | Location history |
| GET | `/users/:userId` | Last known (admin/protection) |

### Routes (`/api/v1/routes`)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | List monitored routes |
| POST | `/` | Create route with waypoints |
| GET | `/:id` | Get route |
| POST | `/check-deviation` | Check if off-route |
| POST | `/:id/deactivate` | Deactivate route |

## Socket.IO

Connect with JWT in handshake:

```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000', {
  path: '/socket.io',
  auth: { token: '<accessToken>' },
});

socket.on('connected', (data) => console.log(data));
socket.on('sos:triggered', (payload) => console.log('SOS', payload));
socket.on('location:update', (payload) => console.log('GPS', payload));
socket.on('tamper:alert', (payload) => console.log('Tamper', payload));
socket.on('nearby:emergency', (payload) => console.log('Nearby', payload));
socket.on('route:deviation', (payload) => console.log('Route', payload));

// Subscribe to another user's live tracking (admin/protection/self)
socket.emit('tracking:subscribe', '<userId>');

// Optional: send location over socket
socket.emit('location:ping', { latitude: 28.61, longitude: 77.20 });
```

### Socket events (server → client)

| Event | Description |
|-------|-------------|
| `sos:triggered` | SOS emergency |
| `tamper:alert` | Device tamper |
| `nearby:emergency` | Nearby user broadcast |
| `location:update` | Real-time GPS |
| `route:deviation` | Off-route alert |
| `incident:updated` | Incident status change |

## Firebase (optional)

Without Firebase env vars, push notifications log to the console (mock mode). To enable FCM, set in `.env`:

```
FIREBASE_PROJECT_ID=your-project
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@...
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."
```

## Production (PostgreSQL + Docker)

1. Change `prisma/schema.prisma` datasource:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

2. Set `DATABASE_URL=postgresql://safety:safety@localhost:5432/safety_db?schema=public`

3. Run with Docker Compose:

```bash
docker compose up --build
```

Or run only PostgreSQL while developing locally:

```bash
docker compose -f docker-compose.dev.yml up -d
```

## Example: trigger SOS

```bash
curl -X POST http://localhost:3000/api/v1/emergency/sos \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"latitude":28.6139,"longitude":77.2090,"message":"Need help"}'
```

## Architecture notes

- **Presentation**: HTTP routes, middleware, Socket.IO entry
- **Application**: Services + validation (use cases)
- **Infrastructure**: Prisma, FCM, WebSocket wiring
- **Shared**: Errors, geo utilities, types

Role-based access uses `authenticate` + `authorize(Role.*)` middleware. Protection team and admin receive SOS/tamper/route alerts via Socket.IO rooms `role:PROTECTION_TEAM` and `role:ADMIN`.

## License

MIT
