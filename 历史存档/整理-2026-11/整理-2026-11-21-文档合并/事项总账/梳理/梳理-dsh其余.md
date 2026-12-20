# 梳理 · DSH 其余八插件分册

> 2026-11-02 只读梳理；范围 dsh-guards、dsh-inbox、dsh-stream、dsh-obs、dsh-everything、core-skills、maid-flow、liang-mode。
> 行号以现盘为准；文件路径省略前缀 E:/Dev/DSH-Plugins/。
> 口径：只写「它是什么、怎么转」，不重复检查清单里的问题。

## 一、组成图(文字)

```
DSH-Plugins/
├─ 拦截面  dsh-guards
│    tools/execute → [foreground → repo-guard → delete-guard → wait-agent → search-guard → commit-lint]
│    tools/execute → text-guard(写后验语法/回滚，单独一条钩子)
│    components/ 7 件；日志 _logs/dsh-guards.log
├─ 观测面  dsh-obs
│    tools/execute(旁路) + skills 服务快照 + 插件加载事件 → _logs/obs-*.jsonl
│    components/ obs-log、compaction-tune；共用 _shared/core/obs-writer.mjs
├─ 流面    dsh-stream
│    llm/stream(dedupe：改 options.messages) → llm/stream(text-clean：包输出流)
│    components/ dedupe、text-clean、text-clean-rules；共用 _shared/core/stream-hook.mjs
├─ 检索面  dsh-everything
│    dsh_find 工具 → es.exe(Everything 命令行) → count/lines
├─ 入站面  dsh-inbox
│    POST /mcp(JSON-RPC) → sessionController.prompt → 桌面会话
│    _logs/dsh-inbox/sends.jsonl + replies.jsonl；与 maid 的 peer 文件信箱并存
├─ 技能面  core-skills
│    ctx.get("skills").register(自家 10 件；maid 复用 registerSkillsFrom)
│    systemPrompt：6 段纪律(order -10/-9) + 路由表(-11) + skill/skill_load 工具
├─ 流程面  maid-flow
│    maid_flow 工具 + lib/cli.mjs → ~/.dsh/flow/<task>.json + .reviews.jsonl + current.json
└─ 模式面  liang-mode
     systemPrompt section(order -8) + HTTP /liang-mode/* + client dock
```

装配关系三条主线：

- 同一条 `tools/execute` 上挂着四家：maid 的 call-gate(call-gate.js:20)、guards 的前置链(index.js:109)、guards 的写后闸(components/text-guard.js:111)、obs 的观测钩子(obs-log.js:211)。desktop 档装载序是 maid(1229) → guards(1332) → obs(1339)，所以「谁包谁」由 profile 的 bundle 顺序定，不是各插件自己定。
- 两套「壳式组件」用了同一套共享骨架：dsh-stream 两件共用 `stream-hook.mjs`，dsh-obs 两件共用 `obs-writer.mjs`。
- 两处「技能/规则注入」共用折叠兜底 `_shared/fold-fallback.mjs`：core-skills 的路由段(index.js:237)与 liang-mode 的模式段(index.js:162)。

装载现状：desktop 的 bundles 里 6 件在位(guards 1332、obs 1339、everything 1346、core-skills 1351、stream 1257、inbox 1434)；maid-flow 与 liang-mode 两件在 profile 里 0 命中(在盘未装)。

## 二、逐件五段

### 1 dsh-guards

