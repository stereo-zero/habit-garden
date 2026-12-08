# 🌱 Habit Garden — Android + Web App

> **Grow better habits. Earn rewards. Build your own little garden.**

🌐 **Live Web App (GitHub Pages)**: **https://stereo-zero.github.io/habit-garden/**

Habit Garden is a cross-platform habit tracker built from a single shared **React Native + Expo + Expo Router** codebase targeting both **Android** and **Responsive Web**, featuring an interactive **3D Cozy Floating Garden Island** (Three.js WebGL) and **2.5D Isometric View**.

---

## ✨ Features

- **Adaptive Platform Layouts**:
  - **Web / Desktop**: Dark Forest left sidebar, top status bar, multi-column dashboard, and visible keyboard focus rings.
  - **Android / Mobile**: One-hand bottom navigation bar, stacked touch-friendly cards, and comfortable 48px+ touch targets.
- **Complete Habit Management**: Create, edit (preserving check-in history), archive/restore, filter by 6 life categories (`Health`, `Fitness`, `Learning`, `Reading`, `Mindfulness`, `Personal`), set difficulty (`Easy +10 XP`, `Medium +20 XP`, `Hard +30 XP`), and pick Daily or Weekday schedules.
- **Duplicate-Reward Protection**: Consistent `YYYY-MM-DD` local date keys ensure a habit only grants XP once per scheduled day.
- **Interactive 3D & 2.5D Cozy Garden**:
  - Real-time Three.js 3D floating island with drag-to-orbit, scroll-to-zoom, 3 lighting moods (**Sunlit Day**, **Golden Dusk**, **Firefly Night**), swaying trees/flowers, glowing lanterns, and 5×5 click-to-plant customization.
  - Instant 2.5D Cozy Isometric SVG mode for native mobile & reduced-motion accessibility.
- **Levels, Achievements & Supportive Streaks**: 10 Gardener ranks up to *Master Gardener*, 8 milestone badges, and non-punishing streak encouragement.
- **Rich Statistics**: Daily %, 7-day completion & XP bar chart, 28-day garden consistency heatmap, and 14-day per-habit completion timelines.
- **Local Persistence, JSON Backup & 1-Click Demo Mode**: Saves automatically via `AsyncStorage` (Android) and `localStorage` (Web), with JSON export/restore, confirmation-protected reset, and a 1-click **28-Day Demo Garden** loader.

---

## 🚀 Quick Start

### 1. Run on Web Browser
```powershell
cd C:\Users\anfas\.gemini\antigravity\scratch\habit-garden
npm.cmd run web
```
Then open **http://localhost:8081** in your browser.

### 2. Run on Android Phone (via Expo Go) or Emulator
```powershell
cd C:\Users\anfas\.gemini\antigravity\scratch\habit-garden
npm.cmd start
```
Scan the QR code in the terminal using the **Expo Go** app on your Android phone (connected to the same Wi-Fi), or press `a` if you have an Android Studio emulator open.

---

## 📁 Project Structure

```text
habit-garden/
├── app/                  # Expo Router screens (_layout, Dashboard, Habits, Garden, Achievements, Statistics, Settings)
├── components/           # Reusable UI Design System + 3D/2.5D Garden Scene + Modals
├── features/             # Central GardenContext game engine & 28-day Demo generator
├── services/             # Cross-platform AsyncStorage / Browser localStorage adapter
├── constants/            # Brand colours, light/dark themes, XP thresholds, items & achievements
└── utils/                # Local YYYY-MM-DD date helpers, level & streak calculators, analytics
```
