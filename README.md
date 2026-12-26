# LifePath MemoryTrails

**Every journey deserves more than a buried camera roll.**

LifePath MemoryTrails is a living travel scrapbook and interactive story map that turns photos, videos, voice memos, routes, and trip memories into cinematic chapters you can relive—and share with the people you love.

---

## The Story Behind LifePath MemoryTrails

### Why People Need It
Modern travel leaves memories scattered everywhere. Thousands of photos sit forgotten in phone galleries, hotel confirmations hide in email threads, voice notes stay buried in messaging apps, and the real feelings—the sound of rain outside a temple, the tiny street cafe you promised never to forget, the laughter of friends on a late-night train—fade faster than we expect.

People don't just need another cloud folder. They need **a place that remembers *how a place felt***, not just *when a file was saved*.

### How It Connects With People Emotionally
A trip is never only coordinates on a map. It is a chapter of who you were at that moment in your life:
- **Sensory memory**: Hearing your own voice memo recorded beside the ocean or hearing a friend's laugh immediately pulls you back into the room.
- **Time in motion**: Watching an animated trail glide from your graduation trip to your first solo adventure shows how far you've come—not just in kilometers, but in life.
- **Shared warmth**: Sending a scannable postcard or a live web viewer link lets parents, partners, and close friends step into your journey, flip through polaroids, and stamp heartfelt guestbook wishes onto the pages.
- **Intention over noise**: No algorithmic feeds or likes chasing—just quiet, personal keepsakes arranged like an heirloom book.

### How It's Connected to Me
I built LifePath MemoryTrails out of a simple realization: the memories that matter most to me aren't the polished highlights—they're the small detours, the friends who walked beside me, the moments I wanted to hold onto long after returning home. Whenever I looked back at old trips, I wished I had a single living canvas where places, stories, voices, travel companions, and budgets lived together gracefully instead of disappearing across half a dozen apps.

This project is my way of turning everyday journeys—solo trips, family milestones, relocations, and weekend escapes—into something tangible, warm, and lasting. It's a tool I wanted for myself, built with the hope that it helps you cherish the chapters of your own life just as deeply.

---

## Full App Walkthrough

1. **Journey Map & Animated Playback**
   - Interactive overview of your life chapters with animated flight, road, train, and stardust trails.
   - Play, pause, jump between milestones, and toggle favorites.
   - Mobile-friendly layout keeps the map unobstructed with playback controls cleanly positioned underneath.

2. **Story Timeline Trail**
   - Chronological feed of every chapter from your earliest milestone to your latest escape.
   - Filter by year or search by title, location, summary, or category.
   - Edit or delete any chapter directly from the timeline with an in-app confirmation modal.

3. **Cinematic Story Reels**
   - Full-screen visual story playback with smooth camera panning and chapter transition effects (`split`, `flip`, `warp`, `cloud`, `film`).
   - Step through memories effortlessly like a travel short film.

4. **Interactive Chapter Book (Scrapbook Detail View)**
   - Deep-dive editorial view of each chapter featuring a photo/video gallery, journal quote, full narrative, weather/step metadata, and mood sticker tags.
   - Tagged traveler chips showing everyone who shared the journey (plus invited friends).
   - Built-in audio memory player for recorded voice memos.
   - Read-only **Multi-Day Route Legs & Budget Tracker** with live currency conversion across all logged expenses.
   - Quick **Edit** and **Delete** controls right inside the chapter view.

5. **Add & Edit Life Chapter**
   - **Live Location Search & Map Preview**: Autocomplete powered by OpenStreetMap Nominatim (plus offline popular destination suggestions), live 4-decimal latitude/longitude sync, and an interactive zoomable map preview.
   - **Photo & Video Uploads**: Drag-and-drop local image/video uploads (JPG, PNG, WebP, GIF, MP4, WebM, MOV) or link verified `https://` media URLs (up to 20 items per chapter).
   - **Traveler Picker & Invitations**: Search friends already on LifePath to tag them immediately; if someone isn't on the app yet, send an invite via **WhatsApp**, **SMS**, **Email**, **X / Social**, or **Copy Link**.
   - **Voice Memo Recording**: Record directly from your browser microphone (`MediaRecorder`), monitor the live animated waveform and timer, replay instantly, re-record, or delete.
   - **Multi-Day Route Legs & Budget Tracker**: Log day-by-day route legs (flight, train, road, other) with total distance calculation, set a trip budget, add expenses in multiple currencies, and convert totals live between **USD, EUR, GBP, JPY, INR, BDT, CAD, and AUD**.
   - **Transition FX & Trail Styling**: Choose how each chapter animates on the map and in story reels.

