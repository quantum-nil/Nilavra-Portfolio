# Nilavra Nag — 3D Digital Resume & Portfolio

An interactive **3D Digital Resume & Portfolio** built for **Nilavra Nag** (`@quantum-nil`, B.Tech CSE Core 2025–2029 at Adamas University) using **Python**, **HTML**, **CSS**, and **Vanilla JavaScript** with a **Rose & Cream Spatial Glassmorphism** design (`#CB7087`, `#EDBECA`, `#FFD6DC`, `#FFF1E4`) and **Sansation** typography.

---

## Key Features

### 1. Semi-Solid Liquid-Glass Orb & 10,000 Nano-Particles (`static/js/motion3d.js`)
- **Round Semi-Solid Liquid-Glass Core:** Renders a translucent Rose & Cream liquid-glass sphere (`drawSemiSolidGlassOrb`) at the top of the site with inner refraction, rotating caustic sheen, and a crisp specular rim arc.
- **10,000 Shedding Nano-Particles:** Uses typed arrays (`Float32Array`) and a precomputed color lookup table for 60fps rendering of 10,000 nano-particles.
- **Scroll-Driven Explosion & Re-Condensation:** As you scroll down, the orb travels downward and gently sheds its 10,000 nano-particles outward in 3D space; scrolling back up seamlessly re-condenses the particles back into the round liquid-glass sphere at the top.
- **Scroll-Driven Horizontal Card Carousels:** Sticky horizontal runways (`.carousel-runway` / `.carousel-sticky`) across **Skills**, **GitHub Projects**, **Hackathons**, **Certificates**, **LinkedIn Posts**, **YouTube Videos**, and **Builder Timeline**—vertical scrolling glides cards horizontally across the section before resuming normal page scroll.
- **3D Holographic Card Tilt:** Pointer-tracked 3D `rotateX`/`rotateY` perspective tilt and cursor-following specular glare across cards.

### 2. Multi-Page SPA Architecture (`server.py`, `static/js/app.js`, `static/index.html`)
- **Dashboard (`/`):** Displays the **Nilavra Nag** hero, **About Me** (with interactive 45° PCB circuit portrait), and the common **Contact** section.
- **Dedicated Pages (with Common Contact Section):**
  - `/skills` — **Technical Stack & Core Strengths** + **Builder Timeline** + **Contact**
  - `/github` — **Featured GitHub Projects** (category filters + `+ Add Repo`) + **Contact**
  - `/hackathons` — **Hackathons & Competitions** (`+ Add Hackathon`) + **Contact**
  - `/certificates` — **Licenses & Certifications** (`+ Add Certificate`) + **Contact**
  - `/linkedin` — **LinkedIn Posts & Highlights** (`+ Add Post`) + **Contact**
  - `/youtube` — **Genz Cartoon YouTube Spotlight & Video Cards** (`+ Add Video Card`) + **Contact**
- **Continuous Playback Across Navigation:** History API routing (`setupRouter`) switches pages without reloading, keeping the background soundtrack and 3D liquid-glass orb running uninterrupted.

### 3. Background Soundtrack & Spatial Glass UI (`static/css/styles.css`, `static/assets/theme.mp4`)
- **Autoplay Soundtrack:** Plays `static/assets/theme.mp4` automatically on load (using muted-start + instant unmute on the first click, tap, or keypress when required by browser autoplay policy) with a **♪ Pause / ♪ Play** toggle in the top navbar.
- **Color Palette & Typography:** Deep rose-obsidian backdrop (`#0d070a`) with frosted `#CB7087` glass surfaces, `#EDBECA` / `#FFD6DC` specular borders, `#FFF1E4` warm cream typography, and local `@font-face` **Sansation** font files.
- **Print / Save PDF Support:** Dedicated `@media print` stylesheet triggered by the **Save PDF** button.

### 4. Python Backend & Persistence (`server.py`, `data/portfolio.json`)
- **Zero-Dependency Python Backend:** Built on Python's standard library (`http.server.ThreadingHTTPServer`).
- **Live GitHub Sync:** `GET /api/github-live` fetches and caches (10-minute TTL) public repository counts and star counts for `@quantum-nil`.
- **Add & Edit Cards In-Browser:** Native `<dialog closedby="any">` editor modal lets you add or update **GitHub Projects**, **Hackathons**, **Certificates**, **LinkedIn Posts**, and **YouTube Videos**, persisting directly to `data/portfolio.json` via `POST /api/items`.
- **Working Contact Form:** `POST /api/contact` validates and logs visitor messages to `data/messages.jsonl` alongside a direct `mailto:nagnilavra@gmail.com` action.

---

## Project Structure

```text
nilavra-portfolio/
├── server.py                      # Python HTTP server, SPA routes & JSON REST API
├── data/
│   └── portfolio.json             # Structured profile, projects, hackathons, certs, posts & videos
├── static/
│   ├── index.html                 # Semantic HTML5 SPA shell & native <dialog> modals
│   ├── css/
│   │   └── styles.css             # Rose & Cream Spatial Glassmorphism, carousels & print styles
│   ├── js/
│   │   ├── app.js                 # SPA router, data rendering, card editor, audio & contact form
│   │   └── motion3d.js            # Semi-solid 10k liquid-glass orb, card tilt & sticky carousels
│   ├── assets/
│   │   ├── nilavra-portrait.jpg   # Portrait used in the About Me circuit section
│   │   └── theme.mp4              # Background soundtrack audio
│   └── fonts/sansation/           # Sansation TTF font files & OFL.txt
├── .gitignore
└── LICENSE
```

---

## Routes & API Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/`, `/skills`, `/github`, `/hackathons`, `/certificates`, `/linkedin`, `/youtube` | Serves the SPA shell (`static/index.html`) |
| `GET` | `/api/health` | Health check returning `{"status": "ok"}` |
| `GET` | `/api/portfolio` | Returns the full portfolio dataset from `data/portfolio.json` |
| `GET` | `/api/github-live` | Returns cached live GitHub profile & repository stats for `quantum-nil` |
| `POST` | `/api/items` | Inserts or updates an item in `projects`, `hackathons`, `certificates`, `linkedinPosts`, or `youtubeVideos` |
| `POST` | `/api/contact` | Validates (`name`, `email`, `message`) and appends submissions to `data/messages.jsonl` |

---

## Running Locally

Requires **Python 3.10+** (no external `pip` packages required).

```powershell
python server.py
```

By default the server listens on `http://127.0.0.1:8080` (configurable via the `PORT` environment variable).
