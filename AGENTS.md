# AGENTS.md — China Battery Brief

> 本文件面向 AI 编码代理，描述本仓库的结构、构建方式与开发约定。**方法/流程细节（中文排版规范、双语新闻稿编辑流程、安全约定等）以 `app/AGENTS.md` 为准**，本文件不重复维护。

## 一、项目概览

**China Battery Brief** 是一个中英双语（一键切换）的电池产业情报 Newsletter 全栈网站：每周一期，**四大内容支柱**为产能地图（海外建厂动态）、技术路线（LFP vs 固态电池）、政策追踪（IRA / 欧盟电池护照）、市场信号（份额·价格·融资）。商业模式为付费订阅（Free / Pro $19 月）。

技术栈：**React 19 + TypeScript + Vite 7**（前端） + **Hono + tRPC 11**（后端） + **Drizzle ORM + MySQL**（数据库） + Tailwind CSS 3 + shadcn/ui 风格组件（Radix UI 全家桶）。动画用 GSAP + Lenis 平滑滚动，地图用 d3-geo / react-three-fiber，图表用 recharts。

### 仓库顶层结构（工作目录根）

```
app/                       ← 唯一可构建的应用代码库（npm 项目根，命令都在此执行）
├── src/                   ← 前端（React SPA）
├── api/                   ← 后端（Hono + tRPC，Node 运行时）
├── db/                    ← Drizzle schema、relations、seed 脚本与种子内容（含 seed-content[-zh]/ 双语源稿）
├── contracts/             ← 前后端共享常量/类型/错误（constants.ts / types.ts / errors.ts）
├── public/                ← 静态资源（封面图、logo、头像等）
└── package.json / vite.config.ts / drizzle.config.ts / ...
docs/                      ← 项目文档：plan.md（执行蓝图）+ deploy.md（部署手册）+ release.md（日常发刊）+ security.md（安全应急手册）等
dev/                       ← 开发工具与笔记：devboard.mjs/html、screenshot.mjs、VS Code workspace
research/                  ← 按主题拆分的调研事实库（overseas-plants / technology / policy / markets-storage / business-model）；完整初版在 `research/archive/`，兼容索引 `info.md` 位于仓库根
.local-mysql/              ← 本地绿色版 MySQL 运行时（gitignore，不提交）
backups/                   ← 备份落点：本地开发备份（backups/db/）+ 生产异地归档（backups/pull/）+ 历史存档 zip
Kimi_Agent_一键中英切换.zip  ← 旧目录结构的历史打包存档，勿改动（不随部署使用）
```

- 所有构建/测试命令都在 `app/` 下执行。
- `app/README.md` 是 Vite 脚手架默认 README，**没有信息量**；对外项目说明见仓库根 `README.md`。

## 二、构建与运行

所有构建/测试命令都在 `app/` 下执行（依赖未安装时先 `npm install`）；完整命令清单（dev/build/start、`check`/`lint`/`format`/`test`、`db:*` 等）见 `app/AGENTS.md`。本地验证基线为 `npm run build && npm start`。

### 环境变量

见 `app/.env.example`。关键项：`DATABASE_URL`（MySQL 连接串）、`APP_SECRET`（JWT 签名，生产必填且 ≥32 字符）、`OWNER_EMAIL`（首个用该邮箱注册者自动获 admin）；邮件 `SMTP_*` / `PUBLIC_BASE_URL` / `MAIL_FROM(_NAME)`；备份 `BACKUP_*`；扫描 `FIRECRAWL_API_KEY`。`.env` 属于密钥文件，不要读取或提交。

## 三、运行时架构

