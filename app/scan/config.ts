/* China Battery Brief — 信源抓取配置
 * 与 ../docs/sources-list.md 保持同步（该文档为人工确认版，本文件为机器可读版）。
 *
 * kind:
 *   rss      — 直接 RSS/Atom URL
 *   rss-firecrawl — 经 Firecrawl 取 RSS 原文再解析（站点对裸请求全站 403 时用，如 Cloudflare 站点）
 *   rsshub   — 经 RSSHub 公共实例抓取（多实例容错）
 *   html     — 抓取 HTML 页面，用 selector 提取列表（尚未接入解析，先存原始 HTML）
 *   firecrawl        — 经 Firecrawl API 抓取（无头渲染 + 反爬），从 clean markdown 提取链接
 *   firecrawl-search — 经 Firecrawl API 搜索（解决交易所/登录墙类反爬源）
 *   em-quotes   — 东方财富 push2 行情快照（EM_WATCHLIST，无需密钥）
 *   em-holdings — 东方财富 datacenter 沪深港通持股（南向，无需密钥）
 *
 * layer (S0-S4，参考 finhot):
 *   S0 权威原始源（官方公告/交易所）
 *   S1 行业数据与研究机构
 *   S2 行业媒体
 *   S3 快讯/财经
 */

export interface SourceConfig {
  key: string
  name: string
  kind:
    | "rss"
    | "rss-firecrawl"
    | "rsshub"
    | "html"
    | "firecrawl"
    | "firecrawl-search"
    | "eastmoney-ann"
    | "hkex-ann"
    | "em-quotes"
    | "em-holdings"
  url: string
  layer: "S0" | "S1" | "S2" | "S3"
  pillar: "overseas-capacity" | "geopolitics" | "markets" | "storage" | "mixed"
  /** rsshub 专属：路由（不含实例前缀）。 */
  rsshubRoute?: string
  /** html 专属：列表页条目 selector（预留）。 */
  htmlSelector?: string
  /** firecrawl-search 专属：搜索查询词。 */
  fcQuery?: string
  /** eastmoney-ann / hkex-ann 专属：证券代码（A 股 6 位或港股 5 位，如 300919 / 03931）。 */
  code?: string
  /** firecrawl 专属：URL 必须匹配的正则（如含日期段）才算文章，用于过滤频道导航。 */
  fcUrlPattern?: string
  /** firecrawl 专属：从 URL 可解析出发布日期的条目，超过该天数（默认 90）丢弃（内容红线：3 个月内信源）。 */
  fcMaxAgeDays?: number
  /** firecrawl-search 专属：只保留 URL 含这些域名的结果（如搜索串入第三方站时限定本源）。 */
  fcAllowDomains?: string[]
  /**
   * 冷却期（天）：距上次抓取不足该天数则跳过本次请求，复用缓存条目。
   * 面向高频敏感站点（如政府站），避免 ad-hoc 手动扫描时反复打扰。
   */
  cooldownDays?: number
  /**
   * 串行抓取（慢速源）：置 true 时本源站的 HTML 请求会进入独立串行队列，
   * 每次请求间隔 `SLOW_GAP_MS`（见 run.ts），与其余并发源错峰。
   */
  slow?: boolean
  /**
   * 相关性闸门（正则片段，忽略大小写）：命中标题或摘要前 600 字任一即保留。
   * 面向通用财经流（财联社、华尔街见闻、东方财富、CNBC）：它们每天上百条全量
   * 入原始库，既稀释「新增」口径，也把 pillar 分类带偏。垂直源/官方源不设此项。
   */
  filterKeywords?: string[]
  /**
   * 闸门匹配范围：`both`（默认，标题+摘要）或 `title`（只看标题）。
   * 研报类源的标题本身就写明行业，摘要却常顺带提到锂电/储能，用 title 提高精度。
   */
  filterScope?: "title" | "both"
  /** 是否启用（来源清单人工确认）。 */
  enabled: boolean
  note?: string
}

/** RSSHub 公共实例默认清单（容错顺序，实测可用者在前）。 */
const DEFAULT_RSSHUB_INSTANCES = [
  "https://rsshub.liumingye.cn",
  "https://hub.slarker.me",
  "https://rsshub.woodland.cafe",
  "https://rsshub.rssforever.com",
]

/**
 * 实际使用的 RSSHub 实例列表：环境变量 `RSSHUB_BASES`（逗号分隔，可含自建实例）
 * 优先，未配置时退回默认清单。公共实例会频繁挂掉或超时，自建实例可显著提高稳定性。
 */
