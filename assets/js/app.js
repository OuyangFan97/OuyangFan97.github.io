/**
 * Academic Homepage Engine — al-folio Classic Layout (Zero-Dependency Static Renderer)
 * 读取 window.SITE_DATA（由 data/*.js 提供），以高还原 al-folio 风格渲染
 * 7 个独立板块（about / research / teaching / data / code / resources / cv）、
 * 深浅色一键切换、摘要/BibTeX 展开复制与 Ctrl+K 全站快捷搜索。
 */
(function () {
  "use strict";

  const NAV_ITEMS = [
    { id: "home", label: "About" },
    { id: "research", label: "Research" },
    { id: "teaching", label: "Teaching" },
    { id: "data", label: "Data" },
    { id: "code", label: "Code" },
    { id: "resources", label: "Resources" },
    { id: "cv", label: "CV" }
  ];

  const VALID_ROUTES = new Set(NAV_ITEMS.map((i) => i.id));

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

  function splitName(fullName) {
    const parts = String(fullName || "Academic Homepage").trim().split(/\s+/);
    if (parts.length <= 1) return { first: parts[0] || "", rest: "" };
    return { first: parts[0], rest: parts.slice(1).join(" ") };
  }

  function icon(name) {
    const icons = {
      sun: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
      moon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
      search: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
      menu: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>`,
      mail: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
      github: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>`,
      scholar: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
      orcid: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9 10v6M9 7h.01M13 16v-6h2a3 3 0 0 1 0 6h-2z"/></svg>`,
      link: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
      cv: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
      repo: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`,
      download: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
      copy: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
      print: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>`
    };
    return icons[name] || icons.link;
  }

  function renderOutlineLink(link) {
    if (!link || !link.url) return "";
    const isHash = link.url.startsWith("#");
    if (isHash) {
      return `<a class="af-btn" href="${esc(link.url)}">${esc(link.label)}</a>`;
    }
    return `<a class="af-btn" href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${esc(link.label)}</a>`;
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

  /* ================= Shared Bibliography Row (Signature al-folio) ================= */
  function renderBibItem(p, keyPrefix) {
    const key = `${keyPrefix}-${p.id}`;
    const absOpen = !!state.openAbstracts[key];
    const bibOpen = !!state.openBibtex[key];
    const badgeLabel = p.status || p.category || "Paper";

    return `
      <article class="af-bib-item">
        <div class="af-bib-abbr-col">
          <span class="af-venue-badge">${esc(badgeLabel)}</span>
          ${p.year ? `<span class="af-venue-year">${esc(p.year)}</span>` : ""}
        </div>

        <div>
          <h3 class="af-bib-title">${esc(p.title)}</h3>
          ${p.coauthors ? `<div class="af-bib-authors">${esc(p.coauthors)}</div>` : ""}
          ${p.venue ? `<div class="af-bib-venue">${esc(p.venue)}</div>` : ""}

          <div class="af-bib-links">
            ${
              p.abstract
                ? `<button type="button" class="af-btn ${absOpen ? "is-active" : ""}" data-action="toggle-abstract" data-id="${esc(key)}">ABS</button>`
                : ""
            }
            ${
              p.bibtex
                ? `<button type="button" class="af-btn ${bibOpen ? "is-active" : ""}" data-action="toggle-bibtex" data-id="${esc(key)}">BIB</button>`
                : ""
            }
            ${(p.links || []).map((l) => renderOutlineLink(l)).join("")}
          </div>

          ${absOpen && p.abstract ? `<div class="af-drawer">${esc(p.abstract)}</div>` : ""}

          ${
            bibOpen && p.bibtex
              ? `
                <div class="af-drawer bibtex-wrap">
                  <button type="button" class="af-btn copy-bib-btn" data-action="copy-bibtex" data-paper-id="${esc(p.id)}">${icon("copy")} COPY</button>
                  <pre class="bibtex-pre">${esc(p.bibtex)}</pre>
                </div>
              `
              : ""
          }
        </div>
      </article>
    `;
  }

  /* ================= Header & Footer ================= */
  function renderHeader() {
    const { profile } = data();
    const header = document.getElementById("siteHeader");
    const isDark = getTheme() === "dark";
    const nameParts = splitName(profile.name);

    const navHtml = NAV_ITEMS.map(
      (item) =>
        `<a class="nav-link ${state.route === item.id ? "is-active" : ""}" href="#${item.id}">${esc(item.label)}</a>`
    ).join("");

    header.innerHTML = `
      <div class="container">
        <nav class="nav-shell" aria-label="主导航">
          <a class="brand-btn" href="#home" aria-label="返回首页">
            <span class="brand-first">${esc(nameParts.first)}</span>${nameParts.rest ? `<span class="brand-rest">${esc(nameParts.rest)}</span>` : ""}
          </a>

          <div class="nav-right">
            <div class="nav-links">${navHtml}</div>
            <div class="nav-actions">
              <button type="button" class="icon-btn" data-action="open-search" aria-label="全站搜索 (Ctrl+K)" title="全站搜索 (Ctrl+K)">
                ${icon("search")}
              </button>
              <button type="button" id="themeToggleBtn" class="icon-btn" data-action="toggle-theme" aria-label="${isDark ? "切换为浅色模式" : "切换为深色模式"}" title="${isDark ? "切换为浅色模式" : "切换为深色模式"}">
                ${isDark ? icon("sun") : icon("moon")}
              </button>
              <button type="button" class="icon-btn mobile-menu-btn" data-action="toggle-menu" aria-label="展开菜单">
                ${icon("menu")}
              </button>
            </div>
          </div>
        </nav>

        <div class="mobile-drawer ${state.mobileMenuOpen ? "is-open" : ""}" id="mobileDrawer">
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
        <div>© Copyright ${year} ${esc(profile.name || "Your Name")}. ${esc(profile.footerNote || "Hosted by GitHub Pages.")}</div>
        <div>
          <button type="button" class="text-accent" data-action="open-search">Search (Ctrl+K)</button>
        </div>
      </div>
    `;
  }

  /* ================= Page Renderers ================= */
  function renderHome() {
    const { profile, research, teaching, datasets, code, resources } = data();
    const nameParts = splitName(profile.name);
    const featured = research.filter((p) => p.featured);
    const selectedPapers = (featured.length ? featured : research).slice(0, 3);

    const avatarMarkup = profile.avatar
      ? `<img class="af-avatar-img" src="${esc(profile.avatar)}" alt="${esc(profile.name || "Portrait")}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
         <div class="af-avatar-fallback" style="display:none;">${esc(profile.initials || "AC")}</div>`
      : `<div class="af-avatar-fallback">${esc(profile.initials || "AC")}</div>`;

    const moreInfoLines = [profile.office, profile.department, profile.affiliation, profile.location].filter(Boolean);

    const newsSection =
      Array.isArray(profile.news) && profile.news.length
        ? `
          <section class="af-section">
            <div class="af-section-head">
              <h2 class="af-h2">News</h2>
            </div>
            <table class="af-news-table">
              <tbody>
                ${profile.news
                  .map(
                    (n) => `
                      <tr>
                        <th>${esc(n.date)}</th>
                        <td>${esc(n.text)}</td>
                      </tr>
                    `
                  )
                  .join("")}
              </tbody>
            </table>
          </section>
        `
        : "";

    const socialItems = [
      ...(profile.socials || []).filter((s) => s && s.url),
      { label: "CV", icon: "cv", url: "#cv" }
    ];

    return `
      <!-- Header Name & Subtitle -->
      <header class="af-about-header">
        <h1 class="af-name">
          <span class="af-name-first">${esc(nameParts.first)}</span>${nameParts.rest ? ` <span class="af-name-rest">${esc(nameParts.rest)}</span>` : ""}${profile.cnName ? `<span class="af-name-cn">${esc(profile.cnName)}</span>` : ""}
        </h1>
        <p class="af-subtitle">
          ${[profile.role ? `<span class="af-accent">${esc(profile.role)}</span>` : "", esc(profile.department), esc(profile.affiliation)].filter(Boolean).join(" · ")}
        </p>
      </header>

      <!-- Signature al-folio Left Bio + Right Portrait -->
      <section class="af-profile-grid">
        <div>
          <div class="af-bio">
            ${(profile.bio || []).map((p) => `<p>${esc(p)}</p>`).join("")}
          </div>
          ${
            Array.isArray(profile.interests) && profile.interests.length
              ? `<div class="af-interests"><strong>Research Interests:</strong>${profile.interests.map(esc).join(" · ")}</div>`
              : ""
          }
        </div>

        <aside class="af-portrait-col">
          <div class="af-avatar-frame">${avatarMarkup}</div>
          ${
            moreInfoLines.length
              ? `<div class="af-more-info">${moreInfoLines.map((line) => `<p>${esc(line)}</p>`).join("")}</div>`
              : ""
          }
        </aside>
      </section>

      <!-- News -->
      ${newsSection}

      <!-- Selected Research -->
      <section class="af-section">
        <div class="af-section-head">
          <h2 class="af-h2">Selected Research</h2>
          <a class="af-more-link" href="#research">View all (${research.length}) →</a>
        </div>
        <div class="af-bib-list">
          ${
            selectedPapers.length
              ? selectedPapers.map((p) => renderBibItem(p, "home")).join("")
              : `<div class="empty-state">在 data/research.js 中添加论文即可展示。</div>`
          }
        </div>
      </section>

      <!-- Minimal Directory for Data, Code, Teaching & Resources -->
      <section class="af-section">
        <div class="af-section-head">
          <h2 class="af-h2">Data, Code, Teaching & Resources</h2>
        </div>
        <div class="af-explore-grid">
          <div class="af-explore-block" data-route="data">
            <div class="af-explore-top">
              <span class="af-explore-title">Data · 公开数据集</span>
              <span class="af-explore-count">${datasets.length} datasets →</span>
            </div>
            <div class="af-explore-sub">${datasets[0] ? esc(datasets[0].name) : "研究公开数据集、版本说明与变量字典目录。"}</div>
          </div>

          <div class="af-explore-block" data-route="code">
            <div class="af-explore-top">
              <span class="af-explore-title">Code · 开源代码与复现包</span>
              <span class="af-explore-count">${code.length} repos →</span>
            </div>
            <div class="af-explore-sub">${code[0] ? `${esc(code[0].name)} (${esc(code[0].language)})` : "开源工具包、求解器与论文复现代码仓库。"}</div>
          </div>

          <div class="af-explore-block" data-route="teaching">
            <div class="af-explore-top">
              <span class="af-explore-title">Teaching · 教学课程</span>
              <span class="af-explore-count">${teaching.length} ${teaching.length === 1 ? "course" : "courses"} →</span>
            </div>
            <div class="af-explore-sub">${teaching[0] ? `${esc(teaching[0].code)} · ${esc(teaching[0].title)}` : "课程大纲、讲义与课堂实验代码。"}</div>
          </div>

          <div class="af-explore-block" data-route="resources">
            <div class="af-explore-top">
              <span class="af-explore-title">Resources · 搜集的学术资料</span>
              <span class="af-explore-count">${resources.length} items →</span>
            </div>
            <div class="af-explore-sub">${resources[0] ? esc(resources[0].title) : "文献精读清单、方法笔记、公开数据库导航与科研模板。"}</div>
          </div>
        </div>
      </section>

      <!-- Signature al-folio Centered Social Icons -->
      <section class="af-social-block">
        <div class="af-social-icons">
          ${socialItems
            .map((s) => {
              const isExternal = s.url.startsWith("http");
              return `
                <a class="af-social-icon-link" href="${esc(s.url)}" ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ""} title="${esc(s.label)}">
                  ${icon(s.icon)}
                  <span>${esc(s.label)}</span>
                </a>
              `;
            })
            .join("")}
        </div>
        ${profile.email ? `<div class="af-contact-note">Contact: <span class="font-mono">${esc(profile.email)}</span></div>` : ""}
      </section>
    `;
  }

  function renderResearch() {
    const { research } = data();
    const primaryCats = ["Publication", "Working Paper"];
    const extraCats = Array.from(
      new Set(research.map((p) => p.category).filter((c) => c && !primaryCats.includes(c)))
    );
    const orderedCats = [...primaryCats, ...extraCats];
    const categories = ["All", ...orderedCats];
    const sectionTitles = {
      Publication: "Publications",
      "Working Paper": "Working Papers"
    };
    const q = state.filters.researchQuery.trim().toLowerCase();

    const filtered = research.filter((p) => {
      const catOk = state.filters.researchCat === "All" || p.category === state.filters.researchCat;
      if (!catOk) return false;
      if (!q) return true;
      const hay = [p.title, p.coauthors, p.venue, p.status, p.abstract, ...(p.tags || [])].join(" ").toLowerCase();
      return hay.includes(q);
    });

    const visibleCats =
      state.filters.researchCat === "All"
        ? orderedCats.filter((c) => !q || filtered.some((p) => p.category === c))
        : [state.filters.researchCat];

    const sectionsHtml =
      filtered.length || !q
        ? visibleCats
            .map((cat, idx) => {
              const items = filtered.filter((p) => p.category === cat);
              const heading = sectionTitles[cat] || cat;
              return `
                <section class="af-section" style="${idx === 0 ? "margin-top:8px;" : "margin-top:32px;"}">
                  <div class="af-section-head">
                    <h2 class="af-h2">${esc(heading)}</h2>
                    <span class="font-mono text-muted" style="font-size:0.82rem;">${items.length} ${items.length === 1 ? "paper" : "papers"}</span>
                  </div>
                  <div class="af-bib-list">
                    ${
                      items.length
                        ? items.map((p) => renderBibItem(p, "pub")).join("")
                        : `<div class="empty-state">暂无 ${esc(heading)} 条目，可在 data/research.js 中添加。</div>`
                    }
                  </div>
                </section>
              `;
            })
            .join("")
        : `<div class="empty-state">未找到符合条件的论文。</div>`;

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Research</h1>
          <p class="page-subtitle">区分 Publication（已发表论文）与 Working Paper（工作论文），支持筛选、搜索、展开摘要与一键复制 BibTeX。</p>
        </div>
        <span class="font-mono text-muted" style="font-size:0.84rem;">${filtered.length} / ${research.length}</span>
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
          <input type="text" class="filter-input" data-query-key="researchQuery" value="${esc(state.filters.researchQuery)}" placeholder="Filter papers…" />
        </div>
      </div>

      ${sectionsHtml}
    `;
  }

  function renderTeaching() {
    const { teaching } = data();
    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Teaching</h1>
          <p class="page-subtitle">课程列表、教学大纲（Syllabus）、公开讲义与配套课堂实验代码。</p>
        </div>
        <span class="font-mono text-muted" style="font-size:0.84rem;">${teaching.length} ${teaching.length === 1 ? "course" : "courses"}</span>
      </div>

      <div class="stack-list">
        ${
          teaching.length
            ? teaching
                .map(
                  (c) => `
                    <article class="af-card">
                      <div class="card-top-row">
                        <span class="af-venue-badge font-mono">${esc(c.code)} · ${esc(c.level)}</span>
                        <span class="font-mono text-muted" style="font-size:0.8rem;">${esc([c.term, c.institution].filter(Boolean).join(" · "))}</span>
                      </div>
                      <h2 class="card-title">${esc(c.title)}</h2>
                      <p class="card-desc">${esc(c.description)}</p>
                      ${
                        Array.isArray(c.topics) && c.topics.length
                          ? `<div class="chip-row" style="margin-top:10px;">${c.topics.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>`
                          : ""
                      }
                      <div class="af-bib-links" style="margin-top:12px;">
                        ${(c.links || []).map((l) => renderOutlineLink(l)).join("")}
                      </div>
                    </article>
                  `
                )
                .join("")
            : `<div class="empty-state">暂无课程记录，可在 data/teaching.js 中添加。</div>`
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
          <h1 class="page-title">Data</h1>
          <p class="page-subtitle">独立公开数据集目录、版本与统计口径文档（大文件托管于 Zenodo / Dataverse / OSF，在此集中索引）。</p>
        </div>
        <span class="font-mono text-muted" style="font-size:0.84rem;">${filtered.length} / ${datasets.length}</span>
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
          <input type="text" class="filter-input" data-query-key="dataQuery" value="${esc(state.filters.dataQuery)}" placeholder="Filter datasets…" />
        </div>
      </div>

      <div class="stack-list">
        ${
          filtered.length
            ? filtered
                .map(
                  (d) => `
                    <article class="af-card af-card-hover card-flex-col">
                      <div>
                        <div class="card-top-row">
                          <span class="af-venue-badge">${esc(d.category)}</span>
                          <span class="font-mono text-muted" style="font-size:0.8rem;">${esc(d.version)}</span>
                        </div>
                        <h2 class="card-title">${esc(d.name)}</h2>
                        <p class="card-desc">${esc(d.description)}</p>
                      </div>

                      <div class="meta-strip">
                        <span>Coverage<strong>${esc(d.coverage || "-")}</strong></span>
                        <span>Format<strong>${esc(d.format || "-")}</strong></span>
                        <span>Host<strong>${esc([d.size, d.host].filter(Boolean).join(" · ") || "-")}</strong></span>
                        <span>License<strong>${esc(d.license || "-")}</strong></span>
                      </div>

                      <div class="af-bib-links" style="margin-top:0;">
                        ${(d.links || []).map((l) => renderOutlineLink(l)).join("")}
                      </div>
                    </article>
                  `
                )
                .join("")
            : `<div class="empty-state">未找到匹配的数据集。</div>`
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
          <h1 class="page-title">Code & Repositories</h1>
          <p class="page-subtitle">与数据集独立呈现：开源工具包、数值求解器与论文一键复现代码仓库。</p>
        </div>
        <span class="font-mono text-muted" style="font-size:0.84rem;">${filtered.length} / ${code.length}</span>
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
          <input type="text" class="filter-input" data-query-key="codeQuery" value="${esc(state.filters.codeQuery)}" placeholder="Filter repositories…" />
        </div>
      </div>

      <div class="grid-2">
        ${
          filtered.length
            ? filtered
                .map(
                  (c) => `
                    <article class="af-card af-card-hover card-flex-col">
                      <div>
                        <div class="card-top-row">
                          <span class="af-venue-badge">${esc(c.type)}</span>
                          <span class="font-mono text-muted" style="font-size:0.78rem;">${esc(c.version || "")}</span>
                        </div>
                        <h2 class="card-title font-mono text-accent" style="display:flex;align-items:center;gap:7px;">
                          ${icon("repo")}
                          <span>${esc(c.name)}</span>
                        </h2>
                        <p class="card-desc">${esc(c.description)}</p>
                      </div>

                      <div style="display:flex;flex-direction:column;gap:10px;">
                        <div class="chip-row">
                          ${c.language ? `<span class="chip font-mono">${esc(c.language)}</span>` : ""}
                          ${(c.tags || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("")}
                        </div>
                        <div class="af-bib-links" style="margin-top:0;">
                          ${(c.links || []).map((l) => renderOutlineLink(l)).join("")}
                        </div>
                      </div>
                    </article>
                  `
                )
                .join("")
            : `<div class="empty-state" style="grid-column:1/-1;">未找到匹配的代码仓库。</div>`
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
          <h1 class="page-title">Resources</h1>
          <p class="page-subtitle">搜集整理的文献精读清单、方法笔记、公开数据库索引与科研工具模板。</p>
        </div>
        <span class="font-mono text-muted" style="font-size:0.84rem;">${filtered.length} / ${resources.length}</span>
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
          <input type="text" class="filter-input" data-query-key="resourceQuery" value="${esc(state.filters.resourceQuery)}" placeholder="Search resources…" />
        </div>
      </div>

      <div class="af-resource-list">
        ${
          filtered.length
            ? filtered
                .map(
                  (r) => `
                    <article class="af-resource-item">
                      <div class="af-resource-meta">
                        <span class="af-venue-badge">${esc(r.category)}</span>
                        <span class="font-mono">${esc([r.format, r.updated].filter(Boolean).join(" · "))}</span>
                      </div>
                      <h2 class="af-resource-title">${esc(r.title)}</h2>
                      <p class="card-desc">${esc(r.description)}</p>
                      <div class="af-bib-links">
                        ${(r.links || []).map((l) => renderOutlineLink(l)).join("")}
                      </div>
                    </article>
                  `
                )
                .join("")
            : `<div class="empty-state">未找到符合条件的资料条目。</div>`
        }
      </div>
    `;
  }

  function renderCV() {
    const { cv } = data();
    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">CV</h1>
          <p class="page-subtitle">
            ${esc(cv.updated || "")}${cv.pdfUrl ? ` · 固定直链路径：<span class="font-mono">${esc(cv.pdfUrl)}</span>` : ""}
          </p>
        </div>
        <div class="af-bib-links no-print" style="margin-top:0;">
          ${
            cv.pdfUrl
              ? `<a class="af-btn af-btn-solid" href="${esc(cv.pdfUrl)}" target="_blank" rel="noopener noreferrer">${icon("download")} ${esc(cv.pdfLabel || "下载 CV (PDF)")}</a>`
              : ""
          }
          <button type="button" class="af-btn af-btn-regular" data-action="print-cv">${icon("print")} 打印网页版</button>
        </div>
      </div>

      <div class="stack-list">
        ${(cv.sections || [])
          .map(
            (sec) => `
              <section class="af-card">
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
      container.innerHTML = `<div class="empty-state" style="padding:24px 12px;">未找到匹配内容。</div>`;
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
            <span class="af-venue-badge">${esc(item.badge)}</span>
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
    const baseName = profile.name || "Academic Homepage";
    const routeTitles = {
      home: profile.siteTitle || baseName,
      research: `Research | ${baseName}`,
      teaching: `Teaching | ${baseName}`,
      data: `Data | ${baseName}`,
      code: `Code | ${baseName}`,
      resources: `Resources | ${baseName}`,
      cv: `CV | ${baseName}`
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

      if (!e.target.closest("a, button, input")) {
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
