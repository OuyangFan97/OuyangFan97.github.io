/**
 * 独立数据集目录（Data 板块）
 * 说明：中小型说明文档/字典可放 files/ 目录；较大的数据集文件（>20MB）建议托管在 Zenodo、Harvard Dataverse、OSF 或网盘，在此处填下载链接即可。
 */
window.SITE_DATA = window.SITE_DATA || {};

window.SITE_DATA.datasets = [
  {
    id: "data-prefecture-fiscal",
    name: "China Prefecture-Level Fiscal & Land Panel (2000–2024)",
    version: "v2.3",
    category: "Macro & Fiscal",
    coverage: "2000–2024 · 290+ Cities",
    format: "Parquet / DTA / CSV",
    size: "42 MB",
    host: "Zenodo",
    license: "CC BY 4.0",
    featured: true,
    description:
      "统一口径整理的地级市一般公共预算、政府性基金、土地出让与行政区划调整映射表，附完整变量字典与历年统计口径核对说明。",
    tags: ["Panel", "Prefecture", "Fiscal", "Stata DTA"],
    links: [
      { label: "Download (Zenodo)", url: "https://zenodo.org/", type: "primary" },
      { label: "Codebook (PDF)", url: "files/resources/example-codebook.pdf" },
      { label: "Related Paper", url: "#research" }
    ]
  },
  {
    id: "data-county-gis",
    name: "Harmonized County Boundary & Nighttime Lights Crosswalk",
    version: "v1.4",
    category: "Spatial & GIS",
    coverage: "1995–2024 · County Level",
    format: "GeoPackage / CSV",
    size: "128 MB",
    host: "Harvard Dataverse",
    license: "CC BY 4.0",
    featured: false,
    description:
      "处理 1995–2024 年区县撤并、更名与边界变动的时空一致对照表，可直接用于空间计量回归与遥感栅格数据聚合。",
    tags: ["GIS", "Crosswalk", "Spatial", "County"],
    links: [
      { label: "Download (Dataverse)", url: "https://dataverse.harvard.edu/", type: "primary" },
      { label: "Usage Notes", url: "#resources" }
    ]
  },
  {
    id: "data-policy-corpus",
    name: "Structured Policy Document Metadata Corpus (1998–2025)",
    version: "v1.1",
    category: "Text & Policy",
    coverage: "1998–2025 · 120k+ Docs",
    format: "JSONL / Parquet",
    size: "86 MB",
    host: "OSF",
    license: "CC BY-NC 4.0",
    featured: false,
    description:
      "清洗去重后的结构化政策文本元数据索引与主题标签，涵盖发布机构、行政层级、发布日期及法规交叉引用字段。",
    tags: ["Text", "NLP", "Policy", "Metadata"],
    links: [
      { label: "Download (OSF)", url: "https://osf.io/", type: "primary" },
      { label: "Cleaning Code", url: "#code" }
    ]
  }
];