- **内容**：在工具真正执行前做六类判定——前台阻塞命令、危险 git/备份路径/提交信息、直删命令、BMPT 档的 wait_agent、非 dsh_find 的搜索、写盘路径与语法；只读 `exec.name/arguments`，不写业务状态，命中即 throw，日志写 `_logs/dsh-guards.log`(index.js:48-59)。
- **结构**：入口 `buildChain`(index.js:75-84) 按数组顺序 push 六个组件，`apply`(index.js:101-123) 过滤 enabled 后挂一条 `tools/execute`；text-guard 不在链里，单独在 `apply` 末尾 mount(index.js:121)，因为要在 `next()` 之后验语法并可回滚。每个组件拆成 `decide/check`(纯函数) + `mount`(装配)，测试直接打纯函数。
- **作用**：宿主工具面的第一道闸；与 maid 的 call-gate 同挂 `tools/execute`，两套规则各判各的；obs 的同事件钩子只观测不拦。可替换性高——单组件可用 config.enabled:false 或 env 关掉。
- **组成**：`lib/index.js` + 7 个组件(foreground、repo-guard、delete-guard、wait-agent-guard、search-guard、commit-lint、text-guard) + 8 个 test + `cordis.patch.yml`。
- **实现**：前台闸白名单 27 条(foreground.js:51-55)、参数级写动词/重定向/命令替换(index.js:59-63)、git 只读子命令集(:65-72)、`decideForegroundCommand`(:103)；仓库闸六条危险 git + 提交信息三段(repo-guard.js:17-36)；删除闸 DELETE_VERB + 回收站/临时目录豁免(delete-guard.js:34-45)；等待闸从 `exec.agent.session.header.agentPreset` 读档，默认只拦 bmpt(wait-agent-guard.js:13-29)；搜索闸按会话 key 记解锁，调过一次 dsh_find 即全放(search-guard.js:68-90，注意 index.js:96 的「拦两次第三次放」是旧说法)；提交体检按 staged 文件打分，阈值默认 0.8(commit-lint.js:124-141)；写后闸先分类路径(text-guard.js:107-121)，`next()` 后验语法、失败逐字节回滚(:124-127)。

### 2 dsh-inbox

- **内容**：本机 MCP over HTTP 入站口，把外部(QQ/AB)消息投进桌面端会话；对外三工具 `inbox_send/list/read`(index.js:156-186)；读写 `_logs/dsh-inbox/sends.jsonl`、`replies.jsonl`(inbox-store.js:23-25)。
- **结构**：`apply`(index.js:51) 依次做四段——盘→内存水合(:60-67)、会话解析(:74-107)、工具实现(:110-197)、JSON-RPC(:200-230)、HTTP server(:230-266)，最后订阅 `session/event` 收集助手回复(:269-280)。存储层、鉴权层各自成件。
- **作用**：跨进程投递通道；与 maid 的 peer 文件信箱职责重叠但实现不同(peer.js:11-17 自述 dsh-inbox 在 rc.2 拿不到会话，才另起文件信箱)；与 guards/obs 无直接耦合。
- **组成**：`lib/index.js`(287 行) + `inbox-store.js`(65) + `inbox-auth.js`(44) + 1 个 test + `cordis.patch.yml`。
- **实现**：端口默认 8799(index.js:58)；token 走 `resolveToken`(inbox-auth.js:23)；去重键 `sha256(session+mode+text)` 取前 24 位(store:28-30)；重启后从两份 jsonl 水合去重表与 50 条回执(:63-66)；投递先选会话(`pickSession` :94-107)再 `ctl.prompt`(:127)；`tools/list`/`tools/call` 两个方法(:207-208)；listen 失败只 warn(:259-266)，不改变插件自报状态。

### 3 dsh-stream

- **内容**：宿主 `llm/stream` 上两条钩子——dedupe 改 `options.messages`(去重、剥 DSML 泄漏)，text-clean 包输出流(清洗文本、推理段去重、围栏保护)。
- **结构**：`apply`(index.js:35-47) 先 `mountDedupe` 再 `mountTextClean`，顺序固定为「先改 messages 再建流」(index.js:19-25)；两组件都走 `installStreamHook`(stream-hook.mjs:22) 读开关、判挂点，再 `registerStream`(:36) 挂 `llm/stream`。
- **作用**：模型 I/O 面的清洗层；只碰 messages 与 text-delta，不碰工具面；与 dsh-obs 的「工具面观测」互补，互不调用。
- **组成**：`lib/index.js` + `components/dedupe.js` + `text-clean.js` + `text-clean-rules.js` + `scripts/selfcheck.mjs`。
- **实现**：dedupe 以 `fpOf`(dedupe.js:27) 算消息指纹去重，`stripLeakedDsml`(:88) 清被当正文发出去的调用标记，整条清空时留一行注记而不是整条丢(:115-122)；text-clean 的 wrap 返回 async generator(:117)，缓冲未闭合行，围栏内不折行(:124、:138)；文本归一规则在 text-clean-rules.js:86 的 `cleanLine`。

