# 女仆组件现状解剖（只读）

> 时点：2026-10-29 16:37–17:20（北京时间）。范围：`E:/Dev/DSH-Plugins/maid-agent-team-dsh/` 全部 lib／skills／scripts＋共享 git 钩子`E:/Dev/DSH-Plugins/.githooks/`。
> 边界：**全程只读**——没改插件、没重启 DSH、没碰 `C:/Users/LANE/.astrbot`、没调子代理。库/文件一律只读打开。
> 本件所有行号都是 2026-10-29 现盘；插件版本 `0.6.3`（`package.json:3`）。

## 0 三行结论

1. **组件＝1 个入口文件 ＋ 5 个组件 ＋ 3 个辅助件 ＋ 21 个 lib 文件 ＋ 9 个技能件**；真正的"机器拦"只有 6 处（装配期摘工具、叫女仆死闸、工序闸 P1/P2、plan 串行闸、git 改前闸、git 钩子），**其余全是每轮注入的文字**。
2. **四条重点里三条是软的**：「同文件不许两人写」＝advisory（`division.js:79` 只看调用方自己报的布尔；宿主 write_scopes 只 warning，系统提示原文「advisory, not a lock」）；「全体≤6 人」**没有任何计数闸**（`division.js:80` 只在 `maid_split` 里对"块数>5"报错）；「禁子代理」在**桌面档没有机制层**（strip 只挂在 TUI 的 `assemble.js` 分支）。只有「台账」有工具，但那四个工具也只在 TUI 注册。
3. **要加 Review→Approve/Request changes ＋ 一 PR 一 diff**：**纯加 5 处**（1 个技能件＋1 个纯函数模块＋2 个工具＋1 行注入，注入那处需同步 fixed-checks 基线）、**改语义 4 处**（complete 前置 Review、finish 查 audit 缺口、pre-commit 拦跨任务提交、桌面档补 strip）——改语义这 4 处要单独报大人。

## 1 组件清单

### 1.1 入口与装配

| 面 | 文件 | 行数 | 说明 |
|---|---|---:|---|
| 入口 | `lib/index.js` | 298 | `name/inject/COMPONENTS/apply`；按 `DSH_PROFILE/WEZTERM_PANE` 判宿主（`index.js:101-106`） |
| 组装 | `lib/assemble.js` | 678 | TUI 档的实现：注入段、四个回件工具、两个 strip（`assemble.js:20-26/243-249`） |
| 会话钩子 | `lib/call-gate.js` | 295 | `tools/execute` 上的一切拦截都在这里（`call-gate.js:17`） |
| 工具面 | `lib/toolface.js`（161）／`toolface-collab.js`（195） | 356 | maid_git／maid_target／maid_board／maid_assign；peer 三件＋plan 五件 |
| 注入正文 | `lib/text-blocks.js` | 51 | **唯一真源**：CHAIN_HEAD／CHAIN_ASSISTANT／CHAIN_MAID／CHAIN_SUPPORT／SOLO_HEAD（`text-blocks.js:33-51`），HINT/HEAD_CHECK 由 `textBlocks()` 生成（`:12-24`） |
| 工具摘除 | `lib/tool-strip.js` | 44 | `stripAskTool`／`stripSubagentTools`（纯函数，未命中原样返回） |

组件表（`index.js:46`）：`gate／dispatch／relay／audit／procedure`（五件）；辅助件 `anchors／inject／budget`（`index.js:62`）。

### 1.2 工具与技能

两档工具面不同（`index.js:99-105、toolface.js:99`）：

| 工具 | 实现 | 哪档注册 | 干什么 |
|---|---|---|---|
| `maid_mode`／`maid_split` | `index.js:221-282` | 两档 | 切模式（写 `state/division.json`）／四条分工判据 |
| `maid_git`／`maid_target` | `toolface.js:24/71` | 两档 | git 读数与受控提交／宿主载体推荐 |
| `maid_board`／`maid_assign` | `toolface.js:104/128` | **只桌面** | 任务板汇总（纯函数 `deskassist.summarize`）／派单形状校验（`shapeCheck`） |
| `maid_peer_send/take/box` | `toolface-collab.js:19/44/67` | 两档 | 文件信箱 |
| `maid_plan_init／phase_begin／step／phase_audit／phase_done` | `toolface-collab.js:95-191` | 两档 | 批次制（唯一有真拒绝的一组） |
| `maid_probe／maid_effort／maid_report／maid_ack／maid_handoff_status` | `assemble.js:313` 列表 | **只 TUI**（legacy.apply） | 读数／档位／回件台账三件 |

