# 落实核对②：DSH 的 maid-agent-team＋core-skills＋lane-rules（2026-10-28）

- 范围：`E:/Dev/DSH-Plugins` 的 `maid-agent-team-dsh`（lib／skills／docs／README）、`core-skills-dsh`、`lane-rules-dsh`、`skill-router-dsh`（只核它与前两件相关的路由面）。
- 方式：**只读**。文档里的数字一律不采信，全部用桩 ctx 现盘装配／直调工具／纯函数直测复算；探针写在 `E:/Dev/Cache/dsh-scratch/plug-check/`（probe-live.mjs／probe-div.mjs／probe-skills.mjs）。未改任何代码、未提交。
- 四级判定：**落实**＝现盘可跑可证；**半落实**＝有实现但口径或范围与文档不符；**未落实**＝代码里找不到；**无法核验**＝缺原始数据或需运行时。

## §0 结论＋完善度总表

**一句话**：这条链是**真在跑**的——两档工具面、三档分工、人数上限、台账／信箱落点都对得上；**没有一条「未落实」**。问题全在「文档追不上代码」：8 条半落实里 6 条是文档读数滞后（2026-10-23～10-27 三次改动没回写），1 条是注释默认值描述不准，1 条是真偏差（步骤日志用 UTC 日）。

| 项 | 数 |
|---|---|
| 声称条目数 N | **27** |
| 落实 | **17** |
| 半落实 | **8** |
| 未落实 | **0** |
| 无法核验 | **2** |
| 完善度（落实＋半×0.5）÷N | **77.8%**（21/27） |
| 只算「代码是否到位」（半落实也算到位） | **92.6%**（25/27） |

## §1 逐条核对表

> 判据列给的是**现盘读数**；命令与探针见 §6。`DSH.tools` / `TUI.tools` 指桩 ctx 抓到的注册名单。

