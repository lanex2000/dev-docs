# 总账 · DSH侧(10件插件 ＋ _shared库，共11项)｜2026-10-30
> 口径：只读`E:/Dev/DSH-Plugins/`与`~/.dsh/profiles/`；「实/壳」按**行为级**判——有没有改prompt、拦工具、落盘、注册工具/技能。证据三路：源码行号、`_logs/obs-20261030.jsonl`的plugin-load/skill-register、各件自己的日志。

## 一、结论先说
- **实(8件)**：core-skills-dsh、dsh-everything、dsh-guards、dsh-inbox。dsh-obs(仅obs-log组件)、dsh-stream、maid-agent-team-dsh、sister-mode-dsh。
- **桌面端口径**：8实 ＋ 1半(maid-flow：钩子真、插件面无)。另1壳(liang-mode：桌面未装、今日0加载)＝10件全交代；TUI口径下liang-mode也算实(9实)。
- **半实(1件)**：maid-flow-dsh——**没有插件面**。(无cordis.patch.yml、无lib/index.js、任何profile都不装)。但`.githooks/`里的钩子真在跑，属「提交时生效、运行时不存在」。
- **壳(1件)**：liang-mode-dsh。桌面端没装(desktop/web/headless的package.json均无此件)。今日obs里plugin-load **0条**；它只在lane-tui档有用。
- **组件级死件(1处)**：dsh-obs的compaction-tune。patch自己写「装了也空转 ⇒ 默认关」(cordis.patch.yml:8-11)。
- **_shared**：库，非插件(无入口index.js、无patch、不在profiles)，被29处import；不进「件」的计数。

## 二、边界：maid-agent-team vs maid-flow(结论)
- **一句话**：maid-agent-team是「每轮运行时的嘴和账」(注入 + 工具面 + 调用记录)。maid-flow是「git提交时的闸」(钩子 + CLI)。一个在DSH进程里，一个在shell里，**两套入口、零代码引用**(互grep 0命中)。
- **证据**：前者`lib/index.js:88` inject `['systemPrompt','tools']`、`:194/:202`注入段、`:238`注册工具，obs今日plugin-load ×4、`_logs/maid-agent-team-dsh/logs/load-20261030.log:1-6`记装配；后者无patch、package.json只有`bin: maid-flow`，靠`git config core.hooksPath=.githooks`(实测 .githooks)＋ `.githooks/pre-commit:84-88`、`commit-msg:2-4`生效。
- **重叠只在概念**：两边各有「写作用域」与「裁决」——maid-agent-team用任务台账 + `maid_review`工具；maid-flow用`~/.dsh/flow/<task>.json` + `maid-flow review`。这不是边界模糊，是**双轨**；建议：任务与裁决以maid-agent-team为唯一真源。maid-flow只留pre-commit越界检查 + commit-msg格式，别再长第二套台账。

