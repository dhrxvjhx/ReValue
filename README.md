<div align="center">

# ♻️ ReValue

**Turn household waste into rewards.**

[![Live](https://img.shields.io/badge/Live-re--value.vercel.app-22C55E?style=flat-square&logo=vercel&logoColor=white)](https://re-value.vercel.app)
![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![Tailwind](https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=flat-square&logo=framer&logoColor=white)

</div>

ReValue connects people who have recyclable waste with collection agents. Users log waste and book a pickup, agents collect it, and users earn points they can redeem for rewards. Admins oversee the whole flow.

It was built as the Software Engineering and Project Management (SEPM) course project at SRMIST.

## Features

**Users**
- Submit waste with photos and schedule a pickup slot
- Track each pickup on a live timeline
- Earn points, climb the leaderboard, and redeem rewards
- In-app notifications with sound, plus recycling tips

**Agents**
- A dashboard of assigned pickups
- Pickup history and an earnings breakdown

**Admins**
- A platform overview with charts (Recharts)
- Pickup management and user and role administration

**Under the hood**
- Role-based access control with protected and role-gated routes for users, agents, and admins
- Firestore services for pickups, rewards, notifications, and image storage
- A gamification config that drives point values and tiers
- A glassmorphism design system with dark mode, skeleton loaders, and empty states

## Tech

React 19 · Vite 7 · React Router 7 · Tailwind CSS · Framer Motion · Firebase Auth, Firestore, Storage, and Functions · Recharts · Vercel

## Run locally

```bash
git clone https://github.com/dhrxvjhx/ReValue.git
cd ReValue
npm install
npm run dev
```

You'll need your own Firebase project. Put its config in `src/firebase/firebase.js` (or a `.env` file).

## Project structure

```
src/
├── pages/        # User, agent and admin screens
├── components/   # Layout, navigation, timeline, UI kit
├── firebase/     # Firestore / storage / notification services
├── routes/       # Protected + role-based routing
├── context/      # Auth context
└── config/       # Gamification rules
```
