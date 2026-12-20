# 架构测绘 · DSH 侧（十插件）

> 2026-11-02 01:2x 生成；只统计 lib/ 下 .js/.mjs；依赖＝相对导入的兄弟件

| 插件 | 件 | 行数 | 职责 | 依赖 |
| --- | --- | --- | --- | --- |
| core-skills-dsh | index.js | 341 | ①把 <dir>/<技能>/SKILL.md 注册进宿主技能表(DSH 不做技能目录自动发现，必须显式 register)； | - |
| dsh-everything | index.js | 367 | dsh-everything —— 本机文件检索工具(Everything 的 es.exe，只读) | - |
| dsh-guards | index.js | 123 | dsh-guards —— 拦截链(合成件：fuck-long-timeouts + repo-guard-dsh，2026-10-27) | - |
| dsh-inbox | index.js | 287 | dsh-inbox —— 外部入站口(MCP over HTTP) | inbox-store.js, inbox-auth.js |
| dsh-inbox | inbox-store.js | 65 | dsh-inbox 的落盘面(数据根与两份 jsonl：sends/replies，读写与去重键、回复环)。 | - |
| dsh-inbox | inbox-auth.js | 44 | dsh-inbox 的鉴权面(token 解析与定长比较)。 | - |
| dsh-obs | index.js | 40 | dsh-obs —— 合成观测件：**单入口挂多组件**(形状照 dsh-ops 的 mount* 模式)。 | components/obs-log.js, components/compaction-tune.js |
| dsh-stream | index.js | 49 | dsh-stream —— 一个条目、一份开关、一套日志的壳，里面两个**不合并业务**的组件 | components/dedupe.js, components/text-clean.js |
| liang-mode-dsh | index.js | 269 | 'use strict'; | - |
| liang-mode-dsh | client.js | 228 | 'use strict'; | - |
| maid-agent-team-dsh | assemble.js | 615 | assemble.js —— TUI 档装配与 maid_probe/effort/report/ack/handoff_status 四工 | modules/dispatch.js, modules/relay.js, relay-source.js, hatch-gate.js, tool-strip.js, text-blocks.js, chain.js, transcript.js, ledger-core.js, notice.js, ./../core-skills-dsh/lib/index.js, define-tool.js, tool-spec.js, effort.js |
| maid-agent-team-dsh | index.js | 376 | maid-agent-team-dsh —— 组件化入口（调用记录带目标与参数） | text-blocks.js, log.js, hatch-gate.js, modules/gate.js, modules/dispatch.js, modules/relay.js, modules/audit.js, modules/budget.js, modules/procedure.js, modules/anchors.js, modules/gitx.js, modules/division.js, modules/host.js, modules/deskassist.js, modules/peer.js, modules/plan.js, toolface.js, session-wire.js, paths.js, anchored-store.js, assemble.js |
| maid-agent-team-dsh | call-gate.js | 298 | tools/execute 钩子本体(叫格死闸/零提问摘 ask/禁子代理/工序闸 P1-P12/改件留痕/调用日志)。 | modules/anchors.js, modules/gitx.js |
| maid-agent-team-dsh | ledger-core.js | 212 | 台账行格式化/解析、待办筛选、互告成对审计、锚重算(sha16)、台账目录与路径、旧域一次性迁移、追加/读取。 | - |
| maid-agent-team-dsh | notice.js | 193 | lane-msg 载荷/argv 构造、三档开关(laneMsg/fallback/preflight)、通知正文收口、pushNotice | transcript.js, modules/dispatch.js |
| maid-agent-team-dsh | toolface.js | 190 | maid_git/maid_target/maid_board/maid_assign/同僚信箱三件/批次制五件的注册； | modules/gitx.js, modules/host.js, modules/deskassist.js, toolface-collab.js, tool-spec.js |
| maid-agent-team-dsh | toolface-collab.js | 188 | 协作类工具注册(同僚信箱三件 + 批次制五件)。 | modules/peer.js, modules/plan.js, tool-spec.js |
| maid-agent-team-dsh | transcript.js | 154 | 递归收 session.v4.jsonl.zstd、标题→uuid、pane→会话前缀(wezterm cli list)、zstd 解压、 | - |
| maid-agent-team-dsh | tool-strip.js | 133 | 两把纯函数——stripAskTool 摘 ask_user_question（零提问），stripSubagentTools 摘子代理类。 | - |
| maid-agent-team-dsh | chain.js | 124 | pane 序→链规(chainRuleOf)、支援格起点、paneId→职分(roleOfPane/paneLabelOf)、档位目标(ef | relay-source.js, ledger-core.js, text-blocks.js |
| maid-agent-team-dsh | effort.js | 95 | effort.js —— 屏读与「思考强度」偏好(pane → 档位)，**只读**、不写任何状态。 | transcript.js |
| maid-agent-team-dsh | text-blocks.js | 72 | 产出两段常驻注入文本——HINT(指路段，尾部拼 METHOD 的修改体系索引)与 HEAD_CHECK(女仆长上岗首检)。 | - |
| maid-agent-team-dsh | log.js | 63 | 载入与运行日志(组件化 v0.3.0)。 | - |
| maid-agent-team-dsh | hatch-gate.js | 45 | hatch-gate.js —— 叫女仆·硬性死闸(2026-10-27 自 legacy.js 切出 · task-61 第 1 批) | - |
| maid-agent-team-dsh | relay-source.js | 43 | relay-source.js —— 投递者位置(2026-10-02 副本新增) | - |
| maid-agent-team-dsh | define-tool.js | 39 | define-tool.js —— 宿主工具工厂 `defineTool` 的三级解析(包名 → 绝对路径 → 直传定义)。 | - |
| maid-agent-team-dsh | anchored-store.js | 32 | P6 锚清单的落盘(按 pane 分文件 anchors-<pane>.json，保留末 200 条)。 | - |
| maid-agent-team-dsh | tool-spec.js | 28 | toolSpec(name, description, parameters, props, render, execute, presen | - |
| maid-agent-team-dsh | paths.js | 21 | 本插件的路径口径(插件根、运行数据根、工具目录、门禁作用域目录)。 | - |
| maid-agent-team-dsh | session-wire.js | 21 | 叫格死闸、零提问(agent 平面摘 ask_user_question)、禁子代理摘除、工具调用钩子(tools/execute)四处 c | call-gate.js |
| maid-flow-dsh | store.mjs | 97 | 任务流记录(本机版 Issue＋Review 状态)。一条任务一个 JSON，裁决追加 jsonl。 | - |
| maid-flow-dsh | cli.mjs | 81 | maid-flow 命令行——open / review / card / status / current。 | store.mjs, scopes.mjs |
| maid-flow-dsh | index.js | 80 | maid-flow-dsh 的插件入口与工具面——把 open／review／card／status 四件事注册成 maid_flow 工具 | store.mjs |
| maid-flow-dsh | precommit.mjs | 52 | git pre-commit 钩子的实现——拦「改了声明作用域之外的文件」。 | store.mjs, scopes.mjs |
| maid-flow-dsh | scopes.mjs | 48 | 写作用域的归一与重叠判定(纯函数，无 IO)。GitHub「Branch 隔离」在本机的等价物。 | - |
| maid-flow-dsh | index.test.mjs | 33 | maid-flow 插件入口自测——桩 ctx 跑 apply，数注册名并逐个动作实跑 | - |
| maid-flow-dsh | store.test.mjs | 30 | 任务流状态机的回归用例(空判据/空作用域/退回缺行号/正常两态流转)。 | - |
| maid-flow-dsh | commitmsg.mjs | 23 | git commit-msg 钩子——强制 ①首行 type(scope): 摘要 ②正文有「判据：」行。 | - |
| maid-flow-dsh | scopes.test.mjs | 21 | 写作用域归一与重叠判定的回归用例(大小写/反斜杠/前缀边界/超出范围分堆)。 | scopes.mjs |
| sister-mode-dsh | index.js | 552 | sister-mode-dsh — 姐妹人设插件(服务端)。 | persona.js, ./../_shared/core/dsh-paths.mjs, ./../_shared/core/obs-writer.mjs, naming.js |
| sister-mode-dsh | naming.js | 168 | 按窗格序定职分/抽名号/配色层。**不是纯函数层**：读 env(DSH_HOME/WEZTERM_*) | ./../_shared/core/dsh-paths.mjs |
| sister-mode-dsh | persona.js | 109 | persona.js — **女仆注入文本**(文本真源＝`docs/sisters-persona.md`；本件为运行时副本)。 | ./../maid-agent-team-dsh/lib/text-blocks.js |

合计 42 件 / 6049 行
