# Women Safety Platform — Architecture V2

Autonomous emergency detection redesign covering wearable firmware, mobile app, backend detection engine, guardian live-tracking, and future standalone-IoT support.

The goal is to move from **manual SOS only** (V1) to **autonomous, multi-signal, confidence-scored emergency detection** with graceful failover, while keeping the existing JWT/REST/Socket.IO platform intact and incrementally upgradable.

---

## 1. Updated System Architecture

### 1.1 High-level component diagram

```mermaid
flowchart LR
    subgraph WEARABLE["Wearable Device (ESP32 / nRF52 class)"]
        SENSORS["Sensors\n• IMU (accel, gyro)\n• Heart-rate (PPG)\n• Skin temperature\n• Capacitive strap\n• Ambient light / proximity\n• GPS (optional)\n• Microphone (opt-in)"]
        EDGE["Edge Detection Engine\n• Wear-state classifier\n• Body-placement profile\n• Anomaly detectors\n• Tamper FSM\n• Confidence scorer"]
        SECCHIP["Secure Element\n• Device key\n• Strap-removal PIN hash\n• Signed event log"]
        RADIO["Connectivity\n• BLE (phone)\n• LTE-M / NB-IoT (standalone)\n• Wi-Fi (config)"]
        SENSORS --> EDGE
        EDGE --> SECCHIP
        EDGE --> RADIO
    end

    subgraph PHONE["Mobile App (Expo SDK 54)"]
        BLE["BLE Companion\n• Pairing\n• Telemetry relay\n• PIN verification UI"]
        APP["App Core\n• Auth\n• Live tracking\n• SOS UI\n• Confirm/cancel prompts"]
        BG["Background Workers\n• Location task\n• Telemetry forwarder"]
        BLE --> APP
        BG --> APP
    end

    subgraph BACKEND["Backend (Node.js + Postgres)"]
        API["REST API (Express)"]
        WS["Realtime (Socket.IO)"]
        DETECT["Detection Engine\n• Signal ingest\n• Scoring service\n• Escalation FSM"]
        ESCAL["Escalation Orchestrator\n• Warning → Suspicious → Confirmed"]
        TRACK["Live-tracking service\n• Geo stream\n• Guardian rooms"]
        QUEUE[("Event Queue\nRedis Streams / Kafka")]
        DB[("PostgreSQL + PostGIS")]
        TS[("TimescaleDB\ntelemetry hypertable")]
        PUSH["Notifications\n• FCM / APNs\n• SMS (Twilio)\n• Voice call fallback"]
        API --> DETECT
        WS --> TRACK
        DETECT --> QUEUE
        QUEUE --> ESCAL
        ESCAL --> PUSH
        ESCAL --> WS
        DETECT --> TS
        ESCAL --> DB
        TRACK --> DB
    end

    subgraph CLIENTS["Responders"]
        GUARDIAN["Guardian App\n(live map + accept/dispatch)"]
        OPS["Protection Team Dashboard"]
        EMERG["External\n• Police API\n• Emergency contact SMS"]
    end

    WEARABLE -- "BLE telemetry + tamper events" --> PHONE
    WEARABLE -- "Direct cellular (standalone mode)" --> BACKEND
    PHONE -- "REST + Socket.IO" --> BACKEND
    BACKEND -- "Socket.IO live stream" --> GUARDIAN
    BACKEND -- "Socket.IO + REST" --> OPS
    BACKEND -- "Webhook / API" --> EMERG
```

### 1.2 What changed vs V1

| Area | V1 | V2 |
|------|----|----|
| Trigger | Manual SOS (hold-to-fire) | Manual SOS **+** autonomous detection |
| Tamper | Reported from device after the fact | Edge FSM + PIN-protected removal |
| Health signals | None | HR, inactivity, fall, unconsciousness |
| Worn validation | None | Wear-state classifier + bag-detection |
| Body placement | N/A | Per-user calibration (wrist/ankle/arm/waist) |
| Decision | Boolean | Confidence-scored, multi-signal |
| Escalation | Single CRITICAL | Warning → Suspicious → Confirmed |
| Backend | CRUD + sockets | + Detection engine + event queue + TSDB |
| Guardian | Push notification | Live map subscription on escalation |
| Connectivity | Phone-only | Phone-tethered **or** standalone LTE-M |

---

## 2. Wearable Logic Design

### 2.1 Sensor stack and sampling