| # | 文档位置 | 声称（一句） | 现盘落点 | 判据（读数） | 判定 |
|---|---|---|---|---|---|
| 1 | README.md:30 | DSH 档 14 个工具（target/git/mode/split/board/assign＋peer3＋plan5） | `lib/index.js:279-345`、`lib/toolface.js` | `DSH.tools(14)` 名单与文档**逐名相同** | 落实 |
| 2 | README.md:30 | TUI 档「在此之上再加 5 件」 | `lib/index.js:253-255`（仅 TUI 调 `assemble.apply`） | `TUI.tools(17)`＝12＋5；**无** board/assign ⇒ 并集 19≠17 | 半落实 |
| 3 | 组件总览.md:39-40 | `maid_git`／`maid_target` 两档都有 | `toolface.js:15-92` | 两档名单均含二者 | 落实 |
| 4 | 组件总览.md:41,44 | `maid_mode`／`maid_split` 仅 DSH（TUI 标 —） | `index.js:279-345`（提到分支外，git `78329e7`） | `TUI.tools` 含 `maid_mode`／`maid_split`；TUI 下 `maid_mode` 实调返回 `mode=duo` | 半落实 |
| 5 | 组件总览.md:42-43 | `maid_board`／`maid_assign` 仅 DSH | `toolface.js:96` `if (!IS_TUI)` | DSH 有、TUI 无 | 落实 |
| 6 | 组件总览.md:38 | probe/report/ack/handoff_status 仅 TUI | `assemble.js:430-785` | DSH 无、TUI 有 | 落实 |
| 7 | 组件总览.md:45-46 | peer 3 件＋plan 5 件两档都有 | `toolface.js:157-341` | 两档均含 8 件 | 落实 |
| 8 | 组件总览.md §七.1 | 每个工具都真注册、真能调 | 同上 | 14＋5 件逐个 `execute` **全不抛**（读数见 §3 末表） | 落实 |
| 9 | 组件总览.md:95 | `maid_git commit` 在 main 上被拒 | `gitx.js:87-89` | 返回 `ok:false`「当前在 main：先开分支或 worktree」 | 落实 |
| 10 | README.md:45-46,51 | DSH 档不装 pane 类工具／交付门禁 | `index.js:253-275`、`session-wire.js:139` | DSH tools 无 5 件；P7/P8/P9 段被 `IS_TUI &&` 包住 | 落实 |
| 11 | README.md:48 | DSH 档 sections=2（solo@1＋division@2） | `index.js:258,266` | `DSH.sections(2)`＝`maid-agent-team:solo@1`、`maid-division@2` | 落实 |
| 12 | README.md:48 | TUI 档 sections=2 | `assemble.js:220,227,402` | `TUI.sections(3)`＝hint@-8、head-check@-8、chain@-8（head-check 按 pane0 条件） | 半落实 |
| 13 | README.md:48 | DSH 档 hooks=1（仅 tools/execute） | `index.js:202`（budget，git `e5a38f5` 后加） | `DSH.hooks(2)`＝`llm/stream`＋`tools/execute` | 半落实 |
| 14 | README.md:48 | 两档 skills=8 | `assemble.js:103-105` | `DSH.skills(8)`／`TUI.skills(8)`，source 全 `maid-agent-team` | 落实 |
| 15 | README.md:32 | skills/ 下 8 件 SKILL.md | `skills/` 目录 | 目录 8 件＝注册 8 件 | 落实 |
| 16 | README.md:50 | 技能靠 `registerMaidSkills` 显式注册（不自动扫描） | `assemble.js:103`、`core-skills-dsh/lib/index.js:33` | 直接调 `registerMaidSkills` ⇒ 返回 8，名字齐 | 落实 |
| 17 | 各 SKILL.md 的判据命令 | 「按这些命令能自证」 | 19 件 SKILL.md | 12 件含可跑命令；**6 处绝对路径已失效**（§3-7） | 半落实 |
| 18 | skill-router POINTER | 指路表点名的技能都能按需取到 | `skill-router-dsh/lib/index.js:15-24` | POINTER 点名 12 个技能，**全部**在「core 11＋maid 8」表内；缺 0 | 落实 |
| 19 | docs/桌面端分工.md:18-20 | 三档 solo／duo／team | `division.js:25-29` `MODES` | `division.MODES`＝`solo,duo,team`；非法值抛「未知模式：xxx（可用：solo/duo/team）」 | 落实 |
| 20 | docs/桌面端分工.md:20,28 | 最多 5 位女仆、全体≤6 | `division.js:73`、`division.js:91` | `judge(6 块)` ⇒ 不叫＋「桌面端最多 5 名女仆（现在要 6 块）」；`judge(3 块)` ⇒ 可以叫 | 落实 |
| 21 | docs/桌面端分工.md:34 | `maid_mode` 落盘 `<DATA_ROOT>/state/division.json` | `division.js:47-56` | `writeMode(duo)` ⇒ `state/division.json`；`readMode` 回读同值 | 落实 |
| 22 | 组件总览.md:17 | `division` **仅 DSH** | `index.js:279-345`、`toolface.js` | TUI 档也注册 `maid_mode`，其 execute 调 `division.readMode/writeMode` ⇒ 两档都用 | 半落实 |
| 23 | maid-ledger/SKILL.md:53-57 | 台账落 `<数据根>/ledger/回件台账-<yyyymmdd>.md` | `ledger-core.js:100-122` | 实调 `maid_report` ⇒ `…/live-lab/ledger/回件台账-20261028.md` | 落实 |
| 24 | 组件总览.md:20／peer.js:7 | 信箱落 `mail/`（注释称「默认 ~/.dsh/mail」） | `peer.js:22-25` | 实际 `<数据根同级>/mail/<收件人>/{inbox,read}`＋`_log.jsonl`；只有 dataRoot 为空才 `~/.dsh` | 半落实 |
| 25 | maid-handoff/SKILL.md:29,37,54 | 交接卡五栏＋5 分钟复述判据 | 纯文本纪律（无代码判据） | 文档自洽；无脚本/工具可跑 | 无法核验 |
| 26 | README.md:62-64／maid-ledger:60 | 日志「写方天然按日分件」 | `log.js:11`、`audit.js:31`、`plan.js:68` | `audit-20261028.jsonl`／`load-20261028.log`＝本机日；**`steps-20261027.jsonl`＝UTC 日**（同日 00:58 生成） | 半落实 |
| 27 | AB 侧 00-现状-全景.md「DSH 行」 | （任务书指认该文件有 DSH 行） | — | 该文件 `DSH` 命中 **0**；控制组同文件「女仆」命中 2 ⇒ 文件可读、grep 可用，**该行不存在** | 无法核验 |