- **单进程全栈**：dev 与 prod 都是「Hono 服务挂 tRPC + 静态文件」。入口 `api/boot.ts`：把 `/api/trpc/*` 交给 `@trpc/server/adapters/fetch`，挂邮件确认/退订路由（`api/mail-routes.ts`），其余 `/api/*` 返回 404 JSON。
- **tRPC 路由**（`api/router.ts` 聚合）：`auth` / `content` / `billing` / `me` / `admin` + `ping`。过程分级定义在 `api/middleware.ts`：`publicQuery` → `authedQuery`（需登录）→ `adminQuery`（需 admin 角色）。序列化用 superjson。
- **认证**：平台内置**邮箱+密码**（`api/auth-router.ts`：注册/登录签发 JWT session cookie `cbb_sid`，常量见 `contracts/constants.ts`；密码 scrypt 哈希 `api/lib/passwords.ts`；JWT `api/lib/jwt.ts`）。`api/context.ts` 在每个请求上解析 cookie 载入用户，解析失败不报错（公开接口可用）；`OWNER_EMAIL` 首登自动授予 admin。
- **付费墙（服务端强制）**：`content.issues.bySlug` 对未授权用户只返回约 40% 内容（服务端截断，不是前端遮挡）。授权判定在 `api/lib/entitlement.ts`：admin 永远放行；普通用户需存在 status ∈ {active, canceled, trialing} 且 `currentPeriodEnd` 在未来的订阅。
- **数据库**：`api/queries/connection.ts` 用 drizzle-orm/mysql2 单例（`mode: "planetscale"`）。Schema 在 `db/schema.ts`，共 14 表：users / issues（含 titleZh、dekZh、contentZh 中文字段）/ plans / subscriptions / payments / factories / policy_events / ticker_items / saved_briefs / alerts / api_keys / email_subscribers / email_sends / audit_logs。种子脚本 `db/seed.ts` 从 `db/seed-content/`（英文）与 `db/seed-content-zh/`（中文）读 markdown + JSON 元数据灌库（幂等，onDuplicateKeyUpdate）。
- **前端路由**（`src/App.tsx`，react-router 7 嵌套在 `Layout` 下）：`/`、`/briefs`、`/briefs/:slug`、`/tracker`、`/tech`、`/policy`、`/markets`、`/pricing`、`/about`、`/account`、`/login`、`*`（404）。无独立 `/admin` 路由——管理台（发刊/删刊/统计）内嵌在 `/account` 页面对 admin 角色可见。
- **路径别名**：`@` → `src/`，`@contracts` → `contracts/`，`@db` / `db` → `db/`（vite、vitest、tsconfig 三处保持一致，新增别名要同步改）。

### 真实 vs 模拟（改动前必读）

- 内容/工厂/政策数据、登录、权限、付费墙截断：**真实实现**。
- 支付 checkout：**模拟**（平台不支持第三方支付；接口形状对齐 Stripe，替换点在 `api/billing-router.ts` 的 `checkout`）。
- 邮件群发/事务邮件：**已实现**（SMTP 通道，`api/lib/mailer.ts`；双重确认 + 欢迎信 + 每周群发框架 `api/lib/newsletter.ts`；未配置 SMTP 时 log-mode 不发送，见 `MAIL_DISABLED=1`）。
- CSV 导出、阅读进度：前端门禁/本地存储占位。

## 四、前端组织与国际化（核心特性）

- `src/pages/` 一页面一文件；`src/components/` 按域分目录：`home/`、`briefs/`、`intel/`（Tracker/Tech/Risk 共用可视化组件，如 WorldMap、PolicyTimeline、RiskMeter）、`account/`、`growth/`、`ui/`（shadcn/ui 基础件）；跨页通用件在根（Navbar、Footer、LangToggle 等）。
- **i18n 机制**（`src/i18n/`）：自建轻量方案，无 i18next。`lang.tsx` 提供 `LangProvider` / `useLang()`，扁平 dot-key 字典 `en.ts` / `zh.ts`，**zh 缺失时回退 en，再回退 key 本身**；`tpl()` 做 `{var}` 插值。语言持久化在 localStorage 键 `cbb:lang`，切换时同步 `<html lang>` 并切换 `zh` class 做 CJK 排版微调。使用规则（键一一对应、禁硬编码、三段标题拼接）见 `app/AGENTS.md`。
- 内容层双语：issues 表自带 `*Zh` 字段，英文先发、中文后补；`BriefDetail` 等页面按当前语言选字段。

