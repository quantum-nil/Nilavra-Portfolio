/**
 * Nilavra Nag — Phase 1 Digital Resume & Portfolio
 * Supports live GitHub stats, category filtering, native <dialog> case studies,
 * and persistent Add/Edit cards for GitHub Projects, Certificates, LinkedIn Posts, and YouTube Videos.
 */

const state = {
  portfolio: null,
  githubLive: null,
  activeFilter: "All",
  editorContext: null,
};

const els = {
  availabilityText: document.getElementById("availability-text"),
  heroName: document.getElementById("hero-name"),
  heroHeadline: document.getElementById("hero-headline"),
  heroSubheadline: document.getElementById("hero-subheadline"),
  affiliationChip: document.getElementById("affiliation-chip"),
  degreeChip: document.getElementById("degree-chip"),
  handleChip: document.getElementById("handle-chip"),
  githubLiveChip: document.getElementById("github-live-chip"),
  profileAvatar: document.getElementById("profile-avatar"),
  statsGrid: document.getElementById("stats-grid"),
  aboutBio: document.getElementById("about-bio"),
  skillsGrid: document.getElementById("skills-grid"),
  projectsGrid: document.getElementById("projects-grid"),
  projectFilters: document.getElementById("project-filters"),
  hackathonsGrid: document.getElementById("hackathons-grid"),
  certificatesGrid: document.getElementById("certificates-grid"),
  linkedinGrid: document.getElementById("linkedin-grid"),
  creatorDesc: document.getElementById("creator-desc"),
  creatorTopics: document.getElementById("creator-topics"),
  creatorLink: document.getElementById("creator-link"),
  youtubeVideosGrid: document.getElementById("youtube-videos-grid"),
  timelineList: document.getElementById("timeline-list"),
  contactForm: document.getElementById("contact-form"),
  contactStatus: document.getElementById("contact-status"),
  printResumeBtn: document.getElementById("print-resume-btn"),
  musicToggleBtn: document.getElementById("music-toggle-btn"),
  bgMusic: document.getElementById("bg-music"),
  footerYear: document.getElementById("footer-year"),
  dialog: document.getElementById("project-dialog"),
  dialogCategory: document.getElementById("dialog-category"),
  dialogTitle: document.getElementById("dialog-title"),
  dialogTagline: document.getElementById("dialog-tagline"),
  dialogSummary: document.getElementById("dialog-summary"),
  dialogHighlights: document.getElementById("dialog-highlights"),
  dialogStack: document.getElementById("dialog-stack"),
  dialogLiveLink: document.getElementById("dialog-live-link"),
  dialogRepoLink: document.getElementById("dialog-repo-link"),
  editorDialog: document.getElementById("item-editor-dialog"),
  editorSectionBadge: document.getElementById("editor-section-badge"),
  editorDialogTitle: document.getElementById("editor-dialog-title"),
  editorForm: document.getElementById("item-editor-form"),
  editorFields: document.getElementById("editor-fields"),
  editorStatus: document.getElementById("editor-status"),
};