### §1 附：15 个工具的实调读数（摘要）

| 工具 | 实调参数 → 读数 |
|---|---|
| `maid_target` | `{canSplit:true}` → `host=tui channel=pane` |
| `maid_git` | classify→`A 受控件`；status(scratch)→`不在 git 仓库`；commit(main)→`ok:false 当前在 main` |
| `maid_mode` | `{}` → `mode=solo`（DSH）／`mode=duo`（TUI，读同一份 state） |
| `maid_split` | 3 块→`可以叫/team`；6 块→`不叫/solo`＋上限文案 |
| `maid_board` | 1 条任务 → `共 1 条：待办 0／在办 1／已完成 0｜无停滞项` |
| `maid_assign` | 描述 20 字 → `ok:false 描述太短（背景/目标/验收写不开）` |
| `maid_peer_send/take/box` | 投/取/统计 全通；取后文件移入 `read/` |
| `maid_plan_init`→`phase_begin`→`step`→`phase_audit`→`phase_done` | 建 1 点 2 任务；打点 1 步；audit 报 `未完成任务：t1、t2`；`allowGaps` 后 `p1 → done` |
| `maid_probe` | `ok:true bytes=1400101`，note=`zstd 不可用或解压失败`（**环境缺 zstd**，非代码错） |
| `maid_effort` | `ok:true`，`pane0 女仆长（本席）：未读到→目标 max`（环境无 wezterm 可读屏） |
| `maid_report`／`maid_ack` | 台账落 `ledger/回件台账-20261028.md` 各一行；`notify:false` ⇒ `pushed:false` |
| `maid_handoff_status` | `pending=0 nudged=0 escalated=0` |

## §2 未落实清单（按影响排序）

**0 条。** 本范围内没有任何「文档说了、代码里找不到」的项。

按影响排，最该补的三处（**都属半落实**，补法只写不动手）：

1. **README.md:30／:48 的读数段落滞后**（影响最大：它是别人判断「DSH 侧有几个工具」的第一入口）。补法：把 :30 的「TUI 在此之上再加 5 件」改成「TUI＝12 件共同项＋5 件 legacy＝17 件；board/assign 为 DSH 独有，故并集 19」；:48 的 DSH `hooks=1`/`tools=2` 改成现量 `hooks=2`/`tools=14`（tools=2 是 2026-10-23 只算 index 内注册数的旧口径，toolface 落地后失效）。
2. **组件总览.md:41,44,17 三处「仅 DSH」**：`maid_mode`／`maid_split`／`division` 自 git `78329e7`（TUI 档补注册）起两档都用。补法：三行改「两档」，并把 git 提交号写进旁注，免得下次再当漏注册重查。
3. **技能件里的失效路径**（§3-7 六处）：`maid-ledger` 三个旧域、`maid-relay` 一个旧域、`code-quality` 一个已并插件、`dev-workflow` 一个占位模板。补法：前五个改指现盘（台账→`E:/Dev/DSH-Plugins/_logs/maid-agent-team-dsh/ledger/`；字符口径→`maid-relay`；code-master→`lane-rules-dsh/lib/index.js`）；占位符那处补一句「模板占位，勿当路径」。

## §3 半落实与偏差（8 条·差在哪＋怎么补）

