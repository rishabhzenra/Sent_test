# Sentinel

Personal safety mobile application built with React Native (Expo) and Firebase. Covers phone-based authentication, one-tap SOS alerting with GPS capture, live location display, and incident reporting with optional photo evidence.

---

## Features

**Authentication** — Register with a mobile number, name, and password. Verification is done via a 6-digit OTP (static `123456` for this demo). Wrong OTP three times triggers a 60-second cooldown. Sessions persist across app restarts via AsyncStorage.

**SOS Alert** — Single tap from the home screen opens a confirmation modal. On confirm, the app captures GPS coordinates and writes the event to Firestore with a timestamp. Works even if location permission is denied — the event is saved without coordinates.

**Location** — Fetches real-time GPS position using `expo-location`. Displays latitude, longitude, altitude, and accuracy. Coordinates can be copied to clipboard.

**Incident Report** — Structured form with incident type (Theft, Fire, Medical Emergency, Accident, Harassment, Vandalism, Other), description, optional photo from camera or gallery, and auto-captured location. Submitted to Firestore; photo uploaded to Firebase Storage if available.

---

## Stack

| Layer | Choice |
|---|---|
| Framework | React Native + Expo SDK 54 |
| Routing | Expo Router v4 (file-based) |
| State | Zustand + AsyncStorage |
| Database | Firebase Firestore |
| Storage | Firebase Storage |
| Language | TypeScript |
| Location | expo-location |
| Image | expo-image-picker |

---

## Project Structure

```
Sentinel/
├── mobile/                        # React Native Expo application
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login.tsx          # Phone input → OTP
│   │   │   ├── register.tsx       # Phone + password + display name
│   │   │   └── otp.tsx            # 6-cell OTP entry, lockout logic
│   │   ├── (tabs)/
│   │   │   ├── index.tsx          # Home dashboard + SOS button
│   │   │   ├── explore.tsx        # GPS location screen
│   │   │   ├── settings.tsx       # Incident report form
│   │   │   └── profile.tsx        # Account details + sign out
│   │   ├── _layout.tsx            # Root stack, SafeAreaProvider
│   │   └── sos-modal.tsx          # SOS confirm → send → success modal
│   ├── services/
│   │   ├── firebase.ts            # Firestore + Storage init from env
│   │   ├── auth.service.ts        # Register, OTP verify, session management
│   │   ├── sos.service.ts         # Save and fetch SOS events
│   │   └── incident.service.ts    # Save incidents, upload images
│   ├── store/
│   │   └── auth.store.ts          # Zustand auth state
│   ├── hooks/
│   │   └── useLocation.ts         # expo-location wrapper
│   ├── components/
│   │   └── LogoMark.tsx           # Shared logo component
│   ├── constants/
│   │   ├── theme.ts               # Design tokens (colors, spacing, type)
│   │   └── env.ts                 # EXPO_PUBLIC_* env vars
│   └── .env.example               # Environment variable template
├── firebase/
│   ├── firestore.rules            # Firestore security rules
│   ├── storage.rules              # Storage security rules
│   └── firebase.json              # Firebase project config
└── README.md
```

---

## Setup

### 1. Firebase

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com)
2. Add a **Web App** (Expo uses the JS SDK regardless of platform)
3. Enable **Firestore Database** — start in test mode
4. Enable **Storage** — start in test mode
5. Copy the config values from Project Settings → Your Apps

Deploy Firestore rules:

```bash
npm install -g firebase-tools
firebase login
cd firebase
firebase use --add          # select your project
firebase deploy --only firestore:rules,storage
```

### 2. Environment

```bash
cd mobile
cp .env.example .env
```

Fill in `.env` with the values from Firebase:

```
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

### 3. Run

```bash
cd mobile
npm install
npx expo start
```

Scan the QR code with **Expo Go** (Android/iOS). Phone and machine must be on the same network. Use `t` in the terminal for tunnel mode if the local scan fails.

---

## Auth Flow

```
Register:  phone + password + name  →  OTP screen  →  home
Login:     phone                    →  OTP screen  →  home
```

OTP is static (`123456`) for this demo. In production this would be replaced with Firebase Phone Auth or an SMS gateway.

Passwords are base64-encoded before Firestore storage. This is intentionally lightweight for a demo and is not suitable for production — use bcrypt or Argon2 with a backend service for real deployments.

---

## Data Model

```
users/{phone}
  phone         string
  displayName   string
  passwordHash  string   — base64(password), demo only
  verified      boolean
  createdAt     ISO 8601 string

sos_events/{autoId}
  userId        string   — phone number
  latitude      number | null
  longitude     number | null
  timestamp     ISO 8601 string
  status        "active" | "resolved"
  createdAt     Firestore serverTimestamp

incidents/{autoId}
  userId        string
  type          string   — one of 7 predefined types
  description   string
  imageUrl      string | null
  latitude      number | null
  longitude     number | null
  createdAt     ISO 8601 string
  serverCreatedAt  Firestore serverTimestamp
```

---

## Build (Android APK)

```bash
npm install -g eas-cli
cd mobile
eas login
eas build:configure
eas build --platform android --profile preview
```

Expo's build servers produce a downloadable `.apk`. No local Android SDK required.

---

## Security Notes

- `.env` is gitignored. Never commit real credentials.
- Firestore rules use `if true` for MVP — not suitable for production. Rules should validate `request.auth` once proper auth tokens are in place.
- The static OTP (`123456`) and base64 password encoding are intentional demo shortcuts, documented here and in code comments.
- `seed.js` (local dev utility that pre-creates a test account) is gitignored and never committed.