| Sensor | Purpose | Sampling | Notes |
|--------|---------|----------|-------|
| 6/9-axis IMU | Activity, fall, inactivity, gait | 50–100 Hz windowed | Required |
| PPG (HR + SpO2) | Heart-rate spikes, possible unconsciousness | 25 Hz, 1 Hz HR | Required |
| Skin temperature | Wear-state, fever, off-body detection | 1 Hz | Required |
| Capacitive strap sensor | Strap-cut, removal | Continuous level + interrupt | Required |
| Ambient light / proximity | Bag vs body detection | 5 Hz | Required |
| GPS | Location for standalone mode | 1 Hz when active | Optional in V2.0 |
| Mic (opt-in) | Distress keyword / scream detection (on-device only) | 16 kHz, gated | Opt-in for privacy |

### 2.2 Wear-state classifier (worn / bag / removed)

```mermaid
stateDiagram-v2
    [*] --> Unknown
    Unknown --> Worn: skinTemp in [30,38] AND capStrap=Closed AND PPG_quality=Good
    Unknown --> InBag: light<5lux AND PPG_quality=Lost AND motion=Carried
    Unknown --> Removed: capStrap=Open AND skinTemp drops > 4C/min AND motion=Still
    Worn --> InBag: PPG_quality=Lost > 60s AND skinTemp drop AND light<5lux
    Worn --> Removed: capStrap=Open (PIN required)
    InBag --> Worn: PPG_quality=Good AND skinTemp recovers
    InBag --> Removed: capStrap=Open (PIN required)
    Removed --> Worn: capStrap=Closed AND skinTemp rises
```

A **fusion classifier** (lightweight logistic regression or 3-layer MLP, <10 KB) merges:

- Skin temperature (and rate of change)
- Capacitive strap level
- PPG signal quality (SNR)
- IMU energy and orientation pattern
- Ambient light + proximity

Outputs: `{ worn, in_bag, removed }` with confidence `[0,1]`.

### 2.3 Body placement configuration

Each device is calibrated to one of:

| Placement | Effect on detection |
|-----------|---------------------|
| `wrist` | Fall threshold tuned for arm swing; gait detector disabled; HR PPG primary |
| `arm` (upper) | Fall thresholds tighter; HR PPG primary; orientation = vertical-when-still |
| `ankle` | Gait detector enabled; HR via belt or skipped; fall = ground impact + still |
| `waist` (belt clip) | Best for fall; HR optional; orientation = upright |

Stored in `Device.placement` and pushed to firmware via BLE config write or OTA config blob. The firmware loads a **placement profile** (JSON) defining thresholds per placement.

```json
{
  "placement": "wrist",
  "fall": { "impactG": 3.0, "stillSec": 8, "tiltDeg": 70 },
  "inactivity": { "stillSec": 900, "motionVarThreshold": 0.02 },
  "hr": { "spikeBpm": 140, "spikeDurationSec": 60, "lowBpm": 35 },
  "wear": { "skinTempMinC": 30, "skinTempMaxC": 38 }
}
```

### 2.4 Tamper / strap-cut FSM with PIN

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> StrapBroken: capStrap=Open OR cap delta > threshold
    StrapBroken --> AuthWindow: prompt user PIN (vibrate + audible)
    AuthWindow --> Idle: PIN verified within 30s
    AuthWindow --> Tampered: PIN failed OR timeout 30s
    Idle --> CutDetected: cap level snap-to-zero in <100ms (cut signature)
    CutDetected --> Tampered: no PIN window (cut bypasses)
    Tampered --> [*]: emits TAMPER_CONFIRMED event
