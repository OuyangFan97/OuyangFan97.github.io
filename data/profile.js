/**
 * 个人基本信息与全站配置（示例数据，请替换为你的真实信息）
 * 修改本文件后，刷新网页或提交到 GitHub 即可生效。
 */
window.SITE_DATA = window.SITE_DATA || {};

window.SITE_DATA.profile = {
  // 网站浏览器标签标题与简介
  siteTitle: "Your Name | Academic Homepage",
  siteDescription: "Academic personal website: Research, Teaching, Data, Code, Resources, and CV.",

  // 姓名与身份
  name: "Your Name",
  cnName: "你的中文名",
  initials: "YN", // 未上传头像照片时显示的头像字母缩写
  role: "Assistant Professor / Ph.D. Candidate",
  department: "School of Economics",
  affiliation: "Your University",
  location: "City, Country",
  email: "yourname@university.edu",
  office: "Room 402, Economics Building",

  // 个人头像路径：将照片放到 files/img/avatar.jpg 后自动显示；文件不存在时自动退回字母缩写头像
  avatar: "files/img/avatar.jpg",

  // 首页个人简介（可写 1-2 段，中英文皆可）
  bio: [
    "这里是你的个人学术简介示例。你可以简要介绍自己的研究领域、当前身份与所在机构，以及主要关注的核心问题与研究方法。",
    "本网站汇集了我的学术论文、教学资料、公开数据集、开源代码、日常搜集整理的研究资料以及最新个人简历（CV）。"
  ],

  // 研究方向标签
  interests: [
    "Applied Econometrics",
    "Public Finance",
    "Spatial Economics",
    "Structural Modeling"
  ],

  // 学术与社交链接（不需要的项可直接删掉或留空 url: ""）
  socials: [
    { label: "Email", icon: "mail", url: "mailto:yourname@university.edu" },
    { label: "Google Scholar", icon: "scholar", url: "https://scholar.google.com/" },
    { label: "GitHub", icon: "github", url: "https://github.com/your-username" },
    { label: "ORCID", icon: "orcid", url: "https://orcid.org/" },
    { label: "SSRN", icon: "link", url: "https://www.ssrn.com/" }
  ],

  // 近期动态（首页右侧/下方展示，留空数组 [] 可隐藏）
  news: [
    { date: "2026-12", text: "个人学术主页正式上线，后续将持续更新工作论文、数据与代码。" },
    { date: "2026-11", text: "新工作论文草稿已上传至 Research 板块，欢迎讨论与指正。" },
    { date: "2026-09", text: "公开了一个新的地级市面板数据集与配套清洗工具包。" }
  ],

  // 页脚文字
  footerNote: "Built with clean static data · Hosted on GitHub Pages"
};