## 五、代码风格约定

- **Prettier**（`.prettierrc`）：分号、双引号、`printWidth: 80`、`trailingComma: "es5"`、`arrowParens: "avoid"`、LF。注意 `src/` 下部分手写文件未严格遵循（单引号），改动时以不引入无关 diff 为准，批量重排用 `npm run format`。
- TypeScript 严格模式，`tsc -b` 是主门禁；ESLint 用 flat config，无 type-aware 规则。
- 服务端代码（`api/`、`db/`、`contracts/`）风格：双引号、分号、JSDoc 注释（英文）；前端组件风格更随意（单引号常见）。**跟随所在文件的既有风格**，不要跨风格统一。
- 设计基调（plan.md）：编辑部风格（Stratechery / The Information 气质），低饱和暖色调、大量留白，品牌点缀色为 volt（`#C9F24B`），**禁止蓝紫渐变**。滚动动效用 Lenis + GSAP ScrollTrigger（`src/lib/gsap.ts` 统一注册插件）。
- 注释语言：代码注释英文为主，项目文档（README/plan/research/）中文为主、术语保留英文。

## 六、测试

- 框架：Vitest（`vitest.config.ts`），`environment: "node"`，收集 `api/**/*.test.ts` / `api/**/*.spec.ts` 与 `src/**/*.test.ts`。
- 测试与被测模块同目录，命名 `*.test.ts`（如 `api/lib/csv.test.ts`、`src/lib/assets.test.ts`）。
- 实际质量门禁是 `npm run check`（tsc + license 登记检查）+ `npm run build` + `npm run lint`；改动后端逻辑后建议至少手测 tRPC 接口冒烟（`content.*` 的付费墙截断行为尤其要回归验证）。

## 七、内容工作流与安全注意

