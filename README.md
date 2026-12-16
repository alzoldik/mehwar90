<div align="center">

<img src="public/pwa-192x192.png" width="96" alt="Mehwar 90 logo" />

# Mehwar 90 · مِحور 90

**A daily operating system for a 90-day self-transformation challenge.**

Faith · Fitness · Career learning · Sleep & discipline, all in one Arabic-first, offline-ready PWA.

[**Live demo →**](https://alzoldik.github.io/mehwar90/)

![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%2B%20Firestore-ffca28?logo=firebase&logoColor=black)
![PWA](https://img.shields.io/badge/PWA-installable-5a0fc8)

<img src="docs/screenshots/desktop-today.png" alt="Mehwar 90 — Today dashboard" width="900" />

</div>

---

## Why Mehwar 90?

Most habit trackers treat your life as a flat to-do list. Ambitious people, especially young professionals in the Arab world juggling a full-time job, the gym, their faith, and upskilling, don't fail because they lack goals. They fail because:

- **Everything competes for the same hours**, and there's no system that blends prayer times, work hours, workouts, and study into a single realistic day.
- **One bad day breaks the streak**, and an "all or nothing" mindset turns a slip into quitting.
- **Generic apps ignore context.** They aren't Arabic-first, don't know prayer times, and don't respect a spiritual routine.

**Mehwar 90** ("The 90 Axis") solves this by turning a 90-day challenge into a guided, phase-based operating system. It tells you *what to do right now*, adapts targets on hard days instead of punishing you, and shows real progress across six life pillars.

### Business value

| For the user | For the product |
|---|---|
| One daily plan that combines prayers, work, gym, nutrition, study and sleep | A focused niche: Arabic-speaking self-improvers, a market that generic Western habit apps underserve |
| A "minimum day" mode and a *never miss twice* recovery rule keep streaks going through real life | Retention built into the product: 90-day commitment, streaks, phases and weekly reviews |
| Measurable progress: streaks, a 90-day heatmap and a six-pillar balance radar | Data model ready for premium tiers (coaching, AI insights, cohorts and challenges with friends) |
| Works offline and installs like a native app (PWA) | Serverless stack (Firebase + static hosting) with near-zero running cost |

---

## Features

### 🗓️ Today: your daily command center
A live timeline of the day's "stations" (prayers, gym, meals, study, sleep) with a completion ring, pillar streaks, and two adaptive modes: **Gym day** and **Pressure day / minimum**, which lowers targets so you still win the day. It also has a **Work focus mode** that checks in during work hours ("Do you have a task right now?"), tracks task estimates against actual time, and suggests a 25-minute study block when work is quiet.

### 🕌 Spiritual: heart and tongue
- Five daily prayers with **dynamic prayer times** (city or GPS, via the AlAdhan API), mosque badges and a 3-minute post-prayer adhkar card
- **Quran wird tracker** whose target ramps up by phase (2 → 3 → 5 pages/day)
- Morning and evening adhkar checklists, plus an evening character review (tongue control, relationships)

### 🏋️ Gym & Nutrition: lean bulk without complexity
- 4-day split (Upper A/B, Lower A/B) with **progressive-overload logging**: previous weight, suggested +2.5 kg increments
- Weight tracking with a moving average and progress since day one
- A simple meal checklist (no calorie counting) and a water counter

### 🎓 Study Hub: one career track for 90 days
- A single focused learning track (for example *System Design & Backend mastery*) split into weekly milestones and micro-tasks
- Built-in **focus timer** (20 / 30 / 45-minute sessions) and weekly study-hours stats

### 📊 Analytics: the harvest
- **90-day heatmap** (complete / pressure day / upcoming) grouped by the three phases
- **Six-pillar balance radar**: spirituality, gym, nutrition, study, sleep, clean habits
- Friday weekly summary and a **Weekly Recharge** planner for intentional rest

### 🆘 Urge Rescue: the 3-minute save
A one-tap emergency button for moments of craving (for example quitting smoking). It shows your earned streak ("89 days of steadiness"), guides a box-breathing exercise, offers instant alternatives, and logs each win.

### ⚙️ Settings & Sync
- Optional **Google sign-in with Firebase sync** across phone and laptop; works fully offline with LocalStorage without it
- Work hours, check-in interval, wake/sleep alarms, gym days and challenge day
- JSON export/import backups, light/dark theme, and installation as a PWA
- Onboarding wizard that lets you **carry over previous progress** instead of starting from zero

---

## The 90-day structure

| Phase | Days | Focus |
|---|---|---|
| **1 · Stabilize** | 1–30 | Build the daily rhythm without burnout: short adhkar, 2 Quran pages, 30 min study |
| **2 · Raise quality** | 31–60 | Deeper focus, heavier lifts, more mosque prayers |
| **3 · Harvest & mastery** | 61–90 | Peak performance, ship the study project, full transformation review |

---

## Screenshots

| Spiritual | Gym & Nutrition |
|---|---|
| ![Spiritual](docs/screenshots/desktop-spiritual.png) | ![Gym](docs/screenshots/desktop-gym.png) |
| **Study Hub** | **Analytics** |
| ![Study](docs/screenshots/desktop-study.png) | ![Analytics](docs/screenshots/desktop-analytics.png) |
| **Urge Rescue** | **Settings** |
| ![Urge Rescue](docs/screenshots/desktop-urge-rescue.png) | ![Settings](docs/screenshots/desktop-settings.png) |
| **Onboarding** | |
| ![Onboarding](docs/screenshots/desktop-onboarding.png) | |

### Mobile

<p align="center">
  <img src="docs/screenshots/mobile-today.png" width="200" alt="Mobile — Today" />
  <img src="docs/screenshots/mobile-spiritual.png" width="200" alt="Mobile — Spiritual" />
  <img src="docs/screenshots/mobile-gym.png" width="200" alt="Mobile — Gym" />
  <img src="docs/screenshots/mobile-analytics.png" width="200" alt="Mobile — Analytics" />
</p>

---

## Tech stack

- **React 19 + TypeScript**, built with **Vite 8**
- **Tailwind CSS 4** for an RTL, dark-first design system, with **lucide-react** icons
- **Firebase Auth (Google) + Cloud Firestore** for optional cloud sync, protected by strict, tested [security rules](firestore.rules) ([spec](security_spec.md))
- **vite-plugin-pwa / Workbox** for offline support and installability
- **AlAdhan API** for location-based prayer times
- Web Notifications + Web Audio for gentle reminders, and `.ics` export for meetings

## Getting started

```bash
git clone https://github.com/alzoldik/mehwar90.git
cd mehwar90
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm run lint       # type-check
npm run build      # production build → dist/
npm run preview    # serve the production build
```

The app starts with demo data, so you can explore every screen right away. Use **"Set up my challenge"** (إعداد تحديّ الخاص) to start your own.

## Deployment

The app is hosted on **GitHub Pages** from the `gh-pages` branch. To publish a new version:

```bash
npm run deploy
```

This builds with `VITE_BASE_PATH=/mehwar90/` so the app works under the repository sub-path, then pushes `dist/` to `gh-pages`.

> **Note:** Google sign-in only works on domains listed under *Authorized domains* in the Firebase console. Add `alzoldik.github.io` there to enable cloud sync on the live demo. Without it, the app runs fully on local storage.

## Project structure

```
src/
├── App.tsx               # App shell, navigation, state orchestration
├── components/           # Today, Spiritual, Gym, Study, Analytics, Settings, modals
├── data/defaults.ts      # Demo state & fresh-challenge factory
├── services/             # Firestore sync layer
├── utils/                # Behavioral engine (phases, streaks), prayer times, notifications
└── types/mehwar.ts       # Domain model
```
