# 学者个人主页（Aurora Spotlight Pro · 数据与外观分离）

线上主页：https://ouyangfan97.github.io/
GitHub 仓库：https://github.com/OuyangFan97/OuyangFan97.github.io

本网站采用**纯静态零构建架构**，无需安装 Node/Ruby/Jekyll/Hugo 即可本地预览和发布到 GitHub Pages。

## 核心特点
- **7 个独立板块**：`Home`、`Research`、`Teaching`、`Data`、`Code`、`Resources`、`CV`（Data 与 Code 完全独立）
- **一键深浅色涟漪切换**：支持圆形光波扩散转场，自动记住访客选择，首屏无闪烁
- **高质感动态交互**：流动极光 + 交互星尘背景、双层发光边框聚光灯、灵动岛液态滑块、3D 镜面微倾头像、数据驱动可拖拽研究星图
- **全站 `Ctrl+K` 快捷搜索**：支持键盘上下键跨论文、数据集、代码、课程与资料快速检索
- **论文交互**：支持分类/关键词筛选、摘要折叠展开、BibTeX 展开与一键复制
- **数据与外观彻底解耦**：日常维护只需修改 `data/` 下的内容文件和上传附件到 `files/`；当前使用 `assets/css/theme-aurora.css`，同时保留了 `theme-alfolio.css` 和 `theme-bento.css` 供随时切换

---

## 目录结构

```text
Website/
├── index.html                  # 主页入口（一般无需改动）
├── .nojekyll                   # 告诉 GitHub Pages 直接发布静态文件，跳过 Jekyll 编译
├── data/                       # ★ 日常更新内容改这里
│   ├── profile.js              # 个人简介、头像、研究方向、社交链接、近期动态
│   ├── research.js             # 工作论文与已发表论文（摘要、BibTeX、PDF/Slides 链接）
│   ├── teaching.js             # 教学课程与讲义
│   ├── datasets.js             # 独立 Data 板块：公开数据集目录
│   ├── code.js                 # 独立 Code 板块：开源代码与论文复现包
│   ├── resources.js            # 独立 Resources 板块：搜集的资料与笔记
│   └── cv.js                   # 在线履历与 CV PDF 路径
├── files/                      # ★ 上传 PDF、图片等附件放这里
│   ├── cv/                     # 放 cv.pdf（建议永久保持同名覆盖）
│   ├── img/                    # 放 avatar.jpg（放好后自动替换默认字母头像）
│   ├── papers/                 # 放论文草稿、发表版 PDF、Slides
│   ├── teaching/               # 放课程大纲、讲义 PDF
│   └── resources/              # 放自整理的资料 PDF、数据变量字典
└── assets/                     # 样式与渲染脚本（未来换皮肤只换 theme-*.css）
    ├── css/
    │   ├── theme-aurora.css    # Aurora Spotlight Pro（当前使用）
    │   ├── theme-alfolio.css   # 保留的 al-folio 主题变量
    │   ├── theme-bento.css     # 保留的 Bento 主题变量
    │   └── base.css            # 响应式布局、灵动岛与聚光灯组件样式
    └── js/
        └── app.js              # 渲染与交互引擎
```

---

## 本地预览（两种最简单的方法）

1. **直接双击打开**：在文件资源管理器中双击 `index.html`，浏览器即可直接查看所有页面、切换深浅色和体验搜索（零服务器依赖）。
2. **本地服务预览**（可选）：在本目录打开 PowerShell 运行：
   ```powershell
   python -m http.server 8000
   ```
   然后用浏览器访问 http://localhost:8000 。

---

## 首次发布到 GitHub Pages

1. 登录 GitHub，点击右上角 `+` → **New repository**。
2. **Repository name** 填写：`你的GitHub用户名.github.io`（必须与用户名完全一致，且设为 **Public**，不要勾选 README/gitignore 初始化）。
3. 在本目录打开 PowerShell，将下面命令中的 `你的GitHub用户名` 替换后执行：
   ```powershell
   git init
   git branch -M main
   git add .
   git commit -m "Initial academic homepage"
   git remote add origin https://github.com/你的GitHub用户名/你的GitHub用户名.github.io.git
   git push -u origin main
   ```
4. 打开仓库页面 → **Settings** → **Pages**：
   - **Source** 选择 **Deploy from a branch**
   - **Branch** 选择 `main` 和 `/ (root)`，点击 **Save**
5. 等待 1–2 分钟，访问 `https://你的GitHub用户名.github.io` 即可看到上线网站。

---

## 后续日常维护

- **修改文字 / 加论文 / 加数据 / 加代码 / 加资料**：编辑 `data/` 下对应的 `.js` 文件（每个文件顶部都有中文字段说明）。
- **上传简历或论文 PDF**：
  - 将文件放进 `files/` 对应子目录（文件名建议用英文、数字和连字符 `-`）；
  - 更新简历时直接覆盖 `files/cv/cv.pdf`，原直链永不失效；
  - 在 `data/` 对应条目的 `links` 里填入相对路径，如 `"files/papers/my-paper-2026.pdf"`。
- **同步到线上网站**：
  ```powershell
  git add .
  git commit -m "Update CV and papers"
  git push
  ```
  或者直接在 GitHub 网页端编辑 `data/*.js` 并上传文件到 `files/`，提交后 1 分钟内自动更新。
