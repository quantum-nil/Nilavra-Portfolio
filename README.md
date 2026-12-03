# Nilavra Nag — 3D Digital Resume & Portfolio

An interactive **3D Digital Resume & Portfolio** built for **Nilavra Nag** (`@quantum-nil`, B.Tech CSE Core 2025–2029 at Adamas University) using **Python**, **HTML**, **CSS**, and **Vanilla JavaScript** with a **Rose & Cream Spatial Glassmorphism** design (`#CB7087`, `#EDBECA`, `#FFD6DC`, `#FFF1E4`) and **Sansation** typography.

---

## Key Features

### 1. Always-On 3D Motion Graphics & Scroll-Driven Effects (`static/js/motion3d.js`)
- **3D Neural Starfield & Icosahedron Core:** Real-time HTML5 2D-projected 3D perspective engine (`#bg-3d-canvas`) rendering an 85-node depth-sorted starfield, proximity neural connections, and a rotating 3D icosahedron wireframe core.
- **Scroll-Coupled Camera & Progress Bar:** Pointer parallax and scroll velocity drive 3D camera flythrough and core rotation, paired with a top scroll-progress bar (`--scroll-progress`).
- **Scroll-Driven Horizontal Card Carousels:** Sticky horizontal runways (`.carousel-runway` / `.carousel-sticky`) across **Skills**, **GitHub Projects**, **Hackathons**, **Certificates**, **LinkedIn Posts**, **YouTube Videos**, and **Builder Timeline**—vertical scrolling glides cards horizontally across the section before resuming normal page scroll.
- **3D Holographic Card Tilt:** Pointer-tracked 3D `rotateX`/`rotateY` perspective tilt and cursor-following specular glare across cards.

### 2. Spatial Glassmorphism Rose & Cream UI (`static/css/styles.css`, `static/index.html`)
- **Color Palette:** Deep rose-obsidian backdrop (`#0d070a`) with frosted `#CB7087` glass surfaces, `#EDBECA` / `#FFD6DC` specular borders and ambient orbs, and `#FFF1E4` warm cream typography.
- **Typography:** Local `@font-face` integration of the **Sansation** font family (`Light`, `LightItalic`, `Regular`, `Italic`, `Bold`, `BoldItalic`).
- **About Me & Interactive Circuit Portrait:** 2-column personal story paired with a borderless, radially feathered portrait (`static/assets/nilavra-portrait.jpg`) over a fading 45° PCB circuit SVG with animated signal pulses that brighten and tilt in 3D on hover.
- **Print / Save PDF Support:** Dedicated `@media print` stylesheet triggered by the **Save PDF** button.

### 3. Live Data, Interactive Cards & Python Persistence (`server.py`, `static/js/app.js`)
- **Zero-Dependency Python Backend:** Built on Python's standard library (`http.server.ThreadingHTTPServer`).
- **Live GitHub Sync:** `GET /api/github-live` fetches and caches (10-minute TTL) public repository counts and star counts for `@quantum-nil`.
- **Add & Edit Any Card In-Browser:** Native `<dialog closedby="any">` editor modal lets you add or update **GitHub Projects**, **Hackathons**, **Certificates & Licenses**, **LinkedIn Posts**, and **YouTube Videos**, persisting directly to `data/portfolio.json` via `POST /api/items`.
- **Working Contact Form:** `POST /api/contact` validates and logs visitor messages to `data/messages.jsonl` alongside a direct `mailto:nagnilavra@gmail.com` action.

---

## Project Structure

```text
nilavra-portfolio/
├── server.py                      # Python HTTP server & JSON REST API
├── data/
│   └── portfolio.json             # Structured profile, projects, hackathons, certs, posts & videos
├── static/
│   ├── index.html                 # Semantic HTML5 layout & native <dialog> modals
│   ├── css/
│   │   └── styles.css             # Rose & Cream Spatial Glassmorphism, carousels & print styles
│   ├── js/
│   │   ├── app.js                 # Data rendering, category filters, card editor & contact form
│   │   └── motion3d.js            # 3D starfield/polyhedron engine, card tilt & sticky carousels
│   ├── assets/
│   │   └── nilavra-portrait.jpg   # Portrait used in the About Me circuit section
│   └── fonts/sansation/           # Sansation TTF font files & OFL.txt
├── .gitignore
└── LICENSE
```

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Serves the portfolio frontend (`static/index.html`) |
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
