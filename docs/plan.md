# China Battery Brief — 全栈 Newsletter 网站执行蓝图

> 定位：**长期战略蓝图**——产品定义、方向、触发条件与队列。本周可动手的具体任务在仓库根 `TODO.md`「当前迭代」；**一个任务只登记一处**。

## 0. 产品定义（Orchestrator 直接设计，作为所有阶段的统一上下文）

- **产品**：China Battery Brief —— 每周一期英文电池产业情报 Newsletter
- **三大内容支柱**：
  1. 海外建厂动态（Overseas Expansion）：CATL/匈牙利、西班牙，BYD/巴西、土耳其、匈牙利，EVE、Gotion、CALB 等
  2. 技术路线（Tech Routes）：磷酸铁锂 LFP vs 固态电池 Solid-State，含钠离子、LMFP 等
  3. 地缘政治风险（Geopolitics & Policy）：美国 IRA / FEOC 条款、欧盟电池法规与电池护照（Battery Passport）
- **商业模式（模式 A）**：英文付费订阅，轻资产高毛利
  - Free：每周摘要（免费注册）
  - Pro：$29/月 或 $290/年（完整周刊 + 档案库）
  - Team/Enterprise：$990/年（5 席位）
- **目标读者**：海外投资人、供应链从业者、政策分析师（内容全英文）
- **设计基调**：编辑部风格（Stratechery / The Information 气质），低饱和暖色调、大量留白、清晰层级；品牌点缀色为 volt（`#C9F24B`）；禁止蓝紫渐变

## 1. 功能范围（MVP）

| 模块 | 页面/能力 | 前端 | 后端 |
|---|---|---|---|
| 营销落地页 | `/` Hero、三大支柱、样刊预览、定价、FAQ | ✅ | — |
| 期刊档案 | `/issues` 列表 + 标签筛选 | ✅ | 文章 API |
| 文章阅读 | `/issues/:slug` 免费试读 + 付费墙 | ✅ | 权限判断 |
| 用户系统 | 注册/登录、`/account` 订阅管理 | ✅ | 邮箱+密码认证 |
| 付费订阅 | `/pricing` → 模拟 Checkout → 开通会员 | ✅ | 订阅/支付记录表 |
| 管理后台 | `/admin` 发布/编辑周刊（Markdown） | ✅ | 管理员角色 + CRUD API |
| 种子内容 | 4 期样刊（真实产业内容，英文） | — | DB Seed |

## 2. 阶段分解（Stage-Gate）

### Stage 1 — 编排与环境
- 加载 `vibecoding-webapp-swarm`（编排方法论 + product-knowledge.md）
- 加载 `swarm-workspace`，建立共享 git 仓库 + worktree 机制
- 产出：仓库就绪、技术约定文档

### Stage 2 — 设计（design-first）
- 派发 design 子代理：输出设计系统（色板/字体/组件风格/页面线框），写入仓库 `docs/design-system.md`
- Gate：主代理审核设计稿方向符合"编辑部风格 + volt 点缀"方可进入下一阶段

### Stage 3 — 前端构建（`webapp-building-swarm`）
- 派发前端子代理，在 worktree 上实现全部前端页面（React + TS + Tailwind + shadcn/ui）
- 前端先行定义好后端 API 契约（tRPC 路由清单），便于后端对齐
- Gate：`npm run build` 通过

### Stage 4 — 后端嫁接（`backend-building-swarm`）
- 派发后端子代理：tRPC + Drizzle + Hono + MySQL
- 数据表：users / plans / subscriptions / payments / issues / email_subscribers
- 邮箱+密码认证（面向海外读者，不用 Kimi 登录）；管理员角色
- 模拟支付：checkout 接口写入 payments 并激活订阅（接口结构对齐 Stripe，便于日后替换）
- Gate：API 冒烟测试通过，前后端联调成功

