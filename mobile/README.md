# Women Safety — React Native Expo App

Production-ready mobile app for the women safety wearable platform. Built with Expo SDK 52 + TypeScript.

> **Windows + Expo Go setup:** see [../LOCAL_DEVELOPMENT.md](../LOCAL_DEVELOPMENT.md) (LAN IP, firewall, startup order).

## Features

| Feature | Status |
|---------|--------|
| JWT Authentication (login + register) | ✅ |
| Home dashboard with live alerts | ✅ |
| SOS emergency button (hold 3s to trigger) | ✅ |
| Live GPS tracking with map | ✅ |
| Guardian management (add / remove / notify) | ✅ |
| Device pairing | ✅ |
| Alert history with filters | ✅ |
| Route scheduling + deviation monitoring | ✅ |
| Background location tracking | ✅ |
| Push notifications (FCM via backend) | ✅ |
| Real-time Socket.IO alerts | ✅ |
| Dark mode (follows system + manual toggle) | ✅ |

## Tech stack

| | |
|--|--|
| Framework | Expo SDK 52 + React Native 0.76 |
| Language | TypeScript (strict mode) |
| Navigation | React Navigation v7 (native stack + bottom tabs) |
| State | Zustand v5 |
| API | Axios with JWT interceptor + token refresh |
| Auth storage | expo-secure-store |
| Location | expo-location + expo-task-manager (background) |
| Push | expo-notifications (FCM) |
| Maps | react-native-maps (Apple Maps iOS / Google Maps Android) |
| Real-time | socket.io-client |
| UI | Custom design system with dark/light mode |

## Folder structure

```
mobile/
├── App.tsx                    # Entry point — providers + navigation
├── src/
│   ├── types/index.ts         # All TypeScript types
│   ├── theme/
│   │   ├── colors.ts          # Color palette (light + dark)
│   │   └── ThemeContext.tsx   # Dark mode context + hook
│   ├── services/
│   │   ├── SecureStorage.ts   # expo-secure-store wrapper
│   │   ├── NotificationService.ts  # FCM setup + local push
│   │   └── LocationService.ts  # Background GPS task
│   ├── api/
│   │   ├── client.ts          # Axios instance with JWT + refresh interceptor
│   │   ├── auth.api.ts
│   │   ├── emergency.api.ts
│   │   ├── guardian.api.ts
│   │   ├── device.api.ts
│   │   ├── location.api.ts
│   │   └── route.api.ts
│   ├── store/                 # Zustand stores
│   │   ├── auth.store.ts
│   │   ├── emergency.store.ts
│   │   ├── location.store.ts
│   │   ├── guardian.store.ts
│   │   └── device.store.ts
│   ├── hooks/
│   │   ├── useLocation.ts     # Foreground GPS + sync to API
│   │   ├── useSocket.ts       # Socket.IO real-time events
│   │   └── useTheme.ts        # Theme hook alias
│   ├── navigation/
│   │   ├── types.ts           # Typed param lists for all navigators
│   │   ├── RootNavigator.tsx  # Auth vs App split
│   │   ├── AuthNavigator.tsx  # Login / Register
│   │   └── AppTabNavigator.tsx  # Bottom tabs + nested stacks
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx     # Multi-variant button
│   │   │   ├── Input.tsx      # Labelled input with icons
│   │   │   ├── Card.tsx       # Elevated card
│   │   │   ├── Badge.tsx      # Status / severity badges
│   │   │   └── EmptyState.tsx # Empty list states
│   │   ├── SOSButton.tsx      # Animated hold-to-trigger SOS ring
│   │   ├── AlertItem.tsx      # Incident list item
│   │   ├── GuardianItem.tsx   # Guardian list item
│   │   └── DeviceCard.tsx     # Paired device card
│   └── screens/
│       ├── auth/              # LoginScreen, RegisterScreen
│       ├── home/              # HomeScreen (dashboard)
│       ├── sos/               # SOSScreen
│       ├── tracking/          # TrackingScreen (map + toggle)
│       ├── guardian/          # GuardianListScreen, AddGuardianScreen
│       ├── device/            # DevicePairingScreen
│       ├── alerts/            # AlertHistoryScreen
│       ├── route/             # RouteScheduleScreen
│       ├── profile/           # ProfileScreen
│       └── more/              # MoreMenuScreen
```

## Prerequisites