**1（#2）TUI 工具数口径**：README:30 说「TUI 档在此之上再加 5 件」⇒ 字面成立 14+5=19，实测 17。差在：`maid_board`／`maid_assign` 是 DSH 独有（`toolface.js:96` `if (!IS_TUI)`），TUI 并不继承。⇒ 文档措辞错，代码没错。
**2（#4）maid_mode／maid_split 的宿主面**：组件总览 §三把它们标成 DSH 独有，实测 TUI 也有（`78329e7 fix(maid): TUI 档补 maid_mode／maid_split`）。⇒ 代码有意改（2026-10-27 task-70），文档未回写。
**3（#12）TUI 注入段数**：README:48 写 sections=2，实测 3（`hint`／`head-check`／`chain`）。差在 `maid-agent-team:head-check` 是**按格条件注入**（仅 pane0，`assemble.js:226`），README 那句是「某一次读数」而非全档口径。⇒ 补一句「head-check 仅女仆长格计」。
**4（#13）DSH 钩子数**：README:48 写 hooks=1，实测 2（`llm/stream` 由 `budget.mount` 于 git `e5a38f5` 新增，只测 token 水位、不改流）。⇒ 文档滞后于 10-27 的减负批。
**5（#22）division 的宿主面**：组件总览 §一「`division` 仅 DSH」，但 TUI 档注册的 `maid_mode` 直接调 `division.readMode/writeMode`（实测 TUI 下返回 `mode=duo`）⇒ 两档都用。
**6（#24）信箱默认值**：`peer.js:7` 注释「目录：`<DATA_ROOT>/../mail/`（默认 `~/.dsh/mail`）」——实测传了 dataRoot 时是 `<数据根同级>/mail/`（`E:/…/live-lab` → `E:/…/plug-check/mail`）；只有 `dataRoot` 为空才落 `~/.dsh/mail`。默认值描述与实现不符（实现本身没毛病）。
**7（#17）技能件里的失效路径（6 处）**：
   - `maid-ledger/SKILL.md` → `E:/移动端软件工作区/_work/_协作/女仆Agent团/`、`…/10-文档/common/40-记录与台账/`、`…/10-文档/03-项目/_协作/`（旧 TUI 域，已搬 `_logs/maid-agent-team-dsh`）
   - `maid-relay/SKILL.md` → `E:/Dev/女仆团/规-汇报格式-统一-20261009.md`（该目录现盘不存在）
   - `code-quality/SKILL.md` → `E:/Dev/DSH-Plugins/code-master-dsh/lib/index.js`（该插件已并于 `lane-rules-dsh`）
   - `dev-workflow/SKILL.md` → `E:/Dev/女仆团/工作区/<项目>`（**模板占位**，不算真缺）
   合计 19 件 SKILL.md、12 件含可跑命令、6 处绝对路径不存在（其中 1 处占位）。⇒ 命令**语法**都能跑，**路径**有 5 处真的指空。
**8（#26）步骤日志的日期口径**：`plan.js:68,82` 用 `toISOString()`（UTC 日）命名 `steps-YYYYMMDD.jsonl`，而 `audit.js:31`／`log.js:11` 用本机日。实测同日 00:58 生成 `audit-20261028.jsonl`＋`steps-20261027.jsonl` ⇒ README「写方天然按日分件」在跨零点时段会分成两天两套。

## §4 无法核验（2 条）

1. **#25 交接卡五栏＋5 分钟判据**：`maid-handoff/SKILL.md:29,37,54` 是**纪律文本**，没有任何工具/脚本承载「五栏齐不齐」「5 分钟能否复述」的判定 ⇒ 无判据可跑，只能人工读卡。需补：若要可核，得给一个 `check-handoff` 纯函数（目前不存在，`lib/` 下 grep `handoff` 仅 `maid_handoff_status` 的催办逻辑，与交接卡内容无关）。
2. **#27 AB 侧「00-现状-全景.md 的 DSH 行」**：该文件 `DSH` 命中 0（控制组：同文件「女仆」命中 2）⇒ 任务书指认的那一行在现盘不存在，无法核验。AB 侧真正提到 DSH 的是 `01-设计文档/00-总览与架构.md:96-103`（两条 MCP 登记处、DshInbox/DshRelay 工具面、人设对齐），但那三段讲的是 `dsh-inbox` 与跨侧通道，**不在本报告三件范围内**，只登记不判定。

## §5 我核过但**不成立**的怀疑（5 条）