技能件 9 个（`skills/*/SKILL.md`，共 745 行）：`maid-ab-restart`(117)／`maid-brief`(48)／`maid-disband`(37)／`maid-handoff`(61)／`maid-hatch`(140)／`maid-inventory`(58)／`maid-ledger`(66)／`maid-probe`(40)／`maid-relay`(135)。**技能＝按需自读的 markdown**，注册走 `registerMaidSkills`（`index.js:208`），没有任何机械校验。

## 2 硬 vs 软 判定表

> 口径：「硬」＝代码会 **throw/拒绝** 或工具面被摘掉，模型想违也违不了；「软」＝只有注入文字或工具回一句提示，模型不照做也没有东西拦。

### 2.1 真硬（会拦）

| # | 规则 | 机制 | 位置 | 生效范围 |
|---:|---|---|---|---|
| H1 | 零提问（摘 `ask_user_question`） | 装配期 `stripAskTool` | `tool-strip.js:18-26`＋`assemble.js:197-217` | **只 TUI**（女仆长格 `keepAskOnHead` 默认保留） |
| H2 | 禁子代理（摘 `subagent/subagent_fork/workflow/ralph`） | 装配期 `stripSubagentTools` | `tool-strip.js:35-44`＋`assemble.js:243-249` | **只 TUI** |
| H3 | 叫女仆死闸：hatch 一发，其余调用当场 throw | `hatchGate.onToolCall` → `call-gate.js:22-38` | `call-gate.js:29-33`（`throw`） | 只 TUI＋女仆长格 |
| H4 | 工序闸 P1／P2（边枚举边改盘、顺 junction 搬运） | `procedure.evaluateCommand` → block | `call-gate.js:56-74`（`throw`） | 两档（`tools/execute` 钩子） |
| H5 | 改前闸·git：A 类件在 main 上改 | `gitx.classifyPath`＋`statusOf` | `call-gate.js:88-107` | 两档；**默认 `policy=warn` 只告警**，`policy=block` 才拦（`:92`） |
| H6 | 批次制串行：上一 phase 未收口不许开下一个 | `plan.begin` throw | `plan.js:61-62`（另 :65 已完成不许重开） | 两档 |
| H7 | 收口门禁自身跑不起来 | `runGate` selfError | `call-gate.js:130-134`＋`gate.js:47-60` | 只 TUI（`maid_report` 系） |
| H8 | 提交期：禁物／大件／新源码须「判据」头／未定义名 | `.githooks/pre-commit` | `pre-commit:22-33`（禁物）`:41-60`（判据头／eslint／flake8） | 六仓共用 |
| H9 | 提交信息格式＋必含「判据：」行 | `.githooks/commit-msg` | `commit-msg:5-13` | 六仓共用 |
| H10 | 任务板写操作要 CAS（`expected_revision` 不符即失败） | 宿主 @team_task_update@ | 本会话工具面声明（宿主侧，不在插件） | 两档 |

### 2.2 软（只是让模型自觉）

