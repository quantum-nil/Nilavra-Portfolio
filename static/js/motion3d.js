/**
 * Phase 2: Always-On Pure Vanilla JS 3D Motion Graphics & Scroll-Driven 3D Effects
 * - Real-time 3D perspective starfield + rotating icosahedron wireframe core
 * - Scroll-driven 3D camera flythrough, progress bar, and section reveals
 * - Interactive 3D holographic card tilt + cursor specular glare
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
  let lastScrollY = window.scrollY;
  let scrollVelocity = 0;

  // 3D Particle Field
  const PARTICLE_COUNT = 85;
  const DEPTH = 900;
  const particles = Array.from({ length: PARTICLE_COUNT }, (_, idx) => ({
    x: (Math.random() - 0.5) * 1600,
    y: (Math.random() - 0.5) * 1100,
    z: Math.random() * DEPTH + 80,
    size: Math.random() * 2 + 1.1,
    hue: idx % 3 === 0 ? "203, 112, 135" : idx % 3 === 1 ? "255, 214, 220" : "255, 241, 228",
  }));

  // 3D Icosahedron Geometry (12 vertices, 30 edges)
  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ];
  const icoVerts = rawVerts.map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return { x: x / len, y: y / len, z: z / len };
  });
  const icoEdges = [
    [0, 11], [0, 5], [0, 1], [0, 7], [0, 10],
    [1, 5], [5, 11], [11, 10], [10, 7], [7, 1],
    [3, 9], [3, 4], [3, 2], [3, 6], [3, 8],
    [4, 9], [9, 8], [8, 6], [6, 2], [2, 4],
    [1, 9], [5, 4], [11, 2], [10, 6], [7, 8],
    [1, 8], [5, 9], [11, 4], [10, 2], [7, 6],
  ];

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function rotatePoint(p, rx, ry, rz) {
    const y1 = p.y * Math.cos(rx) - p.z * Math.sin(rx);
    const z1 = p.y * Math.sin(rx) + p.z * Math.cos(rx);
    const x1 = p.x;
    const x2 = x1 * Math.cos(ry) + z1 * Math.sin(ry);
    const z2 = -x1 * Math.sin(ry) + z1 * Math.cos(ry);
    const y2 = y1;
    const x3 = x2 * Math.cos(rz) - y2 * Math.sin(rz);
    const y3 = x2 * Math.sin(rz) + y2 * Math.cos(rz);
    return { x: x3, y: y3, z: z2 };
  }

  function renderFrame(timeMs) {
    const t = timeMs * 0.001;
    ctx.clearRect(0, 0, width, height);

    pointerX += (targetPointerX - pointerX) * 0.06;
    pointerY += (targetPointerY - pointerY) * 0.06;
    scrollVelocity *= 0.9;

    const fov = 560;
    const cx = width * 0.5 + pointerX * 28;
    const cy = height * 0.45 + pointerY * 22;

    const projected = [];
    const flySpeed = 0.45 + Math.abs(scrollVelocity) * 0.14;

    for (const p of particles) {
      p.z -= flySpeed;
      if (p.z <= 20) {
        p.z = DEPTH;
        p.x = (Math.random() - 0.5) * 1600;
        p.y = (Math.random() - 0.5) * 1100;
      }

      const scale = fov / (fov + p.z);
      const sx = cx + p.x * scale;
      const sy = cy + p.y * scale;
      const alpha = Math.max(0.08, Math.min(0.85, (1 - p.z / DEPTH) * 0.85));

      projected.push({ sx, sy, scale, alpha, p });
      ctx.beginPath();
      ctx.arc(sx, sy, p.size * scale * 1.15, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.hue}, ${alpha})`;
      ctx.fill();
    }

    ctx.lineWidth = 0.7;
    for (let i = 0; i < projected.length; i += 1) {
      const a = projected[i];
      for (let j = i + 1; j < projected.length; j += 1) {
        const b = projected[j];
        const dx = a.sx - b.sx;
        const dy = a.sy - b.sy;
        const distSq = dx * dx + dy * dy;
        if (distSq < 15000) {
          const lineAlpha = (1 - distSq / 15000) * 0.15 * Math.min(a.alpha, b.alpha);
          ctx.strokeStyle = `rgba(237, 190, 202, ${lineAlpha})`;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      }
    }

    const coreRadius = Math.min(width, height) * 0.23;
    const coreCenterX = width * 0.78 + pointerX * -35;
    const coreCenterY = height * 0.34 + pointerY * -25 - scrollProgress * 90;
    const rx = t * 0.22 + scrollProgress * 2.4 + pointerY * 0.45;
    const ry = t * 0.31 + scrollProgress * 3.1 + pointerX * 0.55;
    const rz = t * 0.14;

    const coreProjected = icoVerts.map((v) => {
      const r = rotatePoint(v, rx, ry, rz);
      const zOffset = r.z * coreRadius + 460;
      const scale = fov / (fov + zOffset);
      return {
        x: coreCenterX + r.x * coreRadius * scale * 1.55,
        y: coreCenterY + r.y * coreRadius * scale * 1.55,
        depth: r.z,
      };
    });

    ctx.lineWidth = 1.1;
    for (const [i, j] of icoEdges) {
      const a = coreProjected[i];
      const b = coreProjected[j];
      const depthAlpha = 0.1 + ((a.depth + b.depth + 2) / 4) * 0.25;
      ctx.strokeStyle = `rgba(203, 112, 135, ${depthAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    for (const pt of coreProjected) {
      const nodeAlpha = 0.2 + ((pt.depth + 1) / 2) * 0.55;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 241, 228, ${nodeAlpha.toFixed(3)})`;
      ctx.fill();
    }
  }

  function loop(timeMs) {
    renderFrame(timeMs);
    requestAnimationFrame(loop);
  }

  function updateScrollProgress() {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const currentY = window.scrollY;
    scrollVelocity = Math.max(-35, Math.min(35, currentY - lastScrollY));
    lastScrollY = currentY;
    scrollProgress = Math.max(0, Math.min(1, currentY / maxScroll));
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
    const stickyTopPx = 88; // matches top: 5.5rem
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
