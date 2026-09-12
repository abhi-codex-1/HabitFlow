# HabitFlow — Consistency & Daily Wellness Tracker

A modern, responsive habit and daily fitness tracker built with React 19, TypeScript, Tailwind CSS, and Firebase Firestore.

## Features

- **Daily Track**: Log your daily diet, wellness, morning routine, and structured workout schedules (Full Body, Run, Abs, Active Recovery).
- **Interactive Heatmap**: 52-week GitHub-style activity contribution calendar with smart score percentages and hover/tap tooltips.
- **Habit Streaks & Progress**: Track daily and weekly consistency with streak counters.
- **Mobile-First Experience**: Native app-like bottom navigation, 48px touch targets, quick day switchers, and safe-area support.
- **Offline & Demo Mode**: Works seamlessly in demo mode with localStorage fallback when Firebase credentials are not provided.
- **Dark & Light Mode**: Curated color palette with smooth theme transitions.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS
- **Backend / Database**: Firebase Authentication & Cloud Firestore (with mockStore fallback)

## Getting Started

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd HabitTracker
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Fill in your Firebase credentials in `.env` (optional — app will run in Demo Mode if left empty):
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Run Development Server
```bash
npm run dev
```

### 5. Build for Production
```bash
npm run build
```

## Security & Privacy
- All API keys are loaded via environment variables (`.env`) and are ignored by `.gitignore`.
- Firestore security rules ensure that users can only read and write their own documents.