const SECTION_SCHEMAS = {
  hackathons: {
    label: "HACKATHON / COMPETITION",
    title: "Hackathon",
    fields: [
      { key: "title", label: "Hackathon Name", type: "text", required: true },
      { key: "organizer", label: "Organizer / Location", type: "text", required: true },
      { key: "date", label: "Date (e.g. Nov 2026)", type: "text", required: true },
      { key: "achievement", label: "Outcome / Rank (e.g. Top 30 Finalist, Winner)", type: "text", required: true },
      { key: "project", label: "Project Built (optional)", type: "text" },
      { key: "eventUrl", label: "Event / Credential / Post URL", type: "url" },
      { key: "summary", label: "Details & Key Takeaways", type: "textarea", required: true },
    ],
  },
  certificates: {
    label: "CERTIFICATE / LICENSE",
    title: "Certificate",
    fields: [
      { key: "title", label: "Certificate / License Title", type: "text", required: true },
      { key: "issuer", label: "Issuing Organization", type: "text", required: true },
      { key: "issued", label: "Issued Date (e.g. Nov 2026)", type: "text", required: true },
      { key: "expires", label: "Expiration Date (optional)", type: "text" },
      { key: "credentialId", label: "Credential ID", type: "text" },
      { key: "credentialUrl", label: "Credential Verification URL", type: "url" },
      { key: "notes", label: "Details / Notes", type: "textarea" },
    ],
  },
  linkedinPosts: {
    label: "LINKEDIN POST",
    title: "LinkedIn Post",
    fields: [
      { key: "title", label: "Post Headline", type: "text", required: true },
      { key: "tag", label: "Topic Tag (e.g. Hackathon, AI, Milestone)", type: "text", required: true },
      { key: "date", label: "Date (e.g. Nov 2026)", type: "text", required: true },
      { key: "postUrl", label: "Direct LinkedIn Post URL", type: "url", required: true },
      { key: "summary", label: "Post Summary / Key Takeaway", type: "textarea", required: true },
    ],
  },
  projects: {
    label: "GITHUB PROJECT",
    title: "GitHub Repository",
    fields: [
      { key: "name", label: "Project Name", type: "text", required: true },
      { key: "tagline", label: "Short Tagline", type: "text", required: true },
      { key: "category", label: "Category (AI & Automation, Cybersecurity, Full-Stack, Enterprise)", type: "text", required: true },
      { key: "year", label: "Year", type: "text", required: true },
      { key: "repoUrl", label: "GitHub Repository URL", type: "url", required: true },
      { key: "liveUrl", label: "Live Demo URL (optional)", type: "url" },
      { key: "previewVideo", label: "Hover Video URL or /assets/projects/...mp4 (optional)", type: "text" },
      { key: "previewImage", label: "Fallback Preview Image URL (optional)", type: "text" },
      { key: "stackCsv", label: "Tech Stack (comma-separated)", type: "text" },
      { key: "summary", label: "Project Summary", type: "textarea", required: true },
    ],
  },
  youtubeVideos: {
    label: "YOUTUBE VIDEO / SHORT",
    title: "YouTube Video",
    fields: [
      { key: "title", label: "Video Title", type: "text", required: true },
      { key: "format", label: "Format / Topic (e.g. YouTube Shorts • AI)", type: "text", required: true },
      { key: "videoUrl", label: "Direct YouTube Video URL", type: "url", required: true },
      { key: "summary", label: "Video Description", type: "textarea", required: true },
    ],
  },
};

function createEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderProfile(profile) {
  els.availabilityText.textContent = profile.availability;
  els.heroName.textContent = profile.name;
  els.heroHeadline.textContent = profile.headline;
  els.heroSubheadline.textContent = profile.subheadline;
  els.affiliationChip.textContent = profile.affiliation;
  if (profile.degree) els.degreeChip.textContent = profile.degree;
  els.handleChip.textContent = `@${profile.handle}`;
  if (profile.avatarUrl) els.profileAvatar.src = profile.avatarUrl;

  els.statsGrid.replaceChildren();
  for (const stat of profile.stats) {
    const card = createEl("div", "stat-item");
    card.append(createEl("span", "stat-value", stat.value), createEl("span", "stat-label", stat.label));
    els.statsGrid.append(card);
  }

  els.aboutBio.replaceChildren();
  for (const para of profile.bio || []) {
    els.aboutBio.append(createEl("p", "", para));
  }
}

function renderSkills(groups) {
  els.skillsGrid.replaceChildren();
  for (const group of groups) {
    const card = createEl("article", "section-card skill-group");
    const list = createEl("ul", "skill-list");
    for (const item of group.items) {
      const li = createEl("li", "skill-item");
      const row = createEl("div", "skill-row");
      row.append(createEl("span", "skill-name", item.name), createEl("span", "skill-level", item.level));
      li.append(row, createEl("p", "skill-context", item.context));
      list.append(li);
    }
    card.append(createEl("h3", "", group.group), list);
    els.skillsGrid.append(card);
  }
}

function getRepoStars(project) {
  const repos = state.githubLive?.repos;
  if (!repos || !project.repoUrl) return null;
  const repoKey = project.repoUrl.split("/").pop()?.toLowerCase();
  return repoKey && repos[repoKey] ? repos[repoKey].stars : null;
}

function getProjectPreviewUrl(project) {
  if (project.previewImage) return project.previewImage;
  const repoSlug = (project.repoUrl || "").split("/").filter(Boolean).pop();
  return repoSlug ? `https://opengraph.githubassets.com/1/quantum-nil/${repoSlug}` : "";
}

function isVideoUrl(url) {
  return /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url || "");
}

