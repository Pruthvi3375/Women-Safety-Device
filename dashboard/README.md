# SafeWatch Admin Dashboard

A production-ready admin dashboard for the Women Safety Emergency Monitoring Platform built with **Next.js 15**, **TypeScript**, **Tailwind CSS**, **Socket.IO**, and **Leaflet Maps**.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 3 |
| State | Zustand 5 |
| HTTP Client | Axios |
| Real-time | Socket.IO Client 4 |
| Maps | Leaflet + react-leaflet |
| Charts | Recharts 2 |
| Icons | Lucide React |
| Notifications | react-hot-toast |

---

## Features

| Feature | Description |
|---|---|
| **Real-time Alerts** | Socket.IO toasts + live feed for SOS, tamper, route deviation events |
| **Live Map** | Leaflet map with pulsing SOS/tamper markers, auto-updated from socket |
| **Incident Management** | Filterable table → detail page with timeline & status actions |
| **Analytics** | Area trend chart, donut type chart, bar severity chart, resolution rates |
| **Users Overview** | User activity derived from incident history |
| **Alert Monitor** | Full real-time alert history with type filters |
| **Dark Theme** | Slate-950 dark design, no light mode toggle needed |
| **Secure Auth** | JWT cookie-based auth, token refresh, role guard (ADMIN/PROTECTION_TEAM only) |

---

## Quick Start

### Prerequisites

1. **Backend running** at `http://localhost:3000` (see `../backend/`)
2. Node.js ≥ 18, npm ≥ 9

### 1 — Install dependencies

```bash
cd dashboard
npm install --legacy-peer-deps
```

### 2 — Configure environment

The `.env.local` file is already pre-configured for local development:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
NEXT_PUBLIC_SOCKET_URL=http://localhost:3000
```

No changes needed for local development.

### 3 — Start the backend

Make sure the backend is running first:

```bash
cd ../backend
npm run dev
```

### 4 — Start the dashboard

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

> If port 3000 is taken by the backend, Next.js will automatically pick 3001.

### 5 — Login

Use the seeded admin credentials:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@safety.local` | `Admin@123` |
| Protection Team | `protection@safety.local` | `Admin@123` |

> Regular `USER` role accounts are **rejected** at login — admin access only.

---

## Folder Structure

```
dashboard/
├── src/
│   ├── app/                     # Next.js App Router pages
│   │   ├── layout.tsx           # Root layout (Toaster)
│   │   ├── page.tsx             # Redirects to /dashboard
│   │   ├── login/page.tsx       # Login page
│   │   └── dashboard/
│   │       ├── layout.tsx       # Sidebar + TopBar shell (Auth + Socket providers)
│   │       ├── page.tsx         # Overview: stats, map, recent incidents
│   │       ├── map/page.tsx     # Full-screen live map
│   │       ├── incidents/       # Incidents list + detail + timeline
│   │       ├── alerts/page.tsx  # Real-time alert monitor
│   │       ├── users/page.tsx   # User activity overview
│   │       └── analytics/page.tsx # Charts and statistics
│   ├── components/
│   │   ├── layout/              # Sidebar, TopBar
│   │   ├── dashboard/           # StatsCards, RecentAlerts, LiveAlertFeed
│   │   ├── map/                 # LiveMap (Leaflet, SSR disabled)
│   │   ├── incidents/           # IncidentFilters, IncidentTimeline
│   │   ├── analytics/           # Recharts chart components
│   │   └── ui/                  # Badge, Button, Card, Input, Spinner
│   ├── lib/
│   │   ├── api.ts               # Axios client + JWT interceptors + API helpers
│   │   └── auth.ts              # Cookie/localStorage auth helpers
│   ├── providers/
│   │   ├── AuthProvider.tsx     # Initialises auth store from storage
│   │   └── SocketProvider.tsx   # Socket.IO connection + event handlers
│   ├── store/
│   │   ├── auth.store.ts        # Zustand: user session
│   │   ├── alerts.store.ts      # Zustand: real-time alerts
│   │   └── map.store.ts         # Zustand: live user locations
│   └── types/index.ts           # Shared TypeScript interfaces
├── middleware.ts                # Route protection (cookie check)
├── next.config.ts
├── tailwind.config.ts
└── .env.local
```

---

## Pages Reference

### `/dashboard` — Overview
- 6 stat cards: Total, Open, SOS Today, Resolved, Critical, Tamper
- Recent incidents table (links to detail)
- Live incident map (Leaflet)
- Real-time alert feed (Socket.IO)

### `/dashboard/map` — Live Map
- Full-screen Leaflet map with CARTO dark tiles
- Filter: All / SOS Only / Tamper Only
- Left sidebar with incident list
- Pulsing red markers for SOS, amber for tamper, green for normal

### `/dashboard/incidents` — Incident List
- Server-side pagination (20 per page)
- Filters: type, status, client-side search
- Click row → Incident Detail

### `/dashboard/incidents/[id]` — Incident Detail
- Full incident info card
- User details
- Mini map (if location available)
- Event timeline (Created → Acknowledged → Resolved)
- **Actions**: Acknowledge / Resolve / Cancel

### `/dashboard/alerts` — Alert Monitor
- Full real-time alert history
- Filter by: All / SOS / Tamper / Route Deviation / Nearby
- Mark read / Clear all

### `/dashboard/users` — Users Overview
- Derived from incident history (no dedicated users API needed)
- Incident count per user, open count, SOS history flag

### `/dashboard/analytics` — Charts
- Incident trend (7/14/30 day area chart)
- Type distribution (donut chart)
- Severity breakdown (bar chart)
- Resolution rate (horizontal progress bars)

---

## Real-time Socket.IO Events

The `SocketProvider` connects with the admin's JWT and listens for:

| Event | Action |
|---|---|
| `sos:triggered` | Toast notification + alert feed + map marker |
| `tamper:alert` | Toast notification + alert feed + map marker |
| `route:deviation` | Toast notification + alert feed |
| `nearby:emergency` | Toast notification + alert feed |
| `location:update` | Updates user position on live map |

---

## Authentication Flow

1. Admin submits login form → calls `POST /api/v1/auth/login`
2. On success, tokens are stored in cookies (`access_token`, `refresh_token`)
3. User object saved to `localStorage`
4. `middleware.ts` checks `access_token` cookie — redirects to `/login` if missing
5. On 401 API response → auto-refresh via `refresh_token` → retry original request
6. Logout clears cookies + localStorage, redirects to `/login`

---

## Build for Production

```bash
npm run build
npm start
```

Or with Docker (add to the project's `docker-compose.yml`):

```yaml
dashboard:
  build:
    context: ./dashboard
    dockerfile: Dockerfile
  ports:
    - "3001:3001"
  environment:
    - NEXT_PUBLIC_API_URL=http://backend:3000/api/v1
    - NEXT_PUBLIC_SOCKET_URL=http://backend:3000
  depends_on:
    - backend
```

---

## Architecture Notes

- **All dashboard pages are Client Components** — the real-time nature of emergency monitoring demands instant state updates without SSR latency.
- **Leaflet is loaded dynamically** (`ssr: false`) because it requires `window` APIs not available in Node.js.
- **Recharts is client-only** too, lazy-loaded to keep initial bundle small.
- **Cookie-based tokens** allow the Next.js middleware to guard routes server-side before any JS executes.
- **Zustand stores** are shared across providers and components — alerts, map users, and auth state are globally accessible with zero prop-drilling.