```

Key rules:

- A **slow open** (clasp release) goes through `AuthWindow`.
- A **fast cut** (cap level discontinuity) is a confirmed tamper immediately — no chance to enter PIN.
- The PIN hash lives in the device secure element. The phone never sees it in cleartext; it sends `HMAC(PIN, nonce)` to the device.
- Three failed PIN attempts → permanent `Tampered` until unlocked by backend admin via signed token.

### 2.5 Anomaly detectors (edge)

| Detector | Inputs | Trigger heuristic | Confidence inputs |
|----------|--------|------------------|------------------|
| **Heart-rate spike** | PPG HR | HR > spikeBpm for `spikeDurationSec`, not during exercise (IMU low) | HR delta vs baseline, signal quality |
| **Inactivity** | IMU magnitude | Motion variance < threshold for `stillSec` while `worn=true` | Time-of-day, expected activity |
| **Fall / crash** | IMU | Free-fall window → high-G impact → stillness ≥ 8s | Impact magnitude, tilt angle, post-fall HR |
| **Possible unconsciousness** | IMU + PPG | Stillness > 30s **AND** HR low/erratic **AND** placement-still-orientation | HR variability, SpO2 if available |
| **Distress voice (opt-in)** | Mic | On-device keyword spotting ("help" / scream signature) | Confidence from KWS model |

Each detector emits an **EdgeEvent**:

```json
{
  "type": "FALL" | "HR_SPIKE" | "INACTIVITY" | "POSSIBLE_UNCONSCIOUS" |
          "TAMPER_CONFIRMED" | "STRAP_OPEN_UNAUTHORIZED" | "DISTRESS_VOICE",
  "ts": 1716908412,
  "confidence": 0.0_to_1.0,
  "features": { "...detector-specific...": "..." },
  "wearState": "worn" | "in_bag" | "removed",
  "placement": "wrist",
  "battery": 78,
  "loc": { "lat": ..., "lon": ..., "acc": 12 }   // optional
}
```

EdgeEvents are queued locally (ring buffer in flash) when offline and replayed once connectivity returns.

---

## 3. Emergency Confidence Scoring Model

### 3.1 Inputs

The backend `ScoringService` receives EdgeEvents and contextual signals:

| Signal | Source | Weight (default) |
|--------|--------|------------------|
| `FALL` | Wearable | 0.45 |
| `TAMPER_CONFIRMED` | Wearable | 0.55 |
| `STRAP_OPEN_UNAUTHORIZED` | Wearable | 0.40 |
| `POSSIBLE_UNCONSCIOUS` | Wearable | 0.50 |
| `HR_SPIKE` (sustained) | Wearable | 0.25 |
| `INACTIVITY` | Wearable | 0.15 |
| `DISTRESS_VOICE` | Wearable (opt-in) | 0.40 |
| Manual SOS | Mobile | 1.00 (absolute) |
| Route deviation > N% | Backend | 0.20 |
| Off-hours geo (high-risk zone) | Backend | 0.15 |
| Phone went offline + last loc unsafe | Backend | 0.10 |
| Wear-state=removed near high-risk zone | Backend | 0.30 |

### 3.2 Combined score

For a sliding window `W = 60s` of events from a user, the combined score is:

\[ S = 1 - \prod_{i \in W} \left( 1 - w_i \cdot c_i \right) \]

where \( w_i \) is the signal weight and \( c_i \) is the per-event confidence. This **noisy-OR** form means independent weak signals stack (two 0.4s ≈ 0.64) without saturating.

Manual SOS short-circuits to `S = 1.0`.

### 3.3 Escalation thresholds

| Level | Score range | Action |
|-------|-------------|--------|
| `NONE` | S < 0.30 | Log only |
| `WARNING` | 0.30 ≤ S < 0.55 | Silent: prompt user in-app ("Are you okay?") with 60s timer; log incident |
| `SUSPICIOUS` | 0.55 ≤ S < 0.80 | In-app loud prompt with vibration; pre-notify primary guardian ("monitoring"); start live-tracking room; 60s user-cancel window |
| `CONFIRMED` | S ≥ 0.80 **or** manual SOS **or** TAMPER_CONFIRMED | Full emergency workflow: notify all guardians, protection team, optional 112/police webhook |

### 3.4 False-positive controls

- **User cancel** within window decays score by 0.6 for next 5 minutes.
- **Repeated cancels (3 in 24h)** reduce per-signal weight (`w_i *= 0.7`) — adaptive learning per user.
- **Activity context** (running, cycling) raises HR thresholds and lowers fall sensitivity (detected via IMU classification).
- **Wear-state=removed** zeros out HR/inactivity/fall signals but raises tamper sensitivity.

---

## 4. Escalation Levels — State Machine

```mermaid
stateDiagram-v2
    [*] --> NONE
    NONE --> WARNING: 0.30 ≤ S < 0.55
    WARNING --> NONE: user cancel OR S decays
    WARNING --> SUSPICIOUS: S ≥ 0.55
    SUSPICIOUS --> WARNING: user cancel
    SUSPICIOUS --> CONFIRMED: S ≥ 0.80 OR user no-response 60s OR new high-weight event
    CONFIRMED --> ACKNOWLEDGED: protection team / guardian acks
    ACKNOWLEDGED --> RESOLVED: incident closed
    CONFIRMED --> RESOLVED: user cancels with PIN (overrides)
    RESOLVED --> [*]
