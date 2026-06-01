# Motion Features Documentation

Cinematic parallax and animation reference for **Demo_portfolio_parallax_animation**.

**Stack (v2):** React · Vite · **GSAP ScrollTrigger** · **Framer Motion** · **Three.js / React Three Fiber** · **Lenis**

**Run:** `npm install && npm run dev` → http://localhost:5174

---

## Overview

This demo uses scroll position as a **continuous timeline** — animations are scrub-linked to scroll rather than firing as one-off triggers. That produces a controlled, cinematic feel suitable for company websites, portfolios, and landing pages.

```mermaid
flowchart LR
  Scroll[User scroll / wheel] --> Lenis[Lenis smooth scroll]
  Lenis --> ST[ScrollTrigger update]
  ST --> Parallax[Layer parallax]
  ST --> Pin[Pinned sections]
  ST --> Horizontal[Horizontal gallery]
  ST --> Reveal[Clip-path reveals]
  ST --> Progress[Progress bar]
```

---

## Global Systems

### 1. Smooth scroll (Lenis)

| Property | Value |
|----------|-------|
| **File** | `js/init.js` |
| **Lerp** | `0.08` — low value = smoother, more “weighted” scroll |
| **Wheel multiplier** | `0.9` |

Lenis replaces native scroll with physics-based interpolation. Scroll feels fluid instead of stepped.

**GSAP sync:**

```javascript
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
```

This keeps Lenis and ScrollTrigger on the same animation frame, avoiding jitter between scroll position and parallax transforms.

### 2. Smooth anchor navigation

| Property | Value |
|----------|-------|
| **File** | `js/init.js` |
| **Duration** | `1.4s` |
| **Offset** | `-70px` (clears fixed navbar) |

All `a[href^="#"]` links use `lenis.scrollTo()` instead of native jump scrolling.

### 3. Scroll progress bar

| Property | Value |
|----------|-------|
| **File** | `js/ui.js` |
| **Element** | `#scrollProgress` |
| **Scrub** | `0.3` |

A 2px gold-to-cyan gradient bar at the top of the viewport fills from 0% to 100% width as the user scrolls the full page.

### 4. Navbar state

| Property | Value |
|----------|-------|
| **File** | `js/ui.js` |
| **Trigger** | Scroll past 80px |

Adds `.is-scrolled` class → backdrop blur, semi-transparent background, bottom border.

### 5. Active section highlighting

| Property | Value |
|----------|-------|
| **File** | `js/ui.js` |

Nav links receive `.is-active` when their corresponding section crosses the viewport center (`start: "top center"`).

### 6. Scroll refresh on resize / load

| Property | Value |
|----------|-------|
| **File** | `js/main.js`, `js/ui.js` |

`ScrollTrigger.refresh()` and `lenis.resize()` run after images load and on window resize (250ms debounce) so pinned sections and horizontal scroll distances stay accurate.

---

## Section-by-Section Motion

### Hero (`#home`)

**Files:** `js/hero.js`, `css/hero.css`

#### A. Multi-layer scroll parallax

Five visual layers move at **different speeds** as the user scrolls through the hero:

| Layer | Element | Speed attribute | yPercent range |
|-------|---------|-----------------|----------------|
| Mesh background | `.hero__layer--mesh` | `data-parallax-speed="0.2"` | −10 → +10 |
| Floating orbs | `.hero__layer--orbs` | `data-parallax-speed="0.35"` | −17.5 → +17.5 |
| Grid overlay | `.hero__layer--grid` | `data-parallax-speed="0.15"` | −7.5 → +7.5 |
| Gradient veil | `.hero__layer--veil` | *(fixed)* | No movement |
| Content block | `#heroContent` | *(custom)* | yPercent 0→15, opacity 1→0.3 |

All use `scrub: true` tied to hero `top top` → `bottom top`.

#### B. Character-split title entrance

On page load, the hero title is split into individual `<span class="char">` elements (preserving the italic `<em>` on “Bin”). Each character animates in with:

- `opacity: 0 → 1`
- `y: 50 → 0`
- `rotateX: -40 → 0`
- `stagger: 0.025s`

#### C. Staggered load timeline

Sequential entrance animation (GSAP timeline, `power3.out` easing):

1. Availability badge  
2. AI badges (stagger 0.12s)  
3. Title characters  
4. Subtitle  
5. Tagline  
6. CTA buttons (stagger 0.1s)  
7. Stats (stagger 0.08s)  
8. Scroll hint  

#### D. Mouse 3D tilt

Moving the cursor over the hero applies subtle perspective rotation to `#heroContent`:

- `rotateY: ±4deg` (horizontal)
- `rotateX: ±4deg` (vertical)
- `transformPerspective: 800`
- Resets smoothly on `mouseleave`