N1 「TUI 档缺 `maid_board`／`maid_assign` 是漏注册」——`toolface.js:96` 明写 `if (!IS_TUI)`，组件总览 §三也标「桌面助理」，**有意为之** ⇒ 不成立。
N2 「`maid_git commit` 返回 `ok:false` 说明功能坏」——`gitx.js:87-89` 是「main 默认拒提交」的**设计分支**，组件总览 §七.4 把它当判据 ⇒ 不成立（要提交先开分支或传 `allowMain`）。
N3 「skill-router 缺 4 个技能（`code-master-dsh`／`dev-sop-dsh`／`verify-sop-sync`／`skill`）」——第一版探针把注释区的反引号词也抽了进来；只取 POINTER 数组正文后，点名的 **12 个技能全在表内**，那 4 个是旧插件名／门禁脚本名／工具名 ⇒ 不成立（**这条是我自己的口径错**，已按 POINTER 正文重算）。
N4 「DSH 档有 `tools/execute` 钩子 ⇒ 交付门禁 P7/P8/P9 在桌面也生效，与 README:46 矛盾」——`session-wire.js:139` 用 `if (IS_TUI && /^maid_(report|ack|handoff)/…)` 包住整段 ⇒ 桌面不跑 ⇒ 不成立（桌面只跑 P1/P2 工序闸，与 README:46 一致）。
N5 「19 件技能会有重名冲掉注册」——core 11＋maid 8 名字互不相同，`source` 分别为 `core-skills`／`maid-agent-team`，实测注册 19/19 ⇒ 不成立。

## §6 复现命令（探针留在 `E:/Dev/Cache/dsh-scratch/plug-check/`）

```bash
# 两档装配 + 15 工具实调 + 落点 + 三档上限 + 技能对表（一次跑完，输出 52 行）
node E:/Dev/Cache/dsh-scratch/plug-check/probe-live.mjs
# 分工模式落盘/回读 + TUI 下 maid_mode 实调
node E:/Dev/Cache/dsh-scratch/plug-check/probe-div.mjs
# 19 件 SKILL.md 的命令抽取 + 绝对路径存在性 + frontmatter 完整度
node E:/Dev/Cache/dsh-scratch/plug-check/probe-skills.mjs
# 文档滞后是否「有意改」的取证
cd /e/Dev/DSH-Plugins && git log --oneline -6 -- maid-agent-team-dsh/lib/index.js
# 控制组：AB 侧那份文件确有内容（用来证明 grep 可用而不是文件空）
grep -c 女仆 "/c/Users/LANE/Desktop/文档合订-20261029/原件/02-AB侧文档/00-现状-全景.md"   # → 2
```

> 核对批到此：全部判定可用上述三条探针复跑。落实批的改动与读数见 §9。
---

## §9 落实记录（task-22 · 2026-10-28 · 只动 dsh-inbox／skill-router-dsh／dsh-stream）

> 条目号沿用核对报告⑤的三条「未落实」。改前读数＝动手前的现盘实测；改后读数＝同一探针再跑。锚为文件 sha256 前 16 位。