```

A single `Incident` row tracks the full lifecycle. Each escalation transition creates an `IncidentEvent` for full auditability.

---

## 5. Event Flow Diagrams

### 5.1 Autonomous fall flow (happy path)

```mermaid
sequenceDiagram
    participant W as Wearable
    participant P as Phone (BLE relay)
    participant API as Backend API
    participant DET as Detection Engine
    participant Q as Event Queue
    participant ESC as Escalation Orchestrator
    participant G as Guardian
    participant U as User App

    W->>W: IMU detects free-fall + impact + stillness 8s
    W->>P: EdgeEvent FALL c=0.85
    P->>API: POST /telemetry/events
    API->>Q: enqueue FALL
    Q->>DET: score event
    DET->>DET: S = 0.45 → WARNING
    DET->>U: in-app prompt "Are you okay?" (60s)
    U--xDET: no response in 60s
    DET->>DET: re-score with no-response → S = 0.65 → SUSPICIOUS
    DET->>ESC: escalate SUSPICIOUS
    ESC->>G: pre-notify primary guardian (live map link)
    ESC->>U: full-screen alert + 30s cancel
    U--xESC: no cancel
    ESC->>ESC: escalate CONFIRMED
    ESC->>G: notify ALL guardians (push + SMS + call)
    ESC->>G: open live-tracking room
    G->>API: GET /incidents/{id} + subscribe tracking
```

### 5.2 Strap-cut flow

```mermaid
sequenceDiagram
    participant W as Wearable
    participant P as Phone
    participant ESC as Escalation Orchestrator
    participant G as Guardians

    W->>W: cap-level snap to 0 in <100ms
    W->>W: FSM → Tampered (no PIN window)
    W->>P: EdgeEvent TAMPER_CONFIRMED c=0.95
    P->>ESC: POST telemetry
    ESC->>ESC: TAMPER weight 0.55 + cut signature → S ≥ 0.80
    ESC->>ESC: escalate CONFIRMED (skip WARNING/SUSPICIOUS)
    ESC->>G: emergency push + SMS + live map
    ESC->>P: device-lost workflow (last-known location pinned)
```

### 5.3 Removal-without-PIN flow

```mermaid
sequenceDiagram
    participant W as Wearable
    participant U as User (on device)
    participant P as Phone
    participant ESC as Backend

    W->>W: strap opens slowly → AuthWindow
    W->>U: haptic + tone "enter PIN"
    U--xW: no PIN within 30s OR 3 wrong attempts
    W->>W: FSM → Tampered
    W->>P: EdgeEvent TAMPER_CONFIRMED reason=PIN_FAILED
    P->>ESC: forward
    ESC->>ESC: CONFIRMED workflow
```

### 5.4 Standalone-mode flow (no phone)

```mermaid
sequenceDiagram
    participant W as Wearable (LTE-M)
    participant API as Backend
    participant ESC as Escalation
    participant G as Guardian

    W->>W: FALL detected, phone BLE not present > 30s
    W->>W: power-up cellular radio
    W->>API: HTTPS POST /v1/telemetry/events (mTLS, device cert)
    API->>ESC: score
    ESC->>G: full CONFIRMED workflow
    W->>API: stream GPS every 10s on confirmed
    API->>G: live-tracking room
```

---

## 6. Backend Architecture Updates

### 6.1 New service modules

```
backend/src/
├── application/
│   ├── services/
│   │   ├── EmergencyService.ts          (existing, kept)
│   │   ├── detection/
│   │   │   ├── TelemetryIngestService.ts   # validates EdgeEvents, writes TSDB
│   │   │   ├── ScoringService.ts           # noisy-OR scorer + context lookup
│   │   │   ├── EscalationOrchestrator.ts   # FSM driver
│   │   │   ├── ContextProvider.ts          # geo, time-of-day, history
│   │   │   └── DetectorRegistry.ts         # pluggable signal weights
│   │   ├── tracking/
│   │   │   └── LiveTrackingService.ts      # guardian-subscribable rooms
│   │   └── device/
│   │       └── DeviceProvisioningService.ts # device cert + PIN bootstrap
│   ├── workers/
│   │   ├── scoringWorker.ts                # consumes event queue
│   │   └── escalationWorker.ts             # debounce, timers, retries
│   └── validators/
│       └── telemetry.schemas.ts            # Zod for EdgeEvent payloads
├── infrastructure/
│   ├── queue/
│   │   └── RedisStream.ts                  # event queue abstraction
│   ├── timeseries/
│   │   └── TimescaleClient.ts              # hypertable inserts
│   ├── notifications/
│   │   ├── FcmService.ts                   # (existing)
│   │   ├── SmsService.ts                   # Twilio fallback
│   │   └── VoiceCallService.ts             # Twilio voice for CONFIRMED
│   └── security/
│       └── DeviceAuth.ts                   # mTLS, device JWT, PIN hash verify
└── presentation/
    └── routes/
        ├── telemetry.routes.ts             # POST /telemetry/events (device or phone)
        ├── detection.routes.ts             # GET /incidents/:id/events, /score
        └── tracking.routes.ts              # subscribe / share live tracking