| # | 规则 | 现状 | 位置 | 为什么算软 |
|---:|---|---|---|---|
| S1 | **同文件不许两人写** | `judge()` 只看调用方传的 `sameFile` 布尔；宿主 `write_scopes` 只回 `writeScopeWarnings` | `division.js:73-81`；宿主说明「Write-scope overlap is **advisory, not a lock**」 | 没有任何文件锁／不比对两次派单的实际写域；不填 `sameFile` 就永远"合规" |
| S2 | **全体≤6 人（女仆≤5）** | 只在 `maid_split` 里判 `blocks>5` → fails | `division.js:80`；`index.js:258` 描述 | **没有对实际 spawn 的数量做任何校验**；`spawn_teammate` 不限次；`division.writeMode` 也不数人（`division.js:54-63`） |
| S3 | **禁子代理（桌面档）** | 只有人设文本（sister-mode 甲组）＋本格宿主深度限制 | 插件侧：`text-blocks.js:37-51` `SOLO_HEAD` **无此条**；机制 strip 只在 TUI（见 H2） | 桌面档插件没摘工具；本格工具面里 `subagent/subagent_fork` **仍在**（只是宿主 delegation depth=0 挡着） |
| S4 | 链路纪律（只有女仆长对用户开口） | 纯文本 `CHAIN_HEAD`；桌面档改成 `SOLO_HEAD` 说"链路纪律不适用" | `text-blocks.js:33-36` vs `:37-51` | 文本；且桌面档明确不适用 |
| S5 | 三条分工判据 | `maid_split` 回 verdict 文本 | `division.js:69-87` | 全凭调用方填的四个输入；不调用就没有结论 |
| S6 | 派活必须写全（验收／写域／分支） | `shapeCheck` 只返回 ok/why | `deskassist.js:24-35`；`toolface.js:146-153` | `team_task_create` 不经过它 ⇒ **不拦**，只是"你问它它才答" |
| S7 | 缺验收标准不许派 | 同上（S6） | `deskassist.js:31` | 同上 |
| S8 | **台账**（一行一行追加、状态四态） | 工具只有 `maid_report／maid_ack／maid_handoff_status`（**只 TUI**）；桌面档**无写台账工具** | `assemble.js:467/588/631`（注册）、`ledger-core.js:39-51`（行格式）、`ledger-core.js:27-34`（状态词唯一真源） | 桌面侧只能手写；有 `npm run test:ledger`（`scripts/ledger-golden.mjs`）但**不进任何钩子**，靠人跑 |
| S9 | **交接卡**（五格＋P1/P2/P3 判据） | 纯技能文本 | `skills/maid-handoff/SKILL.md:10-21,48-54` | 无校验器；`maid_handoff_status` 只追加台账行，不查卡 |
| S10 | 判据／证据纪律（读数带命令） | 文本＋提交信息里必须有「判据：」行 | `text-blocks.js:20`（METHOD）、`commit-msg:9-13` | 钩子只查**有没有那一行**，不查内容真假 |
| S11 | 批次制"audit 有缺口不许 done" | 描述这么写，`finish()` **不调 audit** | 描述：`toolface-collab.js:176`；实现：`plan.js:127-136`（只查 tasks 状态，且不 throw，只置 `verifying`） | 与描述不符——缺口时只是状态变 `verifying`，调用方回 `ok=false` 但**阶段已经改名** |
| S12 | `maid_step` 状态三态 | 不合法值静默落成 `done` | `plan.js:83` | 写错也不报 |

## 3 状态面：任务板真实字段与流转

`team_task_*` 是**宿主的**工具（不在本插件里），字段与动作以本会话工具面声明为准：

- 字段：`id / subject / description / status / ownerName / blockedBy / writeScopes / ready / writeScopeWarnings / revision`。
- 状态四态：`pending｜in_progress｜completed｜deleted`。
- `team_task_update` 允许的 action：`claim｜release｜edit｜set_dependencies｜complete｜reopen｜reassign｜delete`。
- **没有 verdict／review／approve／request_changes 字段**；**没有"审查中"状态**。
- 唯一带"退回"语义的是 `reopen`（把 `completed` 拉回），它是**状态回退**，不是"改动请求"——没有"哪里不合格、要改什么"的载体。
- 插件侧唯一有"待验"语义的是 `plan.json` 的 `verifying`（`plan.js:132`），但它只在自己那份 `state/plan.json` 里，任务板看不见。

结论：**当前没有 Review 这个环节的落点**——既没有字段，也没有状态，也没有工具。

## 4 缺口与最小改动清单

### 4.1 纯加（不改现有语义，可直接做）

| # | 加什么 | 动哪 | 规模 | 说明 |
|---:|---|---|---|---|
| A1 | 技能件 `skills/maid-review/SKILL.md` | 新文件 | ~60 行 | Review 三步：看 diff → 复跑判据 → 给结论；Approve 与 Request changes 的措辞、落点、谁签 |
| A2 | 纯函数模块 `lib/modules/review.js` | 新文件 | ~50 行 | `reviewGate({verdict, notes, files, taskId})` → `{ok, why}`：`request_changes` 必须 ≥1 条 notes 且每条带 `文件:行`；`approve` 必须带判据读数行 |
| A3 | 工具 `maid_review` | `lib/toolface-collab.js` 加一个 registerTool | +45 行 | 入参 `taskId＋verdict＋notes`；**只写** `_logs/reviews-<date>.jsonl`，不碰任务板（纯加） |
| A4 | 工具 `maid_change_scope`（一 PR 一 diff 的读数面） | 同上 | +40 行 | 给一个 commit／工作区，输出「改了哪些文件、几行、落在哪个任务写域」；判断留给模型／长 |
| A5 | 注入段加一行"Review 通过才 complete" | `text-blocks.js` 加常量＋`division.renderSection` 追加一行（`division.js:95-103`） | +2 行 | **文本指纹会变** ⇒ 必须同步 `scripts/inject-snapshot.mjs --write` 基线，否则 fixed-checks `maid:inject` 红 |