#### E. Scroll-out fade

The “Scroll” hint (`.hero__scroll-hint`) fades out and moves down during the first 20% of hero scroll.

#### F. CSS ambient animations (hero.css)

| Element | Animation | Duration |
|---------|-----------|----------|
| `.hero__orb--1` | Float + scale | 12s loop |
| `.hero__orb--2` | Float + scale | 15s loop |
| `.hero__orb--3` | Float | 18s loop |
| `.hero__availability-pulse` | Pulse glow | 2s loop |
| `.hero__scroll-line` | ScaleY pulse | 2s loop |

These run independently of scroll and add ambient depth behind the GSAP parallax.

---

### About (`#about`)

**File:** `js/sections.js`

#### Desktop (≥1025px): Pinned storytelling

| Property | Value |
|----------|-------|
| Pin duration | `+=120%` viewport height |
| Scrub | `1` |

While the section is pinned, a timeline scrubs through three bio paragraphs:

1. Each paragraph fades/slides up (`y: 50 → 0`, `opacity: 0 → 1`)  
2. Previous paragraphs dim (`opacity → 0.35`) as the next appears  
3. Final paragraph stays fully visible  

**Concurrent parallax (different speeds):**

| Element | yPercent range | Notes |
|---------|----------------|-------|
| Background photo (`#aboutBgImg`) | −15 → +15 | Slowest layer |
| Profile photo (`#aboutPhoto`) | −20 → +20 | Inside photo frame |
| Photo wrapper (`#aboutPhotoWrap`) | scale 0.92→1, opacity 0.6→1 | Entrance scrub |

#### Mobile / tablet (≤1024px)

Pin is **disabled**. Paragraphs use simple fade-up on enter; photo wrapper scales in from 0.95.

---

### Stats strip

**File:** `js/sections.js`

#### Gold divider line draw

`#statsLine` animates `scaleX: 0 → 1` with scrub as the section enters the viewport (`top 80%` → `top 50%`).

#### Count-up numbers

Elements with `data-count` (10, 50, 30) animate from 0 to target using GSAP `innerText` snap. Fires **once** on enter (`start: "top 85%"`). Non-numeric stat (“Vision”) displays statically.

---

### Skills (`#skills`)

**File:** `js/sections.js`

#### Dual-row infinite marquee

Two horizontal rows of skill pills scroll continuously in **opposite directions**:

| Row | Direction | Duration |
|-----|-----------|----------|
| `#marqueeRow1` | Left | 30s per loop |
| `#marqueeRow2` | Right | 35s per loop |

Content is duplicated in JS for seamless looping. Rows are masked at edges via CSS `mask-image` gradient.

#### Skill cards stagger

12 skill cards enter with:

- `opacity: 0 → 1`
- `y: 30 → 0`
- `rotate: -2deg → 0`
- `stagger: 0.08s`

#### Animated progress bars

Each card’s fill bar animates from `width: 0%` to its `data-level` value over 1.2s when the card enters the viewport (once per card).

#### Pill hover (CSS)

`.skills__pill:hover` — border/color change + `scale(1.04)`.

---

### Parallax band

**File:** `js/sections.js`

Full-bleed photo section between Skills and Projects (Codrops-style depth).

| Property | Value |
|----------|-------|
| Image | `assets/b_photo_2.png` |
| yPercent | −30 → +30 |
| Scale | `1.15` (bleed prevents gaps during movement) |
| Scrub | `true` |

**Text overlays:**

- Quote fades up (`y: 40 → 0`) at `top 70%`
- Stats stagger in (`stagger: 0.12s`) at `top 60%`

---

### Projects (`#projects`)

**File:** `js/projects.js`

#### Desktop: Horizontal scroll gallery *(main showcase effect)*

| Property | Value |
|----------|-------|
| Pin target | `#projectsPin` |
| Track | `#projectsTrack` |
| Scrub | `1` |

**How it works:** Vertical scroll is converted to horizontal movement. The section pins while the user scrolls; the project card track translates on the X axis until all 6 cards have passed through.

**Inner image parallax:** Each project thumbnail uses `containerAnimation` tied to the horizontal scroll tween — images move `yPercent: -15 → +15` as their card crosses the viewport (`left right` → `right left`).

**Additional animations:**

- Section header fades up on approach  
- Cards scale in (`0.95 → 1`) with stagger before horizontal scroll begins  

#### Mobile / tablet (≤1024px)

Horizontal pin is **disabled**. Cards stack vertically with fade-up stagger. Each image still has vertical parallax scrub (`yPercent: -10 → +10`).

---

### Services (`#services`)

**File:** `js/sections.js`