```

### 6.2 New REST endpoints

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/v1/telemetry/events` | Device JWT **or** User JWT | Ingest one or batch of EdgeEvents |
| GET | `/v1/incidents/:id/events` | User/Protection | Full event timeline for an incident |
| GET | `/v1/incidents/:id/score` | User/Protection | Latest score + contributing signals |
| POST | `/v1/incidents/:id/cancel` | User (with PIN) | User cancel (decays score) |
| POST | `/v1/devices/:id/placement` | User | Set body placement profile |
| POST | `/v1/devices/:id/pin` | User | Set/rotate strap-removal PIN |
| GET | `/v1/tracking/:userId/stream` | Guardian (if authorized) | Live geo stream (SSE) |
| POST | `/v1/tracking/share` | User | Issue short-lived guardian tracking token |

### 6.3 New Socket.IO events

| Event | Direction | Payload | Room |
|-------|-----------|---------|------|
| `telemetry:event` | client → server | EdgeEvent | n/a (auth-checked) |
| `detection:warning` | server → user | `{ incidentId, prompt }` | `user:{id}` |
| `detection:suspicious` | server → guardian | `{ incidentId, score, lastLoc }` | `guardian:{userId}` |
| `incident:confirmed` | server → all responders | full payload | `guardian:{userId}` + `role:PROTECTION_TEAM` |
| `tracking:position` | server → subscribers | `{ lat, lon, ts, acc }` | `tracking:{userId}` |
| `incident:resolved` | server → all | `{ incidentId, resolvedBy }` | rooms above |

### 6.4 Queue and storage choices

- **Event queue**: Redis Streams (V2.0) → Kafka (when > 50k events/min). Provides ordering per `userId`.
- **Telemetry storage**: TimescaleDB hypertable `telemetry_events` partitioned by day; raw 30 days, downsampled 1y.
- **Operational DB**: PostgreSQL + PostGIS (replaces SQLite for production).
- **Cache**: Redis for active incidents, user wear-state, recent scores (last 5 min sliding window).

### 6.5 Detection-engine internals

```mermaid
flowchart TB
    IN["Telemetry HTTP / Socket"] --> VAL[Validate + Auth]
    VAL --> WRITE[(Timescale insert)]
    VAL --> ENQ[[Redis Stream: telemetry.events]]
    ENQ --> WK1[scoringWorker]
    WK1 --> CTX[ContextProvider]
    CTX -->|geo, history, profile| WK1
    WK1 --> REG[DetectorRegistry weights]
    WK1 --> SC{Score}
    SC -->|S < 0.30| LOG[(log only)]
    SC -->|≥ 0.30| ESC[EscalationOrchestrator]
    ESC --> FSM{Level FSM}
    FSM --> NOTI[Notifications fan-out]
    FSM --> TRK[LiveTrackingService]
    FSM --> DB[(Incident + Events)]
```

---

## 7. Database Schema Updates

New Prisma models and changes to existing ones (Postgres for production; PostGIS used where noted).