| 条目 | 处置 | 改前值 → 改后值 | 判据命令 | 读数 |
|---|---|---|---|---|
| L1 dsh-inbox 回执落盘＋去重 | **已落实**：新增 `sends.jsonl`／`replies.jsonl`（`<插件同级>/_logs/dsh-inbox`，env `DSH_INBOX_DIR` 可改）；`inbox_send` 用 sha256(会话+模式+正文) 前 24 位做稳定键，命中直接回原结果不执行；apply 时从盘水合去重表与回执缓存（内存缓存保留，盘为准） | 重投重复执行 2 次 → 1 次；重启后回执「暂无缓存」→ 读得到；盘面 0 文件 → `sends.jsonl(180B)`＋`replies.jsonl(77B)` | `node Cache/dsh-scratch/plug-check/probe-inbox.mjs` | 首投 prompt=1／`sends.jsonl` 1 行；重投 prompt=**1**（回「重复投递…未重复执行」）；重启后 `inbox_read` 读得到「回复一号」；重启后重投 prompt=**0** |
| L2 skill-router 补 8 件 | **已落实**：清单不再写死——新增 `enumerateSkills()` 扫 `core-skills-dsh／maid-agent-team-dsh／rea-dsh` 三根 `skills/<名>/SKILL.md`，路由表由 `buildPointer()` 现拼；新加技能不必改本件 | 覆盖 **12/20**（漏 `audit／bug／pr-comments／practice／release-notes／review／vuln-check／reverse-engineer-anything`）→ **20/20** | `node Cache/dsh-scratch/plug-check/probe-skillrouter.mjs` | 目录 20 件／枚举 20（core 11＋maid 8＋rea 1）／注入文本缺 **0**；注入段 1,908 B（原来约 1.2 KB，多出的 0.7 KB 就是那 8 件＋全表） |
| L3 stripLeakedDsml 接点 | **已落实**：在 `mountDedupe` 的 wrap 里、`dedupeMessages` 之后接上（就地写回同一 `msgs` 引用）；统计面加 `dsmlBlocks／dsmlMessages`，命中才落观测行 | 样本里 DSML **原样留存** → **清零**；只剩标记的消息 → 换成「〔工具调用标记被当正文发出，未执行〕」；改前函数**零调用方** | `node Cache/dsh-scratch/plug-check/probe-dsml.mjs`／`probe-dsml2.mjs` | 改前：`messages 里还有 DSML 吗 = 有（泄漏在）`；改后：`无（已清）`，正文 `前一句\n\n后一句`；只有标记的那条 → 注记行 |

### §9 附：判据当场抓到的**第二层缺陷**（已一并修，如实记）

- 现象：L3 接上后第一次跑，正文仍剩 `</｜｜DSML｜｜ invoke>` 与 `</｜｜DSML｜｜ calls>` 两段。
- 根因：原 `RE` 是「`<`＋括线＋DSML…到**第一个**闭合标签」，而真实泄漏是 `calls > invoke > parameter` **三层嵌套** ⇒ 第一轮只吃掉 parameter 的闭合，外层两个闭合标签留在正文（`RE` 只认 `<` 紧跟括线，**认不出 `</`**）。
- 修法：加第二道 `RE_TAG = /<\/?[｜|]{1,2}DSML[｜|]{1,2}[^>\n]{0,40}>/g`，块删完后扫残留单标签。
- 读数：加之前 `有（泄漏在）·剩两段闭合`；加之后 `无（已清）`。

### §9 附：改动清单与锚（sha16）

| 件 | 改前锚 | 改后锚 | 行数 | 行尾 | 真改动面（`git diff --ignore-cr-at-eol --numstat`） |
|---|---|---|---|---|---|
| `dsh-inbox/lib/index.js` | bad33ba79a40c260 | ed54badd1d8707b0 | 304→357 | 纯 LF（未变） | +62 / −9 |
| `skill-router-dsh/lib/index.js` | 80676820f21dd97d | c5ef871d327f1d67 | 61→112 | 纯 LF（未变） | +63 / −12 |
| `dsh-stream/lib/components/dedupe.js` | 3c8c4c2aff25dce1 | ef6893fc68228e8b | 190→205 | 纯 LF（未变） | +23 / −8 |

- `node --check`：4/4 绿（上述三件 ＋ `dsh-stream/lib/index.js`）；全仓 `grep POINTER` 残留 0（旧的导出名已全部改完）。
- 未碰：`maid-agent-team-dsh`／`sister-mode-dsh`／`core-skills-dsh`／`lane-rules-dsh`（他人块）。未 commit。

### §9 未验项（如实留）

- `sends.jsonl` 只增不减：去重表在 apply 时全量水合，长期跑到几万条会拉长启动——**没做轮转**，量级未到、也没证据说要转（列未验）。
- `inbox_send` 的 `steer` 模式未单独桩测（只测了默认 `queue`）；去重键含 mode，两模式不会互相命中。
- 真实宿主里 `session/event` 的回执形状只按 `assistant/message` 取文本，未在 live 会话验证（本批用桩事件驱动）。

> 报告完。本报告只写了自己那份；§9 记录的改动均未提交（等长统一提）。