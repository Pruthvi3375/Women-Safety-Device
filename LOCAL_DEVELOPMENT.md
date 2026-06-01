# Local Development Guide (Windows)

Run the **entire platform locally** — no AWS, Firebase, or paid cloud required.

| Component | Tech | Port | Database |
|-----------|------|------|----------|
| Backend | Node.js + Express | **3000** | SQLite (`backend/prisma/dev.db`) |
| Mobile | Expo (React Native) | **8081** (Metro) | — (uses backend API) |
| Dashboard | Next.js | **3001** | — (uses backend API) |

---

## Prerequisites

1. **Node.js 20+** — [https://nodejs.org](https://nodejs.org)  
   Check: `node -v` and `npm -v`
2. **Git** (optional)
3. **Expo Go** on your Android phone — [Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)
4. PC and phone on the **same Wi‑Fi** (for physical device testing)

> PowerShell tip: use `;` instead of `&&` to chain commands on older Windows shells.

---

## One-time setup

### Option A — PowerShell scripts (recommended)

```powershell
cd "c:\Users\ravir\OneDrive\Documents\Project Automation\Women Saftey Device"

.\scripts\setup-backend.ps1
.\scripts\setup-mobile.ps1
.\scripts\setup-dashboard.ps1
```

### Option B — Manual commands

```powershell
# Backend
cd backend
Copy-Item .env.example .env
npm install
npm run setup

# Mobile
cd ..\mobile
Copy-Item .env.example .env
node scripts\ensure-assets.mjs
npm install --legacy-peer-deps

# Dashboard
cd ..\dashboard
Copy-Item .env.local.example .env.local
npm install --legacy-peer-deps
```

### Option C — Root npm scripts

```powershell
cd "c:\Users\ravir\OneDrive\Documents\Project Automation\Women Saftey Device"
npm run setup
```

---

## Environment files

| File | Purpose |
|------|---------|
| `backend/.env` | SQLite URL, JWT secrets, **CORS** (must include dashboard port 3001) |
| `mobile/.env` | `EXPO_PUBLIC_API_URL` — **LAN IP** for Expo Go on phone |
| `dashboard/.env.local` | `NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1` |

Copy from `.env.example` / `.env.local.example` if missing.

### Backend `.env` (key values)

```env
DATABASE_URL="file:./dev.db"
PORT=3000
HOST=0.0.0.0
CORS_ORIGIN=http://localhost:3000,http://localhost:3001,http://127.0.0.1:3001
```

`HOST=0.0.0.0` lets your phone reach the API over Wi‑Fi.

---

## Startup sequence (every session)

Open **3 separate terminals**:

### Terminal 1 — Backend (start first)

```powershell
cd backend
npm run dev
```

Verify: open http://localhost:3000/api/v1/health — should return `"status":"healthy"`.

### Terminal 2 — Admin dashboard

```powershell
cd dashboard
npm run dev
```

Open http://localhost:3001 — login:

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@safety.local` | `Admin@123` |
| Protection | `protection@safety.local` | `Admin@123` |

### Terminal 3 — Mobile app

```powershell
cd mobile
npm start
```

---

## Expo Go on Android (physical phone)

`localhost` on your phone means **the phone itself**, not your PC. You must use your PC’s LAN IP.

### Step 1 — Find your PC IP

```powershell
ipconfig
```

Use **IPv4 Address** under your Wi‑Fi adapter (e.g. `192.168.1.10`).

### Step 2 — Edit `mobile/.env`

```env
EXPO_PUBLIC_API_URL=http://192.168.1.10:3000/api/v1
EXPO_PUBLIC_SOCKET_URL=http://192.168.1.10:3000
```

Replace `192.168.1.10` with your actual IP.

### Step 3 — Allow through Windows Firewall

When prompted, allow **Node.js** on **Private networks**.  
Or manually: Windows Security → Firewall → Allow an app → Node.js.

### Step 4 — Restart Expo

```powershell
cd mobile
npm start
```

Press `r` to reload after changing `.env`.

### Step 5 — Connect with Expo Go

1. Install **Expo Go** from Play Store.
2. Scan the **QR code** in the terminal (or browser tab that opens).
3. Wait for the bundle to load.

### Step 6 — Test login (mobile app user)

| Email | Password |
|-------|----------|
| `user@safety.local` | `User@123` |

### Step 7 — Test SOS flow

1. Log in on the phone.
2. Open **SOS** tab → hold SOS button 3 seconds.
3. On dashboard (http://localhost:3001), watch **Alerts** / **Incidents** update in real time.

### Android emulator only

Use in `mobile/.env`:

```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:3000/api/v1
EXPO_PUBLIC_SOCKET_URL=http://10.0.2.2:3000
```

`10.0.2.2` is the emulator’s alias for your PC’s `localhost`.

---

## Port reference

| Service | URL |
|---------|-----|
| API | http://localhost:3000/api/v1 |
| Health | http://localhost:3000/api/v1/health |
| Swagger | http://localhost:3000/api-docs |
| Socket.IO | http://localhost:3000/socket.io |
| Dashboard | http://localhost:3001 |
| Metro (Expo) | http://localhost:8081 |

---

## npm scripts reference

### Backend (`cd backend`)

| Command | Description |
|---------|-------------|
| `npm run setup` | `prisma generate` + `db push` + seed |
| `npm run dev` | Dev server with hot reload |
| `npm run db:seed` | Re-seed demo users |
| `npm run db:studio` | Prisma Studio GUI |
| `npm run type-check` | TypeScript check |

### Mobile (`cd mobile`)

| Command | Description |
|---------|-------------|
| `npm run setup` | Placeholder assets + `npm install --legacy-peer-deps` |
| `npm start` | Expo dev server |
| `npm run android` | Open on Android emulator |
| `npm run type-check` | TypeScript check |

### Dashboard (`cd dashboard`)

| Command | Description |
|---------|-------------|
| `npm run setup` | Install dependencies |
| `npm run dev` | Dev server on port **3001** |
| `npm run build` | Production build |
| `npm run type-check` | TypeScript check |

---

## Troubleshooting

### Dashboard: “Network Error” / cannot login

- **Cause:** Backend CORS does not include `http://localhost:3001`.
- **Fix:** Update `backend/.env`:
  ```env
  CORS_ORIGIN=http://localhost:3000,http://localhost:3001,http://127.0.0.1:3001
  ```
- Restart backend (`npm run dev`).

### Mobile: “Cannot reach the API”

- Backend not running → start Terminal 1.
- Wrong URL on phone → use LAN IP in `mobile/.env`, not `localhost`.
- Firewall blocking → allow Node.js on private network.
- Different Wi‑Fi → phone and PC must match.

### `EADDRINUSE` port 3000

```powershell
Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

Then restart backend.

### `npm install` / peer dependency errors (mobile or dashboard)

```powershell
npm install --legacy-peer-deps
```

### Expo: missing icon / assets

```powershell
cd mobile
node scripts\ensure-assets.mjs
```

### Prisma / database errors

```powershell
cd backend
npm run setup
```

### Mobile entry error (`expo-router`)

`package.json` must use `"main": "expo/AppEntry.js"` (not `expo-router/entry`).

### Refresh token / 401 loops

Ensure mobile `client.ts` treats refresh response as `data.data` (token object), not `data.data.tokens`.

### Dashboard on wrong port

Dashboard uses **3001** so backend can keep **3000**. Open http://localhost:3001.

---

## What runs without cloud?

| Feature | Local behavior |
|---------|----------------|
| Database | SQLite file `backend/prisma/dev.db` |
| Auth | JWT (local secrets in `.env`) |
| Push (FCM) | Mock mode when Firebase env vars are empty |
| Maps (mobile) | Apple Maps (iOS) / default (Android Expo Go) |
| Real-time | Socket.IO on localhost |

---

## Project docs

- [backend/README.md](backend/README.md)
- [mobile/README.md](mobile/README.md)
- [dashboard/README.md](dashboard/README.md)
- [firmware/README.md](firmware/README.md) — ESP32 (PlatformIO, not npm)
