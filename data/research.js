/**
 * 论文与研究数据（Research 板块）
 * 新增论文：复制下面任意一个 { ... } 条目，粘贴到数组顶部并修改内容即可。
 * 论文 PDF 建议放在 files/papers/ 目录中，链接写成 "files/papers/你的文件名.pdf"。
 */
window.SITE_DATA = window.SITE_DATA || {};

window.SITE_DATA.research = [
  {
    id: "wp-2026-fiscal-rules",
    category: "Working Paper", // 可选："Working Paper" | "Publication" | "Work in Progress"
    year: "2026",
    status: "Revise & Resubmit", // 显示在卡片上的高亮徽章，如期刊名或审稿状态
    featured: true, // true 会优先展示在首页 Bento 精选卡中
    title: "Local Fiscal Rules, Infrastructure Allocation, and Regional Productivity",
    coauthors: "with Ming Zhang and Yang Liu",
    venue: "Working Paper, 2026",
    tags: ["Public Finance", "Spatial GE", "Fiscal Policy"],
    abstract:
      "利用多年地级市财政预算与企业微观全样本数据，本文构建多地区动态空间一般均衡模型，定量评估地方财政约束调整对跨区域基础设施配置与全要素生产率的异质性影响。（此处为示例摘要，请替换为你的真实论文摘要。）",
    bibtex: `@unpublished{yourname2026fiscal,
  author = {Your Name and Zhang, Ming and Liu, Yang},
  title  = {Local Fiscal Rules, Infrastructure Allocation, and Regional Productivity},
  year   = {2026},
  note   = {Working Paper}
}`,
    links: [
      { label: "PDF", url: "files/papers/example-wp-2026.pdf", type: "primary" },
      { label: "Slides", url: "files/papers/example-slides-2026.pdf" },
      { label: "Data", url: "#data" },
      { label: "Code", url: "#code" }
    ]
  },
  {
    id: "pub-2025-tax-digitization",
    category: "Publication",
    year: "2025",
    status: "Journal of Public Economics",
    featured: true,
    title: "Tax Enforcement Digitization and Firm Entry Dynamics",
    coauthors: "Solo-authored",
    venue: "Journal of Public Economics, 2025, Vol. 242, 105301",
    tags: ["Taxation", "Firm Dynamics", "DID"],
    abstract:
      "基于税务征管数字化改革的渐进式准自然实验，本文识别征管信息透明度提升对新创企业进入、退出与规模分布的长期动态效应，并进一步讨论最优税率与征管强度的福利权衡。（示例摘要）",
    bibtex: `@article{yourname2025tax,
  author  = {Your Name},
  title   = {Tax Enforcement Digitization and Firm Entry Dynamics},
  journal = {Journal of Public Economics},
  volume  = {242},
  pages   = {105301},
  year    = {2025}
}`,
    links: [
      { label: "PDF", url: "files/papers/example-pub-2025.pdf", type: "primary" },
      { label: "Journal DOI", url: "https://doi.org/" },
      { label: "Replication Code", url: "#code" }
    ]
  },
  {
    id: "wip-2026-supply-chain",
    category: "Work in Progress",
    year: "2026",
    status: "Draft Coming Soon",
    featured: false,
    title: "Measuring Inter-city Supply Chain Exposure Using Harmonized Administrative Records",
    coauthors: "with Hao Wang",
    venue: "Work in Progress, 2026",
    tags: ["Networks", "Trade", "Administrative Data"],
    abstract:
      "提出一套基于跨区域企业关联记录构建城市间投入产出网络的方法，并计划同步公开标准化地级市双边贸易矩阵与配套清洗代码。（示例摘要）",
    bibtex: "",
    links: [
      { label: "Slides", url: "files/papers/example-wip-slides.pdf" }
    ]
  }
];