### 4.2 改现有语义（⚠ 标红，要单独报大人）

| # | 改什么 | 动哪 | 语义变化 | 风险 |
|---:|---|---|---|---|
| B1 | **complete 前置 Review** | 只能包一层：新工具 `maid_complete` 调宿主 `team_task_update` 前先查 `reviews-*.jsonl`；或改 `plan.js finish()` 加 `reviewed` 检查 | "完工"从"自己说完了"变成"有人签过" | 现有流程会卡住；长格单干时没人签 ⇒ 必须给 `allowUnreviewed` 逃生阀 |
| B2 | **finish() 真查 audit 缺口** | `plan.js:127-136` | 现在"缺口→改状态为 verifying"，改成"缺口→throw 拒绝" | 与 `toolface-collab.js:176` 的描述对齐了，但会把以前能收口的批次卡住 |
| B3 | **pre-commit 拦"一提交混多任务"** | `.githooks/pre-commit` 加一条 | 提交粒度成为硬约束 | 需要读任务板／写域清单；六仓共用钩子，改动影响所有仓 |
| B4 | **桌面档补 strip（禁子代理／零提问）** | 把 `assemble.js:197-217/243-249` 两个 `system-prompt/assemble` 钩子搬到 `index.js` 的 DSH 分支 | 桌面档工具面也会摘 `subagent`／`ask_user_question` | 与既有"桌面保留提问"的产品口径冲突，必须先问大人 |

计数：**纯加 5 处（A1–A5，其中 A5 需同步注入基线）／改语义 4 处（B1–B4）**。

## 5 判据：怎么证明改完真生效

> 组件的最大的坑是"源件改了 ≠ 进程内已改"（`skills/maid-ledger/SKILL.md:34` 记着实证：10:38 改的描述，10:09 启动的格仍在用旧文）。所以每条都要**面证**，不能只拿源件当证据。

| # | 验什么 | 命令／动作 | 判据 |
|---:|---|---|---|
| J1 | 注入段改对了 | `node scripts/inject-snapshot.mjs --check` | exit 0；段文本指纹与基线逐字相同（A5 改完先 `--write` 再 `--check`） |
| J2 | 注入段**已生效** | 重启该格后 `maid_probe` 读本格 system prompt | 读得到新串；读不到＝未生效（源件不算） |
| J3 | Review 闸形状 | 桩调用 `reviewGate({verdict:'request_changes', notes:[]})` | 必须 `ok=false`（反证：带 `文件:行` 的 notes ⇒ ok=true） |
| J4 | `maid_review` 落痕 | 调一次 → 读 `_logs/reviews-<date>.jsonl` | 多一行，含 taskId／verdict／notes／ts |
| J5 | 一 PR 一 diff 读数面 | 造一个跨两个写域的假提交 → 跑 `maid_change_scope` | 输出里两个写域都点到名（若做 B3：pre-commit 应拒，单写域提交应过） |
| J6 | complete 前置 Review（若做 B1） | 未 review 的任务调 `maid_complete` | 拒，并在 `reviews` 或台账留一行；review 过后同调应成功 |
| J7 | 桌面档 strip（若做 B4） | 重启后看工具面／`list_agents` | `subagent` 不在工具面；反证：TUI 档同样不在（H2 本来就摘） |
| J8 | 现有硬闸没被改坏 | `node E:/Dev/DSH-Plugins/_shared/core/fixed-checks.mjs --list` 后跑 `--only=maid:inject` | 12 条清单不变；maid:inject 绿 |

## 6 没核

1. **宿主的 `spawn_teammate` 有没有上限**：插件侧没闸（S2）；宿主是否按 headcount 拦，我没读宿主实现，只看到它接受任意次调用 —— **未核**。
2. **`writeScopeWarnings` 由谁算、算什么**：只看得到它有值，没读宿主代码确认"重叠"的判定粒度（路径前缀？目录？）——**未核**。
3. **fixed-checks 里 `maid:*` 两件的实现细节**：只跑了 `--list` 拿到 12 条清单名（`maid:inject／maid:ledger／sister:*／ab:*` 等），没读它们各自断言什么 —— **未核**。
4. **TUI 档现役是否真在跑这几道闸**：本机没有 TUI 会话可读；`call-gate.js` 的注册条件是 `ctx.on('tools/execute')` 且 `IS_TUI` 分支内的死闸——真机日志没核 —— **未核**。
5. **`docs/` 下的 `ghp` 体系**（45 件）与本次结论的关系：只确认它存在（见 task-16 的清理），没逐件读 —— 本件不覆盖。