#### Clip-path curtain reveal

Section starts hidden: `clip-path: inset(100% 0 0 0)`.

On scroll (`top 85%` → `top 40%`, scrubbed), clip-path opens to `inset(0% 0 0 0)` — a top-down curtain reveal.

#### Staggered service cards

Six cards animate in with:

- `opacity: 0 → 1`
- `y: 50 → 0`
- `stagger: 0.1s`

Featured cards have enhanced border/background styling (CSS).

#### Card hover (CSS)

`.service-card:hover` — lift `translateY(-4px)` + border highlight.

---

### Contact (`#contact`)

**File:** `js/sections.js`

Form fields slide in from the right:

- `opacity: 0 → 1`
- `x: 40 → 0`
- `stagger: 0.12s`

Submit button fades up separately (`y: 20 → 0`).

Input focus states use CSS box-shadow glow (no JS).

---

### Footer

**File:** `js/sections.js`

Same clip-path curtain technique as Services:

- Starts: `inset(100% 0 0 0)`
- Opens on scroll: `inset(0% 0 0 0)`
- Trigger: footer `top 95%` → `top 60%`, scrubbed

---

## Accessibility & Responsive Behavior

**File:** `js/init.js`, `css/responsive.css`

### `prefers-reduced-motion: reduce`

When the OS setting is enabled:

| Feature | Fallback |
|---------|----------|
| Hero parallax, mouse tilt, load timeline | Static visible layout |
| About pin + scrub | Static paragraphs |
| Horizontal project gallery | Vertical stack |
| Marquee | Stopped |
| Clip-path reveals | Instant full visibility |
| Count-up | Shows final values immediately |
| CSS orb/pulse animations | Disabled via media query |

### Breakpoint: 1024px

| Feature | Desktop | Mobile / tablet |
|---------|---------|-----------------|
| About pin | Yes | Fade-up only |
| Horizontal projects | Yes | Vertical stack |
| Full parallax intensity | Yes | Reduced / simplified |

---

## File Reference

| File | Responsibility |
|------|----------------|
| `js/init.js` | Lenis init, GSAP sync, anchor smooth scroll, utility helpers |
| `js/hero.js` | Hero parallax, char split, load timeline, mouse tilt |
| `js/sections.js` | About, stats, skills, parallax band, services, contact, footer |
| `js/projects.js` | Horizontal gallery, card parallax, mobile fallback |
| `js/ui.js` | Progress bar, navbar, active nav, mobile menu |
| `js/main.js` | Bootstraps all modules, resize/load refresh |
| `css/hero.css` | Hero layers, orbs, ambient CSS keyframes |
| `css/sections.css` | Section layout, clip-path initial states |
| `css/responsive.css` | Mobile nav, reduced motion overrides |

---

## Performance Notes

- All scroll parallax uses **`transform` only** (`translate`, `scale`, `rotate`) — GPU-accelerated, no layout thrashing  
- `will-change: transform` on parallax layers and hero characters  
- Project images use `loading="lazy"`  
- Lenis + GSAP share one RAF loop via `gsap.ticker`  
- `ScrollTrigger.refresh()` on load/resize prevents pin distance miscalculation  

---

## Client Meeting Demo Script (2–3 min)

| Step | Action | Talking point |
|------|--------|---------------|
| 1 | Scroll slowly through hero | “Multi-layer parallax — each depth moves at a different speed” |
| 2 | Move mouse over hero | “Subtle 3D tilt on interaction” |
| 3 | Scroll through About | “Pinned storytelling — scroll drives the narrative timeline” |
| 4 | Pause on parallax band | “Full-bleed photo depth between content sections” |
| 5 | Scroll Projects section | “Vertical scroll converted to horizontal gallery — same pattern for product showcases” |
| 6 | Point to progress bar | “Smooth Lenis scroll + scroll-linked UI throughout” |
| 7 | Mention stack | “Vanilla HTML + GSAP — scales to your 7-page site, article templates, and interactive tools” |

---

## Mapping to Client Project Requirements

| Client requirement | Demo feature |
|--------------------|--------------|
| Parallax scrolling | Hero layers, about photo, parallax band, project thumbnails |
| Animations | Load timeline, stagger reveals, count-up, marquee, clip-path curtains |
| Interactive engagement | Mouse tilt, horizontal gallery, smooth anchor nav |
| Cross-browser | GSAP + transform-only animations; tested patterns |
| Performance | GPU transforms, lazy images, shared RAF loop |
| SEO-ready structure | Semantic HTML sections, meta description in `index.html` |
| Responsive | Mobile fallbacks for pin and horizontal scroll |

---

*Last updated: May 2026 — Demo_portfolio_parallax_animation*
