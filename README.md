# $les — Producer Website

> Electronic & House music producer site with retro arcade aesthetic.

## Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 14 (App Router) + Tailwind CSS |
| Backend | FastAPI (Python) |
| Audio | Wavesurfer.js |
| Payments | Stripe |
| Storage | AWS S3 (audio files) |
| Database | PostgreSQL + Supabase |
| Hosting | Vercel (frontend) · Railway (backend) |

## Pages

- `/` — Home: hero, featured track player, arcade runner mini-game
- `/music` — Releases grid with filters
- `/store` — Album store powered by Stripe
- `/early-access` — Gated sneak peeks (auth required)
- `/about` — Bio + gear setup
- `/contact` — Contact form + social links

## Features

- **Theme switcher** — Admin-controlled color palette (green, red, blue, + more)
- **Arcade runner** — 60-second Canvas-based mini-game (JS)
- **GBA controller UI** — D-pad & buttons wired to game controls
- **Waveform player** — Wavesurfer.js audio player
- **Early access gate** — Protected routes via FastAPI JWT auth
- **Stripe store** — Buy & download albums

## Wireframes

All design wireframes live in `/wireframes`. Reference these before modifying layout or components.

| File | Description |
|---|---|
| `wireframes/01-site-layout.html` | Full 6-page site structure overview |
| `wireframes/02-homepage.html` | Home page mockup (hero, player, arcade, GBA controls) |

## Getting Started

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Backend (FastAPI) — from /backend
pip install -r requirements.txt
uvicorn main:app --reload
```

## Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_STRIPE_KEY=pk_test_...
AWS_S3_BUCKET=sles-audio
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=your_key
```

## Project Structure

```
sles-website/
├── wireframes/             ← Design wireframes (start here)
│   ├── 01-site-layout.html
│   └── 02-homepage.html
├── README.md
├── src/
│   ├── app/
│   │   ├── page.tsx        ← Home page
│   │   ├── layout.tsx      ← Root layout
│   │   ├── music/
│   │   ├── store/
│   │   ├── early-access/
│   │   ├── about/
│   │   └── contact/
│   ├── components/
│   │   ├── layout/         ← Navbar, Footer
│   │   ├── ui/             ← Reusable UI components
│   │   └── game/           ← Arcade runner + GBA controller
│   ├── lib/                ← Utilities, API calls, auth
│   └── styles/             ← Global CSS, theme variables
├── public/
│   └── fonts/
├── backend/                ← FastAPI Python backend
│   ├── main.py
│   ├── routes/
│   └── requirements.txt
├── package.json
├── tailwind.config.ts
└── next.config.ts
```
