/**
 * 个人简历数据（CV 板块）
 * 建议将完整 PDF 简历固定命名为 cv.pdf 并上传至 files/cv/cv.pdf；
 * 以后每次更新简历直接覆盖该文件，所有外部发出去的直链都不会失效。
 */
window.SITE_DATA = window.SITE_DATA || {};

window.SITE_DATA.cv = {
  updated: "Updated December 2026",
  pdfUrl: "files/cv/cv.pdf",
  pdfLabel: "下载完整版 CV (PDF)",

  sections: [
    {
      title: "Academic Appointments · 学术任职",
      items: [
        {
          period: "2023 – Present",
          role: "Assistant Professor of Economics",
          org: "Your University",
          detail: "Research on public finance, spatial economics, and applied econometrics."
        },
        {
          period: "2022 – 2023",
          role: "Postdoctoral Research Fellow",
          org: "Institute of Quantitative Economics",
          detail: ""
        }
      ]
    },
    {
      title: "Education · 教育背景",
      items: [
        {
          period: "2017 – 2022",
          role: "Ph.D. in Economics",
          org: "Example Research University",
          detail: "Dissertation: Essays on Local Fiscal Capacity and Regional Growth."
        },
        {
          period: "2013 – 2017",
          role: "B.A. in Economics & Mathematics",
          org: "Example National University",
          detail: "Graduated with Honors."
        }
      ]
    },
    {
      title: "Grants & Honors · 课题与荣誉",
      items: [
        {
          period: "2025 – 2028",
          role: "National Natural Science Foundation Grant (PI)",
          org: "Grant No. XXXXXXXX",
          detail: ""
        },
        {
          period: "2024",
          role: "Best Paper Award",
          org: "Annual Public Economics Conference",
          detail: ""
        }
      ]
    },
    {
      title: "Academic Service & Skills · 学术服务与技能",
      items: [
        {
          period: "Refereeing",
          role: "Journal Referee",
          org: "Journal A, Journal B, Journal C",
          detail: ""
        },
        {
          period: "Computing",
          role: "Programming & Tools",
          org: "Stata, MATLAB, Python, R, Julia, LaTeX, Git",
          detail: ""
        }
      ]
    }
  ]
};