## 三、逐件(六项固定)
### 1. core-skills-dsh(实)
- 定位：E:/Dev/DSH-Plugins/core-skills-dsh。入口lib/index.js:57(inject systemPrompt)。desktop/lane-tui/web/headless/default全装
- 结构：单件：skills/ 10个SKILL.md。6段规则注入。技能路由表；依赖node fs/path与 _shared规则文本
- 实际作用：每轮把10个技能注册进宿主技能表(今日skill-register 40次)。再把6段纪律(lane-rules:hint:146)和技能路由表(skill-router:map:221)一起写进system prompt，直接决定agent每轮看到哪些规矩与技能目录
- 效果证据：_logs/obs-20261030.jsonl。plugin-load core-skills-dsh×2、skill-register×40。skill-catalog×2；lib/index.js:99 registry.register、:138 ctx.systemPrompt.section
- 已知问题：10-29前漏声明inject，整件activate失败(注释 :9-10)；6段规则在 _shared/core/rules还有一份，只靠check-rules.mjs比对，不是单一真源
- 不足与建议：启动时直接从 _shared/core/rules读文本(删双份)；把check-rules挂进fixed-checks/pre-commit常跑
### 2. dsh-everything(实)
- 定位：E:/Dev/DSH-Plugins/dsh-everything。入口lib/index.js:215(apply)。desktop/lane-tui装，web/headless无
- 结构：单件：注册工具`dsh_find`，底层调Everything的es.exe；defineTool三级解析(包名→绝对路径→直传)
- 实际作用：给agent一个毫秒级按名检索盘面的工具(替代逐目录walk)；工具名与AB侧find_files同口径
- 效果证据：lib/index.js:230 ctx.tools.register；obs今日plugin-load ×2；本会话dsh_find真调用过(返回ok/count)
- 已知问题：强依赖Everything在跑＋es.exe路径；缺es时工具调用报es-missing(:254)而不是空结果；es输出编码随区域变，需两级解码(:7)
- 不足与建议：把config.esPath写死进desktop patch(现在靠默认/环境变量)；缺es时降级到rg/fd兜底(README已提，未实现)
### 3. dsh-guards(实)
- 定位：E:/Dev/DSH-Plugins/dsh-guards。入口lib/index.js:73(apply)。desktop/web/lane-tui装
- 结构：合成件：components/foreground.js(前台禁令)。components/repo-guard.js(仓库守卫)。共用一个tools/execute handler链(:81)
- 实际作用：改变**工具可执行面**：pwsh/ops_bash不带run_in_background直接抛错；危险git写被拦
- 效果证据：_logs/fg-ban.log。2026-10-30T02:03:06 BLOCK tool=pwsh/BLOCK ops_bash；_logs/dsh-guards.log：04:34 [foreground] BLOCK ops_bash；本会话「[后台闸] ops_bash不许前台执行」即它
- 已知问题：禁得死：短命令也被迫起job、收输出再受15s上限(今天实测9个 >15s收不回)；repo-guard与AB/core侧检查有重叠口径
- 不足与建议：给foreground放行 ≤10s短命令(env白名单)；repo-guard与core的同类检查合并成一份
### 4. dsh-inbox(实)
- 定位：E:/Dev/DSH-Plugins/dsh-inbox。入口lib/index.js:51(apply)。**仅desktop**(web/lane-tui/headless无)
- 结构：index.js。inbox-auth.js(token)＋ inbox-store.js；起本地HTTP MCP(127.0.0.1:8799，desktop cordis.yml:54)。把外部消息投进sessionController.prompt
- 实际作用：QQ/AB侧能往桌面端**正在跑的会话**投消息并取回复——桌面端唯一的外部入站口
- 效果证据：_logs/dsh-inbox/replies.jsonl今日有真实回复记录(含完整长回复)；obs plugin-load ×2；desktop cordis.yml:54/1357 port:8799
- 已知问题：只在desktop档装，别的面外部投递不了；docs/鉴权方案.md:7还写着「无token、无来源校验、无速率限制」。而代码已有inbox-auth.js token校验——**文档与实现不一致**；权限模型仍只有单token
- 不足与建议：给web档也装一份(或README明确「仅桌面」)；把端口/token从默认值抬成显式配置项并在启动日志里打出来
### 5. dsh-obs(半实：obs-log真、compaction-tune死)
- 定位：E:/Dev/DSH-Plugins/dsh-obs。入口lib/index.js:31(apply两组件)。desktop/web/headless/lane-tui装
- 结构：合成件：components/obs-log.js：钩internal/plugin、tools/execute、技能注册。components/compaction-tune.js(默认关)
- 实际作用：obs-log给整机写观测JSONL：谁加载、每轮工具调用/耗时/成败——今天所有「插件到底在不在」的判据都出自它
- 效果证据：_logs/obs-20261030.jsonl 18,456行。tool-call 8,105、tool-done 8,102。plugin-load 2,195、skill-register 40；obs-log.js:180/209两处ctx.on
- 已知问题：compaction-tune是死件(patch:8-11自述空转，默认false)；obs膨胀快(obs-20261007.jsonl 2.6MB/日)
- 不足与建议：删compaction-tune或改成能拿到compaction-basic的config；obs加「按天/按件」轮转上限(现在靠外部prune)
### 6. dsh-stream(实)
- 定位：E:/Dev/DSH-Plugins/dsh-stream。入口lib/index.js:35(apply)。desktop/lane-tui/web装
- 结构：壳 + 两不合并组件：components/dedupe.js(改options.messages)。components/text-clean.js(包输出流)，共用 _shared/core/stream-hook.mjs
- 实际作用：直接改模型输出到手的样子：dedupe去重复上下文；text-clean做确定性归一(中英空格、全角→半角、零宽)——本会话正文的排版即它
- 效果证据：lib/index.js:41-43启动打「已挂dedupe/text-clean」；:45未挂时warn原因(task-56才补)
- 已知问题：text-clean缺宿主能力时只warn不挂(:45)，静默降级；两组件共一条目，关一半要改config
- 不足与建议：把text-clean未挂升级为启动硬失败或体检红项；给text-clean加7条既有用例的selfcheck(scripts/selfcheck.mjs已有，挂CI)
### 7. liang-mode-dsh(桌面端＝壳；仅lane-tui实)
- 定位：E:/Dev/DSH-Plugins/liang-mode-dsh。入口lib/index.js:152(systemPrompt.section)。:181(webServer)、client.js:218(UI slot)。**desktop/web/headless均未装**
- 结构：server：按北京时间判「极简/正常」并注入模式段；client：设置页开关；状态落 ~/.dsh/liang-mode.json
- 实际作用：在lane-tui档每轮注入梁模式段、限制回答长度；**桌面端这条路径不存在**(本会话没有任何liang注入)
- 效果证据：desktop package.json无liang-mode；obs今日plugin-load里liang-mode-dsh = 0条
- 已知问题：桌面端不生效；时段规则写死在代码(09-12/14-18)，改班次要改码
- 不足与建议：要么给desktop装上，要么在README顶行写「仅lane-tui」；时段表挪到config(别写死)
### 8. maid-agent-team-dsh(实)
- 定位：E:/Dev/DSH-Plugins/maid-agent-team-dsh。入口lib/index.js(375行)apply。inject systemPrompt+tools(:88)。desktop/web/lane-tui/headless/default装
- 结构：五组件gate/dispatch/relay/audit/procedure。assemble.js(42KB)/call-gate.js(22KB)。toolface。10个maid-* 技能。logs/load-*.log
- 实际作用：给会话注入链路纪律/职分段(:194/:202)，注册maid_* 工具面(派活、看板、review闸、台账)。并在tools/execute上记每次调用——桌面端「女仆团」的骨架
- 效果证据：_logs/maid-agent-team-dsh/logs/load-20261030.log:1-6。组件装配、tools/execute已挂；obs plugin-load ×4；本会话maid_* 工具全部可用
- 已知问题：体积大(assemble 42KB、call-gate 22KB)；目录留index.js.bak(21KB)、text-blocks.js.bak(10KB)；曾因写ctx属性致装配中止(注释 :14-15)
- 不足与建议：删两个 .bak；把call-gate与gate的职责分界写进README一节；工具面按需懒加载(现在一次全注册)
### 9. maid-flow-dsh(半实：无插件面，git钩子真跑)
- 定位：E:/Dev/DSH-Plugins/maid-flow-dsh。**不是cordis插件**：无cordis.patch.yml、无lib/index.js、任何profile都不装；形态＝CLI(bin maid-flow→lib/cli.mjs)＋git钩子(scripts/install-hooks.mjs)
- 结构：store/scopes/commitmsg/precommit/cli五个mjs；数据 ~/.dsh/flow/<task>.json
- 实际作用：只在**提交时**生效：pre-commit查写作用域越界、commit-msg查信息格式；CLI提供任务流/裁决/改动卡。agent每轮运行时它不参与
- 效果证据：git config core.hooksPath=.githooks(实测)；.githooks/pre-commit:84-88活的node调用、commit-msg:2-4同样；README头自述「暂未做成cordis插件面」；obs plugin-load 0条
- 已知问题：**install-hooks写的marker块在pre-commit里落在exit 0之后。(:90 exit / :91-94 marker)⇒ 永不执行**；现在真跑的是84-88手写块，两套并存
- 不足与建议：marker块插到exit 0之前(或删手写块)只留一条路径；hooks才真幂等
### 10. sister-mode-dsh(实)
- 定位：E:/Dev/DSH-Plugins/sister-mode-dsh。入口lib/index.js:349(apply)。inject systemPrompt(:347)、assemble钩子 :467。desktop/lane-tui/web装
- 结构：index.js(28KB)。persona.js/naming.js；人设文本内嵌(与docs/sisters-persona.md同步)
- 实际作用：每轮往system prompt注入姐妹人设＋名号色层＋语气/纪律段(本会话开头整段「你是女仆团一员…」即它)。并按pane分配名号与颜色
- 效果证据：obs plugin-load ×2；lib/index.js:467 system-prompt/assemble；本会话注入段可见；scripts/verify-sister-persona.mjs做一致性校验
- 已知问题：人设双份(docs与index.js内嵌副本)，靠脚本比对；文案长，占prompt预算
- 不足与建议：内嵌副本改成启动时读docs(单源)；verify脚本挂pre-commit；长段按runtimeTier再分档
### 11. _shared(库，非插件)
- 定位：E:/Dev/DSH-Plugins/_shared。无lib/index.js、无cordis.patch.yml、不在任何profile；package.json名dsh-plugins-shared-tools
- 结构：core/*.mjs。fixed-checks、inject-sections、obs-writer。stream-hook、post-restart-check。rules/。fold-fallback
- 实际作用：被29处import：规则注入、固定检查、obs写盘、stream hook、重启后检查；运行时由各插件引用，自身不注册任何钩子
- 效果证据：grep `_shared`命中29处；_logs/obs-*.jsonl由core/obs-writer.mjs写；core/rules/*.md被core-skills与dev-workflow引用
- 已知问题：无版本/发布面(private包靠link)；规则文本与core-skills注入双份(同上)
- 不足与建议：升级为规则单一真源并让core-skills启动读取；fixed-checks挂进pre-commit，一次跑全

## 四、profile启用矩阵(package.json bundles)
| profile | 装了本目录的哪几件 |
| --- | --- |
| desktop | core-skills、everything、guards、inbox、obs、stream。maid-agent-team、sister-mode(8) |
| lane-tui | core-skills、everything、guards、obs、stream。liang-mode、maid-agent-team、sister-mode(8) |
| web | core-skills、guards、obs、stream。maid-agent-team、sister-mode(6) |
| headless | core-skills、obs、maid-agent-team(3) |
| default | core-skills、maid-agent-team(2) |
| 全档未装 | maid-flow(非插件)；liang-mode仅lane-tui；inbox仅desktop |