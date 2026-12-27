/**
 * Academic Homepage Engine (Zero-Dependency Static Renderer)
 * 读取 window.SITE_DATA（由 data/*.js 提供），渲染 7 个独立板块、
 * 深浅色一键切换、分类筛选、摘要/BibTeX 展开复制与 Ctrl+K 全站快捷搜索。
 */
(function () {
  "use strict";

  const NAV_ITEMS = [
    { id: "research", label: "Research" },
    { id: "teaching", label: "Teaching" },
    { id: "data", label: "Data" },
    { id: "code", label: "Code" },
    { id: "resources", label: "Resources" },
    { id: "cv", label: "CV" }
  ];

  const VALID_ROUTES = new Set(["home", ...NAV_ITEMS.map((i) => i.id)]);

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
    searchIndex: 0
  };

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
      sun: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
      moon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
      search: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
      menu: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>`,
      mail: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
      github: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>`,
      scholar: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
      orcid: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9 10v6M9 7h.01M13 16v-6h2a3 3 0 0 1 0 6h-2z"/></svg>`,
      link: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
      download: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
      file: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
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

  /* ================= Theme Management ================= */
  function getTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("academic-site-theme", theme);
    } catch (_e) {
      // Ignore storage restrictions
    }
    updateThemeButton();
  }

  function toggleTheme() {
    const next = getTheme() === "dark" ? "light" : "dark";
    setTheme(next);
    showToast(next === "dark" ? "已切换为深色模式" : "已切换为浅色模式");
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
    return VALID_ROUTES.has(raw) ? raw : "home";
  }

  function navigate(route) {
    const target = VALID_ROUTES.has(route) ? route : "home";
    state.mobileMenuOpen = false;
    if (window.location.hash !== `#${target}` && !(target === "home" && !window.location.hash)) {
      window.location.hash = target === "home" ? "#home" : `#${target}`;
    } else {
      state.route = target;
      renderApp();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ================= Header & Footer ================= */
  function renderHeader() {
    const { profile } = data();
    const header = document.getElementById("siteHeader");
    const isDark = getTheme() === "dark";
    const navHtml = NAV_ITEMS.map(
      (item) =>
        `<a class="nav-link ${state.route === item.id ? "is-active" : ""}" href="#${item.id}">${esc(item.label)}</a>`
    ).join("");

    header.innerHTML = `
      <div class="container">
        <nav class="nav-shell" aria-label="主导航">
          <a class="brand-btn" href="#home" aria-label="返回首页">
            <span class="brand-mark">${esc(profile.initials || "AC")}</span>
            <span>${esc(profile.name || "Academic Homepage")}</span>
          </a>

          <div class="nav-links">${navHtml}</div>

          <div class="nav-actions">
            <button type="button" class="search-trigger" data-action="open-search" aria-label="全站搜索 (Ctrl+K)" title="全站搜索 (Ctrl+K)">
              ${icon("search")}
              <span class="search-label">搜索</span>
              <span class="kbd">Ctrl+K</span>
            </button>
            <button type="button" id="themeToggleBtn" class="icon-btn" data-action="toggle-theme" aria-label="${isDark ? "切换为浅色模式" : "切换为深色模式"}" title="${isDark ? "切换为浅色模式" : "切换为深色模式"}">
              ${isDark ? icon("sun") : icon("moon")}
            </button>
            <button type="button" class="icon-btn mobile-menu-btn" data-action="toggle-menu" aria-label="展开导航菜单">
              ${icon("menu")}
            </button>
          </div>
        </nav>

        <div class="mobile-drawer ${state.mobileMenuOpen ? "is-open" : ""}" id="mobileDrawer">
          <a class="nav-link ${state.route === "home" ? "is-active" : ""}" href="#home">Home · 首页</a>
          ${NAV_ITEMS.map(
            (item) =>
              `<a class="nav-link ${state.route === item.id ? "is-active" : ""}" href="#${item.id}">${esc(item.label)}</a>`
          ).join("")}
        </div>
      </div>
    `;
  }

  function renderFooter() {
    const { profile } = data();
    const year = new Date().getFullYear();
    const footer = document.getElementById("siteFooter");
    footer.innerHTML = `
      <div class="container footer-inner">
        <div>© ${year} ${esc(profile.name || "Academic Homepage")}${profile.affiliation ? ` · ${esc(profile.affiliation)}` : ""}</div>
        <div>
          <span>${esc(profile.footerNote || "Hosted on GitHub Pages")}</span>
          <span> · </span>
          <button type="button" class="text-accent" data-action="open-search">Ctrl+K 搜索</button>
        </div>
      </div>
    `;
  }

  /* ================= Page Renderers ================= */
  function renderHome() {
    const { profile, research, teaching, datasets, code, resources } = data();
    const featuredPapers = research.filter((p) => p.featured);
    const homePapers = (featuredPapers.length ? featuredPapers : research).slice(0, 2);

    const avatarMarkup = profile.avatar
      ? `<img class="avatar-img" src="${esc(profile.avatar)}" alt="${esc(profile.name || "Avatar")}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
         <div class="avatar-fallback" style="display:none;">${esc(profile.initials || "AC")}</div>`
      : `<div class="avatar-fallback">${esc(profile.initials || "AC")}</div>`;

    const socialsHtml = (profile.socials || [])
      .filter((s) => s && s.url)
      .map(
        (s) => `
          <a class="social-link" href="${esc(s.url)}" ${s.url.startsWith("mailto:") ? "" : 'target="_blank" rel="noopener noreferrer"'}>
            ${icon(s.icon)}
            <span>${esc(s.label)}</span>
          </a>
        `
      )
      .join("");

    const newsAsideHtml =
      Array.isArray(profile.news) && profile.news.length > 0
        ? `
          <aside class="hero-aside">
            <div class="aside-heading">Recent Updates · 近期动态</div>
            <div class="news-feed">
              ${profile.news
                .slice(0, 3)
                .map(
                  (n) => `
                    <div class="news-row">
                      <span class="news-date">${esc(n.date)}</span>
                      <span class="news-text">${esc(n.text)}</span>
                    </div>
                  `
                )
                .join("")}
            </div>
          </aside>
        `
        : "";

    return `
      <div class="home-stack">
        <!-- Tier 1: Unified Hero Bento Card -->
        <section class="card hero-card">
          <div class="${newsAsideHtml ? "hero-split" : ""}">
            <div class="hero-main">
              <div class="hero-top">
                <div class="avatar-wrap">${avatarMarkup}</div>
                <div>
                  <h1 class="hero-title">
                    ${esc(profile.name || "Your Name")}${profile.cnName ? `<span class="hero-cn">${esc(profile.cnName)}</span>` : ""}
                  </h1>
                  ${profile.role ? `<div class="hero-role">${esc(profile.role)}</div>` : ""}
                  <div class="hero-meta">
                    ${[profile.department, profile.affiliation, profile.location].filter(Boolean).map(esc).join(" · ")}
                  </div>
                </div>
              </div>

              <div class="bio-stack">
                ${(profile.bio || []).map((p) => `<p>${esc(p)}</p>`).join("")}
              </div>

              ${
                Array.isArray(profile.interests) && profile.interests.length
                  ? `<div class="interest-line"><strong>Research Interests:</strong>${profile.interests.map(esc).join(" · ")}</div>`
                  : ""
              }

              <div class="hero-actions">
                <a class="btn btn-primary" href="#cv">${icon("download")} 查看 / 下载 CV</a>
                ${socialsHtml ? `<div class="social-links-inline">${socialsHtml}</div>` : ""}
              </div>
            </div>

            ${newsAsideHtml}
          </div>
        </section>

        <!-- Tier 2: Selected Research (Full-Width Clean List) -->
        <section class="card">
          <div class="section-head">
            <h2 class="section-title">Selected Research <span class="section-count">(${research.length})</span></h2>
            <a class="section-more" href="#research">查看全部论文 →</a>
          </div>
          <div class="featured-paper-list">
            ${
              homePapers.length
                ? homePapers
                    .map(
                      (p) => `
                        <article class="featured-paper-row">
                          <div>
                            <h3 class="featured-paper-title">${esc(p.title)}</h3>
                            <div class="featured-paper-meta">
                              <span>${[p.coauthors, p.venue].filter(Boolean).map(esc).join(" · ")}</span>
                              ${p.status && !(p.venue || "").includes(p.status) ? `<span class="badge">${esc(p.status)}</span>` : ""}
                            </div>
                          </div>
                          <div class="featured-paper-links">
                            ${(p.links || []).slice(0, 3).map((l) => renderLinkBtn(l, "btn-sm")).join("")}
                          </div>
                        </article>
                      `
                    )
                    .join("")
                : `<p class="card-desc">在 data/research.js 中添加你的工作论文与发表论文。</p>`
            }
          </div>
        </section>

        <!-- Tier 3: Clean 2x2 Bento Section Portals -->
        <div class="bento-2x2">
          <section class="card card-interactive portal-card" data-route="data">
            <div>
              <div class="section-head" style="margin-bottom:10px;">
                <h2 class="section-title">Data · 公开数据 <span class="section-count">(${datasets.length})</span></h2>
                <span class="section-more">进入 →</span>
              </div>
              <div class="portal-list">
                ${
                  datasets.length
                    ? datasets
                        .slice(0, 2)
                        .map(
                          (d) => `
                            <div class="portal-item">
                              <div class="portal-item-title">${esc(d.name)}</div>
                              <div class="portal-item-meta">${[d.category, d.version, d.format].filter(Boolean).map(esc).join(" · ")}</div>
                            </div>
                          `
                        )
                        .join("")
                    : `<p class="card-desc">在 data/datasets.js 中维护数据集目录。</p>`
                }
              </div>
            </div>
          </section>

          <section class="card card-interactive portal-card" data-route="code">
            <div>
              <div class="section-head" style="margin-bottom:10px;">
                <h2 class="section-title">Code · 开源代码 <span class="section-count">(${code.length})</span></h2>
                <span class="section-more">进入 →</span>
              </div>
              <div class="portal-list">
                ${
                  code.length
                    ? code
                        .slice(0, 2)
                        .map(
                          (c) => `
                            <div class="portal-item">
                              <div class="portal-item-title font-mono">${esc(c.name)}</div>
                              <div class="portal-item-meta">${[c.type, c.language, c.version].filter(Boolean).map(esc).join(" · ")}</div>
                            </div>
                          `
                        )
                        .join("")
                    : `<p class="card-desc">在 data/code.js 中维护开源工具与复现代码。</p>`
                }
              </div>
            </div>
          </section>

          <section class="card card-interactive portal-card" data-route="teaching">
            <div>
              <div class="section-head" style="margin-bottom:10px;">
                <h2 class="section-title">Teaching · 教学课程 <span class="section-count">(${teaching.length})</span></h2>
                <span class="section-more">进入 →</span>
              </div>
              <div class="portal-list">
                ${
                  teaching.length
                    ? teaching
                        .slice(0, 2)
                        .map(
                          (t) => `
                            <div class="portal-item">
                              <div class="portal-item-title">${esc(t.code)} · ${esc(t.title)}</div>
                              <div class="portal-item-meta">${[t.level, t.term].filter(Boolean).map(esc).join(" · ")}</div>
                            </div>
                          `
                        )
                        .join("")
                    : `<p class="card-desc">在 data/teaching.js 中维护课程与大纲讲义。</p>`
                }
              </div>
            </div>
          </section>

          <section class="card card-interactive portal-card" data-route="resources">
            <div>
              <div class="section-head" style="margin-bottom:10px;">
                <h2 class="section-title">Resources · 搜集的资料 <span class="section-count">(${resources.length})</span></h2>
                <span class="section-more">进入 →</span>
              </div>
              <div class="portal-list">
                ${
                  resources.length
                    ? resources
                        .slice(0, 2)
                        .map(
                          (r) => `
                            <div class="portal-item">
                              <div class="portal-item-title">${esc(r.title)}</div>
                              <div class="portal-item-meta">${[r.category, r.format, r.updated].filter(Boolean).map(esc).join(" · ")}</div>
                            </div>
                          `
                        )
                        .join("")
                    : `<p class="card-desc">在 data/resources.js 中维护文献清单与科研资料。</p>`
                }
              </div>
            </div>
          </section>
        </div>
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
      <div class="page-header">
        <div>
          <span class="kicker">Research & Papers</span>
          <h1 class="page-title">论文与工作论文</h1>
          <p class="page-subtitle">支持按类型筛选、关键词搜索、展开摘要与一键复制 BibTeX 引用。</p>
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
          <input type="text" class="filter-input" data-query-key="researchQuery" value="${esc(state.filters.researchQuery)}" placeholder="筛选论文标题、合作者或关键词…" />
        </div>
      </div>

      <div class="stack-list">
        ${
          filtered.length
            ? filtered
                .map((p) => {
                  const absOpen = !!state.openAbstracts[p.id];
                  const bibOpen = !!state.openBibtex[p.id];
                  return `
                    <article class="card">
                      <div class="card-top-row">
                        <div class="chip-row">
                          <span class="badge">${esc(p.category)}</span>
                          ${p.status ? `<span class="badge badge-subtle">${esc(p.status)}</span>` : ""}
                        </div>
                        <span class="font-mono text-muted" style="font-size:0.82rem;">${esc(p.year)}</span>
                      </div>

                      <h2 class="card-title card-title-lg">${esc(p.title)}</h2>
                      <p class="card-desc" style="margin-top:6px;">
                        ${[p.coauthors, p.venue].filter(Boolean).map(esc).join(" · ")}
                      </p>

                      ${
                        Array.isArray(p.tags) && p.tags.length
                          ? `<div class="chip-row" style="margin-top:12px;">${p.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>`
                          : ""
                      }

                      <div class="btn-row" style="margin-top:14px;">
                        ${
                          p.abstract
                            ? `<button type="button" class="btn btn-sm ${absOpen ? "btn-accent-soft" : ""}" data-action="toggle-abstract" data-id="${esc(p.id)}">${absOpen ? "收起摘要" : "展开摘要"}</button>`
                            : ""
                        }
                        ${
                          p.bibtex
                            ? `<button type="button" class="btn btn-sm font-mono ${bibOpen ? "btn-accent-soft" : ""}" data-action="toggle-bibtex" data-id="${esc(p.id)}">BibTeX</button>`
                            : ""
                        }
                        ${(p.links || []).map((l) => renderLinkBtn(l, "btn-sm")).join("")}
                      </div>

                      ${absOpen && p.abstract ? `<div class="paper-drawer">${esc(p.abstract)}</div>` : ""}

                      ${
                        bibOpen && p.bibtex
                          ? `
                            <div class="paper-drawer bibtex-wrap">
                              <button type="button" class="btn btn-sm btn-accent-soft copy-bib-btn" data-action="copy-bibtex" data-id="${esc(p.id)}">${icon("copy")} 复制</button>
                              <pre class="bibtex-pre">${esc(p.bibtex)}</pre>
                            </div>
                          `
                          : ""
                      }
                    </article>
                  `;
                })
                .join("")
            : `<div class="card empty-state">未找到符合条件的论文，可尝试清空筛选词。</div>`
        }
      </div>
    `;
  }

  function renderTeaching() {
    const { teaching } = data();
    return `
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
                    <article class="card card-flex-col">
                      <div>
                        <div class="card-top-row">
                          <span class="badge font-mono">${esc(c.code)} · ${esc(c.level)}</span>
                          <span class="text-muted" style="font-size:0.82rem;">${esc(c.term)}</span>
                        </div>
                        <h2 class="card-title card-title-lg">${esc(c.title)}</h2>
                        ${c.institution ? `<p class="card-desc" style="margin-top:4px;">${esc(c.institution)}</p>` : ""}
                        <p class="card-desc" style="margin-top:10px;">${esc(c.description)}</p>
                        ${
                          Array.isArray(c.topics) && c.topics.length
                            ? `<div class="chip-row" style="margin-top:12px;">${c.topics.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>`
                            : ""
                        }
                      </div>
                      <div class="btn-row" style="padding-top:12px; border-top:1px solid var(--border);">
                        ${(c.links || []).map((l) => renderLinkBtn(l, "btn-sm")).join("")}
                      </div>
                    </article>
                  `
                )
                .join("")
            : `<div class="card empty-state span-12">暂无课程记录，可在 data/teaching.js 中添加。</div>`
        }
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
      const hay = [d.name, d.category, d.coverage, d.format, d.host, d.description, ...(d.tags || [])]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });

    return `
      <div class="page-header">
        <div>
          <span class="kicker">Data Catalog</span>
          <h1 class="page-title">公开数据集目录</h1>
          <p class="page-subtitle">独立展示研究构建与整理的数据集、版本、格式与口径说明；大文件建议托管在 Zenodo / Dataverse 并在此集中导航。</p>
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
          <input type="text" class="filter-input" data-query-key="dataQuery" value="${esc(state.filters.dataQuery)}" placeholder="搜索数据集名称、格式或主题…" />
        </div>
      </div>

      <div class="stack-list">
        ${
          filtered.length
            ? filtered
                .map(
                  (d) => `
                    <article class="card card-flex-col">
                      <div>
                        <div class="card-top-row">
                          <span class="badge">${esc(d.category)}</span>
                          <span class="font-mono text-muted" style="font-size:0.8rem;">${esc(d.version)}</span>
                        </div>
                        <h2 class="card-title card-title-lg">${esc(d.name)}</h2>
                        <p class="card-desc" style="margin-top:8px;">${esc(d.description)}</p>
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
            : `<div class="card empty-state">未找到匹配的数据集。</div>`
        }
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
      <div class="page-header">
        <div>
          <span class="kicker">Code & Software</span>
          <h1 class="page-title">开源代码、求解器与论文复现包</h1>
          <p class="page-subtitle">与数据集独立呈现，集中索引开源工具包、计量/结构模型算法实现与已发表论文的一键复现仓库。</p>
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
          <input type="text" class="filter-input" data-query-key="codeQuery" value="${esc(state.filters.codeQuery)}" placeholder="搜索代码库、语言（Stata/MATLAB/Python）…" />
        </div>
      </div>

      <div class="grid-2">
        ${
          filtered.length
            ? filtered
                .map(
                  (c) => `
                    <article class="card card-flex-col">
                      <div>
                        <div class="card-top-row">
                          <span class="badge">${esc(c.type)}</span>
                          <span class="font-mono text-muted" style="font-size:0.8rem;">${esc(c.version || "")}</span>
                        </div>
                        <h2 class="card-title font-mono text-accent">${esc(c.name)}</h2>
                        <p class="card-desc" style="margin-top:8px;">${esc(c.description)}</p>
                      </div>

                      <div style="display:flex; flex-direction:column; gap:12px;">
                        <div class="chip-row">
                          ${c.language ? `<span class="chip font-mono">${esc(c.language)}</span>` : ""}
                          ${(c.tags || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("")}
                        </div>
                        <div class="btn-row" style="padding-top:10px; border-top:1px solid var(--border);">
                          ${(c.links || []).map((l) => renderLinkBtn(l, "btn-sm")).join("")}
                        </div>
                      </div>
                    </article>
                  `
                )
                .join("")
            : `<div class="card empty-state" style="grid-column:1/-1;">未找到匹配的代码仓库。</div>`
        }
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
      <div class="page-header">
        <div>
          <span class="kicker">Curated Resources</span>
          <h1 class="page-title">搜集的学术资料与笔记</h1>
          <p class="page-subtitle">长期积累的方法精读清单、模型推导笔记、公开数据库索引与科研工具模板，支持分类与关键词实时筛选。</p>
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
          <input type="text" class="filter-input" data-query-key="resourceQuery" value="${esc(state.filters.resourceQuery)}" placeholder="搜索资料标题、标签或关键词…" />
        </div>
      </div>

      <div class="grid-2">
        ${
          filtered.length
            ? filtered
                .map(
                  (r) => `
                    <article class="card card-flex-col">
                      <div>
                        <div class="card-top-row">
                          <span class="badge">${esc(r.category)}</span>
                          <span class="font-mono text-muted" style="font-size:0.78rem;">${esc([r.format, r.updated].filter(Boolean).join(" · "))}</span>
                        </div>
                        <h2 class="card-title card-title-lg">${esc(r.title)}</h2>
                        <p class="card-desc" style="margin-top:8px;">${esc(r.description)}</p>
                        ${
                          Array.isArray(r.tags) && r.tags.length
                            ? `<div class="chip-row" style="margin-top:12px;">${r.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>`
                            : ""
                        }
                      </div>
                      <div class="btn-row" style="padding-top:12px; border-top:1px solid var(--border);">
                        ${(r.links || []).map((l) => renderLinkBtn(l, "btn-sm")).join("")}
                      </div>
                    </article>
                  `
                )
                .join("")
            : `<div class="card empty-state" style="grid-column:1/-1;">未找到符合条件的资料条目。</div>`
        }
      </div>
    `;
  }

  function renderCV() {
    const { cv, profile } = data();
    return `
      <div class="card" style="margin-bottom:18px;">
        <div class="page-header" style="margin-bottom:0; align-items:center;">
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
              <section class="card">
                <h2 class="cv-section-title">${esc(sec.title)}</h2>
                <div class="cv-items">
                  ${(sec.items || [])
                    .map(
                      (item) => `
                        <div class="cv-row">
                          <div>
                            <div class="cv-role">${esc(item.role)}${item.org ? ` <span class="cv-org">· ${esc(item.org)}</span>` : ""}</div>
                            ${item.detail ? `<div class="cv-detail">${esc(item.detail)}</div>` : ""}
                          </div>
                          <div class="cv-period">${esc(item.period || "")}</div>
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
    `;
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
      container.innerHTML = `<div class="empty-state" style="padding:28px 12px;">未找到匹配内容，换个关键词试试。</div>`;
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
  function renderMain() {
    const main = document.getElementById("siteMain");
    const { profile } = data();
    const routeTitles = {
      home: profile.siteTitle || `${profile.name || "Academic Homepage"}`,
      research: `Research · ${profile.name || "Academic Homepage"}`,
      teaching: `Teaching · ${profile.name || "Academic Homepage"}`,
      data: `Data · ${profile.name || "Academic Homepage"}`,
      code: `Code · ${profile.name || "Academic Homepage"}`,
      resources: `Resources · ${profile.name || "Academic Homepage"}`,
      cv: `CV · ${profile.name || "Academic Homepage"}`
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
    main.innerHTML = `<div class="container">${html}</div>`;
  }

  function renderApp() {
    renderHeader();
    renderMain();
    renderFooter();
  }

  /* ================= Event Delegation ================= */
  function bindEvents() {
    document.addEventListener("click", (e) => {
      // Action buttons
      const actionEl = e.target.closest("[data-action]");
      if (actionEl) {
        const action = actionEl.getAttribute("data-action");
        if (action === "toggle-theme") {
          toggleTheme();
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
          const id = actionEl.getAttribute("data-id");
          const paper = data().research.find((p) => p.id === id);
          if (paper && paper.bibtex) copyText(paper.bibtex);
          return;
        }
        if (action === "print-cv") {
          window.print();
          return;
        }
      }

      // Filter pills
      const filterEl = e.target.closest("[data-filter-group]");
      if (filterEl) {
        const group = filterEl.getAttribute("data-filter-group");
        const value = filterEl.getAttribute("data-filter-value");
        state.filters[group] = value;
        renderMain();
        return;
      }

      // Clickable Bento cards (ignore clicks on inner links/buttons)
      if (!e.target.closest("a, button, input")) {
        const cardRouteEl = e.target.closest("[data-route]");
        if (cardRouteEl) {
          navigate(cardRouteEl.getAttribute("data-route"));
          return;
        }
      }

      // Close modal on backdrop click
      if (e.target.id === "searchModal") {
        closeSearch();
      }
    });

    // Live filter search boxes on subpages (preserve focus & cursor)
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

    // Keyboard shortcuts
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
  }

  /* ================= Bootstrap ================= */
  function init() {
    state.route = parseHashRoute();
    renderApp();
    bindEvents();
    requestAnimationFrame(() => {
      document.documentElement.classList.add("theme-ready");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
