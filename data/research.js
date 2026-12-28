/**
 * 论文与研究数据（Research 板块）
 * 新增论文：复制下面任意一个 { ... } 条目，粘贴到数组顶部并修改内容即可。
 * 论文 PDF 建议放在 files/papers/ 目录中，链接写成 "files/papers/你的文件名.pdf"。
 */
window.SITE_DATA = window.SITE_DATA || {};

window.SITE_DATA.research = [
  {
    id: "pub-2025-sample",
    category: "Publication", // 可选："Publication" | "Working Paper" | "Work in Progress"
    year: "2025",
    status: "Publication", // 显示在卡片左侧的徽章，如期刊简称或状态
    featured: true, // true 会优先展示在首页 Selected Research 中
    title: "Urban Transit Access and Local Service Employment: A Sample Study",
    coauthors: "Solo-authored (Sample Placeholder)",
    venue: "Sample Economics Journal, 2025 (Placeholder — to be updated)",
    tags: ["Applied Economics", "Urban Economics", "Sample"],
    abstract:
      "这是一条用于展示 Publication（已发表论文）分区排版效果的虚构占位示例（非真实发表）。后续可直接编辑 data/research.js 替换为你的真实发表论文信息。",
    bibtex: `@article{sample2025transit,
  author  = {Your Name},
  title   = {Urban Transit Access and Local Service Employment: A Sample Study},
  journal = {Sample Economics Journal},
  year    = {2025},
  note    = {Sample Placeholder}
}`,
    links: [
      // 上传论文 PDF 或补充材料后取消注释并替换为真实路径：
      // { label: "PDF", url: "files/papers/your-pub.pdf", type: "primary" },
      // { label: "DOI", url: "https://doi.org/" }
    ]
  },
  {
    id: "wp-2026-sample",
    category: "Working Paper", // 可选："Publication" | "Working Paper" | "Work in Progress"
    year: "2026",
    status: "Working Paper", // 显示在卡片左侧的徽章，如 Working Paper 或 Revise & Resubmit
    featured: true, // true 会优先展示在首页 Selected Research 中
    title: "Regional Digital Infrastructure and Small Business Resilience: Evidence from a Sample Framework",
    coauthors: "Solo-authored (Sample Placeholder)",
    venue: "Working Paper, 2026 (Placeholder — to be updated)",
    tags: ["Applied Economics", "Empirical Methods", "Sample"],
    abstract:
      "这是一条用于展示 Working Paper（工作论文）分区排版效果的虚构占位示例（非真实发表）。后续可直接编辑 data/research.js 替换为你的真实论文标题、合作者、摘要、BibTeX 与 PDF 链接。",
    bibtex: `@unpublished{sample2026resilience,
  author = {Your Name},
  title  = {Regional Digital Infrastructure and Small Business Resilience: Evidence from a Sample Framework},
  year   = {2026},
  note   = {Working Paper (Sample Placeholder)}
}`,
    links: [
      // 上传论文 PDF 或讲义后取消注释并替换为真实路径：
      // { label: "PDF", url: "files/papers/your-paper.pdf", type: "primary" },
      // { label: "Slides", url: "files/papers/your-slides.pdf" }
    ]
  }
];