export const RSSHUB_INSTANCES = (() => {
  const fromEnv = (process.env.RSSHUB_BASES ?? "")
    .split(",")
    .map((s) => s.trim().replace(/\/+$/, ""))
    .filter(Boolean)
  return fromEnv.length > 0 ? fromEnv : DEFAULT_RSSHUB_INSTANCES
})()

/**
 * 泛资讯源的电池/储能相关性闸门（正则片段，忽略大小写）。
 * 中文用子串匹配，英文用词边界，避免 `EV` 命中 `every`、`ESS` 命中 `success`。
 */
export const BATTERY_KEYWORDS = [
  // 中文：品类 + watchlist 公司
  "储能",
  "电池",
  "锂",
  "电芯",
  "正极",
  "负极",
  "电解液",
  "隔膜",
  "固态",
  "钠离子",
  "充电桩",
  "换电",
  "光储",
  "宁德时代",
  "比亚迪",
  "亿纬",
  "蜂巢能源",
  "中创新航",
  "国轩",
  "欣旺达",
  "华友钴业",
  "中伟股份",
  "湖南裕能",
  "恩捷",
  "天齐锂业",
  "赣锋锂业",
  // English
  "\\bbatter(?:y|ies)\\b",
  "\\benergy storage\\b",
  "\\bgrid-scale\\b",
  "\\bBESS\\b",
  "\\blithium\\b",
  "\\bCATL\\b",
  "\\bBYD\\b",
  "\\bEVs?\\b",
  "\\belectric vehicles?\\b",
  "\\bgigafactory\\b",
  "\\bcathode\\b",
  "\\banode\\b",
  "\\belectrolyte\\b",
  "\\bLFP\\b",
  "\\bNMC\\b",
  "\\bnickel\\b",
  "\\bcobalt\\b",
  "\\bgraphite\\b",
  "\\brare earth",
]

/** 行情/持股 watchlist（em-quotes 与 em-holdings 两个信源共用）。 */
export interface EmWatchItem {
  /** 中文简称（条目 title 用）。 */
  nameZh: string
  /** 英文简称。 */
  nameEn: string
  /** A 股 secid（push2 市场前缀：0=深市，1=沪市）；纯港股标的为 null。 */
  aSecid: string | null
  /** 港股 secid（116=港股）；无港股为 null。 */
  hkSecid: string | null
}

export const EM_WATCHLIST: EmWatchItem[] = [
  { nameZh: "宁德时代", nameEn: "CATL", aSecid: "0.300750", hkSecid: "116.03750" },
  { nameZh: "比亚迪", nameEn: "BYD", aSecid: "0.002594", hkSecid: "116.01211" },
  { nameZh: "亿纬锂能", nameEn: "EVE", aSecid: "0.300014", hkSecid: null },
  { nameZh: "国轩高科", nameEn: "Gotion", aSecid: "0.002074", hkSecid: null },
  { nameZh: "中创新航", nameEn: "CALB", aSecid: null, hkSecid: "116.03931" },
  { nameZh: "欣旺达", nameEn: "Sunwoda", aSecid: "0.300207", hkSecid: null },
  { nameZh: "华友钴业", nameEn: "Huayou", aSecid: "1.603799", hkSecid: null },
  { nameZh: "中伟股份", nameEn: "CNGR", aSecid: "0.300919", hkSecid: null },
  { nameZh: "湖南裕能", nameEn: "Hunan Yuneng", aSecid: "0.301358", hkSecid: null },
  { nameZh: "恩捷股份", nameEn: "Enjie", aSecid: "0.002812", hkSecid: null },
]