function attachPreviewLayer(card, mediaUrl, altText) {
  if (!mediaUrl) return;
  const layer = createEl("div", "project-preview-layer");
  layer.setAttribute("aria-hidden", "true");

  if (isVideoUrl(mediaUrl)) {
    const video = document.createElement("video");
    video.src = mediaUrl;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "metadata";
    layer.append(video);

    const playVideo = () => {
      video.play().catch(() => {});
    };
    const pauseVideo = () => {
      video.pause();
    };
    card.addEventListener("pointerenter", playVideo);
    card.addEventListener("focusin", playVideo);
    card.addEventListener("pointerleave", pauseVideo);
    card.addEventListener("focusout", pauseVideo);
  } else {
    const img = document.createElement("img");
    img.src = mediaUrl;
    img.alt = altText;
    img.loading = "lazy";
    layer.append(img);
  }

  card.append(layer);
}

function renderProjects() {
  if (!state.portfolio) return;
  const items = state.portfolio.projects.filter(
    (p) => state.activeFilter === "All" || p.category === state.activeFilter
  );

  els.projectsGrid.replaceChildren();
  for (const project of items) {
    const card = createEl("article", "section-card project-card");
    const mediaUrl = project.previewVideo || getProjectPreviewUrl(project);
    attachPreviewLayer(card, mediaUrl, `${project.name} preview`);

    const top = createEl("div", "project-top");
    top.append(createEl("span", "badge", project.category));
    const stars = getRepoStars(project);
    top.append(createEl("span", "project-stars", stars !== null ? `★ ${stars} • ${project.year}` : project.year));

    const body = createEl("div");
    body.append(
      top,
      createEl("h3", "", project.name),
      createEl("p", "project-tagline", project.tagline),
      createEl("p", "project-summary", project.summary)
    );

    const chips = createEl("div", "chip-row");
    for (const tech of (project.stack || []).slice(0, 5)) {
      chips.append(createEl("span", "tech-chip", tech));
    }

    const actions = createEl("div", "project-actions");
    const inspectBtn = createEl("button", "btn btn-primary btn-sm", "Inspect");
    inspectBtn.type = "button";
    inspectBtn.addEventListener("click", () => openProjectDialog(project));
    actions.append(inspectBtn);

    if (project.liveUrl) {
      const liveLink = createEl("a", "btn btn-outline btn-sm", "Live App");
      liveLink.href = project.liveUrl;
      liveLink.target = "_blank";
      liveLink.rel = "noopener noreferrer";
      actions.append(liveLink);
    }

    const repoLink = createEl("a", "btn btn-ghost btn-sm", "GitHub");
    repoLink.href = project.repoUrl;
    repoLink.target = "_blank";
    repoLink.rel = "noopener noreferrer";
    actions.append(repoLink);

    const editBtn = createEl("button", "btn btn-ghost btn-sm", "Edit");
    editBtn.type = "button";
    editBtn.addEventListener("click", () => openEditor("projects", project));
    actions.append(editBtn);

    card.append(body, chips, actions);
    els.projectsGrid.append(card);
  }
  window.dispatchEvent(new CustomEvent("portfolio:rendered"));
}

function renderHackathons() {
  const list = state.portfolio?.hackathons || [];
  els.hackathonsGrid.replaceChildren();

  for (const hack of list) {
    const card = createEl("article", "section-card info-card");
    attachPreviewLayer(card, hack.previewVideo || hack.previewImage, `${hack.title} preview`);
    const top = createEl("div");
    top.append(
      createEl("span", "badge", hack.achievement || "Hackathon"),
      createEl("h3", "", hack.title),
      createEl("p", "info-sub", hack.organizer),
      createEl("p", "info-meta", hack.project ? `${hack.date} • ${hack.project}` : hack.date),
      createEl("p", "info-notes", hack.summary)
    );

    const actions = createEl("div", "project-actions");
    if (hack.eventUrl) {
      const link = createEl("a", "btn btn-outline btn-sm", "View Details");
      link.href = hack.eventUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      actions.append(link);
    }
    const editBtn = createEl("button", "btn btn-ghost btn-sm", "Edit");
    editBtn.type = "button";
    editBtn.addEventListener("click", () => openEditor("hackathons", hack));
    actions.append(editBtn);

    card.append(top, actions);
    els.hackathonsGrid.append(card);
  }
}

