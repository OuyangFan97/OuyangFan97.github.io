/**
 * 教学课程数据（Teaching 板块）
 * 教学大纲与讲义 PDF 建议放在 files/teaching/ 目录中。
 */
window.SITE_DATA = window.SITE_DATA || {};

window.SITE_DATA.teaching = [
  {
    id: "econ-602",
    code: "ECON 602",
    level: "Ph.D. Core",
    term: "Fall 2026",
    institution: "Your University",
    title: "Applied Econometrics & Causal Inference",
    description:
      "系统讲授面板数据因果识别、交错双重差分（Staggered DID）、合成控制法、工具变量与高维固定效应，配合 Stata / R 实证复现课。",
    topics: ["Panel & FE", "Staggered DID", "IV & Shift-Share", "Synthetic Control"],
    links: [
      { label: "Syllabus (PDF)", url: "files/teaching/econ602-syllabus.pdf", type: "primary" },
      { label: "Lecture Slides", url: "files/teaching/econ602-slides.pdf" },
      { label: "Lab Code", url: "#code" }
    ]
  },
  {
    id: "econ-415",
    code: "ECON 415",
    level: "Undergraduate",
    term: "Spring 2026",
    institution: "Your University",
    title: "Public Economics and Fiscal Policy",
    description:
      "讲授税收归宿、政府间财政转移支付、社会保障体系与地方公共品供给，结合经典文献与最新实证案例进行课堂讨论。",
    topics: ["Tax Incidence", "Fiscal Federalism", "Social Insurance", "Public Goods"],
    links: [
      { label: "Syllabus (PDF)", url: "files/teaching/econ415-syllabus.pdf", type: "primary" },
      { label: "Reading List", url: "#resources" }
    ]
  }
];
