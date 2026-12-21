<div align="center">

# ReValue

**Your waste, revalued.**

Book a recycling pickup on campus. Turn every kilogram into rewards.

[![Live](https://img.shields.io/badge/Live-re--value.vercel.app-4d6245?style=flat-square&logo=vercel&logoColor=white)](https://re-value.vercel.app)
![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite_7-646CFF?style=flat-square&logo=vite&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![Tailwind](https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=flat-square&logo=pwa&logoColor=white)

</div>

## Demo

<!-- On github.com: edit this file and drag revalue-launch-web-music.mp4 onto this line to embed the video player. -->

https://github.com/user-attachments/assets/08fdc3b6-8cae-4a45-98e2-9abc54391e0b

▶️ [Watch the launch video on YouTube](https://youtu.be/fAMK-AXu2qc)

## What it does

ReValue connects students who have recyclable waste with campus pickup agents. A student books a pickup, an agent collects and weighs it at the door, and the student earns **RePoints** for the verified weight. Admins assign pickups and watch the programme.

Rewards come from weight an agent has verified, not from what a user claims.

Every pickup moves through the same three states, and all three roles work on that one record:

```
requested (pending)  →  assigned  →  completed
   student books        admin assigns   agent weighs + attaches photo
```

## Features

**Students**
- Book a pickup in steps: waste types and estimated weight, time slot, then a review, with checks that catch booking mistakes
- Track each pickup on a live timeline
- Earn 10 RePoints per verified kg and redeem them for rewards, sent to your email
- Level up with XP, unlock badges and climb the leaderboard
- Referral bonus: +50 RePoints for the referrer, +20 for the new student
- Notifications, recycling tips and light or dark theme that follows the device

**Agents**
- A list of assigned pickups with the address and waste details
- Record actual weights and a proof photo to complete a pickup
- Pickup history and earnings (₹0.5 per point verified)

**Admins**
- Platform overview: recycled weight, active agents, live pickups and points issued
- Assign waiting pickups to agents
- View every pickup and its status
- A rewards-to-send list of redemptions waiting to be fulfilled

**Under the hood**
- Role-based routes for students, agents and admins, backed by Firestore security rules that guard points, rewards and pickup status
- Eco-Modern design system (see `DESIGN.md`) with shared UI components
- Installable PWA with app icons and offline-ready shell
- Pages load on demand to keep the first load small
- Unit tests for points and formatting logic (`npm test`)

## Tech

React 19 · Vite 7 · React Router 7 · Tailwind CSS · Firebase Auth and Firestore · Cloudinary (proof photos) · vite-plugin-pwa · Vercel

## Run locally

```bash
git clone https://github.com/dhrxvjhx/ReValue.git
cd ReValue
npm install
npm run dev
```

Create a `.env.local` file with your own Firebase and Cloudinary settings:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_CLOUDINARY_CLOUD_NAME=
VITE_CLOUDINARY_UPLOAD_PRESET=
```

Deploy the security rules to your Firebase project:

```bash
firebase deploy --only firestore:rules
```

New accounts start as students. To make an agent or admin, set `role` to `agent` or `admin` on that user's document in Firestore.

## Project structure

```
src/
├── pages/        # Student, agent and admin screens
├── components/   # App shell, navigation, booking steps, timeline
│   └── ui/       # Shared components: Button, Card, Chip, Dialog, Stat…
├── firebase/     # Pickup, reward, notification and image services
├── routes/       # Login and role-gated routing
├── context/      # Auth context
└── config/       # Points, levels and badges, theme, waste types
firestore.rules   # Security rules
DESIGN.md         # Design system
PRODUCT.md        # Product context
```

## About

Built by [Dhruv Jha](https://github.com/dhrxvjhx) as the Software Engineering and Project Management (SEPM) course project at SRMIST.
