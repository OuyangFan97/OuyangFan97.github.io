/**
 * 教学课程数据（Teaching 板块）
 * 教学大纲与讲义 PDF 建议放在 files/teaching/ 目录中。
 */
window.SITE_DATA = window.SITE_DATA || {};

window.SITE_DATA.teaching = [
  {
    id: "econ-101-sample",
    code: "ECON 101",
    level: "Sample Course",
    term: "Fall 2026",
    institution: "Department of Economics (Placeholder)",
    title: "Introduction to Empirical Economics and Data Analysis",
    description:
      "这是一门用于展示 Teaching 板块排版效果的虚构示例课程（占位内容，非真实授课记录）。涵盖基础计量分析、数据清洗与实证复现入门，后续可直接修改 data/teaching.js 替换为你的真实课程或助教经历。",
    topics: ["Data Analysis", "Regression Basics", "Causal Inference", "Replication"],
    links: [
      // 上传教学大纲或讲义后取消注释并替换为真实路径：
      // { label: "Syllabus (PDF)", url: "files/teaching/syllabus.pdf", type: "primary" },
      // { label: "Lecture Notes", url: "files/teaching/notes.pdf" }
    ]
  }
];