- 周刊发布流程：admin 在 `/account` 管理台粘贴 markdown → 发布；或更新 `db/seed-content*/` 后重跑 seed。事实内容必须溯源到 `research/` 调研事实库；先读 `research/README.md`，再按选题只打开 1–2 个主题文件。仅在需要历史细节、来源追溯或处理冲突信息时阅读 `research/archive/`，不要默认加载完整归档。
- **生产发刊（VPS）**：用户要求「发布」「发刊」「走发布流程」时，除非明确限定为「仅本地」，默认目标是 VPS 上线，而非只运行本地 `db:seed`。先确认本轮完整改动已提交、工作区干净，并完成适用的本地检查；然后从 `app/` 运行唯一发布入口 `bash scripts/deploy-release.sh`。该脚本会先打印「新增 / 标题改动 / 正文改动」变更清单并交互确认，再本地构建、用 rsync 同步 `dist/` 与双语种子内容、在 VPS 灌库并重启 `cbb`。**代理在正式发布前必须先把变更清单（`bash scripts/deploy-release.sh --dry-run` 的输出）给用户看并得到确认**，不要直接跑正式发布；`--only-new` 只灌新期，旧稿改动留到下次全量。以脚本的 VPS HTTP 200 和生产库最新期号达到本地最新期号为成功标准；「无新一期」的 no-op 要明确报告为跳过，不能报告为已发布。不得用 `scp`、手工 rsync 或手工重启替代脚本，不得执行 `email:blast`，除非用户另行明确授权。完整运行手册见 `docs/release.md`。
- **首页必须跟随最新一期（硬规则）**：首页 Hero 悬浮卡与「本周档案」只从 `content.issues.latest` 取数，禁止硬编码期号、标题、导语、highlights、来源数、免费/付费标识与 CTA 文案。每期发刊后必须打开 `/` 核验：左右两侧指向同一期，期号/标题/要点/链接与生产库最新期一致；不一致视为发布未完成。若未来要做「精选/置顶」，必须用数据库字段，不得写死文案。
- **信源时效（内容红线）**：优先选用发布后 3 个月内的信息，时效越高越好。对「当前状态」的断言（在建/投产/搁浅/占比等），必须引用近 3 个月信源；历史事实（签约日、首产下线等）可作背景保留，但须与近期信源分开标注。无法核实真实 URL 的事实不得写入。
- **读者背景预设（写作红线）**：预设读者是专业从业者，但**不了解任何特定公司/项目的背景**。新企业、新项目、新专名首次出现时，先用一句简单语言介绍身份（如「安塔姆（Antam，印尼国有镍矿商）」「储能企业 HyperStrong」「商务部两步许可制」），再做具体论述；后续再提可沿用简称。英文同理（first mention 给身份从句）。
- **概念先落地（写作红线）**：预设读者懂行业，但不懂这份合同、这个机制或这个指标的构造。专业名词、合同类型、机制、指标首次出现，先用一句话交代「是什么、谁承担什么、按什么计量」，再给数字与判断；不得用读者不知道的参照物作比较（反例：「22 年服务协议长过设备第一位业主的持有期」）。公司、项目、专名的首现说明见上一条，本条管概念与机制。自查三问与常见形态见 `docs/voice.md` R9。
- **「国内」必须写清是哪个国家（写作红线）**：本刊读者默认「国内 = 中国」，而海外选题里说的往往是目标市场。凡指巴西、美国、德国等市场的本国需求，一律写「巴西国内」「美国国内」或 `Brazilian domestic` / `inside Brazil`，不写裸的「国内」「domestic」；只有确实指中国时才用「国内」并交代语境。标题、图注、图表标签同样适用。
- **不用首都借代（写作红线）**：不用「布鲁塞尔/北京/华盛顿/东京」（Brussels/Beijing/Washington/Tokyo）指代欧盟、中国、美国、日本等主体，一律写行为主体本身（如「欧盟」「中国商务部」「the EU」「China's commerce ministry」）；仅指物理地点时可用（如「访华」「visit to Beijing」）。已发存量（No.045/053 等）不追改，新稿与改稿必须遵守。
- **内容二次复核（交叉校验）**：新刊/改稿发布前，用 `content-reviewer` 子代理（提示词版本化在 `dev/agents/content-reviewer.md`，四 pass：编辑读稿（标题/导语/小结 + 100 篇的尺子）→ 抽取 → 中英对齐 → 语感）独立复核一遍，按 AGENTS.md 红线逐条检查（信源时效 / 读者背景预设 / 概念先落地 / 专业术语 / 中英一致性 / 表述清晰 / 事实溯源）；复核 agent 只读不改，**最终由主模型裁决并修正**。交叉校验利用不同模型互查，降低单一模型盲区。复核流程见第七节各红线条目。**已固化为命令：`opencode run content:review`**（派 content-reviewer 子代理 → 主模型裁决修正 → 汇总结论）。**环境限制**：历史上该子代理固定路由到 `opencode/minimax-m3`，只有 opencode 环境可调；提示词入仓后，任何能派子代理的环境（含 DSH）都可按其指示执行，不绑模型。
- **写稿人身份提示词**：写稿前按 `dev/agents/writer.md` 的 China Battery Brief 撰稿人身份执行：把主编裁决的主线写成中英双语稿（英文事实母本、中文重写）与 claims 台账，自跑 L1 / draft-check / claims 并交回执；不改主线、不给自己的稿子定稿，交 `content-reviewer` 独立复核。
- **引用与结构硬规则（每期必检，No.063 起）**：① 引用标注紧贴被引内容，写在句末标点**之前**——写 `…提高到 3 小时左右[^1][^2]。`，不写 `…提高 3 小时左右。[^1][^2]`，中英文同理；② 同一处引用多篇来源时按文献序号**从小到大**排列（`[^1][^2]`），不得出现 `[^2][^1]`；③ 正文 PART 小节**最多 3 个**（THE TAKE 单列，不计入），多出的内容并进相邻小节，宁可合并也不要加小节；④ 文末 `<!-- horizon -->` 时间小方块自 No.063 起停用，不再写（每期重复、无信息增量，未来改版另行决定）；⑤ 脚注标签必须按**首次出现顺序**递增（第一次出现的写 `[^1]`，第二次 `[^2]`……），因为渲染出来的上标编号按出现顺序生成，而文末来源按标签排序，两者只在标签递增时对得上。五条由 `dev/review.mjs` 的 `L1.citation` / `L1.citationorder` / `L1.sections` / `L1.horizon` 机械检查，也属 `content-reviewer` 复核项；发布前必须无 FAIL。
- **标题即对象（硬规则）**：文章标题与小节标题必须直接命名对象（公司、政策、数字、动作），禁止「两个动词」「三个日期」这类数量代称或谜语；只看标题就要知道这一节讲什么。`dev/review.mjs` 的 `L1.heading` 机械检查。
- **来源台账一致（硬规则）**：文末「原文出处」渲染的是 `issues.json` 的 `sources`，**不是** markdown 脚注定义；正文脚注的条数、顺序、URL 必须与 `sources` 一一对应（`[^n]` 对应第 n 条），否则读者看到 20 号上标、文末却只有 11 条。`dev/review.mjs` 的 `L1.sourceledger` 校验条数与逐条 URL。
- **双语稿编辑规范**：修改 `app/db/seed-content*` 下的中英文新闻稿时，必须遵守 `app/AGENTS.md` 的「中文排版规范」及「双语新闻稿编辑流程」。复核重点是事实和限定条件完整、中英文论证一致、术语对象明确、中文无翻译腔；英文出现逻辑问题时，可在保留事实与脚注的前提下中英文同步修正。
- **写作文风（语感）**：起草与改稿前先读 `docs/voice.md`，并按选题从 `docs/voice-samples/` 挑两条样本读，完稿跑 `node dev/draft-check.mjs app/db/seed-content/issue-0NN.md app/db/seed-content-zh/issue-0NN-zh.md`，按 S1–S10（结构：首句即新闻、数字密度、百分比口径、破折号配额、句长、判断可追溯、引用位置与序号、小节上限、标题命名对象）与 R1–R9（语感）逐条处理；新闻体加 `--news` 把数字密度门槛提到 55%（只报不判，最终由编辑裁决）。标题、导言与前几段尤其容易暴露 AI 腔：反转句配额、破折号密度、段末升华、首句无事实这四条是硬约束。
- **封面图**：当前模型不具备位图生成能力；新刊封面一律程序化绘制 `public/cover-<期号>.svg`（4:3、站点色板：ink-900 底 `#0C1017` / 正文纸色 `#F4F0E6` / volt `#C9F24B` / 辅助 `#F0A832`、`#5ADFC3`、`#8E97A8`），`issues.json` 的 `coverAsset` 指向该 SVG；不依赖外部图片。**字体只有三条**：英文衬线 `Georgia,serif`、中文衬线 `'Noto Serif SC','Songti SC',Georgia,serif`、标签等宽 `Courier,monospace`；**不写 `font-weight`**（粗细靠字号与颜色区分）。中文封面不得用 `Georgia,serif` 排中文（会回退到系统衬线，各期封面就是这样走样的）。由 `node dev/review.mjs --covers` 机械检查，发布前必须 ok。
- **正文插图（每期一张，只挑一个最重点概念）**：每期正文只挑**一个最核心的概念**配一张程序化 SVG（同站点色板，宽幅约 16:9），放 `public/figures/<期号>-<短名>.svg`，用 Markdown 图片语法插入：`![图注](/figures/xxx.svg "图注")`（`ReaderMarkdown` 已把图片渲染为带边框的 `<figure>`，并把 `title` 作居中 mono 图注）。**宁缺毋滥**：一篇文章只加一张，不要堆图。**画布用 960×540、字号看渲染尺寸**：正文纸面 760px，插图实际只渲染约 712px 宽，所以 1200 画布上的 18px 到屏幕上只有 10.7px。新图统一 960×540 画布，正文 18–20px、数值 22–24px、标题 32–34px、来源行 15px（换算下来正文 ≥13px、来源行 ≥11px）；字体沿用封面三栈（英文 `Georgia,serif`、中文 `'Noto Serif SC','Songti SC',Georgia,serif`、等宽标签 `Courier,monospace`），中文不得用 Courier/Georgia 排（会回退），不写 `font-weight`；**数字一律等宽**（Georgia 用的是老式数字，3/4/5/7/9 会下沉、1 只有 x 高），标题里的数字暂留衬线，见 `docs/format-backlog.md`。由 `node dev/review.mjs --figures` 检查；No.066 之前的遗留图登记在 `dev/figures-legacy.json`，只豁免字号、字体仍受检，改版时按 960×540 重排并移出清单。排版待办（遗留图重排、标题数字、中文数字、通栏方案等）统一记在 `docs/format-backlog.md`。
- **中英配图/封面一致（红线）**：中英文稿必须各自引用**同语言**的配图与封面——英文用 `<name>.svg`、中文用 `<name>-zh.svg`；中英两版要同时产出，不得只做一版。封面按语言选择已由 `src/lib/cover.ts` 的 `localizedCover` 自动完成（`cover-NNN.* → cover-NNN-zh.*`，缺失时经 `coverFallback` 回退英文，不会破图）；**正文配图**需在中文稿里显式写 `-zh` 路径（渲染层不自动映射）。
- **改图即时生效（2026-12-14 起）**：封面与正文插图渲染时由 `app/src/lib/assets.ts` 的 `versionedAsset` 自动追加 `?v=<构建版本>`；同名覆盖图片后按正常流程构建部署，读者刷新即取新图，无需 Cloudflare purge。图片文件名不必加版本号。
- 密钥：`.env` 与 `Kimi_Agent_一键中英切换.zip` 不要读取外传；`api_keys` 表只存哈希。
- 不要做 git mutation（commit/push/reset 等），除非用户明确要求。
- **Git 提交规范（用户指定）**：每完成一段完整、可独立说明的改动，就立即提交一次，不把无关变更攒在同一提交中。提交信息一律用**中文**，采用简洁的「动作 + 对象」标准格式（如 `修复首页语言切换按钮可读性`、`更新 info.md 竞品定价核实结果`）；允许同一主题下的多文件合并为一个提交；push 需用户明确授权。
- **配置类改动必须写用户视角影响（用户指定）**：涉及网站/部署/网络等配置的改动（Cloudflare、DNS 与 CDN、Nginx、systemd、cron、备份、服务器参数、文件权限等），提交说明正文以「影响：」开头，用普通人能懂的话写清：谁变快/变慢、谁无感、成本有无变化、内容与功能是否受影响；不能只写「改了什么」。同一段影响也写进 `TODO.md` 完成记录的「影响（用户视角）」。
- **功能改动的测试门禁**：若改动涉及软件功能、行为、接口、构建配置或数据处理逻辑，提交前必须由代理自行运行相称的测试（至少覆盖受影响路径）；测试失败必须先定位并修复，复测通过后才能提交。纯内容、文档或格式修改仍须运行其相应的完整性检查（例如 JSON 解析、`git diff --check`），无需为此运行无关的应用测试。
- 生产部署：自托管 VPS（基础设施见 `docs/deploy.md`，日常发刊见 `docs/release.md`），`app/` 直接位于仓库根（VPS 上 `/opt/cbb/app/app`）；本地验证以 `npm run build && npm start` 为准。README 中记录的交付基线：`npm run build` ✓、`tsc -b` ✓。