function renderCertificates() {
  const certs = state.portfolio?.certificates || [];
  els.certificatesGrid.replaceChildren();

  for (const cert of certs) {
    const card = createEl("article", "section-card info-card");
    attachPreviewLayer(card, cert.previewImage, `${cert.title} preview`);
    const top = createEl("div");
    const dateText = cert.expires ? `Issued ${cert.issued} · Expires ${cert.expires}` : `Issued ${cert.issued}`;
    top.append(
      createEl("span", "badge", cert.issuer),
      createEl("h3", "", cert.title),
      createEl("p", "info-sub", dateText)
    );
    if (cert.credentialId) {
      top.append(createEl("p", "info-meta", `Credential ID: ${cert.credentialId}`));
    }
    if (cert.notes) {
      top.append(createEl("p", "info-notes", cert.notes));
    }

    const actions = createEl("div", "project-actions");
    if (cert.credentialUrl) {
      const link = createEl("a", "btn btn-outline btn-sm", "Show Credential");
      link.href = cert.credentialUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      actions.append(link);
    }
    const editBtn = createEl("button", "btn btn-ghost btn-sm", "Edit");
    editBtn.type = "button";
    editBtn.addEventListener("click", () => openEditor("certificates", cert));
    actions.append(editBtn);

    card.append(top, actions);
    els.certificatesGrid.append(card);
  }
}

function renderLinkedinPosts() {
  const posts = state.portfolio?.linkedinPosts || [];
  els.linkedinGrid.replaceChildren();

  for (const post of posts) {
    const card = createEl("article", "section-card info-card");
    attachPreviewLayer(card, post.previewImage, `${post.title} preview`);
    const top = createEl("div");
    top.append(
      createEl("span", "badge", post.tag || "LinkedIn"),
      createEl("h3", "", post.title),
      createEl("p", "info-meta", post.date),
      createEl("p", "info-notes", post.summary)
    );

    const actions = createEl("div", "project-actions");
    const link = createEl("a", "btn btn-outline btn-sm", "View on LinkedIn");
    link.href = post.postUrl || state.portfolio.profile.socials.linkedin;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    const editBtn = createEl("button", "btn btn-ghost btn-sm", "Edit");
    editBtn.type = "button";
    editBtn.addEventListener("click", () => openEditor("linkedinPosts", post));
    actions.append(link, editBtn);

    card.append(top, actions);
    els.linkedinGrid.append(card);
  }
}

function renderCreator(youtube) {
  els.creatorDesc.textContent = youtube.description;
  els.creatorLink.href = youtube.url;
  els.creatorTopics.replaceChildren();
  for (const topic of youtube.topics || []) {
    els.creatorTopics.append(createEl("li", "", topic));
  }

  els.youtubeVideosGrid.replaceChildren();
  for (const vid of youtube.videos || []) {
    const card = createEl("article", "section-card info-card");
    attachPreviewLayer(card, vid.previewImage, `${vid.title} preview`);
    const top = createEl("div");
    top.append(
      createEl("span", "badge", vid.format || "YouTube"),
      createEl("h3", "", vid.title),
      createEl("p", "info-notes", vid.summary)
    );

    const actions = createEl("div", "project-actions");
    const link = createEl("a", "btn btn-outline btn-sm", "Watch on YouTube");
    link.href = vid.videoUrl || youtube.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    const editBtn = createEl("button", "btn btn-ghost btn-sm", "Edit");
    editBtn.type = "button";
    editBtn.addEventListener("click", () => openEditor("youtubeVideos", vid));
    actions.append(link, editBtn);

    card.append(top, actions);
    els.youtubeVideosGrid.append(card);
  }
}

function renderTimeline(entries) {
  els.timelineList.replaceChildren();
  for (const entry of entries || []) {
    const item = createEl("article", "section-card timeline-item");
    const content = createEl("div");
    content.append(
      createEl("h3", "", entry.title),
      createEl("p", "timeline-org", `${entry.organization} • ${entry.type}`),
      createEl("p", "timeline-details", entry.details)
    );
    item.append(createEl("div", "timeline-period", entry.period), content);
    els.timelineList.append(item);
  }
}

function openProjectDialog(project) {
  els.dialogCategory.textContent = project.category;
  els.dialogTitle.textContent = project.name;
  els.dialogTagline.textContent = project.tagline;
  els.dialogSummary.textContent = project.summary;

  els.dialogHighlights.replaceChildren();
  for (const point of project.highlights || []) {
    els.dialogHighlights.append(createEl("li", "", point));
  }

  els.dialogStack.replaceChildren();
  for (const tech of project.stack || []) {
    els.dialogStack.append(createEl("span", "tech-chip", tech));
  }

  if (project.liveUrl) {
    els.dialogLiveLink.href = project.liveUrl;
    els.dialogLiveLink.hidden = false;
  } else {
    els.dialogLiveLink.hidden = true;
  }
  els.dialogRepoLink.href = project.repoUrl;
  els.dialog.showModal();
}