6. **Share & Collaborative Web Companion**
   - Generate a **real scannable QR code** with a downloadable PNG and social sharing links (WhatsApp, X / Twitter, Facebook, Telegram, Email).
   - Instant working share actions for **WhatsApp**, **Messages (`sms:`)**, **Mail (`mailto:`)**, and a **Printable Air Mail Postcard** modal with an editable note and embedded QR code.
   - Manage privacy toggles (Public Web Viewer, Guest Wishes, Full-Res Downloads) and co-traveler access roles (`Owner`, `Editor`, `Photos only`, `Viewer`).

7. **Live Recipient Web Viewer**
   - Clean companion view where friends and family can explore your map, browse polaroids, leave hearts, and stamp wishes onto the guestbook—no app install required.

8. **Offline Mode & Travel Sync State**
   - Toggle offline travel mode while on the road, inspect queued photos/audio/pins, and sync changes cleanly when back online.

9. **Traveler Profile & Memory Vault**
   - Personal stats, badges, bio editor, one-click cloud backup sync, and local JSON vault export.

10. **Google Sign-In & Guest Preview**
    - Secure authentication via Firebase Auth (Google Sign-In popup flow) with full Firestore cloud persistence when signed in, plus an instant guest preview mode to explore before signing in.

---

## Tech Stack

- **Frontend Framework**: React 19, TypeScript, Vite 8
- **Styling & Typography**: Tailwind CSS v4, Plus Jakarta Sans & Lora, Material Symbols Outlined, Lucide React
- **Authentication & Cloud Database**: Firebase Authentication (Google Sign-In) & Cloud Firestore (with strict security rules)
- **Maps & Geocoding**: OpenStreetMap Nominatim search API & sandboxed OpenStreetMap embed iframe (with offline fallback list)
- **Media & Audio**: Browser `MediaRecorder` / `getUserMedia` API, HTML5 `<audio>` / `<video>` playback, client-side MIME & size validation
- **QR Code Generation**: `qrcode` (PNG data URL rendering and direct download)
- **Runtime & Package Management**: Node.js / npm / Bun
- **Security Tooling**: `@firebase/eslint-plugin-security-rules`, ESLint, `bun audit`, shared URL/slug validation utilities (`src/utils/urlSafety.ts`)

---

## Project Structure

```text
├── src/
│   ├── components/       # Reusable UI (Map preview, Media, QR code, Voice recorder, Route & Budget, Traveler picker, Modals)
│   ├── context/          # AuthContext (Firebase Auth readiness & user profile sync)
│   ├── data/             # Starter preview chapters, assets, and seed data
│   ├── screens/          # App screens (Map, Timeline, Reels, Chapter Book, Add/Edit, Share, Web Viewer, Offline, Vault, Auth)
│   ├── services/         # Firestore CRUD & sanitization layer
│   ├── utils/            # Geocoding, currency conversion, and URL/slug safety helpers
│   ├── firebase.ts       # Firebase app, auth, and Firestore initialization
│   ├── types.ts          # Shared TypeScript interfaces
│   └── App.tsx           # Root state, navigation, and screen wiring
├── firestore.rules       # Production Firestore security rules
├── firebase-blueprint.json
├── firebase-applet-config.example.json
├── .env.example
└── index.html
```

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables & Firebase**
   - Copy `.env.example` to `.env` and fill in your values.
   - Copy `firebase-applet-config.example.json` to `firebase-applet-config.json` and fill in your own Firebase web app configuration.
   - *(Both `.env` and `firebase-applet-config.json` are excluded from Git via `.gitignore` so personal configs never get committed.)*

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Type-check and build for production**
   ```bash
   npm run lint
   npm run build
   ```

5. **Validate Firestore security rules**
   ```bash
   npx eslint firestore.rules
   ```

---

## Security & Privacy Highlights

- **Strict Database Rules**: Default-deny Firestore rules enforce verified sign-in for writes, owner-only access on private profiles/chapters/sync queues, immutable ownership and timestamps, bounded array/string lengths, and auth-token email matching on profile creation.
- **No Exposed Secrets**: Private keys and local Firebase config files are excluded via `.gitignore`, with clean `.example` templates provided.
- **Safe Media & Link Handling**: All dynamic image, video, audio, and database URLs are parsed and restricted to safe `https:` (or local in-session `blob:`) schemes, blocking executable URIs and embedded credentials.
- **Upload Guardrails**: Explicit image/video MIME allowlists (excluding SVG), file size caps, and a 20-item cap per chapter.
- **Privacy-Safe Logging**: Firestore error logs omit personal email addresses.

> Before deploying publicly, review `firestore.rules` and restrict your Firebase browser API key to your approved domains in the Google Cloud Console.

---

## Turning the Web Build into an Android APK

This project builds as a responsive web app (`dist/`). To package it as an installable Android APK locally:

1. Sync this repository to your machine.
2. Add Capacitor (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`) and point `webDir` to `dist`.
3. Run `npm run build && npx cap sync android && npx cap open android`.
4. Build a signed APK or App Bundle inside Android Studio.