## 八、上下文与工具使用（代理效率）

> 背景：本项目素材体量大（`scan/*/raw/*.json` 单文件可达数百 KB、双语长稿、多源网页），**工具输出是上下文增长的主因**。一次发布 + 写作会话很容易堆到很高。为保持长会话可用：

- **大文件与检索交给子代理**：读整份 `app/scan/<日期>/raw/*.json`、整份 `digest.md`、批量搜索/网页结果等，用 `explore` / `general` 子代理处理，**只回摘要与结论**，不要把原始大文件读进主上下文。
- **精准读取**：优先 `grep` 定位，再用 `Read` 的 `offset/limit` 分段读；避免整文件、整 JSON、整标题清单一口气载入。
- **素材先落盘再引用**：整理结果写入 `research/`、`app/scan/<日期>/digest.md`、`draft-*.md`，后续按需读取，不重复全量载入。
- **抓取直奔目标 URL**：`webfetch` 直接访问已知的官方/媒体页面，**避免搜索引擎结果页**（体量大、噪声多、常被截断）。
- **精简命令输出**：状态类命令用 `... | tail -n`、`rg -c`、`git diff --stat` 等压缩输出，不要 dump 大段日志或完整 diff。
- **长任务分段、复用**：写长稿与多轮迭代时复用已读内容，不反复重读同一文件；切换到新选题（如新一期）时**开新会话**，或在上下文偏高时适时 `/compact`。

