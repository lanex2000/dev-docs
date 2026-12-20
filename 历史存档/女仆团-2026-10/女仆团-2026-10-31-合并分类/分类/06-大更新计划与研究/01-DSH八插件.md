# 01 · DSH 八插件清点（该拆／该合／该删）
> 本件为 2026-10-28 快照；读数以合订根 README 与 05-梳理-20261029（尤其 07-事实表与口径）为准，本件正文不改。

> 2026-10-28 · 女仆（check-dsh-plugins）｜域：`E:\Dev\DSH-Plugins`｜**只读**，未改任何代码
> 口径：扫根＝插件仓根；深度＝全仓；排除 `node_modules/`、`_logs/`、`_shared/node_modules/`；算一项＝`*.js`/`*.mjs`；scanRule v1

## ① 三行结论

1. **8 件 50 个源文件、9019 行**；超 400 行的只有 **2 件**（`assemble.js` 786、`sister-mode/lib/index.js` 497），但 300–400 行有 6 件——**风险不在最长那件，而在「入口件同时管装配＋探测＋IO」这个形态**。
2. **正文双写基本不存在**：纪律正文只活在 `_shared/core/rules/*.md`（65 行），js 里 0 处复述；人设是「docs 真源＋运行时副本」的**受控双写**且有 `sister:persona` 校验；链规是「maid 全文＋sister 指针」。**真正的问题是文档指针指到了已合并的插件**（README 两处仍写 `lane-rules-dsh` 是消费者）。
3. **`_shared` 边界已经混浊**：里面同时住着「真源」（rules）、「工具依赖」（`node_modules`，devDep）、「生成物」（`adapters/current-state.json`，`generatedAt` 停在 2026-10-19）——三种东西三种寿命，混在一个目录里必然一起烂。

## ② 现状读数表

| 插件 | 源文件 | 行数 | 最大件（行） | 说明 |
| --- | ---: | ---: | --- | --- |
| `core-skills-dsh` | 1 | 217 | `lib/index.js` 217 | 技能注册＋6 段纪律注入＋路由表（A 组合并后） |
| `dsh-guards` | 3 | 271 | `components/repo-guard.js` 117 | 入口 92＋foreground 62＋repo-guard 117 |
| `dsh-inbox` | 1 | 368 | `lib/index.js` 368 | 单件装 HTTP 服务＋JSONL＋token |
| `dsh-obs` | 3 | 445 | `components/obs-log.js` 250 | 入口 39＋obs-log 250＋compaction-tune 156 |
| `dsh-stream` | 4 | 703 | `components/text-clean.js` 333 | 入口 47＋text-clean 333＋dedupe 206＋`scripts/selfcheck.mjs` 117（判据件也在插件目录里） |
| `liang-mode-dsh` | 2 | 497 | `lib/index.js` 269 | 服务端 269＋浏览器 228 |
| `maid-agent-team-dsh` | 31 | 4917 | **`lib/assemble.js` 786** | 31 件、约 54% 的总行数 |
| `sister-mode-dsh` | 5 | 932 | **`lib/index.js` 497** | naming 已拆出（168 行） |
| **合计** | **50** | **9019** | — | — |

**超阈件明细（>300 行）**：

| 件 | 行 | 职责（按顶层定义数） |
| --- | ---: | --- |
| `maid/lib/assemble.js` | **786** | 10 个顶层定义：工具装载(53)／技能注册(106)／pane 探测(129)／屏读 effort(151、170)／effort 偏好(200)／name·inject·apply(211–214) |
| `sister/lib/index.js` | **497** | 11 个顶层定义：Config(99)／runtimeTier(174)／resolveSister(286)／naming re-export(299–300)／detectRole(317)／inject·apply(338、340) |
| `maid/lib/modules/procedure.js` | 394 | 工序闸编排 |
| `dsh-inbox/lib/index.js` | 368 | 服务端单件（路由＋读 JSONL＋token） |
| `maid/lib/index.js` | 363 | COMPONENTS(73)／AUXILIARY(89)／anchored 存取(121–134)／apply(162) |
| `maid/lib/toolface.js` | 345 | 工具面渲染 |
| `dsh-stream/components/text-clean.js` | 333 | 文字归一 |
| `maid/lib/session-wire.js` | 311 | 会话接线 |

**`_shared` 读数**：16 件 699 行＝`fold-fallback.mjs` 152 ＋ `core/*.mjs` 482（check-plugin-freshness 91／check-rules 40／fixed-checks 48／obs-writer 61／post-restart-check 200／stream-hook 42）＋ `core/rules/*.md` 65；另有 `adapters/current-state.json` 4685 B 与 `node_modules/`（devDep，已在 `.gitignore`）。

**判据读数（只跑既有固定件）**：