function openEditor(section, existingItem = null) {
  const schema = SECTION_SCHEMAS[section];
  if (!schema) return;
  state.editorContext = { section, existingItem };

  els.editorSectionBadge.textContent = schema.label;
  els.editorDialogTitle.textContent = existingItem ? `Edit ${schema.title}` : `Add ${schema.title}`;
  els.editorStatus.textContent = "";
  els.editorStatus.className = "form-status";
  els.editorFields.replaceChildren();

  for (const field of schema.fields) {
    const row = createEl("div", "form-row");
    const id = `editor-${field.key}`;
    const label = createEl("label", "", field.label);
    label.htmlFor = id;

    let input;
    if (field.type === "textarea") {
      input = document.createElement("textarea");
      input.rows = 3;
    } else {
      input = document.createElement("input");
      input.type = field.type;
    }
    input.id = id;
    input.name = field.key;
    input.required = Boolean(field.required);

    if (existingItem) {
      if (field.key === "stackCsv") {
        input.value = (existingItem.stack || []).join(", ");
      } else {
        input.value = existingItem[field.key] || "";
      }
    }

    row.append(label, input);
    els.editorFields.append(row);
  }

  els.editorDialog.showModal();
}

function setupEditorForm() {
  document.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-add-section]");
    if (!btn) return;
    openEditor(btn.dataset.addSection, null);
  });

  els.editorForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!state.editorContext) return;
    const { section, existingItem } = state.editorContext;
    const schema = SECTION_SCHEMAS[section];

    const formData = new FormData(els.editorForm);
    const item = existingItem ? { ...existingItem } : {};
    for (const field of schema.fields) {
      const val = String(formData.get(field.key) || "").trim();
      if (field.key === "stackCsv") {
        item.stack = val ? val.split(",").map((s) => s.trim()).filter(Boolean) : [];
      } else {
        item[field.key] = val;
      }
    }
    if (section === "projects" && !item.highlights) {
      item.highlights = [item.summary];
    }

    els.editorStatus.textContent = "Saving...";
    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, item }),
      });
      const data = await res.json();
      if (!res.ok) {
        els.editorStatus.className = "form-status is-error";
        els.editorStatus.textContent = data.error || "Save failed.";
        return;
      }
      state.portfolio = data.portfolio;
      renderAll();
      els.editorDialog.close();
    } catch {
      els.editorStatus.className = "form-status is-error";
      els.editorStatus.textContent = "Network error while saving.";
    }
  });
}

function setupFilters() {
  els.projectFilters.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-filter]");
    if (!btn) return;
    state.activeFilter = btn.dataset.filter || "All";
    for (const b of els.projectFilters.querySelectorAll("button")) {
      b.classList.toggle("is-active", b === btn);
    }
    renderProjects();
  });
}

function setupContactForm() {
  els.contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    els.contactStatus.className = "form-status";
    els.contactStatus.textContent = "Sending...";

    const formData = new FormData(els.contactForm);
    const payload = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      message: String(formData.get("message") || "").trim(),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        els.contactStatus.className = "form-status is-error";
        els.contactStatus.textContent = data.error || "Could not send message.";
        return;
      }
      els.contactStatus.textContent = data.message;
      els.contactForm.reset();
    } catch {
      els.contactStatus.className = "form-status is-error";
      els.contactStatus.textContent = "Network error while sending message.";
    }
  });
}

function setupDialogLightDismissFallback() {
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (e) => {
        pressedOutside = outside(e, dialog);
      });
      dialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && outside(e, dialog)) dialog.close();
      });
    }
  }
}

function renderAll() {
  if (!state.portfolio) return;
  renderProfile(state.portfolio.profile);
  renderSkills(state.portfolio.skills);
  renderProjects();
  renderHackathons();
  renderCertificates();
  renderLinkedinPosts();
  renderCreator(state.portfolio.youtube);
  renderTimeline(state.portfolio.timeline);
  window.dispatchEvent(new CustomEvent("portfolio:rendered"));
}