```prisma
enum WearState {
  WORN
  IN_BAG
  REMOVED
  UNKNOWN
}

enum BodyPlacement {
  WRIST
  ARM
  ANKLE
  WAIST
}

enum EscalationLevel {
  NONE
  WARNING
  SUSPICIOUS
  CONFIRMED
  ACKNOWLEDGED
  RESOLVED
}

enum DetectorType {
  FALL
  HR_SPIKE
  INACTIVITY
  POSSIBLE_UNCONSCIOUS
  TAMPER_CONFIRMED
  STRAP_OPEN_UNAUTHORIZED
  DISTRESS_VOICE
  MANUAL_SOS
  ROUTE_DEVIATION
  GEO_RISK
  PHONE_OFFLINE
}

model Device {
  id              String         @id @default(uuid())
  userId          String
  deviceId        String         @unique
  name            String
  model           String?
  firmwareVer     String?
  hardwareRev     String?
  placement       BodyPlacement  @default(WRIST)
  pinHash         String?        // Argon2id of strap-removal PIN
  pinUpdatedAt    DateTime?
  publicKey       String?        // device pubkey for mTLS / signed events
  capabilities    Json?          // { hasCellular, hasGps, hasMic, ... }
  status          DeviceStatus   @default(UNPAIRED)
  batteryLevel    Int?
  lastSeenAt      DateTime?
  lastWearState   WearState      @default(UNKNOWN)
  pairedAt        DateTime?
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt

  user            User           @relation(fields: [userId], references: [id], onDelete: Cascade)
  telemetryEvents TelemetryEvent[]
  incidents       Incident[]

  @@index([userId])
}

model TelemetryEvent {
  id          String        @id @default(uuid())
  deviceId    String
  userId      String
  type        DetectorType
  confidence  Float
  features    Json
  wearState   WearState
  battery     Int?
  latitude    Float?
  longitude   Float?
  accuracy    Float?
  recordedAt  DateTime
  receivedAt  DateTime      @default(now())

  device      Device        @relation(fields: [deviceId], references: [id], onDelete: Cascade)
  incidentId  String?
  incident    Incident?     @relation(fields: [incidentId], references: [id])

  @@index([userId, recordedAt])
  @@index([incidentId])
  // In Postgres, also: convert to TimescaleDB hypertable on recordedAt
}

model Incident {
  id              String           @id @default(uuid())
  userId          String
  deviceId        String?
  type            IncidentType
  level           EscalationLevel  @default(WARNING)
  currentScore    Float            @default(0)
  peakScore       Float            @default(0)
  latitude        Float?
  longitude       Float?
  startedAt       DateTime         @default(now())
  confirmedAt     DateTime?
  acknowledgedAt  DateTime?
  acknowledgedBy  String?
  resolvedAt      DateTime?
  resolvedBy      String?
  cancelReason    String?

  user            User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  device          Device?          @relation(fields: [deviceId], references: [id])
  events          TelemetryEvent[]
  transitions     IncidentTransition[]

  @@index([userId, startedAt])
  @@index([level])
}

model IncidentTransition {
  id          String           @id @default(uuid())
  incidentId  String
  fromLevel   EscalationLevel
  toLevel     EscalationLevel
  reason      String
  scoreBefore Float
  scoreAfter  Float
  actorType   String           // SYSTEM | USER | GUARDIAN | PROTECTION
  actorId     String?
  createdAt   DateTime         @default(now())

  incident    Incident         @relation(fields: [incidentId], references: [id], onDelete: Cascade)
  @@index([incidentId])
}

model GuardianSubscription {
  id            String   @id @default(uuid())
  guardianId    String
  userId        String
  incidentId    String?
  expiresAt     DateTime
  tokenHash     String   @unique  // hash of short-lived sharing token
  createdAt     DateTime @default(now())

  @@index([userId])
  @@index([guardianId])
}

model DetectorProfile {
  id          String   @id @default(uuid())
  userId      String   @unique
  weights     Json     // overrides DetectorRegistry defaults
  thresholds  Json     // per-detector thresholds
  updatedAt   DateTime @updatedAt
}
```

Notable: the V1 `EmergencyIncident` and `TamperAlert` models are kept as **legacy views** during migration, and a one-time backfill writes them into `Incident` + `TelemetryEvent`.

---

## 8. Safety Failover Logic

The system must default to **escalating** when in doubt.

| Failure | Detection | Action |
|---------|-----------|--------|
| Wearable loses BLE to phone | Phone misses heartbeat > 60s | Phone reports `device:offline`; backend reduces tamper-related signal weight but keeps last-known wear-state |
| Phone loses internet | Backend stops receiving telemetry > 90s during active incident | Holds incident open; if already `SUSPICIOUS`, auto-escalates to `CONFIRMED` after 120s |
| Phone is dead, wearable is standalone | Wearable uses cellular | Direct telemetry continues; mobile-only features (in-app cancel) disabled — only **on-device PIN cancel** works |
| Wearable runs out of battery | Battery < 5% telemetry | Backend issues `device:low_battery` warning; if drops to 0 during `SUSPICIOUS`/`CONFIRMED`, freezes last incident state and notifies guardians ("device powered off — last known location pinned") |
| Backend Redis/queue down | Worker health check fails | API switches to **direct in-process scoring** (degraded mode, no horizontal scaling) and raises ops alert |
| Detection engine misbehaves | Scoring service errors out | Fail **open**: route the raw event to legacy `EmergencyService.reportTamper`/`triggerSos` based on `DetectorType` mapping |
| User cancels with wrong PIN 3× | Backend tracks attempts | Lock cancel for 5 min; auto-escalate one level |
| Wearable clock skew | `recordedAt` deviates from `receivedAt` > 60s | Backend trusts `receivedAt`; flags device for NTP resync |
| Guardian unreachable | Push undelivered + SMS undelivered | Escalate to **next guardian by priority**; after all guardians exhausted on `CONFIRMED`, call protection team voice line |