export const SOURCES: SourceConfig[] = [
  /* ---------- ① 产能地图 ---------- */
  { key: "cnevpost", name: "CnEVPost", kind: "rss", url: "https://cnevpost.com/feed/", layer: "S2", pillar: "overseas-capacity", enabled: true, note: "中国巨头海外动态当日全覆盖，首选时效源" },
  { key: "benchmark", name: "Benchmark Mineral", kind: "firecrawl", url: "https://www.benchmarkminerals.com/media-and-news", layer: "S1", pillar: "mixed", enabled: false, note: "Firecrawl 实验：媒体页仅图片无文本链接，0 条，禁用" },
  { key: "cls", name: "财联社电报", kind: "rsshub", url: "", rsshubRoute: "cls/telegraph/red", layer: "S3", pillar: "mixed", enabled: true, filterKeywords: BATTERY_KEYWORDS, note: "重要电报（加红），带原文链接；原 cls/telegraph 的 <link> 为空不可用。通用快讯流，按电池/储能关键词闸门过滤" },
  { key: "cls-depth", name: "财联社（要闻/深度）", kind: "rsshub", url: "", rsshubRoute: "cls/depth", layer: "S3", pillar: "mixed", enabled: true, filterKeywords: BATTERY_KEYWORDS, note: "财联社要闻/深度文章，带原文链接（含并购、产能等公司要闻）；通用财经流，按关键词闸门过滤" },
  { key: "gasgoo", name: "盖世汽车", kind: "firecrawl", url: "https://news.gasgoo.com/news/", layer: "S2", pillar: "overseas-capacity", enabled: false, note: "Firecrawl 实验：scrape no data（页面结构不适配），禁用" },

  /* 公司官方（S0） */
  { key: "catl", name: "宁德时代 CATL", kind: "html", url: "https://www.catl.com/news", layer: "S0", pillar: "overseas-capacity", enabled: true, note: "官网新闻中心，/news/<id>.html 列表" },
  { key: "byd", name: "比亚迪 BYD", kind: "firecrawl", url: "https://www.byd.com/cn/news", layer: "S0", pillar: "overseas-capacity", enabled: true, note: "Firecrawl 实验：JS 渲染页" },
  { key: "eve", name: "亿纬锂能 EVE", kind: "html", url: "https://www.evebattery.com/news", layer: "S0", pillar: "overseas-capacity", enabled: true, note: "官网新闻中心，/news-<id> 列表" },
  { key: "gotion", name: "国轩高科 Gotion", kind: "firecrawl", url: "https://www.gotion.com/news/", layer: "S0", pillar: "overseas-capacity", enabled: false, note: "Firecrawl 实验：抓到页面但 0 条（JS 渲染/结构问题），需调参，禁用" },
  { key: "svolt", name: "蜂巢能源 SVOLT", kind: "html", url: "https://www.svolt.cn/news", layer: "S0", pillar: "overseas-capacity", enabled: true, note: "官网新闻列表页（原 /rss.xml 为导航站点地图，非新闻）" },
  { key: "sunwoda", name: "欣旺达 Sunwoda", kind: "firecrawl", url: "https://www.sunwoda.com/about/news", layer: "S0", pillar: "overseas-capacity", enabled: false, note: "Firecrawl 实验：抓到页面但 0 条（onlyMainContent 过滤列表），需调参，禁用" },
  { key: "huayou", name: "华友钴业 Huayou", kind: "html", url: "https://www.huayou.com/news/corporate-news", layer: "S0", pillar: "overseas-capacity", enabled: true, note: "官网企业新闻，/news/corporate-news/<id> 列表" },
  { key: "calb", name: "中创新航 CALB (HKEX)", kind: "hkex-ann", url: "", code: "03931", layer: "S0", pillar: "overseas-capacity", enabled: true, note: "HKEXnews 官方公告检索接口（原 firecrawl-search 只能搜到行情页）" },
  { key: "cngr", name: "中伟股份 CNGR (SZ)", kind: "eastmoney-ann", url: "", code: "300919", layer: "S0", pillar: "overseas-capacity", enabled: true, note: "东方财富公告 JSON 接口（原 firecrawl-search 只能搜到行情页）" },

  /* ---------- ② 政策追踪 ---------- */
  { key: "mofcom", name: "商务部 MOFCOM", kind: "html", url: "https://www.mofcom.gov.cn", layer: "S0", pillar: "geopolitics", enabled: true, cooldownDays: 7, slow: true, note: "出口管制/反制公告第一手，首页 art 详情解析已接入" },
  { key: "miit", name: "工信部 MIIT", kind: "html", url: "https://www.miit.gov.cn", layer: "S0", pillar: "geopolitics", enabled: true, cooldownDays: 7, slow: true, note: "国标/回收/行业准入，首页 art 详情解析已接入" },
  { key: "ndrc", name: "发改委 NDRC", kind: "html", url: "https://www.ndrc.gov.cn", layer: "S0", pillar: "geopolitics", enabled: true, cooldownDays: 7, slow: true, note: "规划与补贴细则，待接入" },
  { key: "mfa", name: "外交部 MFA", kind: "html", url: "https://www.mfa.gov.cn", layer: "S0", pillar: "geopolitics", enabled: true, cooldownDays: 7, slow: true, note: "元首外交成果文件/发言人表态兜底（首页 zyxw/wjbzhd/fyrbt/wjdt/wjbxw 栏目），解析已接入" },
  { key: "govcn", name: "国务院（中国政府网）", kind: "html", url: "https://www.gov.cn", layer: "S0", pillar: "geopolitics", enabled: true, cooldownDays: 7, slow: true, note: "政策文件库与官方解读，待接入" },
  { key: "gta", name: "Global Trade Alert", kind: "firecrawl", url: "https://www.globaltradealert.org/", layer: "S1", pillar: "geopolitics", enabled: true, fcUrlPattern: "/(?:state-act|threads|blog)/", note: "Firecrawl 实验：Angular SPA；URL 只留 state-act/threads/blog 三类正文，丢掉 activity-tracker/notifications/mcp 等导航页" },
  { key: "xinhua", name: "新华社（新华网）", kind: "firecrawl", url: "https://www.news.cn/energy/", layer: "S0", pillar: "geopolitics", enabled: true, fcUrlPattern: "\\d{8}", fcMaxAgeDays: 90, filterKeywords: [...BATTERY_KEYWORDS, "充电基础设施"], note: "Firecrawl 实验：403 已解锁；URL 日期段过滤导航 + 90 天时效；能源频道大半是光伏/城市更新/央企活动，按电池关键词闸门过滤" },

  /* ---------- ③ 市场信号 ---------- */
  { key: "em-quotes", name: "东方财富行情快照", kind: "em-quotes", url: "https://push2.eastmoney.com/api/qt/ulist.np/get", layer: "S1", pillar: "markets", enabled: true, note: "EM_WATCHLIST 行情快照（免费 JSON，无需密钥）；id 带扫描日期，每周扫描均算新增；summary 含环比上次扫描；CATL/BYD 附 H/A 溢价条目（HKD→CNY 用离岸价 133.HKDCNH）" },
  { key: "em-holdings", name: "沪深港通持股（东财数据中心）", kind: "em-holdings", url: "https://datacenter-web.eastmoney.com/api/data/v1/get", layer: "S1", pillar: "markets", enabled: true, note: "仅南向（RPT_MUTUAL_STOCK_HOLDRANKS，覆盖 watchlist 3 个港股标的）；北向个股持股东财数据止于 2024-08-16（交易所信披调整后停更），不可得" },
  { key: "sne", name: "SNE Research", kind: "html", url: "https://www.sneresearch.com/en/insight/release/", layer: "S1", pillar: "markets", enabled: true, note: "Press Release 列表，含全球装机份额" },
  { key: "eastmoney", name: "东方财富", kind: "rsshub", url: "", rsshubRoute: "eastmoney/report/industry", layer: "S3", pillar: "markets", enabled: true, filterKeywords: BATTERY_KEYWORDS, filterScope: "title", note: "行业研报聚合；通用研报流（医药/保险/通信等），按标题关键词闸门过滤（摘要常顺带提锂电，只看标题精度更高）" },
  { key: "wallstreetcn", name: "华尔街见闻", kind: "rsshub", url: "", rsshubRoute: "wallstreetcn/live", layer: "S3", pillar: "markets", enabled: true, filterKeywords: BATTERY_KEYWORDS, note: "全球快讯直播流，每日全量上百条，按电池/储能关键词闸门过滤" },
  { key: "reuters", name: "Reuters Markets", kind: "firecrawl-search", url: "", fcQuery: "reuters battery electric vehicle supply chain markets", layer: "S1", pillar: "markets", enabled: true, fcMaxAgeDays: 90, fcAllowDomains: ["reuters.com"], note: "Firecrawl 实验：401 反爬，改搜索；90 天时效 + 限定本源域名" },
  { key: "cnbc", name: "CNBC 美股头条", kind: "rss", url: "https://www.cnbc.com/id/100003114/device/rss/rss.html", layer: "S3", pillar: "markets", enabled: true, filterKeywords: BATTERY_KEYWORDS, note: "实为 US Top News and Analysis（原误标 Energy，站点无电池垂直 feed）；泛财经流（航空、天气、半导体混入），按电池/储能关键词闸门过滤" },

  /* ---------- ④ 储能（广泛扫描，筛电池出口相关后归入已有内容） ---------- */
  { key: "esnews", name: "Energy-Storage.News", kind: "rss-firecrawl", url: "https://www.energy-storage.news/feed/", layer: "S2", pillar: "storage", enabled: true, note: "全球储能垂直媒体头牌；站点 Cloudflare 全站 403（含 /feed 与 robots.txt），裸请求必挂，改经 Firecrawl 取 RSS 原文后解析" },
  { key: "escn", name: "中国储能网", kind: "html", url: "https://www.escn.com.cn", layer: "S2", pillar: "storage", enabled: true, note: "自带储能项目数据库，招标中标、政策" },
]

export function enabledSources(): SourceConfig[] {
  return SOURCES.filter((s) => s.enabled)
}