### 4 dsh-obs

- **内容**：观测件。记插件加载、技能目录快照、技能取用、工具调用/结果；另有一个压实参数组件 compaction-tune(默认关)。
- **结构**：`apply`(index.js:32-38) 挂 `mountObsLog` 与 `mountCompactionTune`；obs-log 先写 plugin-load(:78-87)，再轮询等 skills 服务就绪(:92-103)，随后包 `skills.list/get`、挂 `tools/execute`(:209-231)。
- **作用**：旁路观测，任何写失败都不许影响宿主；与 guards 同挂 `tools/execute`，只记录不拦截；与 core-skills 通过技能表耦合(快照其目录)。
- **组成**：`lib/index.js`(40) + `components/obs-log.js` + `components/compaction-tune.js`；日志落 `_logs`(obs-log.js:43)；共用 `_shared/core/obs-writer.mjs`(:30)。
- **实现**：`makeJsonlWriter` 按日分片(obs-log.js:74)；技能轮询间隔 50ms(:47)；自调用抑制 `SELF`(:45、:98、:212)；工具面只记 argKeys 不记值(:216)；compaction-tune 读 `~/.lane-tui/compaction-tune.json`(:46)，因宿主不 provide compaction 服务而默认关(index.js:34-37)。

### 5 dsh-everything

- **内容**：注册 `dsh_find` 工具，用 Everything 命令行 `es.exe` 检索本机文件；只读，回 `count/lines/note` 三类读数。
- **结构**：入口 `apply`(index.js:273) 先解析 `defineTool`、找 es、注册工具(:332-366)；中间是一组纯函数：`buildArgs`(:221)、`renderRows`(:256)、`decode`(:173)、`runEs`(:90)、`runEsWithRevive`(:141)。
- **作用**：检索面唯一入口；被 guards 的 search-guard 指为「唯一允许的搜索工具」；与 AB 侧 `astr-tools/tools_files.py` 是同一 es 口径的两份实现(那边路径是 D:\Everything，这边候选三条含 D:\Everything)。
- **组成**：`lib/index.js`(367) + `_probe.mjs` + `cordis.patch.yml`；无子组件。
- **实现**：es 路径优先级 env → config → 三个候选(index.js:77-87)；参数走数组不过 shell(:90-92)；超时 16s(:49)；IPC not found 时自拉 Everything 并 12×250ms 重试(:141-158)；stderr 非空一律判失败而不是空结果(:101-107)；编码 UTF-8 失败再试 GBK(:162-170)；`renderRows` 非 JSON 回 count=-1(:256-264)，工具层把它映射成 `count=limit` 的「满页」(:342-345)。

### 6 core-skills

- **内容**：三件事——扫 `<dir>/<技能>/SKILL.md` 注册进宿主技能表；注 6 段纪律(规则/编码/SOP 等)与折叠兜底；生成技能路由表并注册 `skill`/`skill_load` 两工具。
- **结构**：`apply`(index.js:334-341) 四步串行：`registerSkillsFrom`(自家 skills) → `registerSkillTools` → `applyRulesOnly` → `applyRouter`；注册函数(:69-125) 扫目录、解析 front matter、逐件 register；路由段走 `systemPrompt.section` order -11(:219-251)。
- **作用**：技能与规则的真源；maid 直接 import `registerSkillsFrom` 注册自家 10 件(assemble.js:40、:77)，所以全生态只有一套注册逻辑；与 liang-mode 共用 fold-fallback。
- **组成**：`lib/index.js`(341) + `skills/` 10 件 + `cordis.patch.yml`；依赖 `_shared/core/inject-sections.mjs`、`_shared/fold-fallback.mjs`。
- **实现**：`SKILL_ROOTS` 两根——自家与 maid(index.js:165-170)，第三根 rea-dsh 已删(:168-169)；`enumerateSkills` 只数目录(:174-193)，`buildPointer` 用目录名生成清单(:196)；`parseSkillFile` 解 YAML front matter(:45-52)，缺 SKILL.md/空正文/缺描述分别计数跳过(:86-123)；order 三档 `ROUTER -11 / RULES -10 / SOP -9`(:39-43)；`skill` 工具列举与查路径(:277-304)，`skill_load` 读正文并截断 400 行(:307-332)。