All transitions and failovers are recorded in `IncidentTransition` so post-mortem audits are deterministic.

---

## 9. Guardian Live-Tracking Workflow

```mermaid
sequenceDiagram
    participant ESC as Escalation Orchestrator
    participant API as Backend API
    participant DB as PostgreSQL
    participant WS as Socket.IO
    participant G as Guardian App
    participant U as User Device(s)

    ESC->>DB: create GuardianSubscription (token, expiresAt=2h)
    ESC->>G: push "Live track <name>" deep link w/ token
    G->>API: GET /tracking/share?token=...
    API->>API: validate token, expiry, scope
    API->>WS: join guardian socket to tracking:{userId}
    U->>WS: tracking:position every 5s (phone or wearable)
    WS->>G: tracking:position fan-out
    G->>API: POST /incidents/{id}/ack (optional)
    API->>ESC: mark ACKNOWLEDGED
    ESC->>WS: incident:acknowledged
```

Rules:

- Tracking tokens are **one-incident, short-lived (2h default)**, revocable.
- Guardian only sees position while incident is `SUSPICIOUS`/`CONFIRMED`/`ACKNOWLEDGED`; access ends on `RESOLVED`.
- Position resolution: 5s during `CONFIRMED`, 15s during `SUSPICIOUS`, 30s during `WARNING`.
- The user app shows a **"You are being live-tracked by <Guardian Name>"** banner — privacy transparency.

---

## 10. Future IoT Architecture (Standalone Wearable)

Goal: the wearable functions even without the user's phone.

### 10.1 Connectivity tiers

| Tier | Hardware | Use case |
|------|----------|----------|
| **Tier 0 — Companion only** | BLE only (current V2) | Phone present; cheapest device |
| **Tier 1 — Cellular fallback** | BLE + LTE-M / NB-IoT modem (e.g. nRF9160, Quectel BG95) | Phone present but dies / out of range |
| **Tier 2 — Fully standalone** | BLE + LTE-M + on-device GNSS + larger battery | Children, elderly, runners; no phone needed |

### 10.2 Standalone architecture changes

```mermaid
flowchart LR
    subgraph DEVICE["Wearable Tier 2"]
        FW["Firmware\n• Detection engine\n• Local queue (flash)"]
        MODEM["LTE-M Modem"]
        SIM["eSIM / iSIM"]
        GNSS["GNSS"]
        FW --> MODEM
        FW --> GNSS
    end
    subgraph CLOUD["Cloud / IoT Backend"]
        IOTHUB["IoT Hub\n(MQTT, mTLS)\nAWS IoT Core / Azure IoT Hub / EMQX"]
        DPS["Device Provisioning\n(certs, claim flow)"]
        OTA["OTA Update Service"]
        BRIDGE["Bridge → existing\nDetection Engine"]
    end

    DEVICE -- "MQTT/TLS\ntopics: telemetry, events, ota" --> IOTHUB
    IOTHUB --> BRIDGE
    BRIDGE --> CLOUD
    DPS -.bootstrap.-> DEVICE
    OTA -.firmware.-> DEVICE
```

Recommendations:

- **Protocol**: MQTT 3.1.1 / 5 over TLS, topics `safety/{deviceId}/events`, `safety/{deviceId}/telemetry`, `safety/{deviceId}/cmd`.
- **Identity**: Per-device X.509 certificate provisioned at manufacturing; rotated via OTA.
- **Provisioning**: Claim flow — first boot reaches DPS with a one-time code printed on box, gets long-lived cert.
- **OTA**: Signed dual-bank firmware updates with rollback. Verified by hardware root of trust.
- **Power**: Cellular only powered up on `SUSPICIOUS` or `CONFIRMED`, or every N hours for heartbeat; expect 5–14 day battery for Tier 2.
- **Data minimization**: Only send EdgeEvents and aggregated telemetry over cellular (cost). Raw IMU stays on-device.
- **Offline**: ring buffer of 24h events in flash; replayed on reconnect with original timestamps.
- **Roaming**: choose an LTE-M carrier with global roaming (e.g. 1NCE, Soracom, Twilio Super SIM).
- **Compliance**: GDPR (EU), India DPDP Act — telemetry minimization, opt-in for mic, data residency configurable.

