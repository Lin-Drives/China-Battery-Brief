# dev/agents

写稿、选题与复核提示词的版本化目录。放在仓库里，换机器、换环境都能复现；此前只有一份在 `~/.config/opencode/agent/content-reviewer.md`，没有版本记录。

| 文件 | 用途 | 输出 |
|---|---|---|
| `writer.md` | 写稿人：把主编裁决的选题写成中英双语稿（英文事实母本 + 中文重写）与 claims 台账 | 落盘稿件 + 一个回执 JSON |
| `content-reviewer.md` | L3 复核：编辑读稿（含 100 篇的尺子）/ 抽取 / 中英对齐 / 语感，四遍独立执行 | 一个 JSON 对象，含 `passZ` / `passA` / `passB` / `passC` 与 `verdict` |
| `scan-editor.md` | 素材责任编辑：复核当周 raw 素材，整合成事件、判断增量、找出新热点并给选题判断 | 一个 JSON 对象，含 `material_health` / `stories` / `hotspots` / `lead_recommendation` / `verdict` |

`writer.md` 的 28 条撰稿原则来自 `docs/writing/` 的 100 篇科技长文读后：篇目见 `docs/writing/corpus-100.md`，逐篇笔记见 `docs/writing/raw-*.json`，读后总论见 `docs/writing/README.md`。

## 怎么跑

在 DSH 里，把提示词交给一个子代理，并要求它只返回 JSON：

```
读 dev/agents/content-reviewer.md，按其指示复核
app/db/seed-content/issue-063.md 与 app/db/seed-content-zh/issue-063-zh.md，只返回 JSON。
```

素材复核（整理层动笔前）：

```
读 dev/agents/scan-editor.md，按它复核 app/scan/2026-12-12/，只返回 JSON。
```

写稿（主编裁决选题后）：

```
读 dev/agents/writer.md，按它把已裁决的主线写成 issue-0NN 的中英双语稿，只返回回执 JSON。
```

它在流程里的位置：抓取层 `scan:sources` → **素材复核（scan-editor）** → 主模型裁决主线 → 整理层写 `scan/<日期>/digest.md` → **写稿（writer）** → 内容复核（content-reviewer）→ 主模型裁决修正 → 发布。`scan-editor` 只读不改，热点判断与待核实项由主模型裁决后落进 digest。

在 opencode 里，保留 `~/.config/opencode/agent/content-reviewer.md` 作为薄包装，引用本文件，避免两份清单各自演化。

## 分级（2026-11-18 定）

只有两类发现会阻断发刊：

1. 数字与所引来源矛盾；
2. 中英之间的数字、专名或限定词不一致。

其余都是 advisory，由编辑裁决。

`scan-editor` 的 blocking 另列在它自己的文件里：把已覆盖主题当新热点、把转载当多源热度、编造/补齐来源、把旧闻或 PR 当趋势、主线无法溯源。

## 素材复核与整理层的分工

- `scan-editor.md`：判断「这批料值不值得做、哪条该做主线」，只读不改，输出 JSON。
- `app/scan/digest.md`：把裁决后的选题落成当周索引（聚类、分类、字段、溯源格式）。
- 两者不一致时，以主模型（编辑）的裁决为准；digest 不能把 `scan-editor` 标为 `covered` 的选题重新写成新选题。

## 和脚本的分工

- `dev/review.mjs`：机械项（段首空转、单句成段、元话语、配图、脚注、中英单位）。
- `dev/claims.mjs`：数字台账与来源引句。
- `content-reviewer.md`：只有模型能做的判断（编辑读稿 + 100 篇尺子、抽取、对齐、语感），且必须绑定原文片段。
- `writer.md`：写稿人身份、权限边界与完稿检查；写稿不改主线，不给自己定稿。
