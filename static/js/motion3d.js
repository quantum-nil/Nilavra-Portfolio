/**
 * Phase 2: Semi-Solid Hyper Liquid Glass Ball + 10,000 Shedding Nano-Particles
 * - Perfectly round semi-solid translucent Rose & Cream liquid-glass sphere at the top
 * - Slow, graceful scroll-driven explosion of 10,000 nano-particles as you scroll down
 * - Smoothly re-condenses into the intact semi-solid liquid-glass ball when scrolling up
 */

(() => {
  const canvas = document.getElementById("bg-3d-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let pointerX = 0;
  let pointerY = 0;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let scrollProgress = 0;
  let smoothScroll = 0;

  // =========================================================================
  // 10,000 NANO-PARTICLES SHEDDING FROM A SEMI-SOLID LIQUID GLASS BALL
  // =========================================================================
  const NANO_COUNT = 10000;
  const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
  const PALETTE = [
    [255, 241, 228], // #FFF1E4 Warm Cream
    [255, 214, 220], // #FFD6DC Blush Pink
    [237, 190, 202], // #EDBECA Soft Rose
    [203, 112, 135], // #CB7087 Deep Rose
  ];

  const ALPHA_BUCKETS = 10;
  const COLOR_LUT = [];
  for (let c = 0; c < PALETTE.length; c += 1) {
    const [r, g, b] = PALETTE[c];
    for (let a = 0; a < ALPHA_BUCKETS; a += 1) {
      const alpha = ((a + 1) / ALPHA_BUCKETS) * 0.82;
      COLOR_LUT.push(`rgba(${r},${g},${b},${alpha.toFixed(2)})`);
    }
  }

  const pNx = new Float32Array(NANO_COUNT);
  const pNy = new Float32Array(NANO_COUNT);
  const pNz = new Float32Array(NANO_COUNT);
  const pTheta = new Float32Array(NANO_COUNT);
  const pPhi = new Float32Array(NANO_COUNT);
  const pEx = new Float32Array(NANO_COUNT);
  const pEy = new Float32Array(NANO_COUNT);
  const pEz = new Float32Array(NANO_COUNT);
  const pSwirl = new Float32Array(NANO_COUNT);
  const pDelay = new Float32Array(NANO_COUNT);
  const pSize = new Float32Array(NANO_COUNT);
  const pColor = new Uint8Array(NANO_COUNT);

  for (let i = 0; i < NANO_COUNT; i += 1) {
    const y = 1 - (i / (NANO_COUNT - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = GOLDEN_ANGLE * i;
    const nx = Math.cos(theta) * radiusAtY;
    const nz = Math.sin(theta) * radiusAtY;
    const ny = y;

    const s1 = Math.sin(i * 12.9898) * 43758.5453;
    const r1 = s1 - Math.floor(s1);
    const s2 = Math.sin(i * 78.233) * 24634.6345;
    const r2 = s2 - Math.floor(s2);
    const s3 = Math.sin(i * 39.425) * 19283.4123;
    const r3 = s3 - Math.floor(s3);

    pNx[i] = nx;
    pNy[i] = ny;
    pNz[i] = nz;
    pTheta[i] = theta;
    pPhi[i] = Math.acos(Math.max(-1, Math.min(1, ny)));

    pEx[i] = nx * (1.1 + r1 * 1.8) + (r2 - 0.5) * 1.1;
    pEy[i] = ny * (1.1 + r2 * 1.8) + (r3 - 0.5) * 1.1;
    pEz[i] = nz * (1.1 + r3 * 1.8) + (r1 - 0.5) * 1.0;

    pSwirl[i] = (r1 - 0.5) * 3.2;
    pDelay[i] = r2 * 0.35;
    pSize[i] = 0.65 + r3 * 0.9;
    pColor[i] = i % 5 === 0 ? 0 : i % 3 === 0 ? 1 : i % 2 === 0 ? 2 : 3;
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawSemiSolidGlassOrb(cx, cy, radius, intactFactor, t) {
    if (intactFactor <= 0.01) return;

    const orbR = radius * (0.62 + 0.38 * intactFactor);

    ctx.save();
    ctx.globalAlpha = intactFactor;

    // 1. Outer soft rose-cream halo
    const outerGlow = ctx.createRadialGradient(cx, cy, orbR * 0.5, cx, cy, orbR * 1.55);
    outerGlow.addColorStop(0, "rgba(203, 112, 135, 0.22)");
    outerGlow.addColorStop(0.55, "rgba(255, 214, 220, 0.08)");
    outerGlow.addColorStop(1, "rgba(13, 7, 10, 0)");
    ctx.fillStyle = outerGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, orbR * 1.55, 0, Math.PI * 2);
    ctx.fill();

    // 2. Semi-solid liquid glass body (round translucent sphere with internal refraction)
    const bodyGrad = ctx.createRadialGradient(
      cx - orbR * 0.32,
      cy - orbR * 0.32,
      orbR * 0.08,
      cx + orbR * 0.12,
      cy + orbR * 0.14,
      orbR * 1.02
    );
    bodyGrad.addColorStop(0, "rgba(255, 241, 228, 0.42)");
    bodyGrad.addColorStop(0.28, "rgba(255, 214, 220, 0.24)");
    bodyGrad.addColorStop(0.68, "rgba(203, 112, 135, 0.20)");
    bodyGrad.addColorStop(0.92, "rgba(237, 190, 202, 0.28)");
    bodyGrad.addColorStop(1, "rgba(255, 241, 228, 0.06)");

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, orbR, 0, Math.PI * 2);
    ctx.fill();

    // 3. Delicate rotating inner liquid caustic sheen
    const sheenAngle = t * 0.45;
    const sx = cx + Math.cos(sheenAngle) * orbR * 0.22;
    const sy = cy + Math.sin(sheenAngle) * orbR * 0.22;
    const caustic = ctx.createRadialGradient(sx, sy, orbR * 0.05, cx, cy, orbR * 0.85);
    caustic.addColorStop(0, "rgba(255, 241, 228, 0.22)");
    caustic.addColorStop(0.5, "rgba(237, 190, 202, 0.06)");
    caustic.addColorStop(1, "rgba(203, 112, 135, 0)");
    ctx.fillStyle = caustic;
    ctx.beginPath();
    ctx.arc(cx, cy, orbR * 0.96, 0, Math.PI * 2);
    ctx.fill();

    // 4. Crisp liquid-glass rim & top-left specular arc
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = "rgba(255, 214, 220, 0.34)";
    ctx.beginPath();
    ctx.arc(cx, cy, orbR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2.2;
    ctx.strokeStyle = "rgba(255, 241, 228, 0.55)";
    ctx.beginPath();
    ctx.arc(cx, cy, orbR * 0.88, Math.PI * 1.12, Math.PI * 1.58);
    ctx.stroke();

    ctx.restore();
  }

  function renderFrame(timeMs) {
    const t = timeMs * 0.001;
    ctx.clearRect(0, 0, width, height);

    pointerX += (targetPointerX - pointerX) * 0.06;
    pointerY += (targetPointerY - pointerY) * 0.06;
    // Slower, smoother scroll damping for a gentler explosion speed
    smoothScroll += (scrollProgress - smoothScroll) * 0.06;

    const baseRadius = Math.min(width, height) * 0.19;
    const fov = 980; // longer focal length keeps the sphere perfectly round

    const topY = height * 0.18;
    const bottomY = height * 0.84;
    const cx = width * 0.5 + pointerX * 22;
    const cy = topY + (bottomY - topY) * smoothScroll + pointerY * 14;

    const intactFactor = Math.max(0, 1 - Math.pow(smoothScroll, 0.85) * 1.05);

    // Draw the semi-solid liquid-glass sphere first
    drawSemiSolidGlassOrb(cx, cy, baseRadius, intactFactor, t);

    const rotY = t * 0.3 + pointerX * 0.35 + smoothScroll * 1.4;
    const rotX = t * 0.16 + pointerY * 0.25 + smoothScroll * 0.7;
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    // Decreased explosion spread speed & distance for a slower, graceful eruption
    const spreadScale = Math.min(width, height) * 0.46;
    const rippleAmp = 0.018 + smoothScroll * 0.14;

    let lastStyle = "";

    for (let i = 0; i < NANO_COUNT; i += 1) {
      const nx = pNx[i];
      const ny = pNy[i];
      const nz = pNz[i];
      const theta = pTheta[i];
      const phi = pPhi[i];

      // Subtle surface shimmer on the round orb; expands smoothly on scroll
      const wave =
        Math.sin(theta * 4 + t * 1.4) * Math.sin(phi * 3 - t * 1.1) * rippleAmp;
      const rLiquid = baseRadius * (1 + wave);

      const delay = pDelay[i];
      const localP = Math.max(0, Math.min(1, (smoothScroll - delay) / (1 - delay)));
      // Ease-in-out power curve slows down the initial burst
      const explode = Math.pow(localP * localP * (3 - 2 * localP), 1.35);

      const sx0 = nx * rLiquid;
      const sy0 = ny * rLiquid;
      const sz0 = nz * rLiquid;

      const swirlAngle = explode * pSwirl[i];
      const cs = Math.cos(swirlAngle);
      const sn = Math.sin(swirlAngle);
      const ex = pEx[i];
      const ez = pEz[i];
      const exSwirl = ex * cs - ez * sn;
      const ezSwirl = ex * sn + ez * cs;

      const px = sx0 + exSwirl * explode * spreadScale;
      const py = sy0 + pEy[i] * explode * spreadScale;
      const pz = sz0 + ezSwirl * explode * spreadScale;

      const x1 = px * cosY + pz * sinY;
      const z1 = -px * sinY + pz * cosY;
      const y2 = py * cosX - z1 * sinX;
      const z2 = py * sinX + z1 * cosX;

      const zCam = z2 + 860;
      if (zCam < 40) continue;

      const scale = fov / (fov + zCam);
      const screenX = cx + x1 * scale;
      const screenY = cy + y2 * scale;

      if (screenX < -6 || screenX > width + 6 || screenY < -6 || screenY > height + 6) {
        continue;
      }

      // When intact at top, particles form a delicate shimmering surface skin;
      // as you scroll down, they brighten and erupt outward from the semi-solid orb.
      const depthNorm = Math.max(0, Math.min(1, (860 - z2) / 600));
      const surfaceSkin = intactFactor * 0.24;
      const burstGlow = explode * 0.52;
      const alphaNorm = Math.max(0.04, Math.min(0.92, (0.08 + depthNorm * 0.34 + surfaceSkin + burstGlow) * (1 - explode * 0.25)));
      const bucket = Math.min(ALPHA_BUCKETS - 1, Math.floor(alphaNorm * ALPHA_BUCKETS));
      const style = COLOR_LUT[pColor[i] * ALPHA_BUCKETS + bucket];

      if (style !== lastStyle) {
        ctx.fillStyle = style;
        lastStyle = style;
      }

      const dotSize = Math.max(0.8, pSize[i] * scale * (0.9 + explode * 0.45));
      ctx.fillRect(screenX, screenY, dotSize, dotSize);
    }
  }

  function loop(timeMs) {
    renderFrame(timeMs);
    requestAnimationFrame(loop);
  }

  function updateScrollProgress() {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    scrollProgress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    doc.style.setProperty("--scroll-progress", scrollProgress.toFixed(4));
  }

  function setupScrollReveals() {
    const sections = document.querySelectorAll(".section-block");
    for (const sec of sections) {
      sec.classList.add("reveal-3d");
    }

    if (!("IntersectionObserver" in window)) {
      for (const sec of sections) sec.classList.add("is-visible");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    for (const sec of sections) observer.observe(sec);
  }

  // =========================================================================
  // SCROLL-DRIVEN STICKY HORIZONTAL CAROUSELS FOR ALL CARD SECTIONS
  // =========================================================================
  const carousels = [];

  function initCarousels() {
    const targets = [
      { gridId: "skills-grid", includeHead: true },
      { gridId: "projects-grid", includeHead: true },
      { gridId: "hackathons-grid", includeHead: true },
      { gridId: "certificates-grid", includeHead: true },
      { gridId: "linkedin-grid", includeHead: true },
      { gridId: "youtube-videos-grid", includeHead: false },
      { gridId: "timeline-list", includeHead: true },
    ];

    for (const cfg of targets) {
      const grid = document.getElementById(cfg.gridId);
      if (!grid || grid.dataset.carouselInit === "1") continue;
      grid.dataset.carouselInit = "1";

      const section = grid.closest(".section-block");
      if (!section) continue;

      const runway = document.createElement("div");
      runway.className = "carousel-runway";

      const sticky = document.createElement("div");
      sticky.className = "carousel-sticky";

      const viewport = document.createElement("div");
      viewport.className = "carousel-viewport";

      const hud = document.createElement("div");
      hud.className = "carousel-hud";
      hud.innerHTML =
        '<div class="carousel-track-bar"><div class="carousel-track-fill"></div></div>' +
        '<span class="carousel-hint">SCROLL TO SLIDE CARDS →</span>';

      const fill = hud.querySelector(".carousel-track-fill");

      if (cfg.includeHead) {
        const head = section.querySelector(".section-head");
        section.insertBefore(runway, head || grid);
        if (head) sticky.appendChild(head);
      } else {
        grid.parentNode.insertBefore(runway, grid);
      }

      grid.classList.add("carousel-track");
      viewport.appendChild(grid);
      sticky.appendChild(viewport);
      sticky.appendChild(hud);
      runway.appendChild(sticky);

      carousels.push({ runway, sticky, viewport, track: grid, hud, fill, maxTranslate: 0 });
    }
  }

  function layoutCarousels() {
    for (const c of carousels) {
      c.track.style.transform = "translate3d(0, 0, 0)";
      const maxT = Math.max(0, c.track.scrollWidth - c.viewport.clientWidth);
      c.maxTranslate = maxT;
      if (maxT > 24) {
        const stickyHeight = c.sticky.offsetHeight;
        c.runway.style.height = `${stickyHeight + maxT}px`;
        c.hud.style.display = "flex";
      } else {
        c.runway.style.height = "auto";
        c.hud.style.display = "none";
      }
    }
    updateCarousels();
  }

  function updateCarousels() {
    const stickyTopPx = 88;
    const scrollY = window.scrollY;

    for (const c of carousels) {
      if (c.maxTranslate <= 24) {
        c.track.style.transform = "translate3d(0, 0, 0)";
        continue;
      }
      const runwayTop = c.runway.getBoundingClientRect().top + scrollY;
      const startY = runwayTop - stickyTopPx;
      const progress = Math.max(0, Math.min(1, (scrollY - startY) / c.maxTranslate));
      const tx = -progress * c.maxTranslate;
      c.track.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0)`;
      if (c.fill) {
        c.fill.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
    }
  }

  function setupCardTilt() {
    const tiltSelector = ".project-card, .info-card, .skill-group, .social-card, .hero-card";
    const finePointer = window.matchMedia("(pointer: fine)");
    if (!finePointer.matches) return;

    let activeCard = null;

    document.addEventListener("pointermove", (event) => {
      const card = event.target.closest(tiltSelector);
      if (activeCard && activeCard !== card) {
        activeCard.style.transform = "";
        activeCard.classList.remove("is-tilting");
        activeCard = null;
      }
      if (!card) return;

      activeCard = card;
      card.classList.add("is-tilting");
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const rotateY = (px - 0.5) * 9;
      const rotateX = (0.5 - py) * 9;

      card.style.setProperty("--glare-x", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--glare-y", `${(py * 100).toFixed(1)}%`);
      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -4px, 10px)`;
    });

    document.addEventListener("pointerleave", () => {
      if (activeCard) {
        activeCard.style.transform = "";
        activeCard.classList.remove("is-tilting");
        activeCard = null;
      }
    });
  }

  window.addEventListener("resize", () => {
    resize();
    layoutCarousels();
  });

  window.addEventListener(
    "pointermove",
    (e) => {
      targetPointerX = (e.clientX / Math.max(1, width) - 0.5) * 2;
      targetPointerY = (e.clientY / Math.max(1, height) - 0.5) * 2;
    },
    { passive: true }
  );

  window.addEventListener(
    "scroll",
    () => {
      updateScrollProgress();
      updateCarousels();
    },
    { passive: true }
  );

  window.addEventListener("portfolio:rendered", () => {
    requestAnimationFrame(layoutCarousels);
  });

  resize();
  updateScrollProgress();
  setupScrollReveals();
  initCarousels();
  layoutCarousels();
  setupCardTilt();
  requestAnimationFrame(loop);
})();
