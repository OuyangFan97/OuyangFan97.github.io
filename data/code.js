/**
 * 独立代码与软件仓库目录（Code 板块）
 * 建议每个独立项目/复现包放在各自的 GitHub 仓库中，这里做统一展示、分类与入口导航。
 */
window.SITE_DATA = window.SITE_DATA || {};

window.SITE_DATA.code = [
  {
    id: "code-spatial-ge-solver",
    name: "spatial-ge-solver",
    type: "Toolbox", // 可选："Toolbox" | "Package" | "Replication" | "Template"
    language: "MATLAB / Julia",
    version: "v1.2.0",
    featured: true,
    description:
      "多地区动态空间一般均衡（Quantitative Spatial Model）高精度求解器，支持并行政策反事实模拟与一键导出学术出版级图表。",
    tags: ["Structural", "MATLAB", "Julia", "Spatial GE"],
    links: [
      { label: "GitHub Repo", url: "https://github.com/your-username", type: "primary" },
      { label: "Documentation", url: "https://github.com/your-username" }
    ]
  },
  {
    id: "code-admin-crosswalk",
    name: "cn-admin-crosswalk",
    type: "Package",
    language: "Python / Stata",
    version: "v0.9.4",
    featured: false,
    description:
      "一行命令完成 1990–2025 年省/市/县行政区划代码标准化对齐，自动处理历史区县拆分与合并权重折算。",
    tags: ["Stata", "Python", "Data Cleaning", "Crosswalk"],
    links: [
      { label: "GitHub Repo", url: "https://github.com/your-username", type: "primary" },
      { label: "Matching Data", url: "#data" }
    ]
  },
  {
    id: "code-replication-2025",
    name: "replication-tax-digitization-2025",
    type: "Replication",
    language: "Stata / R",
    version: "JPubE 2025",
    featured: false,
    description:
      "《Tax Enforcement Digitization and Firm Entry Dynamics》(JPubE, 2025) 一键复现包，包含清洗脚本、主回归、稳健性检验与所有图表生成代码。",
    tags: ["Replication", "Stata", "R", "DID"],
    links: [
      { label: "Replication Package", url: "https://github.com/your-username", type: "primary" },
      { label: "Paper", url: "#research" }
    ]
  }
];
