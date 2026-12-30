# TODO — China Battery Brief

> 定位：**短期执行台账**——本次会话任务、当前迭代动作、调试/调研记录。长期方向与队列见 `docs/plan.md`「长期战略队列」；**一个任务只登记一处**（能本周动手的放这里，有触发条件/未到时机的放 plan.md）。

## 待办

- [ ] **回补 No.044–062 的引用与来源台账**（2026-11-25 确认范围比原记录更宽）：S7 引用位置在 044–062 普遍不合规（`[^1]` 写在句号后），不止 055–062；`sources` 与脚注条数/顺序不一致；047、049、061、062 是 4–5 个 PART 小节；059–062 的 `Three dates` 仍是数量代称。做法：逐期跑 `npm run review`，按 `L1.citation` / `L1.citationorder` / `L1.sourceledger` / `L1.sections` / `L1.heading` 修到全绿，再决定随下期发布还是 `DEPLOY_FORCE=1` 同号重发。**本期已明确暂缓**
- [ ] **国内独立储能收入结构**：容量电价、现货价差、辅助服务各自的占比，现有脚注支撑不了；先找山东、广东、安徽 2–3 个省的结算披露或典型项目数据，再动笔
- [ ] **L3 三 pass 审稿**：抽取（claim→证据）、对齐（EN/ZH 数字/专名/限定词）、语感（R1–R8）各用独立上下文 + JSON schema，合并后按 blocking/advisory 分级
- [ ] **规则 ID 三处对齐**：`docs/voice.md`、`dev/review.mjs`、`docs/voice-samples/` 用同一套编号（现为 S1–S10 / R1–R8 / L1.*）
- [ ] **回归语料**：用 19 期既有稿 + 注入错误（改数字、错换算、段首空转、引用倒序）测召回与误报
- [ ] **指标**：每期记录 blocking 数、人工改动行数、模型与脚本分歧数，用来决定哪条规则值得留
- [ ] **CI/pre-commit**：L1 在提交前与 CI 跑，失败阻断
- [ ] **清理 Cloudflare 已停用的两条 Page Rule**：第 1 条（`chinabatterybrief.com/*` Bypass）与第 2 条（静态资源 Cache Everything）均已停用，保留第 3 条 `/api*` Bypass；删除只为腾出免费版名额、避免日后误开
- [ ] **站内搜索只覆盖标题**：`issues.list` 的 `q` 只 LIKE `title` / `titleZh`，不搜 dek 与正文；需要全文检索再接索引或拆出搜索接口
- [ ] **往期分页上限 100**：`Briefs` 现在一次取全量归档（`ARCHIVE_LIMIT = 100`）再在前端排序分页；期数过百后要改回服务端 `offset` 分页
- [ ] **VPS 磁盘 83%**：`backups/` 每日增长，过 90% 有 MariaDB 风险；缩短保留周期或 pull 回本地

## 最近完成

