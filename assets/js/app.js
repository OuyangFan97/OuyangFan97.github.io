/**
 * Academic Homepage Engine — Aurora Spotlight Pro (Zero-Dependency Static Renderer)
 * 特性：流动极光 + 交互星尘画布、双层边框聚光灯、灵动岛液态滑块、
 * View Transition 圆形涟漪深浅色转场、打字机关键词、3D 镜面微倾头像、
 * 数据驱动可拖拽/可点击研究星图、以及全站 7 大独立板块与 Ctrl+K 快捷搜索。
 */
(function () {
  "use strict";

  const NAV_ITEMS = [
    { id: "home", label: "Home" },
    { id: "research", label: "Research" },
    { id: "teaching", label: "Teaching" },
    { id: "data", label: "Data" },
    { id: "code", label: "Code" },
    { id: "resources", label: "Resources" },
    { id: "cv", label: "CV" }
  ];

  const VALID_ROUTES = new Set(NAV_ITEMS.map((i) => i.id));
  const REDUCED_MOTION =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const state = {
    route: "home",
    mobileMenuOpen: false,
    filters: {
      researchCat: "All",
      researchQuery: "",
      dataCat: "All",
      dataQuery: "",
      codeType: "All",
      codeQuery: "",
      resourceCat: "全部",
      resourceQuery: ""
    },
    openAbstracts: {},
    openBibtex: {},
    searchOpen: false,
    searchQuery: "",
    searchIndex: 0,
    selectedNodeId: null
  };

  let graphRafId = null;
  let typewriterTimer = null;
  let bgRafId = null;

  /* ================= Utilities ================= */
  function data() {
    const d = window.SITE_DATA || {};
    return {
      profile: d.profile || {},
      research: Array.isArray(d.research) ? d.research : [],
      teaching: Array.isArray(d.teaching) ? d.teaching : [],
      datasets: Array.isArray(d.datasets) ? d.datasets : [],
      code: Array.isArray(d.code) ? d.code : [],
      resources: Array.isArray(d.resources) ? d.resources : [],
      cv: d.cv || { sections: [] }
    };
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function icon(name) {
    const icons = {
      sun: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
      moon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
      search: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
      menu: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>`,
      mail: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
      github: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>`,
      scholar: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
      orcid: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9 10v6M9 7h.01M13 16v-6h2a3 3 0 0 1 0 6h-2z"/></svg>`,
      link: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
      repo: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`,
      download: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
      copy: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
      print: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>`
    };
    return icons[name] || icons.link;
  }

  function renderLinkBtn(link, sizeClass) {
    if (!link || !link.url) return "";
    const isHash = link.url.startsWith("#");
    const cls = [
      "btn",
      sizeClass || "btn-sm",
      link.type === "primary" ? "btn-primary" : "btn-accent-soft"
    ].join(" ");
    const suffix = isHash ? " →" : " ↗";
    if (isHash) {
      return `<a class="${cls}" href="${esc(link.url)}">${esc(link.label)}${suffix}</a>`;
    }
    return `<a class="${cls}" href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${esc(link.label)}${suffix}</a>`;
  }

  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast("BibTeX 已复制到剪贴板 ✓"),
        () => fallbackCopy(text)
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("BibTeX 已复制到剪贴板 ✓");
    } catch (_err) {
      showToast("复制失败，请手动选中复制");
    }
    document.body.removeChild(ta);
  }

  /* ================= Circular Ripple Theme Toggle ================= */
  function getTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("academic-site-theme", theme);
    } catch (_e) {
      // Ignore storage errors
    }
    updateThemeButton();
  }

  function toggleTheme(event, triggerEl) {
    const next = getTheme() === "dark" ? "light" : "dark";
    const canTransition = typeof document.startViewTransition === "function" && !REDUCED_MOTION;

    if (!canTransition) {
      applyTheme(next);
      showToast(next === "dark" ? "已切换为深色极光模式" : "已切换为浅色珍珠模式");
      return;
    }

    let x = window.innerWidth / 2;
    let y = 32;
    if (event && typeof event.clientX === "number" && (event.clientX > 0 || event.clientY > 0)) {
      x = event.clientX;
      y = event.clientY;
    } else if (triggerEl) {
      const rect = triggerEl.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    }

    const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transition = document.startViewTransition(() => applyTheme(next));
    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`]
          },
          {
            duration: 500,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)"
          }
        );
      })
      .catch(() => {});
  }

  function updateThemeButton() {
    const btn = document.getElementById("themeToggleBtn");
    if (!btn) return;
    const isDark = getTheme() === "dark";
    btn.innerHTML = isDark ? icon("sun") : icon("moon");
    btn.setAttribute("aria-label", isDark ? "切换为浅色模式" : "切换为深色模式");
    btn.setAttribute("title", isDark ? "切换为浅色模式" : "切换为深色模式");
  }

  /* ================= Routing ================= */
  function parseHashRoute() {
    const raw = (window.location.hash || "").replace(/^#\/?/, "").trim().toLowerCase();
    if (raw === "about") return "home";
    return VALID_ROUTES.has(raw) ? raw : "home";
  }

  function navigate(route) {
    const target = VALID_ROUTES.has(route) ? route : "home";
    state.mobileMenuOpen = false;
    if (window.location.hash !== `#${target}` && !(target === "home" && !window.location.hash)) {
      window.location.hash = `#${target}`;
    } else {
      state.route = target;
      renderApp();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ================= Dynamic Island Header & Sliding Indicator ================= */
  let headerMounted = false;

  function renderHeader() {
    const { profile } = data();
    const header = document.getElementById("siteHeader");
    const isDark = getTheme() === "dark";

    if (!headerMounted) {
      const navHtml = NAV_ITEMS.map(
        (item) =>
          `<a class="nav-link" href="#${item.id}" data-nav="${item.id}">${esc(item.label)}</a>`
      ).join("");

      header.innerHTML = `
        <div class="nav-wrap">
          <nav class="nav-island" aria-label="主导航">
            <a class="brand-btn" href="#home" aria-label="返回首页">
              <span class="brand-orb">${esc(profile.initials || "A")}</span>
              <span>${esc(profile.name || "Academic")}</span>
            </a>

            <div class="nav-links" id="navLinks">
              <div class="nav-hover-pill" id="navHoverPill"></div>
              <div class="nav-indicator" id="navIndicator"></div>
              ${navHtml}
            </div>

            <div class="nav-actions">
              <button type="button" class="search-trigger" data-action="open-search" aria-label="全站搜索 (Ctrl+K)" title="全站搜索 (Ctrl+K)">
                ${icon("search")}
                <span class="search-label">搜索</span>
                <span class="kbd">⌘K</span>
              </button>
              <button type="button" id="themeToggleBtn" class="icon-btn" data-action="toggle-theme" aria-label="${isDark ? "切换为浅色模式" : "切换为深色模式"}" title="${isDark ? "切换为浅色模式" : "切换为深色模式"}">
                ${isDark ? icon("sun") : icon("moon")}
              </button>
              <button type="button" class="icon-btn mobile-menu-btn" data-action="toggle-menu" aria-label="展开菜单">
                ${icon("menu")}
              </button>
            </div>
          </nav>

          <div class="mobile-drawer" id="mobileDrawer">
            ${NAV_ITEMS.map(
              (item) =>
                `<a class="nav-link" href="#${item.id}" data-mobile-nav="${item.id}">${esc(item.label)}</a>`
            ).join("")}
          </div>
        </div>
      `;
      headerMounted = true;
      bindNavMagneticHover();
      syncHeaderState(true);
    } else {
      syncHeaderState(false);
    }
  }

  function bindNavMagneticHover() {
    if (REDUCED_MOTION) return;
    const nav = document.getElementById("navLinks");
    const hoverPill = document.getElementById("navHoverPill");
    if (!nav || !hoverPill) return;

    const links = nav.querySelectorAll(".nav-link");
    links.forEach((link) => {
      link.addEventListener("pointerenter", () => {
        hoverPill.style.width = `${link.offsetWidth}px`;
        hoverPill.style.transform = `translateX(${link.offsetLeft}px)`;
        hoverPill.style.opacity = "1";
      });
      link.addEventListener("pointermove", (e) => {
        const rect = link.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.28;
        link.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1.06)`;
      });
      link.addEventListener("pointerleave", () => {
        link.style.transform = "";
      });
    });

    nav.addEventListener("pointerleave", () => {
      hoverPill.style.opacity = "0";
    });
  }

  function syncHeaderState(instant) {
    document.querySelectorAll("#navLinks .nav-link").forEach((el) => {
      el.classList.toggle("is-active", el.getAttribute("data-nav") === state.route);
    });
    document.querySelectorAll("#mobileDrawer .nav-link").forEach((el) => {
      el.classList.toggle("is-active", el.getAttribute("data-mobile-nav") === state.route);
    });
    const drawer = document.getElementById("mobileDrawer");
    if (drawer) drawer.classList.toggle("is-open", state.mobileMenuOpen);
    updateThemeButton();
    updateNavIndicator(instant);
  }

  function updateNavIndicator(instant) {
    const indicator = document.getElementById("navIndicator");
    const active = document.querySelector("#navLinks .nav-link.is-active");
    if (!indicator || !active) return;
    if (instant) {
      indicator.style.transition = "none";
      indicator.style.width = `${active.offsetWidth}px`;
      indicator.style.transform = `translateX(${active.offsetLeft}px)`;
      indicator.style.opacity = "1";
      indicator.getBoundingClientRect();
      indicator.style.transition = "";
    } else {
      indicator.style.width = `${active.offsetWidth}px`;
      indicator.style.transform = `translateX(${active.offsetLeft}px)`;
      indicator.style.opacity = "1";
    }
  }

  function renderFooter() {
    const { profile } = data();
    const year = new Date().getFullYear();
    const footer = document.getElementById("siteFooter");
    footer.innerHTML = `
      <div class="container footer-inner">
        <div>© ${year} ${esc(profile.name || "Your Name")}${profile.affiliation ? ` · ${esc(profile.affiliation)}` : ""}</div>
        <div>
          <span>${esc(profile.footerNote || "Hosted on GitHub Pages")}</span>
          <span> · </span>
          <button type="button" class="text-accent" data-action="open-search">Ctrl+K 全站搜索</button>
        </div>
      </div>
    `;
  }

  /* ================= Data-Driven Research Constellation Model ================= */
  function buildGraphModel() {
    const { profile, research, datasets, code, resources } = data();
    const nodes = [];
    const edges = [];

    const fields = (profile.interests || ["Research"]).slice(0, 2);
    const fieldCoords = [
      { x: 0.48, y: 0.44 },
      { x: 0.72, y: 0.30 }
    ];
    fields.forEach((f, idx) => {
      nodes.push({
        id: `field-${idx}`,
        type: "Field",
        label: f,
        shortLabel: f.length > 20 ? f.slice(0, 18) + "…" : f,
        title: f,
        desc: `核心研究方向之一，串联本站相关的论文、公开数据集与开源实现。`,
        route: "research",
        links: [{ label: "查看相关论文", url: "#research", type: "primary" }],
        x: fieldCoords[idx].x,
        y: fieldCoords[idx].y,
        r: 11
      });
    });
    if (fields.length > 1) edges.push(["field-0", "field-1"]);

    const paperCoords = [
      { x: 0.25, y: 0.26 },
      { x: 0.23, y: 0.70 }
    ];
    research.slice(0, 2).forEach((p, idx) => {
      const short = p.title.split(":")[0].split(",")[0];
      nodes.push({
        id: `paper-${idx}`,
        type: "Paper",
        label: short.length > 22 ? short.slice(0, 20) + "…" : short,
        title: p.title,
        meta: [p.status || p.category, p.year].filter(Boolean).join(" · "),
        desc: p.abstract || p.venue || "",
        route: "research",
        links: (p.links || []).slice(0, 3),
        x: paperCoords[idx].x,
        y: paperCoords[idx].y,
        r: 9.5
      });
      edges.push(["field-0", `paper-${idx}`]);
      if (idx === 0 && fields.length > 1) edges.push(["field-1", `paper-${idx}`]);
    });

    if (datasets[0]) {
      const d = datasets[0];
      nodes.push({
        id: "data-0",
        type: "Data",
        label: d.category || "Dataset",
        title: d.name,
        meta: [d.version, d.format, d.host].filter(Boolean).join(" · "),
        desc: d.description || "",
        route: "data",
        links: (d.links || []).slice(0, 2),
        x: 0.54,
        y: 0.77,
        r: 9
      });
      edges.push(["field-0", "data-0"]);
      if (research.length > 0) edges.push(["paper-0", "data-0"]);
    }

    if (code[0]) {
      const c = code[0];
      nodes.push({
        id: "code-0",
        type: "Code",
        label: c.name,
        title: c.name,
        meta: [c.type, c.language, c.version].filter(Boolean).join(" · "),
        desc: c.description || "",
        route: "code",
        links: (c.links || []).slice(0, 2),
        x: 0.80,
        y: 0.65,
        r: 9
      });
      edges.push([fields.length > 1 ? "field-1" : "field-0", "code-0"]);
      if (datasets[0]) edges.push(["data-0", "code-0"]);
    }

    if (resources[0]) {
      const r = resources[0];
      nodes.push({
        id: "res-0",
        type: "Resource",
        label: r.category || "Resources",
        title: r.title,
        meta: [r.category, r.format, r.updated].filter(Boolean).join(" · "),
        desc: r.description || "",
        route: "resources",
        links: (r.links || []).slice(0, 2),
        x: 0.16,
        y: 0.48,
        r: 8.5
      });
      if (research.length > 1) edges.push(["paper-1", "res-0"]);
      else edges.push(["field-0", "res-0"]);
    }

    return { nodes, edges };
  }

  function renderInspectorContent(node) {
    if (!node) return "";
    const routeNames = {
      research: "Research",
      data: "Data",
      code: "Code",
      resources: "Resources",
      teaching: "Teaching"
    };
    return `
      <div>
        <div class="card-top-row" style="margin-bottom:6px;">
          <span class="badge font-mono">${esc(node.type)}</span>
          <span class="font-mono text-muted" style="font-size:0.74rem;">${esc(node.meta || "点击或拖动左侧星图节点")}</span>
        </div>
        <h3 class="inspector-title">${esc(node.title)}</h3>
        <p class="inspector-desc">${esc(node.desc)}</p>
      </div>
      <div class="btn-row">
        <a class="btn btn-sm btn-primary" href="#${esc(node.route)}">进入 ${esc(routeNames[node.route] || node.route)} →</a>
        ${(node.links || []).slice(0, 2).map((l) => renderLinkBtn(l, "btn-sm")).join("")}
      </div>
    `;
  }

  /* ================= Page Renderers ================= */
  function renderHome() {
    const { profile, research, teaching, datasets, code, resources } = data();
    const featured = research.filter((p) => p.featured);
    const homePapers = (featured.length ? featured : research).slice(0, 2);
    const graph = buildGraphModel();
    const activeNode =
      graph.nodes.find((n) => n.id === state.selectedNodeId) ||
      graph.nodes.find((n) => n.type === "Paper") ||
      graph.nodes[0];
    if (activeNode) state.selectedNodeId = activeNode.id;

    const avatarMarkup = profile.avatar
      ? `<img class="avatar-img" src="${esc(profile.avatar)}" alt="${esc(profile.name || "Avatar")}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
         <div class="avatar-fallback" style="display:none;">${esc(profile.initials || "A")}</div>`
      : `<div class="avatar-fallback">${esc(profile.initials || "A")}</div>`;

    const socialsHtml = (profile.socials || [])
      .filter((s) => s && s.url)
      .map(
        (s) => `
          <a class="social-pill" href="${esc(s.url)}" ${s.url.startsWith("mailto:") ? "" : 'target="_blank" rel="noopener noreferrer"'}>
            ${icon(s.icon)}
            <span>${esc(s.label)}</span>
          </a>
        `
      )
      .join("");

    const newsHtml =
      Array.isArray(profile.news) && profile.news.length
        ? `
          <section class="spot-card">
            <div class="section-head">
              <h2 class="section-title"><span class="kicker">✦</span> Recent Updates · 近期动态</h2>
              <span class="font-mono text-muted" style="font-size:0.78rem;">${profile.news.length} updates</span>
            </div>
            <div class="news-grid">
              ${profile.news
                .slice(0, 3)
                .map(
                  (n) => `
                    <div class="news-item">
                      <div class="news-date">${esc(n.date)}</div>
                      <div class="news-text">${esc(n.text)}</div>
                    </div>
                  `
                )
                .join("")}
            </div>
          </section>
        `
        : "";

    return `
      <div class="home-stack">
        <!-- Tier 1: Cinematic Aurora Hero + 3D Specular Tilt Portrait -->
        <section class="hero-grid">
          <div class="hero-left">
            <div class="status-pill">
              <span class="pulse-dot"></span>
              <span>${esc([profile.role, profile.department].filter(Boolean).join(" · ") || "Academic Researcher")}</span>
            </div>

            <h1 class="hero-display-name">
              <span class="grad-name">${esc(profile.name || "Your Name")}</span>${profile.cnName ? `<span class="hero-cn-name">${esc(profile.cnName)}</span>` : ""}
            </h1>

            <div class="typewriter-line">
              研究聚焦 <span class="typewriter-word" id="typewriterTarget">${esc((profile.interests || ["Economics"])[0])}</span><span class="typewriter-caret"></span>
            </div>

            <div class="bio-stack">
              ${(profile.bio || []).map((p) => `<p>${esc(p)}</p>`).join("")}
            </div>

            <div class="hero-cta-row">
              <a class="btn btn-primary" href="#research">Explore Research →</a>
              <a class="btn" href="#cv">${icon("download")} 查看 / 下载 CV</a>
              <button type="button" class="btn" data-action="open-search">${icon("search")} ⌘K 搜索</button>
            </div>

            ${socialsHtml ? `<div class="social-row">${socialsHtml}</div>` : ""}
          </div>

          <div class="tilt-wrap">
            <aside class="spot-card spot-card-interactive portrait-card" id="tiltCard">
              <div class="card-sheen"></div>
              <div>
                <div class="avatar-frame">
                  <div class="avatar-inner">${avatarMarkup}</div>
                </div>
                <div class="portrait-name">${esc(profile.name || "Your Name")}</div>
                <div class="portrait-sub">${esc([profile.affiliation, profile.location].filter(Boolean).join(" · "))}</div>
                ${profile.office ? `<div class="portrait-meta">${esc(profile.office)}</div>` : ""}
              </div>

              <div class="mini-metrics">
                <a class="mini-metric" href="#research"><div class="mini-metric-val">${research.length}</div><div class="mini-metric-lbl">Papers</div></a>
                <a class="mini-metric" href="#data"><div class="mini-metric-val">${datasets.length}</div><div class="mini-metric-lbl">Data</div></a>
                <a class="mini-metric" href="#code"><div class="mini-metric-val">${code.length}</div><div class="mini-metric-lbl">Code</div></a>
                <a class="mini-metric" href="#resources"><div class="mini-metric-val">${resources.length}</div><div class="mini-metric-lbl">Notes</div></a>
              </div>
            </aside>
          </div>
        </section>

        <!-- Tier 2: Data-Driven Interactive Research Constellation -->
        <section class="spot-card constellation-shell">
          <div class="section-head" style="margin-bottom:0;">
            <h2 class="section-title"><span class="kicker">◈</span> Research Constellation · 交互研究星图</h2>
            <span class="font-mono text-muted" style="font-size:0.76rem;">自动关联 data/*.js · 点击或拖拽节点交互</span>
          </div>
          <div class="constellation-grid">
            <div class="constellation-canvas-box">
              <canvas id="constellationCanvas"></canvas>
              <div class="graph-legend">
                <span class="legend-pill" style="color:var(--node-field);">● Field</span>
                <span class="legend-pill" style="color:var(--node-paper);">● Paper</span>
                <span class="legend-pill" style="color:var(--node-data);">● Data</span>
                <span class="legend-pill" style="color:var(--node-code);">● Code</span>
                <span class="legend-pill" style="color:var(--node-resource);">● Resource</span>
              </div>
            </div>
            <div class="graph-inspector" id="graphInspector">
              ${renderInspectorContent(activeNode)}
            </div>
          </div>
        </section>

        <!-- Tier 3: Selected Research -->
        <section class="spot-card">
          <div class="section-head">
            <h2 class="section-title"><span class="kicker">✦</span> Selected Research · 精选论文</h2>
            <a class="section-more" href="#research">查看全部 ${research.length} 篇 →</a>
          </div>
          <div class="featured-paper-list">
            ${homePapers
              .map((p) => {
                const key = `home-${p.id}`;
                const absOpen = !!state.openAbstracts[key];
                const bibOpen = !!state.openBibtex[key];
                return `
                  <article class="featured-paper-row">
                    <div class="paper-head-line">
                      <div>
                        <h3 class="card-title">${esc(p.title)}</h3>
                        <p class="card-desc" style="margin-top:4px;">
                          ${[p.coauthors, p.venue].filter(Boolean).map(esc).join(" · ")}
                          ${p.status && !(p.venue || "").includes(p.status) ? ` <span class="badge" style="margin-left:6px;">${esc(p.status)}</span>` : ""}
                        </p>
                      </div>
                      <div class="btn-row" style="flex-shrink:0;">
                        ${p.abstract ? `<button type="button" class="btn btn-sm ${absOpen ? "btn-primary" : ""}" data-action="toggle-abstract" data-id="${esc(key)}">ABS</button>` : ""}
                        ${p.bibtex ? `<button type="button" class="btn btn-sm font-mono ${bibOpen ? "btn-primary" : ""}" data-action="toggle-bibtex" data-id="${esc(key)}">BIB</button>` : ""}
                        ${(p.links || []).slice(0, 3).map((l) => renderLinkBtn(l, "btn-sm")).join("")}
                      </div>
                    </div>
                    ${absOpen && p.abstract ? `<div class="paper-drawer">${esc(p.abstract)}</div>` : ""}
                    ${
                      bibOpen && p.bibtex
                        ? `<div class="paper-drawer bibtex-wrap"><button type="button" class="btn btn-sm btn-accent-soft copy-bib-btn" data-action="copy-bibtex" data-paper-id="${esc(p.id)}">${icon("copy")} 复制</button><pre class="bibtex-pre">${esc(p.bibtex)}</pre></div>`
                        : ""
                    }
                  </article>
                `;
              })
              .join("")}
          </div>
        </section>

        <!-- Tier 4: 4-Card Simultaneous-Spotlight Portals (Data & Code Separated) -->
        <section class="portal-grid-4">
          <article class="spot-card spot-card-interactive portal-card" data-route="data">
            <div class="card-sheen"></div>
            <div>
              <div class="portal-kicker">01 / DATA</div>
              <h2 class="portal-heading">公开数据集</h2>
              <p class="portal-preview">${datasets[0] ? esc(datasets[0].name) : "结构化公开数据集与口径字典目录"}</p>
            </div>
            <div class="portal-footer">
              <span class="font-mono">${datasets.length} datasets</span>
              <span class="portal-arrow">进入 →</span>
            </div>
          </article>

          <article class="spot-card spot-card-interactive portal-card" data-route="code">
            <div class="card-sheen"></div>
            <div>
              <div class="portal-kicker">02 / CODE</div>
              <h2 class="portal-heading">开源代码库</h2>
              <p class="portal-preview font-mono">${code[0] ? `${esc(code[0].name)} · ${esc(code[0].language)}` : "求解器、工具包与论文复现仓库"}</p>
            </div>
            <div class="portal-footer">
              <span class="font-mono">${code.length} repos</span>
              <span class="portal-arrow">进入 →</span>
            </div>
          </article>

          <article class="spot-card spot-card-interactive portal-card" data-route="teaching">
            <div class="card-sheen"></div>
            <div>
              <div class="portal-kicker">03 / TEACHING</div>
              <h2 class="portal-heading">教学课程</h2>
              <p class="portal-preview">${teaching[0] ? `${esc(teaching[0].code)} · ${esc(teaching[0].title)}` : "课程大纲、讲义与实操代码"}</p>
            </div>
            <div class="portal-footer">
              <span class="font-mono">${teaching.length} courses</span>
              <span class="portal-arrow">进入 →</span>
            </div>
          </article>

          <article class="spot-card spot-card-interactive portal-card" data-route="resources">
            <div class="card-sheen"></div>
            <div>
              <div class="portal-kicker">04 / RESOURCES</div>
              <h2 class="portal-heading">搜集的资料</h2>
              <p class="portal-preview">${resources[0] ? esc(resources[0].title) : "文献精读清单、方法笔记与数据导航"}</p>
            </div>
            <div class="portal-footer">
              <span class="font-mono">${resources.length} guides</span>
              <span class="portal-arrow">进入 →</span>
            </div>
          </article>
        </section>

        ${newsHtml}
      </div>
    `;
  }

  function renderResearch() {
    const { research } = data();
    const categories = ["All", ...Array.from(new Set(research.map((p) => p.category).filter(Boolean)))];
    const q = state.filters.researchQuery.trim().toLowerCase();

    const filtered = research.filter((p) => {
      const catOk = state.filters.researchCat === "All" || p.category === state.filters.researchCat;
      if (!catOk) return false;
      if (!q) return true;
      const hay = [p.title, p.coauthors, p.venue, p.status, p.abstract, ...(p.tags || [])].join(" ").toLowerCase();
      return hay.includes(q);
    });

    return `
      <div>
        <div class="page-header">
          <div>
            <span class="kicker">Research & Papers</span>
            <h1 class="page-title">论文与工作论文</h1>
            <p class="page-subtitle">支持分类筛选、关键词搜索、摘要折叠展开与 BibTeX 一键复制。</p>
          </div>
          <span class="badge font-mono">${filtered.length} / ${research.length} Papers</span>
        </div>

        <div class="toolbar">
          <div class="filter-pills">
            ${categories
              .map(
                (c) =>
                  `<button type="button" class="filter-pill ${state.filters.researchCat === c ? "is-active" : ""}" data-filter-group="researchCat" data-filter-value="${esc(c)}">${esc(c)}</button>`
              )
              .join("")}
          </div>
          <div class="filter-input-wrap">
            <span class="filter-input-icon">${icon("search")}</span>
            <input type="text" class="filter-input" data-query-key="researchQuery" value="${esc(state.filters.researchQuery)}" placeholder="搜索标题、合作者或关键词…" />
          </div>
        </div>

        <div class="stack-list">
          ${
            filtered.length
              ? filtered
                  .map((p) => {
                    const key = `pub-${p.id}`;
                    const absOpen = !!state.openAbstracts[key];
                    const bibOpen = !!state.openBibtex[key];
                    return `
                      <article class="spot-card">
                        <div class="card-top-row">
                          <div class="chip-row">
                            <span class="badge">${esc(p.category)}</span>
                            ${p.status && p.status !== p.category ? `<span class="badge badge-subtle">${esc(p.status)}</span>` : ""}
                          </div>
                          <span class="font-mono text-muted" style="font-size:0.8rem;">${esc(p.year)}</span>
                        </div>
                        <h2 class="card-title card-title-lg">${esc(p.title)}</h2>
                        <p class="card-desc">${[p.coauthors, p.venue].filter(Boolean).map(esc).join(" · ")}</p>
                        ${Array.isArray(p.tags) && p.tags.length ? `<div class="chip-row" style="margin-top:10px;">${p.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>` : ""}
                        <div class="btn-row" style="margin-top:14px;">
                          ${p.abstract ? `<button type="button" class="btn btn-sm ${absOpen ? "btn-primary" : ""}" data-action="toggle-abstract" data-id="${esc(key)}">${absOpen ? "收起摘要" : "展开摘要"}</button>` : ""}
                          ${p.bibtex ? `<button type="button" class="btn btn-sm font-mono ${bibOpen ? "btn-primary" : ""}" data-action="toggle-bibtex" data-id="${esc(key)}">BibTeX</button>` : ""}
                          ${(p.links || []).map((l) => renderLinkBtn(l, "btn-sm")).join("")}
                        </div>
                        ${absOpen && p.abstract ? `<div class="paper-drawer">${esc(p.abstract)}</div>` : ""}
                        ${
                          bibOpen && p.bibtex
                            ? `<div class="paper-drawer bibtex-wrap"><button type="button" class="btn btn-sm btn-accent-soft copy-bib-btn" data-action="copy-bibtex" data-paper-id="${esc(p.id)}">${icon("copy")} 复制</button><pre class="bibtex-pre">${esc(p.bibtex)}</pre></div>`
                            : ""
                        }
                      </article>
                    `;
                  })
                  .join("")
              : `<div class="spot-card empty-state">未找到符合条件的论文。</div>`
          }
        </div>
      </div>
    `;
  }

  function renderTeaching() {
    const { teaching } = data();
    return `
      <div>
        <div class="page-header">
          <div>
            <span class="kicker">Teaching</span>
            <h1 class="page-title">教学与课程资料</h1>
            <p class="page-subtitle">教授课程列表、课程大纲（Syllabus）、讲义与配套课堂实验代码。</p>
          </div>
          <span class="badge font-mono">${teaching.length} Courses</span>
        </div>

        <div class="grid-2">
          ${
            teaching.length
              ? teaching
                  .map(
                    (c) => `
                      <article class="spot-card card-flex-col">
                        <div>
                          <div class="card-top-row">
                            <span class="badge font-mono">${esc(c.code)} · ${esc(c.level)}</span>
                            <span class="font-mono text-muted" style="font-size:0.8rem;">${esc(c.term)}</span>
                          </div>
                          <h2 class="card-title card-title-lg">${esc(c.title)}</h2>
                          <p class="card-desc">${esc(c.description)}</p>
                          ${Array.isArray(c.topics) && c.topics.length ? `<div class="chip-row" style="margin-top:12px;">${c.topics.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>` : ""}
                        </div>
                        <div class="btn-row" style="padding-top:12px;border-top:1px solid var(--border);">
                          ${(c.links || []).map((l) => renderLinkBtn(l, "btn-sm")).join("")}
                        </div>
                      </article>
                    `
                  )
                  .join("")
              : `<div class="spot-card empty-state">暂无课程记录。</div>`
          }
        </div>
      </div>
    `;
  }

  function renderData() {
    const { datasets } = data();
    const categories = ["All", ...Array.from(new Set(datasets.map((d) => d.category).filter(Boolean)))];
    const q = state.filters.dataQuery.trim().toLowerCase();

    const filtered = datasets.filter((d) => {
      const catOk = state.filters.dataCat === "All" || d.category === state.filters.dataCat;
      if (!catOk) return false;
      if (!q) return true;
      const hay = [d.name, d.category, d.coverage, d.format, d.host, d.description, ...(d.tags || [])].join(" ").toLowerCase();
      return hay.includes(q);
    });

    return `
      <div>
        <div class="page-header">
          <div>
            <span class="kicker">Data Catalog</span>
            <h1 class="page-title">公开数据集目录</h1>
            <p class="page-subtitle">与 Code 独立呈现：记录数据集版本、格式与口径说明，大文件托管于 Zenodo / Dataverse / OSF。</p>
          </div>
          <span class="badge font-mono">${filtered.length} / ${datasets.length} Datasets</span>
        </div>

        <div class="toolbar">
          <div class="filter-pills">
            ${categories
              .map(
                (c) =>
                  `<button type="button" class="filter-pill ${state.filters.dataCat === c ? "is-active" : ""}" data-filter-group="dataCat" data-filter-value="${esc(c)}">${esc(c)}</button>`
              )
              .join("")}
          </div>
          <div class="filter-input-wrap">
            <span class="filter-input-icon">${icon("search")}</span>
            <input type="text" class="filter-input" data-query-key="dataQuery" value="${esc(state.filters.dataQuery)}" placeholder="搜索数据集、格式或主题…" />
          </div>
        </div>

        <div class="stack-list">
          ${
            filtered.length
              ? filtered
                  .map(
                    (d) => `
                      <article class="spot-card card-flex-col">
                        <div>
                          <div class="card-top-row">
                            <span class="badge">${esc(d.category)}</span>
                            <span class="font-mono text-muted" style="font-size:0.8rem;">${esc(d.version)}</span>
                          </div>
                          <h2 class="card-title card-title-lg">${esc(d.name)}</h2>
                          <p class="card-desc">${esc(d.description)}</p>
                        </div>
                        <div class="meta-strip">
                          <span>范围<strong>${esc(d.coverage || "-")}</strong></span>
                          <span>格式<strong>${esc(d.format || "-")}</strong></span>
                          <span>托管<strong>${esc([d.size, d.host].filter(Boolean).join(" · ") || "-")}</strong></span>
                          <span>许可<strong>${esc(d.license || "-")}</strong></span>
                        </div>
                        <div class="btn-row">
                          ${(d.links || []).map((l) => renderLinkBtn(l, "btn-sm")).join("")}
                        </div>
                      </article>
                    `
                  )
                  .join("")
              : `<div class="spot-card empty-state">未找到匹配的数据集。</div>`
          }
        </div>
      </div>
    `;
  }

  function renderCode() {
    const { code } = data();
    const types = ["All", ...Array.from(new Set(code.map((c) => c.type).filter(Boolean)))];
    const q = state.filters.codeQuery.trim().toLowerCase();

    const filtered = code.filter((c) => {
      const typeOk = state.filters.codeType === "All" || c.type === state.filters.codeType;
      if (!typeOk) return false;
      if (!q) return true;
      const hay = [c.name, c.type, c.language, c.version, c.description, ...(c.tags || [])].join(" ").toLowerCase();
      return hay.includes(q);
    });

    return `
      <div>
        <div class="page-header">
          <div>
            <span class="kicker">Code & Repositories</span>
            <h1 class="page-title">开源代码、求解器与论文复现包</h1>
            <p class="page-subtitle">与数据集独立呈现，集中索引开源工具包、算法求解器与发表论文的一键复现仓库。</p>
          </div>
          <span class="badge font-mono">${filtered.length} / ${code.length} Repos</span>
        </div>

        <div class="toolbar">
          <div class="filter-pills">
            ${types
              .map(
                (t) =>
                  `<button type="button" class="filter-pill ${state.filters.codeType === t ? "is-active" : ""}" data-filter-group="codeType" data-filter-value="${esc(t)}">${esc(t)}</button>`
              )
              .join("")}
          </div>
          <div class="filter-input-wrap">
            <span class="filter-input-icon">${icon("search")}</span>
            <input type="text" class="filter-input" data-query-key="codeQuery" value="${esc(state.filters.codeQuery)}" placeholder="搜索代码库或编程语言…" />
          </div>
        </div>

        <div class="grid-2">
          ${
            filtered.length
              ? filtered
                  .map(
                    (c) => `
                      <article class="spot-card card-flex-col">
                        <div>
                          <div class="card-top-row">
                            <span class="badge">${esc(c.type)}</span>
                            <span class="font-mono text-muted" style="font-size:0.8rem;">${esc(c.version || "")}</span>
                          </div>
                          <h2 class="card-title font-mono text-accent" style="display:flex;align-items:center;gap:7px;">
                            ${icon("repo")}
                            <span>${esc(c.name)}</span>
                          </h2>
                          <p class="card-desc">${esc(c.description)}</p>
                        </div>
                        <div style="display:flex;flex-direction:column;gap:12px;">
                          <div class="chip-row">
                            ${c.language ? `<span class="chip font-mono">${esc(c.language)}</span>` : ""}
                            ${(c.tags || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("")}
                          </div>
                          <div class="btn-row" style="padding-top:10px;border-top:1px solid var(--border);">
                            ${(c.links || []).map((l) => renderLinkBtn(l, "btn-sm")).join("")}
                          </div>
                        </div>
                      </article>
                    `
                  )
                  .join("")
              : `<div class="spot-card empty-state" style="grid-column:1/-1;">未找到匹配的代码仓库。</div>`
          }
        </div>
      </div>
    `;
  }

  function renderResources() {
    const { resources } = data();
    const categories = ["全部", ...Array.from(new Set(resources.map((r) => r.category).filter(Boolean)))];
    const q = state.filters.resourceQuery.trim().toLowerCase();

    const filtered = resources.filter((r) => {
      const catOk = state.filters.resourceCat === "全部" || r.category === state.filters.resourceCat;
      if (!catOk) return false;
      if (!q) return true;
      const hay = [r.title, r.category, r.format, r.description, ...(r.tags || [])].join(" ").toLowerCase();
      return hay.includes(q);
    });

    return `
      <div>
        <div class="page-header">
          <div>
            <span class="kicker">Curated Resources</span>
            <h1 class="page-title">搜集的学术资料与笔记</h1>
            <p class="page-subtitle">长期积累的方法精读清单、模型推导笔记、公开数据库导航与科研工具模板。</p>
          </div>
          <span class="badge font-mono">${filtered.length} / ${resources.length} Items</span>
        </div>

        <div class="toolbar">
          <div class="filter-pills">
            ${categories
              .map(
                (c) =>
                  `<button type="button" class="filter-pill ${state.filters.resourceCat === c ? "is-active" : ""}" data-filter-group="resourceCat" data-filter-value="${esc(c)}">${esc(c)}</button>`
              )
              .join("")}
          </div>
          <div class="filter-input-wrap">
            <span class="filter-input-icon">${icon("search")}</span>
            <input type="text" class="filter-input" data-query-key="resourceQuery" value="${esc(state.filters.resourceQuery)}" placeholder="搜索资料标题或关键词…" />
          </div>
        </div>

        <div class="grid-2">
          ${
            filtered.length
              ? filtered
                  .map(
                    (r) => `
                      <article class="spot-card card-flex-col">
                        <div>
                          <div class="card-top-row">
                            <span class="badge">${esc(r.category)}</span>
                            <span class="font-mono text-muted" style="font-size:0.78rem;">${esc([r.format, r.updated].filter(Boolean).join(" · "))}</span>
                          </div>
                          <h2 class="card-title card-title-lg">${esc(r.title)}</h2>
                          <p class="card-desc">${esc(r.description)}</p>
                          ${Array.isArray(r.tags) && r.tags.length ? `<div class="chip-row" style="margin-top:12px;">${r.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>` : ""}
                        </div>
                        <div class="btn-row" style="padding-top:12px;border-top:1px solid var(--border);">
                          ${(r.links || []).map((l) => renderLinkBtn(l, "btn-sm")).join("")}
                        </div>
                      </article>
                    `
                  )
                  .join("")
              : `<div class="spot-card empty-state" style="grid-column:1/-1;">未找到符合条件的资料条目。</div>`
          }
        </div>
      </div>
    `;
  }

  function renderCV() {
    const { cv, profile } = data();
    return `
      <div>
        <div class="spot-card" style="margin-bottom:18px;">
          <div class="page-header" style="margin-bottom:0;align-items:center;">
            <div>
              <span class="kicker">Curriculum Vitae</span>
              <h1 class="page-title">${esc(profile.name || "Your Name")} · 个人简历</h1>
              <p class="page-subtitle">
                ${esc(cv.updated || "")}${cv.pdfUrl ? ` · 固定直链路径：<span class="font-mono">${esc(cv.pdfUrl)}</span>` : ""}
              </p>
            </div>
            <div class="btn-row no-print">
              ${
                cv.pdfUrl
                  ? `<a class="btn btn-primary" href="${esc(cv.pdfUrl)}" target="_blank" rel="noopener noreferrer">${icon("download")} ${esc(cv.pdfLabel || "下载 CV (PDF)")}</a>`
                  : ""
              }
              <button type="button" class="btn" data-action="print-cv">${icon("print")} 打印网页版</button>
            </div>
          </div>
        </div>

        <div class="stack-list">
          ${(cv.sections || [])
            .map(
              (sec) => `
                <section class="spot-card">
                  <h2 class="cv-section-title">${esc(sec.title)}</h2>
                  <div class="cv-items">
                    ${(sec.items || [])
                      .map(
                        (item) => `
                          <div class="cv-row">
                            <div><span class="cv-period-badge">${esc(item.period || "")}</span></div>
                            <div>
                              <div class="cv-role">${esc(item.role)}${item.org ? ` <span class="cv-org">· ${esc(item.org)}</span>` : ""}</div>
                              ${item.detail ? `<div class="cv-detail">${esc(item.detail)}</div>` : ""}
                            </div>
                          </div>
                        `
                      )
                      .join("")}
                  </div>
                </section>
              `
            )
            .join("")}
        </div>
      </div>
    `;
  }

  /* ================= Interactive Animations (Typewriter / Tilt / Constellation / BgCanvas) ================= */
  function stopPageAnimations() {
    if (graphRafId) {
      cancelAnimationFrame(graphRafId);
      graphRafId = null;
    }
    if (typewriterTimer) {
      clearTimeout(typewriterTimer);
      typewriterTimer = null;
    }
  }

  function startTypewriter() {
    const target = document.getElementById("typewriterTarget");
    if (!target || REDUCED_MOTION) return;
    const phrases = (data().profile.interests || []).filter(Boolean);
    if (phrases.length <= 1) return;

    let pIdx = 0;
    let charIdx = phrases[0].length;
    let deleting = false;

    function step() {
      const current = phrases[pIdx];
      if (!deleting) {
        if (charIdx < current.length) {
          charIdx++;
          target.textContent = current.slice(0, charIdx);
          typewriterTimer = setTimeout(step, 62);
        } else {
          deleting = true;
          typewriterTimer = setTimeout(step, 2100);
        }
      } else {
        if (charIdx > 0) {
          charIdx--;
          target.textContent = current.slice(0, charIdx);
          typewriterTimer = setTimeout(step, 34);
        } else {
          deleting = false;
          pIdx = (pIdx + 1) % phrases.length;
          typewriterTimer = setTimeout(step, 280);
        }
      }
    }

    typewriterTimer = setTimeout(() => {
      deleting = true;
      step();
    }, 2200);
  }

  function bindTiltCards() {
    if (REDUCED_MOTION) return;
    document.querySelectorAll(".spot-card").forEach((card) => {
      if (card.classList.contains("constellation-shell")) return;
      const isInteractive = card.classList.contains("spot-card-interactive") || card.id === "tiltCard";
      const maxAngle = card.id === "tiltCard" ? 13 : isInteractive ? 9.5 : 3.2;
      const liftScale = isInteractive ? 1.022 : 1.005;

      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * maxAngle * 2;
        const ry = (px - 0.5) * maxAngle * 2;
        card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px) scale3d(${liftScale}, ${liftScale}, ${liftScale})`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });

    // Subtle magnetic attraction on primary CTA buttons & filter pills
    document.querySelectorAll(".btn-primary, .filter-pill").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px) scale(1.04)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  function initConstellationCanvas() {
    const canvas = document.getElementById("constellationCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { nodes: rawNodes, edges } = buildGraphModel();

    const darkNodeColors = {
      Field: "#f5d48e",
      Paper: "#e59eb8",
      Data: "#6ee7c8",
      Code: "#e2e8f0",
      Resource: "#c4a7f7"
    };
    const lightNodeColors = {
      Field: "#1c1c21",
      Paper: "#9a6620",
      Data: "#1f6f63",
      Code: "#8f3d5e",
      Resource: "#5b4b8a"
    };

    const nodes = rawNodes.map((n, i) => ({
      ...n,
      phase: i * 1.15,
      ox: 0,
      oy: 0,
      cx: 0,
      cy: 0
    }));

    const mouse = { x: -999, y: -999 };
    let hovered = null;
    let dragging = null;
    let dragMoved = false;

    function selectNode(node) {
      state.selectedNodeId = node.id;
      const inspector = document.getElementById("graphInspector");
      if (inspector) inspector.innerHTML = renderInspectorContent(node);
    }

    canvas.addEventListener("pointerdown", (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      for (const n of nodes) {
        if (Math.hypot(mx - n.cx, my - n.cy) <= n.r + 14) {
          dragging = n;
          dragMoved = false;
          selectNode(n);
          if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
          break;
        }
      }
    });

    canvas.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      mouse.x = mx;
      mouse.y = my;
      if (dragging) {
        dragMoved = true;
        dragging.ox = Math.max(28, Math.min(rect.width - 28, mx)) - dragging.x * rect.width;
        dragging.oy = Math.max(36, Math.min(rect.height - 28, my)) - dragging.y * rect.height;
      }
    });

    const releaseDrag = () => {
      dragging = null;
    };
    canvas.addEventListener("pointerup", releaseDrag);
    canvas.addEventListener("pointercancel", releaseDrag);
    canvas.addEventListener("mouseleave", () => {
      mouse.x = -999;
      mouse.y = -999;
      dragging = null;
    });

    let t = 0;
    function draw() {
      if (document.hidden) {
        graphRafId = requestAnimationFrame(draw);
        return;
      }
      t += REDUCED_MOTION ? 0 : 0.014;
      const rect = canvas.getBoundingClientRect();
      const tw = Math.max(1, Math.round(rect.width * dpr));
      const th = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const isDark = getTheme() === "dark";

      nodes.forEach((n) => {
        let bx = n.x * w + n.ox + (REDUCED_MOTION ? 0 : Math.cos(t + n.phase) * 7);
        let by = n.y * h + n.oy + (REDUCED_MOTION ? 0 : Math.sin(t * 1.15 + n.phase) * 6);
        if (dragging !== n && mouse.x > 0) {
          const dx = mouse.x - bx;
          const dy = mouse.y - by;
          const dist = Math.hypot(dx, dy);
          if (dist < 120 && dist > 1) {
            const pull = (1 - dist / 120) * 11;
            bx += (dx / dist) * pull;
            by += (dy / dist) * pull;
          }
        }
        n.cx = bx;
        n.cy = by;
      });

      hovered = dragging;
      if (!hovered && mouse.x > 0) {
        for (const n of nodes) {
          if (Math.hypot(mouse.x - n.cx, mouse.y - n.cy) <= n.r + 14) {
            hovered = n;
            break;
          }
        }
      }
      canvas.style.cursor = dragging ? "grabbing" : hovered ? "pointer" : "default";

      // Draw edges
      edges.forEach(([aId, bId]) => {
        const a = nodes.find((n) => n.id === aId);
        const b = nodes.find((n) => n.id === bId);
        if (!a || !b) return;
        const active =
          (hovered && (hovered.id === aId || hovered.id === bId)) ||
          state.selectedNodeId === aId ||
          state.selectedNodeId === bId;
        ctx.beginPath();
        ctx.moveTo(a.cx, a.cy);
        ctx.lineTo(b.cx, b.cy);
        ctx.strokeStyle = active
          ? isDark
            ? "rgba(245, 212, 142, 0.78)"
            : "rgba(154, 102, 32, 0.72)"
          : isDark
          ? "rgba(228, 228, 231, 0.18)"
          : "rgba(38, 36, 34, 0.22)";
        ctx.lineWidth = active ? 1.8 : 1;
        ctx.stroke();
      });

      // Mouse proximity luminous threads
      if (mouse.x > 0 && !dragging) {
        nodes.forEach((n) => {
          const d = Math.hypot(mouse.x - n.cx, mouse.y - n.cy);
          if (d < 135) {
            ctx.beginPath();
            ctx.moveTo(mouse.x, mouse.y);
            ctx.lineTo(n.cx, n.cy);
            ctx.strokeStyle = isDark
              ? `rgba(245, 212, 142, ${(1 - d / 135) * 0.48})`
              : `rgba(154, 102, 32, ${(1 - d / 135) * 0.38})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        });
      }

      // Draw nodes & labels
      const typeColors = isDark ? darkNodeColors : lightNodeColors;
      nodes.forEach((n) => {
        const color = typeColors[n.type] || (isDark ? "#818cf8" : "#274c77");
        const isSel = state.selectedNodeId === n.id;
        const isHov = hovered && hovered.id === n.id;

        if (isSel || isHov) {
          ctx.beginPath();
          ctx.arc(n.cx, n.cy, n.r + 8, 0, Math.PI * 2);
          ctx.fillStyle = color + "33";
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(n.cx, n.cy, isHov || isSel ? n.r + 1.5 : n.r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        ctx.font = '600 12px ui-sans-serif, system-ui, "PingFang SC", sans-serif';
        ctx.fillStyle = isDark ? "#e2e8f0" : "#0f172a";
        ctx.textAlign = "center";
        ctx.fillText(n.label, n.cx, n.cy + n.r + 16);
      });

      graphRafId = requestAnimationFrame(draw);
    }

    draw();
  }

  function initBgCanvas() {
    const canvas = document.getElementById("bgCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // 2027 Obsidian Gold & Platinum Astronomical Star Tints (Zero generic SaaS blue)
    const starTints = [
      [248, 248, 250], // platinum starlight
      [252, 227, 166], // warm champagne gold
      [245, 198, 218], // pale rose-quartz star
      [212, 244, 232], // faint silver-jade
      [228, 228, 236]  // cool titanium white
    ];

    // Layer 1: Deep distant star dust (220 micro-stars with diagonal Milky Way clustering)
    const deepStars = Array.from({ length: 220 }, (_, i) => {
      const tint = starTints[Math.floor(Math.random() * starTints.length)];
      const inBand = i < 85;
      const bandT = Math.random();
      const spread = (Math.random() - 0.5) * 0.26 + (Math.random() - 0.5) * 0.16;
      const x = inBand ? Math.max(0, Math.min(1, bandT + spread * 0.5)) : Math.random();
      const y = inBand ? Math.max(0, Math.min(1, 0.14 + bandT * 0.72 + spread)) : Math.random();
      return {
        x,
        y,
        r: 0.45 + Math.random() * 0.72,
        baseAlpha: (inBand ? 0.24 : 0.17) + Math.random() * 0.42,
        twinkleSpeed: 0.008 + Math.random() * 0.022,
        phase: Math.random() * Math.PI * 2,
        vx: (Math.random() - 0.5) * 0.000035,
        vy: (Math.random() - 0.5) * 0.000035,
        depth: 0.25,
        tint
      };
    });

    // Layer 2: Mid-depth luminous stars (75 medium stars with parallax + halo)
    const midStars = Array.from({ length: 75 }, () => {
      const tint = starTints[Math.floor(Math.random() * starTints.length)];
      return {
        x: Math.random(),
        y: Math.random(),
        r: 0.95 + Math.random() * 0.85,
        baseAlpha: 0.35 + Math.random() * 0.45,
        twinkleSpeed: 0.014 + Math.random() * 0.028,
        phase: Math.random() * Math.PI * 2,
        vx: (Math.random() - 0.5) * 0.00008,
        vy: (Math.random() - 0.5) * 0.00008,
        depth: 0.65,
        sparkle: Math.random() < 0.26,
        tint
      };
    });

    // Layer 3: Foreground constellation anchor stars (32 bright nodes forming fine cosmic web)
    const anchorStars = Array.from({ length: 32 }, () => {
      const tint = starTints[Math.floor(Math.random() * starTints.length)];
      return {
        x: Math.random(),
        y: Math.random(),
        r: 1.45 + Math.random() * 0.95,
        baseAlpha: 0.55 + Math.random() * 0.38,
        twinkleSpeed: 0.018 + Math.random() * 0.026,
        phase: Math.random() * Math.PI * 2,
        vx: (Math.random() - 0.5) * 0.00016,
        vy: (Math.random() - 0.5) * 0.00016,
        depth: 1.2,
        sparkle: Math.random() < 0.45,
        tint
      };
    });

    // Subtle occasional shooting star state (dark mode cosmos)
    let meteor = null;
    let nextMeteorFrame = 210 + Math.floor(Math.random() * 240);
    let frame = 0;

    const pointer = { x: -999, y: -999, nx: 0, ny: 0, sx: 0, sy: 0 };
    window.addEventListener(
      "pointermove",
      (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
        pointer.ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      },
      { passive: true }
    );
    window.addEventListener("pointerleave", () => {
      pointer.x = -999;
      pointer.y = -999;
      pointer.nx = 0;
      pointer.ny = 0;
    });

    function wrap(val) {
      if (val < -0.02) return 1.02;
      if (val > 1.02) return -0.02;
      return val;
    }

    function drawStarGlint(x, y, size, colorStr) {
      ctx.save();
      ctx.strokeStyle = colorStr;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(x - size, y);
      ctx.lineTo(x + size, y);
      ctx.moveTo(x, y - size);
      ctx.lineTo(x, y + size);
      ctx.stroke();
      ctx.restore();
    }

    function draw() {
      if (document.hidden) {
        bgRafId = requestAnimationFrame(draw);
        return;
      }
      frame++;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const tw = Math.max(1, Math.round(w * dpr));
      const th = Math.max(1, Math.round(h * dpr));
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      // Smoothly ease mouse parallax
      pointer.sx += (pointer.nx - pointer.sx) * 0.04;
      pointer.sy += (pointer.ny - pointer.sy) * 0.04;

      ctx.clearRect(0, 0, w, h);
      const isDark = getTheme() === "dark";

      if (isDark) {
        // 1. Subtle diagonal Champagne-Gold & Rose Milky Way Nebula Band
        ctx.save();
        const mwGrad = ctx.createLinearGradient(0, h * 0.12, w, h * 0.85);
        mwGrad.addColorStop(0, "rgba(186, 134, 58, 0.00)");
        mwGrad.addColorStop(0.35, "rgba(196, 146, 72, 0.07)");
        mwGrad.addColorStop(0.55, "rgba(176, 102, 142, 0.07)");
        mwGrad.addColorStop(0.78, "rgba(74, 158, 148, 0.05)");
        mwGrad.addColorStop(1, "rgba(10, 10, 14, 0.00)");
        ctx.fillStyle = mwGrad;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();

        // Subtle fine golden celestial rings whispering in deep space
        const dcx = w * 0.82 - pointer.sx * 24;
        const dcy = h * 0.22 - pointer.sy * 18;
        const dBase = Math.min(w, h) * 0.28;
        const dRot = REDUCED_MOTION ? 0.3 : frame * 0.0012;
        ctx.save();
        ctx.translate(dcx, dcy);
        ctx.rotate(-0.32 + dRot * 0.2);
        ctx.beginPath();
        ctx.ellipse(0, 0, dBase * 1.45, dBase * 0.56, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(233, 196, 124, 0.12)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, dBase * 0.92, 0, Math.PI * 2);
        ctx.setLineDash([2, 8]);
        ctx.strokeStyle = "rgba(244, 244, 245, 0.10)";
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // 2. Render Layer 1 (Deep Distant Stars) & Layer 2 (Mid Stars)
        const bgLayers = [deepStars, midStars];
        for (let l = 0; l < bgLayers.length; l++) {
          const list = bgLayers[l];
          for (let i = 0; i < list.length; i++) {
            const s = list[i];
            if (!REDUCED_MOTION) {
              s.x = wrap(s.x + s.vx);
              s.y = wrap(s.y + s.vy);
            }
            const px = s.x * w - pointer.sx * 24 * s.depth;
            const py = s.y * h - pointer.sy * 18 * s.depth;
            const twinkle = REDUCED_MOTION
              ? 1
              : 0.62 + 0.38 * Math.sin(frame * s.twinkleSpeed + s.phase);
            const alpha = Math.min(1, s.baseAlpha * twinkle);
            const [r, g, b] = s.tint;

            if (l === 1 && s.r > 1.35) {
              ctx.beginPath();
              ctx.arc(px, py, s.r * 3.1, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 0.14})`;
              ctx.fill();
            }

            ctx.beginPath();
            ctx.arc(px, py, s.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
            ctx.fill();

            if (s.sparkle && twinkle > 0.88) {
              drawStarGlint(px, py, s.r * 3.4, `rgba(${r}, ${g}, ${b}, ${alpha * 0.45})`);
            }
          }
        }

        // 3. Render Layer 3 (Foreground Constellation Anchor Stars & Cosmic Web)
        const projected = [];
        for (let i = 0; i < anchorStars.length; i++) {
          const s = anchorStars[i];
          if (!REDUCED_MOTION) {
            s.x = wrap(s.x + s.vx);
            s.y = wrap(s.y + s.vy);
          }
          const px = s.x * w - pointer.sx * 34 * s.depth;
          const py = s.y * h - pointer.sy * 26 * s.depth;
          projected.push({ s, px, py });
        }

        for (let i = 0; i < projected.length; i++) {
          const a = projected[i];
          for (let j = i + 1; j < projected.length; j++) {
            const b = projected[j];
            const d = Math.hypot(a.px - b.px, a.py - b.py);
            if (d < 165) {
              const alpha = (1 - d / 165) * 0.20;
              ctx.beginPath();
              ctx.moveTo(a.px, a.py);
              ctx.lineTo(b.px, b.py);
              ctx.strokeStyle = `rgba(233, 196, 124, ${alpha})`;
              ctx.lineWidth = 0.85;
              ctx.stroke();
            }
          }

          if (pointer.x > 0) {
            const pd = Math.hypot(a.px - pointer.x, a.py - pointer.y);
            if (pd < 190) {
              const alpha = (1 - pd / 190) * 0.38;
              ctx.beginPath();
              ctx.moveTo(a.px, a.py);
              ctx.lineTo(pointer.x, pointer.y);
              ctx.strokeStyle = `rgba(245, 214, 148, ${alpha})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }

          const twinkle = REDUCED_MOTION
            ? 1
            : 0.72 + 0.28 * Math.sin(frame * a.s.twinkleSpeed + a.s.phase);
          const alpha = Math.min(1, a.s.baseAlpha * twinkle);
          const [r, g, b] = a.s.tint;

          ctx.beginPath();
          ctx.arc(a.px, a.py, a.s.r * 3.6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 0.16})`;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(a.px, a.py, a.s.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
          ctx.fill();

          if (a.s.sparkle) {
            drawStarGlint(a.px, a.py, a.s.r * 3.8, `rgba(${r}, ${g}, ${b}, ${alpha * 0.42})`);
          }
        }

        // 4. Occasional graceful shooting star
        if (!REDUCED_MOTION) {
          if (!meteor && frame >= nextMeteorFrame) {
            const startX = w * (0.25 + Math.random() * 0.65);
            const startY = h * (0.04 + Math.random() * 0.28);
            const speed = 11 + Math.random() * 5;
            const angle = Math.PI * (0.72 + Math.random() * 0.12);
            meteor = {
              x: startX,
              y: startY,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              len: 95 + Math.random() * 65,
              life: 0,
              maxLife: 36 + Math.floor(Math.random() * 18)
            };
          }
          if (meteor) {
            meteor.x += meteor.vx;
            meteor.y += meteor.vy;
            meteor.life++;
            const progress = meteor.life / meteor.maxLife;
            const fade = Math.sin(progress * Math.PI);
            const mag = Math.hypot(meteor.vx, meteor.vy);
            const tailX = meteor.x - (meteor.vx / mag) * meteor.len;
            const tailY = meteor.y - (meteor.vy / mag) * meteor.len;

            const grad = ctx.createLinearGradient(meteor.x, meteor.y, tailX, tailY);
            grad.addColorStop(0, `rgba(255, 250, 235, ${fade * 0.92})`);
            grad.addColorStop(0.35, `rgba(233, 196, 124, ${fade * 0.52})`);
            grad.addColorStop(1, "rgba(218, 136, 178, 0)");

            ctx.beginPath();
            ctx.moveTo(meteor.x, meteor.y);
            ctx.lineTo(tailX, tailY);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.6;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(meteor.x, meteor.y, 1.8, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${fade * 0.92})`;
            ctx.fill();

            if (meteor.life >= meteor.maxLife) {
              meteor = null;
              nextMeteorFrame = frame + 340 + Math.floor(Math.random() * 340);
            }
          }
        }
      } else {
        // Light Mode — Sculpted Alabaster & Burnished Brass Armillary Sphere Observatory (Zero Generic Blue)
        const lightTints = [
          [154, 102, 32],  // burnished brass gold
          [28, 28, 34],    // obsidian graphite
          [143, 61, 94],   // muted plum-rose
          [31, 111, 99]    // architectural deep jade
        ];

        // 1. Subtle diagonal warm gold-rose prism light shaft
        ctx.save();
        const dawnGrad = ctx.createLinearGradient(0, h * 0.08, w, h * 0.9);
        dawnGrad.addColorStop(0, "rgba(186, 126, 40, 0.00)");
        dawnGrad.addColorStop(0.36, "rgba(186, 126, 40, 0.07)");
        dawnGrad.addColorStop(0.56, "rgba(143, 61, 94, 0.05)");
        dawnGrad.addColorStop(0.78, "rgba(31, 111, 99, 0.05)");
        dawnGrad.addColorStop(1, "rgba(20, 20, 24, 0.00)");
        ctx.fillStyle = dawnGrad;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();

        // 2. Precision Rotating Etched Brass & Obsidian Armillary Sphere (3D Mouse Parallax)
        const cx = w * 0.80 - pointer.sx * 28;
        const cy = h * 0.24 - pointer.sy * 22;
        const baseR = Math.min(w, h) * 0.30;
        const rot = REDUCED_MOTION ? 0.4 : frame * 0.0016;

        ctx.save();
        ctx.translate(cx, cy);

        // Outer compass tick ring (obsidian & brass)
        const outerR = baseR * 1.55;
        ctx.beginPath();
        ctx.arc(0, 0, outerR, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(28, 28, 34, 0.22)";
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Fine astronomical degree ticks on outer ring
        ctx.save();
        ctx.rotate(rot * 0.45);
        for (let deg = 0; deg < 72; deg++) {
          const a = (deg / 72) * Math.PI * 2;
          const major = deg % 6 === 0;
          const r1 = outerR - (major ? 9 : 4);
          const r2 = outerR + (major ? 4 : 0);
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
          ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
          ctx.strokeStyle = major ? "rgba(154, 102, 32, 0.56)" : "rgba(28, 28, 34, 0.20)";
          ctx.lineWidth = major ? 1.4 : 0.9;
          ctx.stroke();
        }
        ctx.restore();

        // Tilted dashed brass ecliptic ellipse + orbiting star marker
        ctx.save();
        ctx.rotate(-0.36 + rot * 0.22);
        ctx.beginPath();
        ctx.ellipse(0, 0, baseR * 1.32, baseR * 0.54, 0, 0, Math.PI * 2);
        ctx.setLineDash([5, 6]);
        ctx.strokeStyle = "rgba(154, 102, 32, 0.44)";
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.setLineDash([]);

        const orbA1 = rot * 2.1;
        const ox1 = Math.cos(orbA1) * baseR * 1.32;
        const oy1 = Math.sin(orbA1) * baseR * 0.54;
        ctx.beginPath();
        ctx.arc(ox1, oy1, 10, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(154, 102, 32, 0.24)";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ox1, oy1, 3.8, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(154, 102, 32, 0.95)";
        ctx.fill();
        drawStarGlint(ox1, oy1, 10, "rgba(154, 102, 32, 0.55)");
        ctx.restore();

        // Inner counter-rotating orbit ring + obsidian & jade orbiting nodes
        const innerR = baseR * 0.84;
        ctx.beginPath();
        ctx.arc(0, 0, innerR, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(143, 61, 94, 0.26)";
        ctx.lineWidth = 1.2;
        ctx.stroke();

        const orbA2 = -rot * 1.6 + 1.1;
        const ox2 = Math.cos(orbA2) * innerR;
        const oy2 = Math.sin(orbA2) * innerR;
        ctx.beginPath();
        ctx.arc(ox2, oy2, 11, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(31, 111, 99, 0.20)";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ox2, oy2, 4, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(28, 28, 34, 0.92)";
        ctx.fill();
        drawStarGlint(ox2, oy2, 11, "rgba(154, 102, 32, 0.50)");

        // Secondary tilted brass orbital arc (bottom-left counterpoint)
        ctx.restore();
        ctx.save();
        ctx.translate(w * 0.12 - pointer.sx * 18, h * 0.78 - pointer.sy * 14);
        ctx.rotate(0.45 - rot * 0.18);
        ctx.beginPath();
        ctx.arc(0, 0, baseR * 0.98, -0.6, 2.5);
        ctx.strokeStyle = "rgba(154, 102, 32, 0.36)";
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, baseR * 0.66, 0.2, 3.8);
        ctx.setLineDash([4, 7]);
        ctx.strokeStyle = "rgba(28, 28, 34, 0.24)";
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.restore();

        // 3. Multi-layer shimmering brass & graphite star-dust
        for (let i = 0; i < 120; i++) {
          const s = deepStars[i];
          if (!REDUCED_MOTION) {
            s.x = wrap(s.x + s.vx * 0.8);
            s.y = wrap(s.y + s.vy * 0.8);
          }
          const px = s.x * w - pointer.sx * 16 * s.depth;
          const py = s.y * h - pointer.sy * 12 * s.depth;
          const twinkle = REDUCED_MOTION ? 1 : 0.6 + 0.4 * Math.sin(frame * s.twinkleSpeed + s.phase);
          const [r, g, b] = lightTints[i % lightTints.length];
          ctx.beginPath();
          ctx.arc(px, py, s.r * 1.05, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.18 * twinkle})`;
          ctx.fill();
        }

        for (let i = 0; i < midStars.length; i++) {
          const s = midStars[i];
          if (!REDUCED_MOTION) {
            s.x = wrap(s.x + s.vx * 0.75);
            s.y = wrap(s.y + s.vy * 0.75);
          }
          const px = s.x * w - pointer.sx * 22 * s.depth;
          const py = s.y * h - pointer.sy * 16 * s.depth;
          const twinkle = REDUCED_MOTION ? 1 : 0.65 + 0.35 * Math.sin(frame * s.twinkleSpeed + s.phase);
          const [r, g, b] = lightTints[i % lightTints.length];
          ctx.beginPath();
          ctx.arc(px, py, s.r * 1.15, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.30 * twinkle})`;
          ctx.fill();
          if (s.sparkle && twinkle > 0.88) {
            drawStarGlint(px, py, s.r * 3.8, `rgba(${r}, ${g}, ${b}, ${0.38 * twinkle})`);
          }
        }

        // 4. Foreground brass-obsidian constellation web + magnetic cursor threads
        const lightProjected = [];
        for (let i = 0; i < anchorStars.length; i++) {
          const s = anchorStars[i];
          if (!REDUCED_MOTION) {
            s.x = wrap(s.x + s.vx * 0.85);
            s.y = wrap(s.y + s.vy * 0.85);
          }
          const px = s.x * w - pointer.sx * 30 * s.depth;
          const py = s.y * h - pointer.sy * 22 * s.depth;
          lightProjected.push({ s, px, py, idx: i });
        }

        for (let i = 0; i < lightProjected.length; i++) {
          const a = lightProjected[i];
          for (let j = i + 1; j < lightProjected.length; j++) {
            const b = lightProjected[j];
            const d = Math.hypot(a.px - b.px, a.py - b.py);
            if (d < 165) {
              const alpha = (1 - d / 165) * 0.22;
              ctx.beginPath();
              ctx.moveTo(a.px, a.py);
              ctx.lineTo(b.px, b.py);
              ctx.strokeStyle = `rgba(154, 102, 32, ${alpha})`;
              ctx.lineWidth = 0.9;
              ctx.stroke();
            }
          }
          if (pointer.x > 0) {
            const pd = Math.hypot(a.px - pointer.x, a.py - pointer.y);
            if (pd < 190) {
              const alpha = (1 - pd / 190) * 0.38;
              ctx.beginPath();
              ctx.moveTo(a.px, a.py);
              ctx.lineTo(pointer.x, pointer.y);
              ctx.strokeStyle = `rgba(154, 102, 32, ${alpha})`;
              ctx.lineWidth = 1.05;
              ctx.stroke();
            }
          }
          const [r, g, b] = lightTints[a.idx % lightTints.length];
          ctx.beginPath();
          ctx.arc(a.px, a.py, a.s.r * 3.0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.12)`;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(a.px, a.py, a.s.r * 1.1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.56)`;
          ctx.fill();
          if (a.s.sparkle) {
            drawStarGlint(a.px, a.py, a.s.r * 3.6, `rgba(${r}, ${g}, ${b}, 0.36)`);
          }
        }

        // 5. Daylight burnished-brass comet streak
        if (!REDUCED_MOTION) {
          if (!meteor && frame >= nextMeteorFrame) {
            const startX = w * (0.22 + Math.random() * 0.65);
            const startY = h * (0.05 + Math.random() * 0.25);
            const speed = 10 + Math.random() * 4;
            const angle = Math.PI * (0.72 + Math.random() * 0.12);
            meteor = {
              x: startX,
              y: startY,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              len: 90 + Math.random() * 55,
              life: 0,
              maxLife: 34 + Math.floor(Math.random() * 16)
            };
          }
          if (meteor) {
            meteor.x += meteor.vx;
            meteor.y += meteor.vy;
            meteor.life++;
            const progress = meteor.life / meteor.maxLife;
            const fade = Math.sin(progress * Math.PI);
            const mag = Math.hypot(meteor.vx, meteor.vy);
            const tailX = meteor.x - (meteor.vx / mag) * meteor.len;
            const tailY = meteor.y - (meteor.vy / mag) * meteor.len;

            const grad = ctx.createLinearGradient(meteor.x, meteor.y, tailX, tailY);
            grad.addColorStop(0, `rgba(154, 102, 32, ${fade * 0.80})`);
            grad.addColorStop(0.42, `rgba(143, 61, 94, ${fade * 0.42})`);
            grad.addColorStop(1, "rgba(28, 28, 34, 0)");

            ctx.beginPath();
            ctx.moveTo(meteor.x, meteor.y);
            ctx.lineTo(tailX, tailY);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.7;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(meteor.x, meteor.y, 2.1, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(154, 102, 32, ${fade * 0.92})`;
            ctx.fill();

            if (meteor.life >= meteor.maxLife) {
              meteor = null;
              nextMeteorFrame = frame + 320 + Math.floor(Math.random() * 320);
            }
          }
        }
      }

      if (!REDUCED_MOTION) {
        bgRafId = requestAnimationFrame(draw);
      }
    }

    draw();
  }

  /* ================= Global Ctrl+K Search ================= */
  function buildSearchIndex() {
    const { research, teaching, datasets, code, resources, cv } = data();
    return [
      ...research.map((p) => ({
        route: "research",
        badge: "Research",
        title: p.title,
        sub: [p.status || p.category, p.coauthors, p.year].filter(Boolean).join(" · "),
        keywords: [p.title, p.coauthors, p.venue, p.abstract, ...(p.tags || [])].join(" ")
      })),
      ...datasets.map((d) => ({
        route: "data",
        badge: "Data",
        title: d.name,
        sub: [d.category, d.version, d.format].filter(Boolean).join(" · "),
        keywords: [d.name, d.category, d.format, d.description, ...(d.tags || [])].join(" ")
      })),
      ...code.map((c) => ({
        route: "code",
        badge: "Code",
        title: c.name,
        sub: [c.type, c.language, c.description].filter(Boolean).join(" · "),
        keywords: [c.name, c.type, c.language, c.description, ...(c.tags || [])].join(" ")
      })),
      ...teaching.map((t) => ({
        route: "teaching",
        badge: "Teaching",
        title: `${t.code}: ${t.title}`,
        sub: [t.level, t.term].filter(Boolean).join(" · "),
        keywords: [t.code, t.title, t.description, ...(t.topics || [])].join(" ")
      })),
      ...resources.map((r) => ({
        route: "resources",
        badge: "Resources",
        title: r.title,
        sub: [r.category, r.format, r.updated].filter(Boolean).join(" · "),
        keywords: [r.title, r.category, r.description, ...(r.tags || [])].join(" ")
      })),
      {
        route: "cv",
        badge: "CV",
        title: "Curriculum Vitae · 个人简历与完整 PDF 下载",
        sub: cv.updated || "Education, Appointments, Grants & Service",
        keywords: "cv resume curriculum vitae 简历 教育背景 学术任职"
      }
    ];
  }

  function getFilteredSearchItems() {
    const q = state.searchQuery.trim().toLowerCase();
    const all = buildSearchIndex();
    if (!q) return all;
    return all.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.sub.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }

  function renderSearchModalResults() {
    const container = document.getElementById("searchResults");
    if (!container) return;
    const items = getFilteredSearchItems();
    if (state.searchIndex >= items.length) state.searchIndex = 0;

    if (!items.length) {
      container.innerHTML = `<div class="empty-state" style="padding:26px 12px;">未找到匹配内容。</div>`;
      return;
    }

    container.innerHTML = items
      .map(
        (item, idx) => `
          <button type="button" class="search-item ${idx === state.searchIndex ? "is-selected" : ""}" data-action="search-jump" data-route="${esc(item.route)}">
            <div class="search-item-main">
              <div class="search-item-title">${esc(item.title)}</div>
              <div class="search-item-sub">${esc(item.sub)}</div>
            </div>
            <span class="badge">${esc(item.badge)}</span>
          </button>
        `
      )
      .join("");
  }

  function openSearch() {
    state.searchOpen = true;
    state.searchQuery = "";
    state.searchIndex = 0;
    const modal = document.getElementById("searchModal");
    const input = document.getElementById("searchInput");
    if (modal) {
      modal.removeAttribute("hidden");
      modal.classList.add("is-open");
    }
    if (input) {
      input.value = "";
      setTimeout(() => input.focus(), 20);
    }
    renderSearchModalResults();
  }

  function closeSearch() {
    state.searchOpen = false;
    const modal = document.getElementById("searchModal");
    if (modal) {
      modal.classList.remove("is-open");
      modal.setAttribute("hidden", "");
    }
  }

  /* ================= Main Render Cycle ================= */
  let lastAnimatedRoute = null;

  function renderMain(animateRoute) {
    stopPageAnimations();
    const main = document.getElementById("siteMain");
    const { profile } = data();
    const baseName = profile.name || "Academic Homepage";
    const routeTitles = {
      home: profile.siteTitle || baseName,
      research: `Research · ${baseName}`,
      teaching: `Teaching · ${baseName}`,
      data: `Data · ${baseName}`,
      code: `Code · ${baseName}`,
      resources: `Resources · ${baseName}`,
      cv: `CV · ${baseName}`
    };
    document.title = routeTitles[state.route] || routeTitles.home;

    let html = "";
    switch (state.route) {
      case "research": html = renderResearch(); break;
      case "teaching": html = renderTeaching(); break;
      case "data": html = renderData(); break;
      case "code": html = renderCode(); break;
      case "resources": html = renderResources(); break;
      case "cv": html = renderCV(); break;
      default: html = renderHome();
    }
    const shouldAnimate = animateRoute && lastAnimatedRoute !== null && lastAnimatedRoute !== state.route;
    lastAnimatedRoute = state.route;
    main.innerHTML = `<div class="container${shouldAnimate ? " page-enter" : ""}">${html}</div>`;

    if (state.route === "home") {
      startTypewriter();
      initConstellationCanvas();
    }
    bindTiltCards();
  }

  function renderApp() {
    renderHeader();
    renderMain(true);
    renderFooter();
  }

  /* ================= Global Spotlight + Scroll + Events ================= */
  function bindGlobalSpotlight() {
    if (REDUCED_MOTION) return;
    document.addEventListener(
      "pointermove",
      (e) => {
        const cards = document.querySelectorAll(".spot-card");
        for (let i = 0; i < cards.length; i++) {
          const card = cards[i];
          const rect = card.getBoundingClientRect();
          const near =
            e.clientX >= rect.left - 240 &&
            e.clientX <= rect.right + 240 &&
            e.clientY >= rect.top - 240 &&
            e.clientY <= rect.bottom + 240;
          if (near) {
            card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
            card.style.setProperty("--my", `${e.clientY - rect.top}px`);
            card.style.setProperty("--spot-opacity", "1");
          } else if (card.style.getPropertyValue("--spot-opacity") === "1") {
            card.style.setProperty("--spot-opacity", "0");
          }
        }
      },
      { passive: true }
    );
  }

  function bindScrollEffects() {
    const onScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      const bar = document.getElementById("scrollProgress");
      if (bar) bar.style.width = `${pct}%`;
      const header = document.getElementById("siteHeader");
      if (header) header.classList.toggle("is-scrolled", scrollTop > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function bindEvents() {
    document.addEventListener("click", (e) => {
      const actionEl = e.target.closest("[data-action]");
      if (actionEl) {
        const action = actionEl.getAttribute("data-action");
        if (action === "toggle-theme") {
          toggleTheme(e, actionEl);
          return;
        }
        if (action === "toggle-menu") {
          state.mobileMenuOpen = !state.mobileMenuOpen;
          renderHeader();
          return;
        }
        if (action === "open-search") {
          openSearch();
          return;
        }
        if (action === "close-search") {
          closeSearch();
          return;
        }
        if (action === "search-jump") {
          const targetRoute = actionEl.getAttribute("data-route");
          closeSearch();
          navigate(targetRoute);
          return;
        }
        if (action === "toggle-abstract") {
          const id = actionEl.getAttribute("data-id");
          state.openAbstracts[id] = !state.openAbstracts[id];
          renderMain();
          return;
        }
        if (action === "toggle-bibtex") {
          const id = actionEl.getAttribute("data-id");
          state.openBibtex[id] = !state.openBibtex[id];
          renderMain();
          return;
        }
        if (action === "copy-bibtex") {
          const paperId = actionEl.getAttribute("data-paper-id");
          const paper = data().research.find((p) => p.id === paperId);
          if (paper && paper.bibtex) copyText(paper.bibtex);
          return;
        }
        if (action === "print-cv") {
          window.print();
          return;
        }
      }

      const filterEl = e.target.closest("[data-filter-group]");
      if (filterEl) {
        const group = filterEl.getAttribute("data-filter-group");
        const value = filterEl.getAttribute("data-filter-value");
        state.filters[group] = value;
        renderMain();
        return;
      }

      if (!e.target.closest("a, button, input, canvas")) {
        const routeEl = e.target.closest("[data-route]");
        if (routeEl) {
          navigate(routeEl.getAttribute("data-route"));
          return;
        }
      }

      if (e.target.id === "searchModal") {
        closeSearch();
      }
    });

    document.addEventListener("input", (e) => {
      if (e.target.id === "searchInput") {
        state.searchQuery = e.target.value;
        state.searchIndex = 0;
        renderSearchModalResults();
        return;
      }
      const queryKey = e.target.getAttribute && e.target.getAttribute("data-query-key");
      if (queryKey) {
        const pos = e.target.selectionStart;
        state.filters[queryKey] = e.target.value;
        renderMain();
        const nextInput = document.querySelector(`[data-query-key="${queryKey}"]`);
        if (nextInput) {
          nextInput.focus();
          if (typeof pos === "number") nextInput.setSelectionRange(pos, pos);
        }
      }
    });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (state.searchOpen) closeSearch();
        else openSearch();
        return;
      }
      if (!state.searchOpen) return;

      const items = getFilteredSearchItems();
      if (e.key === "Escape") {
        closeSearch();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (items.length) {
          state.searchIndex = (state.searchIndex + 1) % items.length;
          renderSearchModalResults();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (items.length) {
          state.searchIndex = (state.searchIndex - 1 + items.length) % items.length;
          renderSearchModalResults();
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (items[state.searchIndex]) {
          const target = items[state.searchIndex].route;
          closeSearch();
          navigate(target);
        }
      }
    });

    window.addEventListener("hashchange", () => {
      state.route = parseHashRoute();
      state.mobileMenuOpen = false;
      renderApp();
    });

    window.addEventListener("resize", () => {
      updateNavIndicator();
    });
  }

  function initCursorAura() {
    const aura = document.getElementById("cursorAura");
    if (!aura || REDUCED_MOTION) return;
    let tx = -500;
    let ty = -500;
    let ax = -500;
    let ay = -500;
    let active = false;

    window.addEventListener(
      "pointermove",
      (e) => {
        tx = e.clientX;
        ty = e.clientY;
        if (!active) {
          ax = tx;
          ay = ty;
          active = true;
          aura.style.opacity = "1";
        }
      },
      { passive: true }
    );
    window.addEventListener("pointerleave", () => {
      active = false;
      aura.style.opacity = "0";
    });

    function tick() {
      if (active) {
        ax += (tx - ax) * 0.12;
        ay += (ty - ay) * 0.12;
        aura.style.transform = `translate3d(${ax.toFixed(1)}px, ${ay.toFixed(1)}px, 0)`;
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  /* ================= Bootstrap ================= */
  function init() {
    state.route = parseHashRoute();
    renderApp();
    bindEvents();
    bindGlobalSpotlight();
    bindScrollEffects();
    initCursorAura();
    initBgCanvas();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
