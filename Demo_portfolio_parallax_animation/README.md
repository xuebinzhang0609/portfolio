# Cinematic Parallax & Animation Portfolio Demo

Design-first portfolio demo with **GSAP ScrollTrigger**, **Framer Motion**, **Three.js / React Three Fiber**, and **Lenis** smooth scroll.

## Stack

| Library | Role |
|---------|------|
| **GSAP + ScrollTrigger** | Parallax layers, pinned About, horizontal Projects gallery |
| **Framer Motion** | Hero entrance, scroll reveals, service cards, contact form |
| **Three.js + R3F** | Floating AI word cloud in hero (`AIWordField`) |
| **Lenis** | Physics-based smooth scroll synced with GSAP |

## Quick start

```bash
cd Demo_portfolio_parallax_animation
npm install
npm run dev
```

Opens at **http://localhost:5174**

Production build:

```bash
npm run build
npm run preview
```

## Bug fixes (v2)

- **Projects:** Card tops no longer clipped — pin container uses `overflow: visible`, cards centered vertically, reduced image parallax range
- **Services:** Section always visible — removed broken `clip-path` reveal; cards animate in via Framer Motion `whileInView`

## Motion documentation

See **[MOTION_FEATURES.md](./MOTION_FEATURES.md)** for full effect breakdown and client meeting script.

## Structure

```
Demo_portfolio_parallax_animation/
├── index.html
├── package.json
├── public/              ← images
└── src/
    ├── App.tsx
    ├── components/      ← Navbar, ScrollProgress, AIWordField, Reveal
    ├── sections/        ← Hero, About, Skills, Projects, Services…
    ├── hooks/           ← useLenisGsap
    ├── data/            ← portfolio content
    └── styles/
```

## Client meeting highlights

1. **Hero** — WebGL AI word cloud + multi-layer parallax + Framer Motion tilt
2. **About** — GSAP pinned storytelling
3. **Projects** — Horizontal scroll gallery (vertical scroll → horizontal cards)
4. **Services** — Staggered Framer Motion card reveals
5. **Global** — Lenis smooth scroll + GSAP progress bar
