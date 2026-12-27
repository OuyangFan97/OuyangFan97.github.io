/**
 * 搜集的资料与学习笔记（Resources 板块）
 * 支持自由增删分类（category），页面会自动生成对应的分类筛选按钮，并支持实时关键词搜索。
 * 本地 PDF 资料建议放在 files/resources/ 目录中；网页链接可直接写 https://...
 */
window.SITE_DATA = window.SITE_DATA || {};

window.SITE_DATA.resources = [
  {
    id: "res-modern-did",
    category: "计量方法",
    format: "Reading List",
    updated: "2026-11",
    featured: true,
    title: "现代 DID 与事件研究法精读清单（2020–2026）",
    description:
      "系统梳理交错处理、连续处理及异质性稳健估计量（Callaway-Sant’Anna、Sun-Abraham、Borusyak 等）的核心文献与 Stata / R 命令对照。",
    tags: ["DID", "Causal Inference", "Stata", "R"],
    links: [
      { label: "阅读笔记 / PDF", url: "files/resources/did-guide.pdf", type: "primary" },
      { label: "参考站点", url: "https://asjadnaqvi.github.io/DiD/" }
    ]
  },
  {
    id: "res-qsm-notes",
    category: "结构建模",
    format: "Notes & Slides",
    updated: "2026-10",
    featured: true,
    title: "空间量化模型（QSM）与动态离散选择入门路线图",
    description:
      "从经典空间均衡框架到动态迁移模型的推导讲义、精确帽子代数（Exact Hat Algebra）笔记与常见数值求解坑点总结。",
    tags: ["Structural", "Spatial", "MATLAB", "Julia"],
    links: [
      { label: "讲义 PDF", url: "files/resources/qsm-notes.pdf", type: "primary" }
    ]
  },
  {
    id: "res-data-directory",
    category: "数据导航",
    format: "Curated Directory",
    updated: "2026-12",
    featured: false,
    title: "经济学常用公开数据库与行政数据索引库",
    description:
      "持续收集整理的宏观统计年鉴、微观家户调查（CFPS / CHFS / CHARLS）、遥感栅格数据与企业工商海关数据库获取渠道及口径说明。",
    tags: ["Databases", "Microdata", "Survey", "GIS"],
    links: [
      { label: "查看目录", url: "files/resources/data-directory.pdf", type: "primary" }
    ]
  },
  {
    id: "res-workflow-templates",
    category: "科研工具",
    format: "Templates",
    updated: "2026-09",
    featured: false,
    title: "学术写作与可复现科研工作流模板（LaTeX / Beamer / Stata）",
    description:
      "日常打磨的经济学论文 LaTeX 模板、组会/会议 Beamer 幻灯片主题、可复现目录规范以及高可读性学术图表配色表。",
    tags: ["LaTeX", "Beamer", "Workflow", "Plotting"],
    links: [
      { label: "GitHub 模板库", url: "https://github.com/your-username", type: "primary" }
    ]
  }
];