| 固定件 | 读数 |
| --- | --- |
| `maid:inject` | **PASS**（6 段快照指纹一致） |
| `sister:persona` | **PASS**（人设真源↔运行时逐字） |
| `sister:chain` | **PASS**（链规指针形态＋maid 侧全文在位） |
| `maid:ledger` | **PASS** |
| `stream:selfcheck` | **PASS** |
| `dsh:namecheck`（未定义名） | **PASS** rc=0 0.7s |
| `shared:freshness` | **FAIL rc=1**：`liang-mode-dsh FAIL 无 plugin-load 行（没加载）`；其余 7 件生效 |

> `shared:freshness` 的 FAIL 与本次清点无关：`liang-mode-dsh` 不在任何 profile 的依赖里（本轮之前既存）。

## ③ 问题清单

| # | 位置 | 为什么是问题 | 处置建议 | 严重度 |
| --- | --- | --- | --- | --- |
| 1 | `maid-agent-team-dsh/lib/assemble.js:53-210` | 786 行里混了四类职责：工具装载、技能注册、pane 探测、effort 读写。`apply` 在 `:214`，读它必须先翻过 200 行无关逻辑 | 按 3 件拆：`effort.js`（129–210）、`define-tool.js`（53–105）、`apply` 与注册留在原件；判据＝`maid:inject`＋`dsh:namecheck` 双绿、导出面不变 | **P2** |
| 2 | `sister-mode-dsh/lib/index.js:317-340` | naming 已拆出后，本件仍带 HTTP 路由（avatar/state）＋状态文件读写＋探测＋注入装配四种事 | 再拆 `http.js`（路由 3 条）与 `state.js`（`STATE_FILE` 读写）；判据＝`sister:persona`＋`sister:chain` 双绿 | **P2** |
| 3 | `_shared/core/README.md:10`、`:49` | 仍写「纪律段消费者＝`lane-rules-dsh`」「`lane-rules-dsh` 启动时读文件」——该插件**已并入 `core-skills-dsh`**（A 组合并）。今天照此改文件会改到不存在的插件 | 改成 `core-skills-dsh`；并加一行「指针：真源＝`rules/*.md`，消费者＝core-skills」 | **P2** |
| 4 | `README.md:3`、`:11`、`:45` | 仓根说明仍把 `lane-rules`／`skill-router` 当现存件（`:45` 写「合成 lane-rules」），与当前 8 件事实不符 | 三行同步改为「已并入 core-skills-dsh」 | **P2** |
| 5 | `_shared/`（整目录） | 三种寿命混住：真源 `core/rules/*.md`（65 行，长命）、工具 devDep `node_modules`（可重装）、生成物 `core/adapters/current-state.json`（`generatedAt` 2026-10-19，已 9 天）。**任何一种腐烂都会连累另两种的可信度**；且 `core/persona/` 目录并不存在，人设真源实际在 `sister-mode-dsh/docs/` | 三刀：① `adapters/` 移入生成物区并配一条新鲜度判据或直接删；② `node_modules` 留在 `_shared` 但 README 明确「非真源、可删」；③ README 的人设行改指 `sister-mode-dsh/docs/sisters-persona.md` | **P2** |
| 6 | `maid/lib/modules/dispatch.js:33`、`:40` | 同一文件 `:33` 说「`LIMIT_LANE` 仍各自导出」、`:41` 说「已删」；`:40` 还指向不存在的 `preflight-cross\probe-js.mjs` | 删掉 `:33`/`:40` 两句或改写为「已删，勿引用」 | **P3** |
| 7 | `maid/lib/modules/gate.js:31` vs `sister-mode-dsh/lib/index.js:318` vs `maid/lib/transcript.js:125` | `15000`／`30000` 各写一次且语义不同（闸超时／wezterm 超时／zstd 超时），`transcript.js:125` 的注释自己写着「实现值 30000ms 未随口径改」 | 建一处 `timeouts.js` 常量表（或至少在每处注释标维度）；不急着改值 | **P3** |

## ④ 该拆／该合／该删

### 该拆（3 项）

| 拆谁 | 边界 | 拆后判据 | 预估 |
| --- | --- | --- | --- |
| `maid/lib/assemble.js`（786） | `effort.js`＝129–210（`selfPane`／`readEffortFromScreen`／`nowHms`／`readEffortOfPane`／`effortPref`）；`define-tool.js`＝53–105（`loadDefineTool`）；余下＝注册＋apply | `maid:inject` PASS、`dsh:namecheck` PASS、导出面 10 个顶层定义不增不减 | 半天 |
| `sister/lib/index.js`（497） | `http.js`＝路由段（`/liang-mode/state`、avatar 两条）；`state.js`＝`STATE_FILE` 读写＋`runtimeTier` | `sister:persona`＋`sister:chain` PASS；`node --check` 全过 | 半天 |
| `maid/lib/index.js`（363） | 把「工具注册」从 `apply` 里挪到 `tools-register.js`，入口只留 `COMPONENTS` 装配与 `apply` | 导出面（`COMPONENTS`/`AUXILIARY_MODULES`/`name`/`inject`/`apply`）不变 | 半天 |

