# 记录 · bing-standard 现况（2026-10-29 17:45 散班前落盘）

## 1 手上几件

| 任务 | 一句话状态 | 件锚 |
|---|---|---|
| task-3 | 完成：丙块标准 11 件＋他组 9 件＋零散纪律件核对 | `报告/bing-standard-报告.md` |
| task-9 | 完成：04-桌面散件／05-梳理／根 README 的死链与数字回填 | 同上（回填记录在报告内） |
| task-11 | 完成：统一扫描器 docscan.mjs（六类分类，T-09） | `tools/docscan.mjs`、`报告/bing-standard-报告-docscan.md` |
| task-18 | 完成：待裁·B（WAL 备份口径＋日志级别与保留），两个脚本已提交 | `报告/待裁-bing-standard.md`、`02-AB侧文档/06-落实核对/验收/{db-wal-backup.sh,logs-retention.sh}`（`3447cad`） |
| task-21 | 完成：astr-pulse 专项独立分析（含 R1 复校） | `09-Pulse-专项分析.md`（`c58b826`，勘误 `18580c1`） |
| task-26 | 完成：astr-core＋astr-tools 体检，高3／中4／低3，每条五要素 | `报告/插件体检-bing-standard.md`（`d7a02d9`） |
| task-27 | 完成：core 五条修复（高-1／高-2／中-1／中-2／低-1），**改动未提交、AB 未重启** | `报告/修core-bing-standard.md` |
| task-31 | 完成：core-skills＋sister-mode 整理规范化，注入文本 sha256 等价，**改动未提交、DSH 未重启** | `报告/整理-core-skills-sister-bing-standard.md` |

## 2 本轮做过什么

- `d7a02d9` —— 体检报告落库（core/tools 各条带 `文件:行`＋代码原文＋复现＋修法＋判据）。
- **astr-core 源码改了 4 件**（`core_hygiene.py`／`core_guard.py`／`core_const.py`／`abshared.py`），`py_compile` 11 件过、五行判据全绿，但**没提交、没重启** ⇒ 线上仍跑旧逻辑。看改动用 `git -C ~/.astrbot/data/plugins diff astr-core/`。
- **DSH 插件改了 5 件＋新增 2 件**（`core-skills-dsh`／`sister-mode-dsh`／`_shared/core`），`node --check` 8 件过、注入文本 digest `a2d8d8ca…2611f2` 改前改后同值、`check-rules`／`verify-sister-persona`／`check-chain-pointer` 全绿；**没提交、没重启**。看改动用 `git -C E:/Dev/DSH-Plugins diff`，新件是 `_shared/core/inject-sections.mjs`、`_shared/core/dsh-paths.mjs`。
- 早期已提交的三件：`c58b826`（Pulse 专项）、`3447cad`（备份与日志脚本）、`tools/docscan.mjs`（扫描器）。

## 3 未结项与待办

1. **两批改动都没提交，也都未生效**：astr-core 那 4 件（要重启 AB 才生效）、DSH-Plugins 那 5改2新（要重启 DSH）。下一步在女仆长：按边界收口提交并安排重启。
2. **task-27 的「中-2」我没做**：跨回合 30 秒 dup 闸命中后是 `chain.clear()` 静默不发，补不补兜底句属行为决策。下一步：女仆长定口径（补「刚说过一遍」还是维持静默），再派。
3. **task-31 的两处超范围发现，只报未改**：`E:/Dev/DSH-Plugins/maid-agent-team-dsh/lib/text-blocks.js:17` 与仓根 `README.md:45` 仍把 `lane-rules-dsh` 写成现役（该件 10-28 已并入 `core-skills-dsh`，盘上无此目录）。下一步：派给能写那两个位置的格子。
4. **task-31 有一处行为改动待裁决**：`_shared/core/check-rules.mjs` 加了 `process.exitCode`（原来恒 0，接门禁永远绿）。若女仆长不认，删最后一行即回退。
5. **体检报告里的未核项仍空着**：`empty_reply_fallback` 的真实触发频率没统计（日志 grep `rule=empty_reply` 未跑）；`core_archive.py`／`core_toolguard.py` 未逐行读。下一步：谁接体检谁补。

## 4 恢复入口

先读 `05-梳理-20261029/报告/修core-bing-standard.md`（含五条改前／改后／判据）与 `整理-core-skills-sister-bing-standard.md`（含四项判据读数、6 条「注释写了代码没做」清单）；要看发现依据再读 `插件体检-bing-standard.md`。
两批改动的真身在工作区，不在文档里：`git -C ~/.astrbot/data/plugins diff astr-core/` 与 `git -C E:/Dev/DSH-Plugins status/diff`。

## 5 本格会话标识

`bing-standard`（`list_agents` 里的 target；本格无 uuid 记录）