### Stage 5 — 种子内容（与 Stage 3/4 并行）
- 派发 research 子代理（explore）：快速核查 2025–2026 中国电池厂海外建厂/固态电池/IRA·欧盟电池法规关键事实
- 派发 writer 子代理：产出 4 期英文样刊 Markdown + metadata JSON，交集成阶段灌库
- 注意：research 与 writing 分离

### Stage 6 — 集成与交付
- 合并分支、种子数据入库、整体构建、端到端检查
- `mshtools-website_version_manager`（type: dynamic）保存版本交付
- 产出：可预览的网站版本 + 项目说明（README）

## 7. 长期战略队列（2026-08-09 建档 · 2026-08-15 整理去重）

> 定位：本文件只登记「方向 / 触发条件 / 队列」；本周可动手的具体任务在仓库根 `TODO.md`「当前迭代」。
> 基线：全栈 + 4 支柱 + 7 期内容（No. 044–050）+ 信源扫描工作流（17 源零失败 + 定时任务）+ 内容选题横向比对 + 安全加固一轮（44d95db）+ 去平台化登录第一步（分支 `deploy/self-hosted`：移除 Kimi OAuth、demo 免登录、auth 接口预留）。

### 队列 A — MARKETS 板块深化（触发式）
- [ ] **独立 MARKETS 归档视图**：等 MARKETS 出到 5~6 期后，在 `/markets` 内或 `/markets/archive` 用 volt 卡片列出全部 markets 期，不复用通用 IssueRow（现 No. 049/050 两期）
- [ ] **`markets` 真 API**：新建 `markets.overview` tRPC 接口 + 市场数据表，`Markets.tsx` 改 `useQuery`。价值：改数字不发版、数据可溯源带日期、能算周环比差异。触发条件：MARKETS 累积几期数据，或需支持 admin 台编辑市场数据

### 队列 B — 平台真实化（README §五，大工程择期）
> **已决策**：Desk 档（$499/月，含席位、REST API、季度备忘录、分析师电话会）**暂缓**——当前开发体量不足以支撑该企业级套餐，且把定价页撑得臃肿。现阶段只保留 Free / Pro 两档；等订阅体系与 API/席位能力成熟后再评估是否恢复。相关代码已随 `6bddb2c` 移除（seed、定价展示、对比表、付费墙、API Keys 区块、Checkout 计划码）。
- [x] 邮箱+密码认证（`api/auth-router.ts`：scrypt 哈希 `api/lib/passwords.ts`、注册/登录、JWT session `api/lib/jwt.ts`、`OWNER_EMAIL` 首登 admin、`context.ts` 解析 cookie 载入用户）
- [ ] 模拟支付 → Stripe Checkout + Webhook（`api/billing-router.ts` 替换点已预留）
- [x] 邮件服务：SMTP 通道 + 双重确认 + 每周群发框架（`api/lib/mailer.ts` / `subscribe.ts` / `newsletter.ts`；`npm run email:blast -- <期号>` 发刊，周四 06:00 UTC 由 cron/launchd 触发；未配置 SMTP 时 log-mode 不发送）
- [ ] **开通 Cloudflare Email Routing**：将 `hello@chinabatterybrief.com` 转发到主理人现有邮箱，验证收发后启用关于页的“交流与纠错”入口。注意 Resend 发信 SPF 需与 Cloudflare 的 SPF 合并为单条 TXT，不能让域名同时存在两条 SPF；开通前页面展示的地址尚不可收信。
- [ ] 独立 `/admin` 路由 + 富文本编辑器

