# Women Safety Wearable Platform

Monorepo for a women’s safety system: **ESP32 firmware**, **Node.js API**, **Expo mobile app**, and **Next.js admin dashboard**.

## Quick start (Windows)

See **[LOCAL_DEVELOPMENT.md](LOCAL_DEVELOPMENT.md)** for full setup, Expo Go on Android, and troubleshooting.

```powershell
# One-time setup
.\scripts\setup-backend.ps1
.\scripts\setup-mobile.ps1
.\scripts\setup-dashboard.ps1

# Run (3 terminals)
cd backend;    npm run dev      # http://localhost:3000
cd dashboard;  npm run dev      # http://localhost:3001
cd mobile;     npm start        # Expo → scan QR with Expo Go
```

**Demo logins:** `user@safety.local` / `User@123` (mobile) · `admin@safety.local` / `Admin@123` (dashboard)

## Projects

| Folder | Description |
|--------|-------------|
| [backend/](backend/) | REST API + Socket.IO + SQLite (Prisma) |
| [mobile/](mobile/) | React Native Expo app |
| [dashboard/](dashboard/) | Admin monitoring UI |
| [firmware/](firmware/) | ESP32 wearable firmware (PlatformIO) |

No AWS or paid services required for local development.