## 九、浏览器与截图工具（Playwright）：默认不调用

> 只有「必须用真实浏览器才能判定」时才调用，避免每周重复安装、也避免为一个 CSS 问题跑整站遍历。

**该用的场景**：响应式断点在哪、元素是否被遮挡或溢出、依赖浏览器状态的判断（localStorage / 缩放 / 视口）、滚动触发行为（sticky、scrollspy、Lenis 接管滚动），以及要交付给用户的截图。

**不该用的场景**：接口是否返回最新一期、字段对不对（`curl /api/trpc/...` 就够）；断点是多少、某个 class 是否生效（读 `tailwind.config.js` 与组件类名就够）；用户自己打开页面就能看清的；每周例行检查。

**工具位置与硬约束**：

- 包固定在仓库内 `dev/.pw`（已 gitignore，**不会被系统清理**）；**不下载浏览器**，脚本用 `channel: "chrome"` 调用本机 Google Chrome。
- **禁止重装**：找不到 `dev/.pw` 时先停下来说明并询问用户，不执行 `npm i playwright`、`npx playwright install`，也不改 `PLAYWRIGHT_*` 去找绕过路径。
- 前置条件：`npm run dev` 在 :3000 运行、库已 `npm run db:seed`；一次只开一个页面，视口最多试 2–3 档，不跑整站遍历。
- 脚本解析顺序：`PLAYWRIGHT_DIR` → `<repo>/dev/.pw` → `/tmp/cbb-pw`（后者仅为兼容旧机器，已不作默认）。

**现有入口**：

- `node dev/screenshot.mjs hero`：首页 Hero 卡 DOM 校验（en/zh 文案 + console 报错），不发刊也值得在首页改动后跑一次。
- `node dev/screenshot.mjs 全站 | 滚动`：七条路由 × desktop/mobile 截图（输出 `dev/shots/`），或按滚动深度截图（验证 ScrollTrigger）。
- `node dev/shot-053.mjs`：单期阅读页截图的一次性脚本，可作模板改 slug。

这些脚本只读页面、写 `dev/shots/`，不改 `app/` 依赖、不影响站点代码。