- Node.js 20+
- [Expo CLI](https://docs.expo.dev/get-started/installation/): `npm install -g expo-cli` (optional — `npx expo` works too)
- **iOS**: Xcode 15+ (Mac only) or [Expo Go](https://apps.apple.com/app/expo-go/id982107779) on your iPhone
- **Android**: Android Studio with an emulator, or [Expo Go](https://play.google.com/store/apps/details?id=host.exp.exponent) on your Android device
- Backend running (see `backend/README.md`)

## Quick start

```bash
cd mobile

# 1. Install dependencies
npm install

# 2. Copy environment
cp .env.example .env
# Edit .env with the correct API URL (see Network Configuration below)

# 3. Create placeholder assets (required for Expo)
mkdir -p assets
# Copy any 1024x1024 PNG as icon.png, and any 1242x2436 PNG as splash.png:
# assets/icon.png
# assets/adaptive-icon.png  (Android)
# assets/splash.png

# 4. Start Expo dev server
npm start        # scan QR with Expo Go
npm run android  # Android emulator
npm run ios      # iOS simulator (Mac only)
```

## Network configuration

The app connects to the backend via `.env`:

```bash
EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1
EXPO_PUBLIC_SOCKET_URL=http://localhost:3000
```

| Scenario | EXPO_PUBLIC_API_URL |
|----------|---------------------|
| iOS Simulator | `http://localhost:3000/api/v1` |
| Android Emulator | `http://10.0.2.2:3000/api/v1` |
| Physical device (Expo Go) | `http://<YOUR_LAN_IP>:3000/api/v1` |

> Find your LAN IP with `ipconfig` (Windows) or `ifconfig` (Mac/Linux). Example: `http://192.168.1.5:3000/api/v1`

## Placeholder assets

Expo requires icon and splash images. You can create minimal PNG placeholders:

```bash
# Using ImageMagick (optional)
magick -size 1024x1024 xc:#F43F5E assets/icon.png
magick -size 1242x2436 xc:#0F172A assets/splash.png
cp assets/icon.png assets/adaptive-icon.png
```

Or just copy any PNG and rename it. These don't affect functionality.

## Screens overview

### Authentication
- **Login** — Email + password, form validation, error display
- **Register** — Full name, email, phone, password

### Main App (Tab Navigator)
- **Home** — Dashboard with stats, live alerts, quick actions, device status, recent incidents
- **Track** — Live map with polyline trail, start/stop background tracking
- **SOS** *(center tab)* — Hold-to-trigger SOS button with 3s countdown + progress ring; shows guardian list that will be notified
- **Guardians** — List / add / remove guardians; toggle per-guardian SOS notification
- **More** → Alert History, Device Pairing, Route Monitoring, Profile

### More Screens
- **Alert History** — Filterable list of all incidents (SOS, Tamper, Route Deviation, Nearby)
- **Device Pairing** — Pair wearable by Device ID + name; view paired devices with battery level
- **Route Monitoring** — Create routes with waypoints; active route shown; deactivate toggle
- **Profile** — User info, push notification registration, dark mode toggle, logout

## SOS button behaviour

1. Navigate to the SOS tab (center button in tab bar)
2. **Hold** the red SOS button
3. A progress ring fills over 3 seconds (with haptic feedback each second)
4. Release early → cancelled, ring resets
5. Full 3 seconds → SOS triggers:
   - API call to `POST /emergency/sos` with current GPS
   - Socket.IO broadcast to protection team rooms
   - FCM push notification to guardians
   - Confirmation modal shown

## Real-time Socket.IO events received

| Event | Screen | Action |
|-------|--------|--------|
| `sos:triggered` | Home (live alerts) | Shows banner + local push |
| `tamper:alert` | Home (live alerts) | Shows banner + local push |
| `route:deviation` | Home (live alerts) | Shows banner + local push |
| `nearby:emergency` | Home (live alerts) | Shows banner + local push |
| `location:update` | — | Logged to location store |

## Background location

When tracking is started from the Tracking screen:
1. Requests foreground + background location permissions
2. Registers `expo-task-manager` task `WOMEN_SAFETY_BG_LOCATION`
3. Every 15 seconds (or 20m distance), sends GPS to `POST /locations`
4. Works even when the app is backgrounded or screen is locked
5. Android: shows a persistent foreground service notification ("Safety Tracking Active")

## Push notifications

1. Open Profile → "Enable Push Notifications"
2. App requests permission and gets Expo push token
3. Token is sent to backend `PATCH /auth/fcm-token`
4. Backend routes FCM notifications through Firebase Admin SDK
5. Without Firebase configured on the backend, all pushes log to console (mock mode)

## Architecture notes

- `RootNavigator` renders `AuthNavigator` or `AppTabNavigator` based on `useAuthStore.isAuthenticated`
- JWT access token is injected into every Axios request via the request interceptor
- On 401, the response interceptor silently refreshes the token and retries with a queue for concurrent requests
- Tokens are stored in `expo-secure-store` (encrypted on device)
- `useSocket` hook creates a single Socket.IO connection keyed to the access token, and tears it down on logout
- All stores use Zustand with no external persistence; auth is hydrated from SecureStorage on app init via `useAuthStore.init()`

## Building for production

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure
eas build:configure

# Build Android APK
eas build --platform android --profile preview

# Build iOS IPA (requires Apple Developer account)
eas build --platform ios --profile preview
```