- [x] 2026-12-31 **No.069 上线**《CATL's 250 MWh R&D Line Points to a Sulfide Solid-State Pilot》（中文：宁德时代 250 MWh 研发线环评获批，指向硫化物全固态中试）：中英双语稿、双语封面 `cover-069*.svg`、双语插图 `069-solid-state-pilot*.svg`、6 条来源、claims 8 条；content-reviewer 首轮 3 blocking 与 advisory 修完，第零遍 B 100 篇尺子复读 3 advisory 后改稿（结尾改为「数据→尺子→批复原话」），review / draft-check / claims / covers / figures 全过；`deploy-release.sh` 成功，生产 HTTP 200、生产库 max=69，首页中英两侧与 `content.issues.latest` 均为 No.069。
- [x] 2026-12-23 **No.068 上线**《从镍矿到电芯：宁德时代印尼项目一期 6.9 GWh 投产》（EN: From Nickel to Cells: CATL's Indonesia Project Starts at 6.9 GWh）：中英双语稿、双语封面 `cover-068*.svg`、双语插图 `068-indonesia-chain*.svg`、5 条来源、claims 台账；content-reviewer 三遍复核（1 个 blocking：中英“扩产计划/在建”语气不一致，已改）后 review / draft-check / claims / covers / figures 全过；`deploy-release.sh --yes` 成功，生产 DB 最大期号 68，首页与 `/briefs/indonesia-nickel-to-cell` 中英均渲染 No.068（本地同构建核验，生产 API `content.issues.latest` 已核）。
- [x] 2026-12-23 **产能地图更新 CATL 印尼 Karawang**：`construction`→`operating`，`sopDate` 2026-12-09，`chemistry` 加 LFP，`partners` 加 CBL，`sourceUrls` 加 CATL 官稿与 CNBC Indonesia，`notes` 补投产、6.7 亿美元一期与 15 GWh 规划；seed 的 `onDuplicateKeyUpdate` 补上 chemistry/sopDate/partners/sourceUrls。生产 `content.factories.list` 已核到 operating，stats 在产 5→6 家 / 50→56.9 GWh，在建 10→9 家 / 314.9→308 GWh；VPS seed.ts 同步修改并 `npm run db:seed`（旧文件备份 `/tmp/cbb-seed.ts.bak-20261223`）。另更新 `research/overseas-plants.md`
- [x] 2026-12-23 **CnEVPost RSS 加 `?ref=rss` 导致去重失效**：`id` 改用规范 URL（去 `utm_*` / `ref` 等跟踪参数与锚点），`loadSeenIds` 同时登记历史条目的规范 ID；重扫 CnEVPost 后 50 条里真正新增 26 条（修前全算 new）。另补扫 CnEVPost 得 26 条（含蔚来–宁德时代大圆柱合作、CPCA 12 月 1–20 日数据）
- [x] 2026-12-23 **排查 12-19 扫描的 9 个失败源**：Firecrawl v1→v2（`/scrape` 与 `/search`；search 结果改读 `data.web`，加 `date.from` 与 `includeDomains` 服务端过滤）；`fetchText` 与 `fcRequest` 各加一次瞬时网络重试。`--only` 复测 9/9 通过、89 new（reuters 10、esnews 65、calb 6、em-holdings 3、cls-depth 3、gta 2 等）；结果落 `app/scan/2026-12-23/raw/`（仅单源文件，无 `_all*`），未计入 12-19 digest 的 story 数
- [x] 2026-12-16 **No.067 上线**（任丘项目 10MW/40MWh 钠电标段 1.035 元/Wh，对 90MW/360MWh 磷酸铁锂 0.518 元/Wh；英文标题 CATL's Renqiu Sodium Lot Costs Twice Envision's LFP Lot（2026-12-16 同号更新标题并补 BYD 未披露价格说明）；双语封面与插图；content-reviewer 两轮 blocking 0，剩余 advisory 为 1GWh 用「目标」还是「预期」的编辑口径；review.mjs L1、claims 覆盖通过；deploy-release 成功，生产首页与 API 均为 No.067。群发按 publishedAt 由 VPS cron 在 2026-12-17 06:00 UTC 执行；2026-12-18 同号更新：补邱县睿特 10MW/40MWh 项目，明确 4% 为首批公告点名项目、两处公开标段合计 8%）
- [x] 2026-12-14 **改图即时生效**：封面与正文插图 URL 由前端自动追加 `?v=<构建版本>`（`src/lib/assets.ts` + `vite.config.ts` 的 `define`），同名覆盖图片后重新构建部署即换 URL；已上线，生产 bundle 版本 `mxne2c1q`。影响（用户视角）：改图后读者刷新即见新图，不用等 4 小时缓存或手动 purge；图片仍照常被浏览器和 Cloudflare 缓存，页面与功能不变；每次构建会刷新所有封面/插图的 URL（图片小，代价可忽略）
- [x] 2026-12-14 **打通 Cloudflare 边缘缓存**：根因是 Page Rules 第 1 条 `chinabatterybrief.com/*` 的 `Cache Level: Bypass` 压住了第 2 条静态资源规则（Page Rules 只执行优先级最高的一条匹配）；停用第 1 条后 `/assets/*.js|css`、`cover-066.svg`、`favicon.svg` 均为 `MISS → HIT`。回归：HTML 仍 `DYNAMIC`（`no-cache`）、`/api/trpc/ping` 仍 `DYNAMIC` + `no-store`；`/assets/*` 浏览器侧仍 `max-age=31536000, immutable`。**影响（用户视角）**：新访客首屏更快更稳，静态文件由就近机房发而不是绕回小服务器；老读者基本无感，浏览器本地缓存本来就覆盖；VPS 少扛重复的静态请求（454MB 内存、同跑 MariaDB、磁盘吃紧时更稳）；页面与功能不变，HTML 不缓存所以新一期照常立即出现；免费版自带，无额外费用。第 2 条（静态资源 Cache Everything）随后也停用，其 Browser TTL「a month」实测未生效；图片改为 zone 默认 4 小时，静态资源不靠 Page Rule 也能被默认缓存
- [x] 2026-11-25 **No.064 定稿**（数据中心配储主线；英文标题改为 Data Centres Won't Wait Two Years for the Grid；中文结语改「小结」；标题与小节按 S10 统一 16 处，同步 5 张封面）
- [x] 2026-11-25 **修复 /briefs 翻页**：此前按 `page * PAGE_SIZE` 取回后整段渲染，第 2/3 页会重复显示前一页；改为一次取全量、前端排序分页，并修好搜索词未传给服务端的问题
- [x] 2026-11-18 **No.063 上线**（标题改为「出口填不满规划产能」；PART 压缩到 3 个；去掉 horizon 小方块；补两类储能对照表、目标结构比例、配储收入口径；引用重排到 22 条并与来源逐条对齐）
- [x] 2026-11-18 **审稿 L1 扩到七条新检查**：`L1.citation`（引用在标点前）、`L1.citationorder`（标签按首现递增）、`L1.sourceledger`（脚注↔sources 逐条 URL）、`L1.sections`（PART ≤3）、`L1.heading`（标题不代称）、`L1.vague`（正文不代称）、`L1.horizon`（小方块停用）；fixtures 11 例全过，规则写进 AGENTS / voice.md / content-reviewer / 发刊清单

## 约定

- 改动只提交本地，push 需用户明确授权
- 信源优先近 3 个月；新刊封面一律程序化 SVG（无生图能力）
- 发版走 `app/scripts/deploy-release.sh`（见 `docs/release.md`）；VPS 454MB 内存，依赖 2GB swap，别在服务器上跑全量构建
