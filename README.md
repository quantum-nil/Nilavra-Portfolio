# Nilavra Nag — 3D Digital Resume & Portfolio

An interactive **3D Digital Resume & Portfolio** built for **Nilavra Nag** (`@quantum-nil`, B.Tech CSE Core 2025–2029 at Adamas University) using **Python**, **HTML**, **CSS**, and **Vanilla JavaScript** with a **Rose & Cream Spatial Glassmorphism** design (`#CB7087`, `#EDBECA`, `#FFD6DC`, `#FFF1E4`) and **Sansation** typography.

---

## Key Features

### 1. Semi-Solid Hyper Liquid Glass Orb & 10,000 Nano-Particles (`static/js/motion3d.js`)
- **Semi-Solid Liquid-Glass Sphere:** Originates at the top of the site on load as a round, translucent Rose & Cream liquid-glass orb (`drawSemiSolidGlassOrb`) with inner refraction, rotating caustic sheen, and a crisp specular rim.
- **Scroll-Driven Eruption & Re-Condensation:** As you scroll down, the orb glides downward while gradually dissolving and shedding **10,000 typed-array nano-particles** (`Float32Array`) across 3D space; scrolling back up reverses the trajectory and re-condenses the particles into the intact orb at the top.
- **Scroll-Driven Horizontal Card Carousels:** Sticky horizontal runways (`.carousel-runway` / `.carousel-sticky`) across **Skills**, **GitHub Projects**, **Hackathons**, **Certificates**, **LinkedIn Posts**, **YouTube Videos**, and **Builder Timeline**—vertical scrolling glides cards horizontally across each section before resuming normal vertical scroll.
- **3D Holographic Card Tilt:** Pointer-tracked 3D `rotateX`/`rotateY` perspective tilt and cursor-following specular glare across cards.

### 2. Multi-Page SPA Architecture (`server.py`, `static/index.html`, `static/js/app.js`)
- **Dashboard (`/`):** Displays the **Nilavra Nag** hero, **About Me** (with borderless feathered portrait + interactive fading 45° PCB circuit SVG), and the common **Contact** section.
- **Dedicated Routes:**
  - `/skills` — **Technical Stack & Core Strengths** + **Builder Timeline** + **Contact**
  - `/github` — **Featured GitHub Projects** + **Contact**
  - `/hackathons` — **Hackathons & Competitions** + **Contact**
  - `/certificates` — **Licenses & Certifications** + **Contact**
  - `/linkedin` — **LinkedIn Posts & Highlights** + **Contact**
  - `/youtube` — **Genz Cartoon YouTube Spotlight & Video Cards** + **Contact**
- **Continuous State:** Client-side History API routing keeps the 3D liquid-glass orb and background audio running seamlessly across page switches, while `server.py` serves `index.html` for direct refreshes on any route.

### 3. Autoplay Background Soundtrack (`static/assets/theme.mp4`, `static/js/app.js`)
- **Immediate Autoplay + Muted-Start Unlock:** Attempts unmuted playback on page open; if blocked by browser autoplay policy, starts muted immediately and unmutes automatically on the visitor's first click, tap, or keypress.
- **Navbar Control:** Dedicated **♪ Pause / ♪ Play / ♪ Tap for Sound** button in the top navigation bar.

### 4. Rose & Cream Spatial Glassmorphism & Typography (`static/css/styles.css`)
- **Color Palette:** Deep rose-obsidian backdrop (`#0d070a`) with frosted `#CB7087` glass surfaces, `#EDBECA` / `#FFD6DC` specular borders and ambient orbs, and `#FFF1E4` warm cream typography.
- **Typography:** Local `@font-face` integration of the **Sansation** font family (`Light`, `LightItalic`, `Regular`, `Italic`, `Bold`, `BoldItalic`).
- **Print / Save PDF Support:** Dedicated `@media print` stylesheet triggered by the **Save PDF** button.

### 5. Live Data, Interactive Cards & Python Persistence (`server.py`)
- **Zero-Dependency Python Backend:** Built on Python's standard library (`http.server.ThreadingHTTPServer`).
- **Live GitHub Sync:** `GET /api/github-live` fetches and caches (10-minute TTL) public repository counts and star counts for `@quantum-nil`.
- **Add & Edit Any Card In-Browser:** Native `<dialog closedby="any">` editor modal lets you add or update **GitHub Projects**, **Hackathons**, **Certificates & Licenses**, **LinkedIn Posts**, and **YouTube Videos**, persisting directly to `data/portfolio.json` via `POST /api/items`.
- **Working Contact Form:** `POST /api/contact` validates and logs visitor messages to `data/messages.jsonl` alongside a direct `mailto:nagnilavra@gmail.com` action.

---

## Project Structure

```text
nilavra-portfolio/
├── server.py                      # Python HTTP server, SPA routes & JSON REST API
├── README.md                      # Project documentation
├── data/
│   └── portfolio.json             # Structured profile, projects, hackathons, certs, posts & videos
├── static/
│   ├── index.html                 # Multi-page SPA shell, <audio> & native <dialog> modals
│   ├── css/
│   │   └── styles.css             # Rose & Cream Spatial Glassmorphism, carousels & print styles
│   ├── js/
│   │   ├── app.js                 # SPA router, data rendering, card editor, music & contact form
│   │   └── motion3d.js            # 10k-particle semi-solid liquid glass orb, tilt & carousels
│   ├── assets/
│   │   ├── nilavra-portrait.jpg   # Portrait used in the About Me circuit section
│   │   └── theme.mp4              # Background soundtrack audio
│   └── fonts/sansation/           # Sansation TTF font files & OFL.txt
├── .gitignore
└── LICENSE
```

---

## API & Page Routes

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/`, `/skills`, `/github`, `/hackathons`, `/certificates`, `/linkedin`, `/youtube` | Serves the SPA frontend (`static/index.html`) |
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