### 10.3 Migration path

| Phase | Scope |
|-------|-------|
| **P0 (current)** | V1 backend + manual SOS only |
| **P1** | New schema migration, detection engine + Redis queue, scoring service, escalation FSM (still phone-tethered) |
| **P2** | Firmware FSM upgrade (wear-state, tamper, fall, HR spike, inactivity), placement profiles, PIN flow |
| **P3** | Guardian live-tracking app, multi-channel notifications (SMS, voice), adaptive false-positive learning |
| **P4** | LTE-M Tier 1 devices (BLE + cellular fallback), IoT Hub bridge |
| **P5** | Tier 2 fully-standalone devices, mic-based distress detection (opt-in), external 112/police integration |

### 10.4 Key architectural decisions to lock now (even before P4)

1. **Telemetry schema is device-agnostic.** Phone-relayed and direct-cellular events use the **same** `/v1/telemetry/events` contract, just different auth (User JWT vs Device cert/JWT). This is why standalone mode adds no new business logic.
2. **Confidence scoring lives only in the backend.** Devices emit raw EdgeEvents with per-detector confidence, never global emergency scores — keeps weight tuning centralized and updatable without OTA.
3. **All escalations flow through one orchestrator.** Manual SOS is just `MANUAL_SOS` with `confidence=1.0`. The legacy `triggerSos` endpoint becomes a thin adapter that posts a telemetry event.
4. **Failover always escalates, never silently drops.** Anything ambiguous is a `WARNING` at minimum.
5. **Per-user, per-device profile.** Placement, PIN, detector weights, and thresholds are all user-tunable through the app, stored in `DetectorProfile` and `Device.placement`, and hot-loaded by firmware via BLE/MQTT config.

---

## Appendix A — Example `EdgeEvent` payloads

**Fall**
```json
{
  "type": "FALL",
  "ts": 1716908412,
  "confidence": 0.86,
  "wearState": "worn",
  "placement": "wrist",
  "battery": 73,
  "features": {
    "freeFallMs": 340,
    "impactG": 4.2,
    "tiltDeg": 78,
    "postStillSec": 11,
    "preActivity": "walking"
  },
  "loc": { "lat": 28.6139, "lon": 77.209, "acc": 9 }
}
```

**Tamper (cut)**
```json
{
  "type": "TAMPER_CONFIRMED",
  "ts": 1716908430,
  "confidence": 0.97,
  "wearState": "removed",
  "features": {
    "capDeltaMs": 38,
    "reason": "CUT_SIGNATURE"
  }
}
```

**Possible unconsciousness**
```json
{
  "type": "POSSIBLE_UNCONSCIOUS",
  "ts": 1716908600,
  "confidence": 0.72,
  "wearState": "worn",
  "placement": "wrist",
  "features": {
    "stillnessSec": 90,
    "hrBpm": 39,
    "hrVarLow": true,
    "tiltDeg": 85
  }
}
```

## Appendix B — Recommended technology stack

| Layer | Choice | Why |
|-------|--------|-----|
| Backend runtime | Node.js 20 + TS (existing) | Keeps current codebase |
| DB | PostgreSQL 16 + PostGIS | Geo queries, mature |
| Timeseries | TimescaleDB extension | Co-located w/ Postgres |
| Queue | Redis Streams → Kafka (scale) | Low ops cost early, scales later |
| Realtime | Socket.IO (existing) | Already used by app |
| Notifications | FCM + APNs + Twilio (SMS + voice) | Multi-channel failover |
| IoT (P4+) | MQTT 5 / mTLS via EMQX or AWS IoT Core | Standards, scale, OTA built-in |
| Mobile | Expo SDK 54 (existing) | Already aligned |
| Firmware | Zephyr RTOS or ESP-IDF + TensorFlow Lite Micro | Edge ML for KWS/anomaly |
| Observability | OpenTelemetry → Grafana/Loki/Tempo | End-to-end traces incl. device events |