### 队列 C — 内容生产流水线（链路已落地，补缺口）
> **已落地（记录见 `app/scan/` 与 `sources-list.md`）**：
> - 抓取层：26 源配置（S0–S4 分层，rss/rsshub/html 三型）· `npm run scan:sources`（并发 4、增量去重、多实例容错）· **launchd 定时任务**（`~/Library/LaunchAgents/com.cbb.scan.plist`，**已确认运行**：每周六 21:00，最近一次 26 源 0 失败，2026-12-26）· `scan/parse-html.ts`
> - 整理层：规范 `scan/digest.md`（多源聚类/四大分类/强制溯源）· opencode 命令 `scan:digest` · 产出 `scan/<日期>/digest.md`
> - 选题防重复：`scan/published-topics.md` 横向比对
>
> **缺口**：
> - [ ] 政府站 HTML 解析（mofcom/miit/ndrc/govcn 已存 raw-html 未解析；xinhua 403 反爬）
> - [ ] content-reviewer 复核固化为命令（具体任务在 TODO「当前迭代」）

### 队列 D — 内容定位聚焦 + 金融投资方向（待规划）
- 重新梳理目标用户画像、想看的内容、与同类网站（Stratechery/终端数据商等）的差异化、品牌记忆点
- 探索加入金融投资/研报内容作为新支柱方向，评估价值主张与商业化

### 队列 E — 部署自动化（已上线）
> 内容生产/更新链路已自动化（见队列 C）。此处为部署侧。
> **方案已定并上线**：自有 VPS + Nginx + 新购域名 + VPS 同机 MariaDB，权威文档 `docs/deploy.md`（已作为主线 `main` 运行，不再有 Kimi Agent 平台托管线）。
- [x] 购买 VPS（DigitalOcean `161.35.120.114`）+ 域名，并按 `deploy.md` Step 0–8 完成部署（MariaDB+seed、systemd 常驻、备份 cron、DNS 迁 Cloudflare、Nginx 反代 + HTTPS、安全三项核对 —— 详见 README §部署与 `docs/deploy.md`）
- [x] 部署后过 `security.md` 第三节三项核对（XFF 可信性 / HTTPS+HSTS 访客段 / OAuth redirect allowlist；HSTS 待 SSL 升 Full 后全链路生效）
- [x] 每周自动发版工作流：`app/scripts/deploy-release.sh`（本地 build → rsync dist/ + seed-content → VPS `db:seed` → `systemctl restart cbb` → 校验 200 + DB max 期号），launchd `com.cbb.release` 每周四 00:05 触发（提前一次发布准备，新刊 publishedAt 周四 06:00 UTC 可见）。No.052 已用该链路首次自动上线验证通过（DB max=52）
- [x] **Cloudflare 边缘防护已上线（2026-09-03）**：Bot Fight Mode + 两条自定义防火墙规则（拦明显扫描 UA / 恶意探测路径），实测 403 拦截生效、正常访问 200 不受影响（详见根 `TODO.md`「Cloudflare 边缘安全防护」）
- [ ] （可选）热点「价值判断」模型化——已有 S0–S4 分层 + published-topics 人工比对，判定模型可后置
- [x] **HTTPS 全链路加密**（2026-09-05）：VPS 已签发 Let’s Encrypt 证书（根域名 + `www`）、Nginx 监听 443 并将 HTTP 301 到 HTTPS；Cloudflare SSL 模式为 **Full (strict)**，公网与源站均验到 CSP + HSTS，`certbot.timer` 自动续期已启用。

### 已记录决策
- 内容流水线自动化链路与记录位置：`app/scan/`（config/run/digest/published-topics）+ `sources-list.md`；定时任务 `~/Library/LaunchAgents/com.cbb.scan.plist`
- 信源收敛：17 源启用，JS 渲染源（BYD/Gotion/欣旺达/盖世）、认证源（Reuters/GTA）、低价值源（Benchmark/CALB/中伟）跳过
- 四大支柱中文名：产能地图 / 技术路线 / 政策追踪 / 市场信号
- 封面统一 4:3 SVG 程序化生成；归档精选卡片用 object-contain 防横向裁切
- 已否决：Ticker 跑马灯增加 markets 行情项（主编明确不喜欢 Ticker）
- 文档分工：plan.md = 长期战略蓝图；TODO.md = 短期执行台账（会话级），任务只登记一处