### 7 maid-flow

- **内容**：本机版 Issue+Review 记录：`open` 建流(验收、写作用域、reviewer 必填)、`review` 裁决(approve/changes_requested，退回必须带 文件:行号)、`status/card` 读；工具面只有 `maid_flow` 一件(index.js:35-73)，另有 CLI(cli.mjs)。
- **结构**：`apply`(:78) → `registerFlowTools`(:29)；数据层在 store.mjs——一条任务一个 JSON，裁决追加 `.reviews.jsonl`，`current.json` 记当前指针(store.mjs:14-38)；作用域比对在 scopes.mjs，提交信息与 precommit 是两个 CLI 辅助件。
- **作用**：流程真源之一，但**不碰任务板**(store.mjs:4 明写)，与 team_task_* 并存，同一 task-N 在两个系统里各有一份状态；与 maid-agent-team 的 review/ledger 不是同一件。
- **组成**：`lib/index.js` + `store.mjs` + `cli.mjs` + `scopes.mjs` + `commitmsg.mjs` + `precommit.mjs` + 两个测试 + `scripts/install-hooks.mjs`。
- **实现**：task id 必须 `task-<数字>`(store.mjs:19-20)；状态机 `open → in_review`(:49)，`review approve → approved`、`changes_requested → changes_requested 且 round+1`(:72-73)；退回意见逐条验 `:数字`(:64-66)；reviewer 必填、写审分离(:45、:61-63)；`status` 汇总 review 条数与 commit 列表(:88-96)。

### 8 liang-mode

- **内容**：按北京时间切两档回复风格：峰段 09:00-12:00、14:00-18:00 极简，其余正常；08:50-09:00、13:50-14:00 为提醒窗。支持 auto/feng/gu 手动锁定并持久化，HTTP 暴露状态与切换，client 在输入框下方显示模式条。
- **结构**：server 侧 `module.exports`(index.js:125) 是 CommonJS(其余七件多为 ESM)；`apply`(:128) 依次 loadOverride → snapshot(:131-144) → `provide('liangMode')`(:147) → `systemPrompt.section` order -8(:152-156) → fold-fallback(:162-174) → webServer 路由(:179-208)。client 侧是 `window.__ModuleLoader__.load`(client.js:24) 的 UI 件。
- **作用**：模式/人设注入面；order -8 保证恒在 persona 之前(index.js:149-155)；与 sister-mode 在人设表达上可能重叠；当前两个 profile 都没装，只有盘上实现。
- **组成**：`lib/index.js`(269) + `lib/client.js`(228) + `cordis.patch.yml` + `lib/assets/`。
- **实现**：北京时间用 UTC+8 直接偏移(:62-71)；窗口是分钟区间数组 `FENG_WINDOWS/WARN_WINDOWS`(:52-53)，`classify` 判档与提醒(:73-78)；规则文本常量 `RULES`(:36-43)；override 落 `~/.dsh/liang-mode.json`(:56)，对话打点落 `liang-mode-sessions.jsonl`(:58)；HTTP 三条路由 state/override/conversation-start(:187-208)，切换后 `ctx.emit('system-prompt/change')`(:205)。

## 三、一句话总览

拦、观、洗、找、收、记技能、记流程、记模式——八件里 guards 与 maid 的 call-gate 同层，inbox 与 maid 的 peer 同职，core-skills 是技能唯一入口，maid-flow 与任务板是两套账；stream/obs/everything 是三件单一职责件。