### 该合（2 项）

| 合谁 | 理由 | 风险 |
| --- | --- | --- |
| `maid/lib/log.js` ＋ `maid/lib/transcript.js`（4＋2 处引用） | 两者都在写「日志／转写裁剪」，共用 `_logs` 落点；分开的代价是同一件事两套行格式 | 低（内部件，无外部导出消费） |
| `dsh-obs` 的 `obs-log`（250）＋`compaction-tune`（156）**暂不合并** | 已在 39 行的入口下各自挂载，合并只会造出 445 行大件 | — （此条为「明确不合并」记录，防止下次又提） |

### 该删（3 项）

| 删谁 | 为什么 | 前置核查 |
| --- | --- | --- |
| `_shared/core/adapters/current-state.json`（4685 B） | 生成物，`generatedAt` 2026-10-19，内容已与现状不符（键只有 `generatedAt/note/profiles/skills`）；留着的唯一作用是误导 | `grep -rl current-state.json` 已有 4 处引用——**先改引用再删**，或改为生成物并配新鲜度判据 |
| `README.md`／`_shared/core/README.md` 里 `lane-rules-dsh`／`skill-router-dsh` 的现存件表述 | 两插件已并入 `core-skills-dsh`，留着就是错指针 | 改完跑一次 `grep -rn "lane-rules-dsh\|skill-router-dsh"` 期望命中 ≤ 历史说明段 |
| `maid/lib/modules/dispatch.js:33/:40` 两句过期注释 | 与同文件 `:41` 直接矛盾，且指向不存在目录 | 纯注释改动，`node --check` 足够 |

## ⑤ 我没核的

| # | 事项 | 到什么程度 | 为什么停 |
| --- | --- | --- | --- |
| U1 | **全量导出级死码**（每个 export 是否被外部引用） | 只抽样核了 7 个「疑似孤儿」件（`budget`／`division`／`tool-strip`／`toolface`／`session-wire`／`inject`／`procedure`）＋ guards 两组件，**均有 import 方**（guards 走 `../components/`）；未见 0 引用文件 | 红线禁止现写脚本；逐个 export 做 grep 需几十次调用，收益低于成本 |
| U2 | 运行期是否真加载（`shared:freshness` 只判「加载晚于改动」） | 只跑了固定件，读到 `liang-mode` 未加载 | 红线：不重启宿主 |
| U3 | `docs/ghp` 与桌面 `大更新-20261028` 是否有同源重复报告 | 桌面侧那份 `ls` 未命中（路径/文件名与我猜的不同），未比对 | 不猜路径；需要确切文件名再比对哈希 |
| U4 | 各插件 `package.json` 的 `files`／依赖面是否与实际 import 一致 | 未逐件核 | 与本次「拆合删」关系弱；若要核建议并入一次 `npm pack --dry-run` 类检查（需大人批） |
| U5 | 行数「历史对比」（是否比上一版更长） | 只知道当前值，未与上一提交逐件 diff | 本轮只做清点；diff 需逐件 `git show`，成本高于收益 |

---

## 附：复核命令（全部只读）

```bash
cd /e/Dev/DSH-Plugins
# 件数与行数（排除 node_modules/_logs）
for d in core-skills-dsh dsh-guards dsh-inbox dsh-obs dsh-stream liang-mode-dsh maid-agent-team-dsh sister-mode-dsh; do echo -n "$d "; find $d -name node_modules -prune -o -type f \( -name "*.js" -o -name "*.mjs" \) -print | wc -l; done
find . -name node_modules -prune -o -type f -name "*.js" -print0 | xargs -0 wc -l | sort -rn | head -16
# _shared 结构
wc -l _shared/fold-fallback.mjs _shared/core/*.mjs _shared/core/rules/*.md
# 正文是否被抄进 js（5 个特征句，全部 0 命中）
grep -rl "判据必须能红" --include=*.js . | grep -v node_modules | wc -l
# 文档字针指向已合并插件
grep -n "lane-rules" _shared/core/README.md README.md
# 固定件（既有的，未新增）
node _shared/core/fixed-checks.mjs --list
node _shared/core/fixed-checks.mjs --only=maid:inject,sister:persona,sister:chain
node _shared/core/fixed-checks.mjs --only=maid:ledger,stream:selfcheck,shared:freshness,dsh:namecheck
```