function setupBackgroundMusic() {
  const audio = els.bgMusic;
  const btn = els.musicToggleBtn;
  if (!audio || !btn) return;

  audio.volume = 0.5;
  let userPaused = false;

  const updateBtn = () => {
    const activelyAudible = !audio.paused && !audio.muted && !audio.ended;
    if (activelyAudible) {
      btn.textContent = "♪ Pause";
    } else if (!audio.paused && audio.muted && !userPaused) {
      btn.textContent = "♪ Tap for Sound";
    } else {
      btn.textContent = "♪ Play";
    }
    btn.setAttribute("aria-pressed", String(activelyAudible));
  };

  const tryUnmutedPlay = async () => {
    if (userPaused) return false;
    audio.muted = false;
    try {
      await audio.play();
      updateBtn();
      return true;
    } catch {
      return false;
    }
  };

  const startAutoplay = async () => {
    const ok = await tryUnmutedPlay();
    if (ok) return;

    // Browser blocked unmuted autoplay on initial load:
    // Start playing muted immediately so the track is already running,
    // then unmute automatically on the very first user gesture.
    audio.muted = true;
    try {
      await audio.play();
    } catch {
      // Ignore if even muted play is deferred
    }
    updateBtn();
  };

  audio.addEventListener("play", updateBtn);
  audio.addEventListener("pause", updateBtn);
  audio.addEventListener("volumechange", updateBtn);

  startAutoplay();

  const unlockSound = async () => {
    if (userPaused) return;
    audio.muted = false;
    if (audio.paused) {
      await tryUnmutedPlay();
    } else {
      updateBtn();
    }
    if (!audio.paused && !audio.muted) {
      window.removeEventListener("pointerdown", unlockSound);
      window.removeEventListener("click", unlockSound);
      window.removeEventListener("touchstart", unlockSound);
      window.removeEventListener("keydown", unlockSound);
    }
  };

  window.addEventListener("pointerdown", unlockSound, { passive: true });
  window.addEventListener("click", unlockSound, { passive: true });
  window.addEventListener("touchstart", unlockSound, { passive: true });
  window.addEventListener("keydown", unlockSound, { passive: true });

  btn.addEventListener("click", async (event) => {
    event.stopPropagation();
    if (!audio.paused && !audio.muted) {
      userPaused = true;
      audio.pause();
    } else {
      userPaused = false;
      audio.muted = false;
      await tryUnmutedPlay();
    }
    updateBtn();
  });
}

const ROUTE_TO_PAGE = {
  "/": "home",
  "/about": "home",
  "/skills": "skills",
  "/github": "github",
  "/hackathons": "hackathons",
  "/certificates": "certificates",
  "/linkedin": "linkedin",
  "/youtube": "youtube",
};

function applyRoute(pathname, push = false) {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  const activePage = ROUTE_TO_PAGE[normalized] || "home";

  if (push && window.location.pathname !== normalized) {
    window.history.pushState({ path: normalized }, "", normalized);
  }

  for (const sec of document.querySelectorAll("[data-pages]")) {
    const pages = (sec.dataset.pages || "").split(/\s+/);
    const show = pages.includes("all") || pages.includes(activePage);
    sec.hidden = !show;
    if (show) {
      sec.classList.add("is-visible");
    }
  }

  for (const link of document.querySelectorAll(".nav-links a[data-route]")) {
    const route = link.dataset.route || "/";
    const targetPage = ROUTE_TO_PAGE[route] || "home";
    link.classList.toggle("is-current", targetPage === activePage);
  }

  window.scrollTo({ top: 0, behavior: "instant" });
  window.dispatchEvent(new CustomEvent("portfolio:rendered"));
}

function setupRouter() {
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-route]");
    if (!link) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    applyRoute(link.dataset.route || "/", true);
  });

  window.addEventListener("popstate", () => {
    applyRoute(window.location.pathname, false);
  });

  applyRoute(window.location.pathname, false);
}

async function init() {
  els.footerYear.textContent = String(new Date().getFullYear());
  setupRouter();
  setupFilters();
  setupEditorForm();
  setupContactForm();
  setupDialogLightDismissFallback();
  setupBackgroundMusic();
  els.printResumeBtn.addEventListener("click", () => window.print());

  const [portfolioRes, githubRes] = await Promise.allSettled([
    fetch("/api/portfolio").then((r) => r.json()),
    fetch("/api/github-live").then((r) => r.json()),
  ]);

  if (portfolioRes.status === "fulfilled") {
    state.portfolio = portfolioRes.value;
    renderAll();
  }

  if (githubRes.status === "fulfilled" && githubRes.value?.live) {
    state.githubLive = githubRes.value;
    const reposCount = githubRes.value.profile?.publicRepos;
    if (typeof reposCount === "number") {
      els.githubLiveChip.textContent = `GitHub Live • ${reposCount} Repos`;
    }
    renderProjects();
  } else {
    els.githubLiveChip.textContent = "GitHub Profile Linked";
  }
}

init();
