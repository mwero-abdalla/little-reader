# 📚 Little Reader Ecosystem

Little Reader is a professional, offline-first educational platform designed for schools, NGOs, and home learning. It features a synchronized mobile-to-cloud pipeline, providing literacy tools to students in remote regions while offering high-level oversight to institutional administrators.

## 🚀 Key Features

- **Offline-First Mobile App:** Robust React Native/Expo app using an Outbox-Queue pattern with SQLite for zero-latency offline learning.
- **Hierarchical Oversight:** Multi-tenant web dashboard for Teachers (class analytics) and NGOs (global institutional reporting).
- **Gamified Literacy Journey:** Interactive Phonics curriculum, Story Reader, XP points, and digital Achievement Badges.
- **Bidirectional Handshake:** Automatic background synchronization of student progress, class rosters, and institutional settings.

---

## 🛠️ Tech Stack

- **Mobile:** React Native, Expo, SQLite, AsyncStorage.
- **Backend:** Next.js (App Router), Mongoose/MongoDB, JWT (Jose), TailwindCSS.
- **Architecture:** Canonical UIDs (Client-generated) to ensure collision-free offline operations.

---

## 🚦 Getting Started

### 1. Server Setup (Backend)
Navigate to the `server` directory:
```bash
cd server
npm install
```

Create a `.env` file based on `.env.example`:
```bash
MONGODB_URI="your_mongodb_atlas_connection_string"
JWT_SECRET="a_very_long_secure_random_string"
NEXTAUTH_URL="http://localhost:3000"
```

Seed the database with sample NGO and Teacher data:
```bash
npm run seed
```

Start the development server:
```bash
npm run dev
```

### 2. Mobile App Setup (Client)
Navigate to the root directory:
```bash
npm install
```

Update the `SYNC_URL` in `src/shared/services/SyncService.ts` to point to your server IP (or use `localhost` for emulator):
```typescript
const SYNC_URL = 'http://YOUR_LOCAL_IP:3000/api/v1/sync';
```

Start the app:
```bash
npx expo start
```

---

## 🏗️ System Architecture

### Outbox-Queue Sync Pattern
All mutations on the mobile app are recorded in a local SQLite `outbox` table. A background service periodically "handshakes" with the server:
1. **Push:** Uploads pending items from the outbox.
2. **Pull:** Fetches "Deltas" (records modified since the last sync).
3. **Merge:** Intelligently merges deltas into the local SQLite store using `INSERT OR REPLACE`.

### Data Hierarchy
- **NGO:** Oversees multiple schools/teachers.
- **Teacher:** Manages classes and student enrollment.
- **Student (Kid):** Learner identity linked to supervisors via `KidLink`.

---

## 📄 License
This project is part of a professional educational initiative. Contact the maintainers for licensing details.
