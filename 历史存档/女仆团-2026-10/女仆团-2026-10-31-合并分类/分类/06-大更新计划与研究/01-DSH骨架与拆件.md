# 01 · DSH 骨架与拆件（§2 骨架 ＋ 本组第 5 条）
> 本件为 2026-10-28 快照；读数以合订根 README 与 05-梳理-20261029（尤其 07-事实表与口径）为准，本件正文不改。

> 口径：扫根 `E:/Dev/DSH-Plugins`，深度全仓，排除 `node_modules/`、`_logs/`，算一项＝`*.js`/`*.mjs`；**读数时刻 2026-10-28 16:0x（并行期）**。只读，未改盘、未跑固定件。

## ① 范围缺口（7 条，计划没写但必须做）

| # | 缺什么 | 为什么必须做 | 对象 |
| --- | --- | --- | --- |
| G1 | 「入口层只做装配，不含业务」**没有可度量判据** | 否则「装配」与否靠人吵；拆完仍会长回去 | `maid/lib/index.js` 298、`dsh-inbox/lib/index.js` 287 |
| G2 | T08 的「6 件 300–400 行」**已过期** | 实测该行段**现在 0 件**（`assemble` 786→678、`procedure` 394→**37** 已被并行拆掉）⇒ 判据不成立 | 全仓 |
| G3 | **并行期读数漂移**没有对策 | 同一仓 11:27 与 16:0x 两次扫，最大件 786→678、`procedure` 394→37；不重扫就拿旧数派活 | 全仓 |
| G4 | 「`_shared` 三分」（§3-6）与拆件的**顺序依赖**没写 | `dsh:namecheck` 的 eslint 就装在 `_shared/node_modules`；先三分＝先拆掉自己的判据 | `_shared/`、`eslint.config.mjs` |
| G5 | **生成物清单缺失** | §2 只写「其余一律生成物」，没给「谁生成谁、谁判新鲜」；已腐烂实例：`adapters/current-state.json`（`generatedAt` 2026-10-19） | `_registry/注册表.json|.md`、`docs/ghp/inject-baseline.json`、`adapters/current-state.json` |
| G6 | 判据口径不一致 | plan §5 写「默认 8 条全绿」，`fixed-checks --list` 实为 **12 条**（默认 9＋手动 3）⇒「≥7/8」这条验收本身不可执行 | `fixed-checks.json`、plan §5 |
| G7 | **回退粒度**没写 | 搬移类若一批一 commit，tag 回退连累同批其它件；改一件坏一件就整批回滚 | §6 回退表 |

## ② 深度补充：按现状的逐件拆分清单

| 件 | 现行数 | 拆到哪 | 预算 |
| --- | ---: | --- | --- |
| `maid/lib/assemble.js` | **678** | 已拆 `effort.js` 95／`define-tool.js` 39；**下一步再拆 2 件**：①`tools-handoff.js`＝工具定义段 326–678（`maid_report`/`maid_ack`/`maid_handoff_status`，5 处 `ctx.tools.register`）≈350 行 ②`apply` 主体 106–325（装配＋hint 注入＋组件挂载）≈220 行留原件 | assemble ≈230；tools-handoff ≈350（再按工具三分到 ≤150 为终态） |
| `sister-mode-dsh/lib/index.js` | **497** | ①`state.js`＝`STATE_FILE` 读写与模式切换（`:40/:262/:274`）≈60 ②`inject.js`＝人设块与 `systemPrompt` 注入（`:337/:338/:459/:462`，13 处）≈150（`naming.js` 已拆出，勿再动） | ≤300 |
| `maid/lib/index.js` | **298** | ①`components.js`＝`COMPONENTS`/`COMPONENT_NAMES`/`AUXILIARY_MODULES`/`GATE_RUNNER`（46–96）≈60 行 ②`apply` 内档位分支（98 起 `HOST` 判定）可留 | index ≈240 |
| `maid/lib/call-gate.js` | **295** | **已达标**，T08 不必动（要动只做一函数一文件的可选清理） | — |
| `dsh-inbox/lib/index.js` | **287** | **已达标** | — |
| `liang-mode-dsh/lib/index.js` | **269** | **已达标** | — |

> 结论：**「6 件」这个清单已经不成立**——现状只有 2 件（678、497）超 300，另有 3 件在 269–298 之间。T08 应改为「仓内无 ≥300 行入口件 ＋ 入口件 `apply` ≤120 行」，并按 G3 每次重扫。

**assemble 拆后剩余职责是否该再拆**：该拆，但只拆一次。剩余 678 行里 `apply` 主体只占 220，另 350 是五个工具的 `register(defineTool({...}))`——它们是**数据式定义**，不是每步逻辑；按「三个回件工具／两个只读工具」二分即可收口，不要一件一文件（会产生 5 个 60–80 行的碎片件，与「一件一域」相反）。

**每件的判据（四条，全部现有固定件）**：①`node --check` 该件及全部新件 ②`--only=dsh:namecheck`（no-undef，专抓搬移漏导入）③`--only=maid:inject`（6 段注入指纹不变）／`sister` 件改用 `--only=sister:persona,sister:chain` ④`git diff --stat` 只出现该件与新件；**一件一 commit**（G7）。

## ③ 该怎么验（只用现有固定件）

```
node _shared/core/fixed-checks.mjs                      # 现状 7/8（唯一 FAIL=shared:freshness 需重启）
node _shared/core/fixed-checks.mjs --only=dsh:namecheck # 每件拆完必跑
node _shared/core/fixed-checks.mjs --only=maid:inject   # 动 assemble/index 时跑
git diff --stat && git log -1 --format=%H -- <file>     # 取锚＋比件
```

注：验收写「重启后 8/8」是对的，但**重启前必然是 7/8**（`shared:freshness` 判的就是「盘上比加载新」）——plan §5 应把这两档写清，否则每批都会有人去刷绿。

## ④ 风险与前置

1. **并行撞车**：他人正在同仓拆 `procedure`/`toolface`（`toolface-collab.js` 195 已出现）⇒ 动任何件前先 `git log -1 --format=%H -- <file>` 取锚，与派单里的锚不符即停手报冲突，不许硬写。
2. **前置未完成**：P0 冻结 tag `pre-big` 未打前不许开拆（plan §4）；G5 的生成物表未出前，`_shared` 三分不得动（会连带删掉判据的重生成依据）。
3. **判据自身脆弱**：`dsh:namecheck` 依赖 `_shared/node_modules`（eslint）；`_shared` 若按 §3-6 三分把 node_modules 挪走，这条判据先失效——顺序必须是「先迁 eslint 到仓根独立位置，再三分」。
4. **口径未统一**：G6 的「8 条 vs 12 条」不解决，凡写「≥7/8」的验收单都应视为未定义，验收人可拒签。
