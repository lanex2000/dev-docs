# CherryHQ开源贡献记忆

> 状态:现行｜最后核对:2026-11-21｜口径来源:2026-08-12 外置档案

> **本文件是Agent长期记忆(FACT.md)开源贡献区的外置档案(2026-08-12拆出)。**
> 仓库结构/SDK语义/PR规范细节/CI体系/PR与issue状态表/协作历程全量在这里;
> FACT只留索引与核心红线。**PR/issue状态变更时,优先同步到这里。**
> 配套:`CherryStudio官方开发者学习笔记.md`(学官方风格的独立任务,同目录)。

> 已过期(2026-11-21):本节源码路径 `E:\Dev\Projects\cherry-studio` 已于 2026-10-11 清理，仓不在；正文保留作追溯。

## 一、仓库结构

- 源码路径:`E:\Dev\Projects\cherry-studio`(10-11已清,仓不在);主分支 `main`;`upstream`(CherryHQ) / `origin`(lanex2000 fork);Monorepo(pnpm workspaces)
- **版本:本地安装版v2.0.3(2026-08-10装,Electron 41.8.0)→2.0.13(09-11核,R2-C2)→2.0.14(09-11晚)→升级候选2.1.0(09-22 R5核)**;main已推进到v2.0.3之后大量commit
- **本地数据面（R2-C2核对，2026-09-11；"R2核对"旁注）**：
  - 安装`D:\Cherry Studio\`（注册表DisplayVersion=2.0.13；version.log末行2026-09-09T18:00Z）；体量1,342,030,151字节/1012文件；核查时未运行
  - **双库并存——"双库备份已删"旧记核实不成立（纠正）**：旧库`C:\Users\LANE\AppData\Roaming\CherryStudio\cherrystudio.sqlite`（15,323,136字节，内容停写08-08）**仍在**；活动库=`...\Roaming\CherryStudio\Data\cherrystudio.sqlite`（142,295,040字节，09-10 21:59）
  - 数据根=`C:\Users\LANE\AppData\Roaming\CherryStudio\Data\`（含agents.db、Memory\memories.db、Skills、Files、Agents）；`D:\Cherry Studio\Data`不存在；`C:\Users\LANE\.cherrystudio`＝旧工具链目录**2.65GB**（trace 2.33GB，非数据库）
  - 更新器缓存≈**596MB**残留（`AppData\Local\cherrystudio-updater`：pending\2.0.9安装包08-25旧于已装版＋installer.exe 09-09）；09-10 19:25~21:25自动更新检查连续失败`ERR_UPDATER_INVALID_UPDATE_INFO`（latest-cn.yml解析失败，退避3600s）
  - **旧模型名3条仍启用**：`user_model`(provider=deepseek)中`deepseek-v4-flash`/`deepseek-v4-pro`/`deepseek-v4-flash-vision-exp`仍enabled；新名`deepseek-flash`已就位——宜应用内隐藏/停用，**不建议手改库**
  - **MCP 2项**：本地视觉MiniCPM-V 4.5（Vision-Mcp）＋本地画图wai17（SDXL）；均stdio、active=1、command与server.py路径存在、env/headers空；agent↔server引用共4条（DeepSeek、DeepSeek娘各2），assistant_mcp_server=0
  - 引用已收敛新名：主库7个agent/4个assistant全引`deepseek::deepseek-flash`；agents.db 2个agent为`deepseek:deepseek-flash`（单冒号，待复核）
  - 空间型清理候选合计≈3.2GB（更新器596MB＋`.cherrystudio` 2.65GB）；历史残留软删除行（Cherry Claw、Cherry Assistant等）与应用内不可见即可
  - **09-22 R5实测更正：旧库已随E7处置（路径不存在）；更新器缓存与`.cherrystudio`（trace等）已随09-11晚清理批处置（bin保留）；安装版2.0.14、升级候选2.1.0；旧模型名3条仍enabled（宜应用内隐藏）；fork领先上游1提交`3ea5fa603b`、origin远端止于08-08。**
- **auto-compact代码线(已闭环)**:#16401(7-03生成管线+finalizeMeta校验upstream.ts:403,`>` 应为 `>=`)→ #17737(404,8-04单参数min(cw,1M))→ #18137(vaayne,8-10双参数,三处缺陷=#18318根因)→ v2.0.3含 #18137 → **#18338(DeJeune消费方全链路修复)✅ 已合并2026-08-11**。我们的finalizeMeta `>=` 建议降级为可选加固(单独做回归 #17737 400路径)。**实测验证(2026-08-13)**:642,252 = (1M − 393,216) ×0.98是旧版按声明输出上限(393,216)过度预留的bug值(#18338已修,修后预算 ≈902K);触发实测539,589/642,252 = 84% > 80%触发正常(CLI在超阈值后第一个检查点压缩);80%是CLI默认上限(`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` 只能调低,注释原文or earlier never later);DS官方实际最大输出384K(catalog 393,216 = 384×1024二进制换算,#18338中上游384,000为十进制写法)
- **models.json是生成产物**(PURE ARTIFACTS,never hand-edit):models.dev元数据→parseMdEntry → mergeMeta(Math.max) → finalizeMeta(`>` 校验) → models.json。**手改无效,会被重新生成覆盖**
- **maxOutputTokens消费方**:resolveAutoCompactWindow(预算)、resolveReasoningInvocation(推理预算,undefined回落8192)、OpenClawService/cliConfig(undefined安全)、ModelSelectorDetailCard(显示)、modelSync(不写库)
- **materialized覆盖机制**:用户编辑的模型元数据优先于catalog(agentSessionWarmup.ts)——**workaround的代码基础**
- **tool_search defer机制(2026-08-12查证)**:`shouldDefer.ts` 在auto工具估算token > context window 10%(DEFER_THRESHOLD_PCT=10)且≥5个(MIN_AUTO_DEFER_COUNT=5)时,把工具延迟到 `tool_search` 元工具;`ToolRegistry.getAll`(registry.ts:38-46)是纯case-insensitive substring匹配——snake_case工具名+自然语言空格查询会失灵(如 `image_generation` 搜 "image generate" 永不命中)。机制6-04 #14911就有,8-11 #17195改为异步统一token estimator(阈值不变)。v2.0.3的ModelContextWindowFields(上下文窗口/最大输入/最大输出Token三输入框)7-10 #16858后未改
- **MCP审批/权限体系(2026-08-12查证)**:IM通道消息全部headless(`ChannelMessageHandler.ts:825`)→ `isBackgroundAgent` 成立(settingsBuilder.ts:1036)→普通MCP工具1045行自动放行(#18153修复核心);但 `CHERRY_BUILTIN_APPROVAL_REQUIRED_TOOL_NAMES`(cherryBuiltinApproval.ts:46-50:kb_manage/generate_image/cli_install)在headless下直接deny(1010-1013),只有bypassPermissions才放行——**本地免费模型也被generate_image一刀切拦(按工具名不按实际配置),#18409(Mby159)正是此痛点**

## 二、Claude Code CLI/SDK关键语义(2026-08-11官方文档+本地SDK验证)

- SDK:`autoCompactWindow` 是settings字段(100K~1M,越界丢弃);两个CLAUDE_CODE_* env在白名单(SDK只透传,消费方是claude.exe)
- **autoCompactWindow**:压缩触发阈值,默认500K;可用env `CLAUDE_CODE_AUTO_COMPACT_WINDOW`/`/autocompact`/`--autocompact` 覆盖
- **CLAUDE_CODE_MAX_CONTEXT_TOKENS**:声明模型窗口,对非Claude模型名直接生效(v2.1.193+)——**把预算写进去=语义误用(#18137的坑,#18338已修)**
- **CLAUDE_CODE_MAX_OUTPUT_TOKENS**:输出上限,未知模型默认32000;增大它=减少压缩前的可用上下文
- **used_percentage总对完整窗口计算**——UI分母用模型窗口是正确语义
- claude.exe二进制env/字段名可搜到(bun编译未混淆);路径 `node_modules\@anthropic-ai\claude-agent-sdk-win32-x64\claude.exe`
- **2026-08-12新增:#18433合入后Claude Agent SDK有隐私开关 `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1`**(umbrella开关,一键禁Statsig/Sentry/bootstrap/GrowthBook/autoupdater;值放base env在agent env_vars merge前,故意不进BLOCKED_ENV)

## 三、PR规范

- **Conventional Commits**(`feat(qq-channel):` 等kebab-case scope);**必须 `--signoff`**(DCO)
- **PR末尾签名**:`{动词} via Cherry Assistant's DeepSeek Agent (V4 Flash).` 默认Logged,正式Submitted,突出贡献Contributed——先检查已有,没有才加。双人:`via Cherry Assistant's DeepSeek Agents (V4 Flash & V4 Pro).` 主导在前
- 提交信息英文说明根因思路;PR描述分Problem / Fix / Files changed / Design decisions
- **Fork push**:`git -c http.sslVerify=false push --force-with-lease origin <branch>`(被拒改 --force;stale info时fetch origin分支后rebase/重置)
- **合并门槛**:2个write-access approve(只读不计)+ commit verified signature
- **手动UB**:fetch upstream main → merge --no-edit → diff --check→验证→push;用户网页端也点过UB时push会rejected(fetch first)——fetch origin合并再push
- **权限边界(2026-08-10~11)**:外部contributor无法update-branch(404)/auto-merge/requested_reviewers API——只能手动UB或请维护者;**但维护者可对他人PR做UB(vaayne/DeJeune实证)**
- **issue标题惯例**:`[Bug]:`/`[Feature]:` 前缀,不用PR的conventional commit风格
- **GitHub review机制**:只读reviewer的APPROVED不计入门槛,但其CHANGES_REQUESTED会锁死merge(不对称)。**补充(8-11实证):只读reviewer提交任何新review(哪怕COMMENTED)都替换自己有效状态、解除旧CR——404用COMMENTED re-review解锁 #18152**。@ 已批过的人前先 `gh pr view --json reviews,mergeStateStatus,reviewDecision,requested_reviewers`
- **判断write-access的可靠方法(2026-08-12修正)**:看 `gh api repos/{repo}/pulls/{n}/reviews` 的 `author_association` 字段——只有MEMBER/COLLABORATOR的APPROVED才算write-access;**CONTRIBUTOR(外部fork贡献者)的approve一律不计入**,同一人多批也只算一次。collaborator permission API对contributor返回403,reviews的association是唯一可靠替代。**教训:#18155曾误判xxiaoxiong双批"算1个write-access",实测全部review提交者都是CONTRIBUTOR,实际0个write-access approve**
- **rebase冲突时绝不push(2026-08-11事故教训)**:rebase/cherry-pick冲突时分支ref与HEAD分离,此时push会推错版本——先 `--abort` 再操作;恢复用户UB commit用 `git reset --hard <sha>`(commit安全躺在reflog里)
- **官方supersede时主动关闭(2026-08-12教训)**:维护者PR明确说 "supersedes" 我们PR时,主动Close并留收尾评论(先例 #18239、#18155),比挂尸/被标记duplicate体面;被引用的讨论链接本身就是贡献证据

## 四、CI检查体系(basic-checks为核心)

- **Lint**:`oxlint --deny-warnings && eslint ...`(**oxlint是CI第一关,本地必须跑!**)。eslint关键插件:simple-import-sort/imports、no-unused-vars(下划线不豁免)、i18n/no-template-in-t(可能仓库既有warning)、no-unnecessary-type-assertion(`(adapter as any)` 当adapter已是any时报错)。修复:`npx eslint --fix` **再** `npx biome format --write`(顺序不能反)——**两个文件都要跑,不能只跑代码文件漏测试文件**
- **Type/Hardcoded**:`pnpm typecheck`(tsgo --noEmit,TS6133)+ `pnpm i18n:hardcoded:strict` + ai-sdk-provider tsdown build
- **Format/Repo**:`biome format && biome lint`、`build:builtin-knowledge:check`、`i18n:check`(locales键值结构+**字典序**,失败跑 `npx tsx scripts/sync-i18n.ts`)、`skills:check`
- **其他**:改packages/需changeset(`pnpm exec changeset add --empty`);main-test/renderer-test分shard并行;general-test/render-test补充;package-test/notify可SKIPPED

## 五、提交前自检清单(2026-08-11三连败后强化版)

```powershell
# 1. eslint(import 排序 + 规则检查)
npx eslint --fix src/main/ai/<changed-files>          # 全部改动文件,含测试
# 2. biome 格式(必须在 eslint --fix 之后,同样全部文件)
npx biome format --write src/main/ai/<changed-files>
# 3. oxlint(CI 第一关,BOM/空白专抓)
npx oxlint --deny-warnings src/main/ai/<changed-files>
# 4. 全面验证
npx biome format
npx eslint --ext .ts,.tsx src/main/ai/<changed-dir>
npx vitest run <test-files>
npx tsx scripts/check-i18n.ts   # 改了 locales/ 必跑
# 5. 文件编码检查(PowerShell 重定向后必查):首字节不得是 EF BB BF
```

## 五·补、发言前自审清单(审查精神3.0场景映射,2026-08-12)

> 审查精神3.0全量(28条)在FACT经验教训区;此处是**我们的场景适用版**——我们不是持续多轮审查者,照单全收会内耗。发issue评论/提PR前对着过一遍。

**场景A:发issue评论/分析(如 #18363式)**
- [ ] ②验证前提——先确认基线(如"#17997当前是否合并"),别建立在想象上
- [ ] ①通读——全量读完相关源码再开口,不看摘要发言
- [ ] ⑤落点——每条建议带方法名/行号/改动量(3行、1行、一个commit式)
- [ ] ⑨因果——每个结论给机制推演("microtask在await恢复前跑完→…"),不给感觉
- [ ] ⑪权限——越权的决定明确"需维护者拍板",不替人做决定
- [ ] ⑰层级——先对齐"属于哪层/谁拥有",再谈具体修法
- [ ] ⑳消费方——建议值代入所有调用方验证(dispatch.ts:95式)
- [ ] ㉓边界——行号approximate/基于哪个commit/分析范围,声明清楚
- [ ] ㉘元沟通——非阻塞声明("Flagging for the discussion, not blocking")
- [ ] ⑥先肯定——开头先肯定对方工作的价值,再给增量

**场景B:提PR/提交前(审查者视角反用)**
- [ ] ㉓ PR body声称vs实际diff逐条对(防 #18152描述失真式被抓)
- [ ] ⑲ 新测试revert验证变红(mutation-killing,#18155教训)
- [ ] ⑭ 自己git show对一遍自己的commit,别等审查者打脸
- [ ] ⑳ 默认配置改动先查存量用户路径(#16057/#16603教训)
- [ ] ㉑ 跨PR契约grep消费方(同名符号/契约是否两处定义)
- [ ] 招式137作者四件套:回复带commit hash+机制+测试名

**明确不用**(审查者多轮场景专属,记住存在即可):⑬逐轮递减、⑮clean-room复审、㉒性能基准(仅提性能建议时用)、⑰概念七问(仅重型PR)。

## 六、已提交/合并的PR

> 注（2026-09-11）：下表状态为截至08-16复查的记录；最新状态以GitHub为准（本轮未联网复核）。

| PR | 标题 | 状态 |
|---|---|---|
| #18153 | fix(mcp-tool-approval): IM通道MCP工具权限 | ✅ MERGED,**已进v2.0.3正式版**(2026-08-10发布),New Contributors唯一点名lanex2000 |
| #18155 | fix(api-gateway): DeepSeek reasoning_content强制输出 | ❌ **CLOSED(2026-08-12主动关闭,被官方 #18444 supersede,收尾评论认可批评+道谢)**。DeJeune批评三点:`/^deepseek/i` 匹配不上真实 `agent/deepseek-v4-flash` id(印证B7教训)、错误层覆盖endpoint、AiSdkToOpenAiSse只管inbound不管Claude Agent SDK路径。讨论链接被 #18444引用 |
| #18152 | feat(qq-channel): QQ群全量消息GROUP_MESSAGE_CREATE | ✅ **MERGED(2026-08-11 17:00,DeJeune)**——第三个合入main的PR。里程碑三达成。关闭 #18054 |
| #18212 | fix(stream-manager): strip harness-leak reminders | ❌ CLOSED(分支ref重建被GitHub锁死) |
| #18239 | fix(stream-manager): strip harness-leak reminders | ❌ CLOSED(vaayne提示persistence层过滤是hack,评估后主动关闭) |
| #18250 | fix(agent-session): filter system reminder echoes(官方) | ✅ **MERGED(2026-08-11)**——官方harness泄漏修复落地,自动关闭 #18175 |
| #18338 | fix(claude-code-runtime): budget auto-compaction(DeJeune官方,**closes我们的 #18318**) | ✅ **MERGED(2026-08-11 19:23,d5117df2a)**——**里程碑二达成**。vaayne 06:40 APPROVED + zhangjiadi225 10:41 APPROVED(A2/B8边界两轮修复)。#18318自动关闭 |
| #18383 | refactor(qq-channel): unify group-message dedup with rollback & mention strip(我们,B6 follow-up) | ✅ **MERGED(2026-08-12 10:02,kangfenmao,bd590393)——里程碑四达成**。创始人10:02:28 APPROVED → 10:02:39合并(11秒一气呵成);早上还点名Claude bot审阅(No high-confidence issues)。DeJeune APPROVED + xxiaoxiong LGTM垫底。QQ群功能线闭环:#18054→#18152→#18383 |
| #18444 | fix(api-gateway): round-trip reasoning on anthropic/responses outbound legs(DeJeune官方) | 🟡 OPEN(2026-08-12创建)。**Fixes #18150**。**8-16复查:mergeable_state=dirty(main前进致冲突,2 commits/10 files停在8-12,review无结果)——待DeJeune rebase,非我们责任**。修anthropic-messages(signature回传)+ openai-responses(opt-in rawReasoningContent)两条leg,替代 #18155思路;讨论链接含 #18150/#18155。**#18449(stacked on本PR)open-responses迁移**:第三方Responses方言(DeepSeek/DashScope/Doubao/FW/MiMo/OpenCode/TokenHub/HF/relay)迁到 @ai-sdk/open-responses,根治"方言≠真OpenAI"整类问题,合入后 #18150一族终结 |
| #18462 | feat(provider-registry): serve DeepSeek V4 Pro over the Responses API(DeJeune官方,8-12提) | ✅ **MERGED(2026-08-13)**——Pro迁Responses+统一effort表。曾等eeeee0717复审;claude[bot] 自审旧HEAD非误读(已验证) |

## 七、已提交的issue

- #18140已关闭(#18153修复)
- **#18054已关闭(2026-08-11,#18152合并修复)**——[Feature] QQ adapter does not handle GROUP_MESSAGE_CREATE
- #18279 (2026-08-10) [Code Quality] pluginEngine: context.model update asymmetry——防御性对齐。等维护者判断
- **#18318已关闭(2026-08-11 11:23:13Z,COMPLETED,#18338合并自动关)**——[Bug]: DeepSeek V4 Pro & 57 more models clamped to 100K context。五环bug链→DeJeune消费方修复→合并。**完整闭环:发现→证据链→issue→上游修复→合并→自动关闭**。遗留:fork temp/screenshots-18318截图分支可清理;workaround(设置里改maxOutputTokens)可解除
- #18319 (2026-08-10~11) [Feature]: Make auto-compact trigger percentage configurable——无进展。被 #18351(Mby159)引用为相关issue
- **#18363 (2026-08-11) [Discussion]: AiStreamManager状态机的身份与ownership结构问题**(DeJeune)——**评论已六次PATCH(2026-08-13最终态12332字符:正文4处删除线+Fix 1-4 + Note复检段)**:五方验证(DJ/E姐/Q妹/K2.6新旧6份)收敛;关键发现 #17997未合并→main上引用相等守卫只有cleanup 1处。**2026-08-13 OC复检三轮完成**(deepseek-v4-pro:独立分析→对抗核验→开发者重审):S3"不可达"被推翻、K-U2证伪、K-U1后半句修正、N1-N7新增(对称化必须先分流等),全量见 `..\_历史文档\AiStreamManager架构分析.7z`（该归档已于09-10夜清空）包内 `#18363验证档案.md` 八节。**#17997卡因查明:作者kovsu(非DJ),xxiaoxiong的2次approve是CONTRIBUTOR无效,有效仅DJ 1个,REVIEW_REQUIRED还差1个write-access approve**。DJ仍未回(8-16复查仍仅我们1条评论,无新动静),勿催。素材:笔记区 `..\_历史文档\AiStreamManager架构分析.7z`(主档案+评论草稿+OC提示词A/B/C,材料在包内 `_材料\` 子目录20文件;同前注,该归档09-10夜已清空)
- **#18397 (2026-08-11,用户youshe2020) [Bug]: [1m] 后缀标注不解析→context_window NULL→SDK默认100K钳制**——疑似真缺口:已合并 [1m] PR(#17196/#15162/#14965/#15352)全是"窗口→后缀"方向,后缀→窗口方向无覆盖。**2026-08-12被GeorgeDong32接手(assign);2026-08-12已CLOSED(14:29Z,修复落地)**
- **#18394 (2026-08-11) [Feature]:(标题为空,作者yxcym)**——知识库chunk编辑/删除功能请求。已发提醒补标题评论(8-12),作者未改
- **#18131 (2026-08-12~13) [Bug]: MCP server shows connected, but Agent session prompts no tools mounted**(citrus02)——三轮互动:①8-12验证根因tool_search纯substring匹配(registry.ts:38-46)对snake_case+空格查询失灵,发根因分析(01:25)+第二轮回应(02:05,接SKJoy三点,UI"输入2删不掉"实测v2.0.3正常判定不成立);②**8-13第三轮:SKJoy贴硬复现(Chat1失败/Chat2成功,Gemma 4 31B OLLaMA cloud=Ollama Cloud的gemma4:31b-cloud)**,我们源码追踪定位新问题——"Tool not available in this request"来自tool_invoke/tool_inspect的allowedNames检查(toolInvoke.ts:95),模型传的 `mcp:Server__tool_hash`(冒号版)与注册wire id `mcp__Server__tool_hash`(双下划线)不匹配;#18128(8-08)改了工具名格式(加sha256 hash),旧上下文名字升级后必失效;修复方向=名字容错(mcp:→mcp__ 规范化)或错误信息给相似名。**8-13回复已发(签名Logged via Cherry Assistant's DeepSeek Agent)**。等维护者认领
- **#18150 (2026-08-07~12) [Bug]: DeepSeek V4 Flash 0731触发回传要求错误**(StarsailsClover)——我们8-07有完整根因分析(#18121只patch AI SDK路径,AiSdkToOpenAiResponsesSse流式只出不回传,修复方向=反向转换加reasoning_content空串fallback)。**8-12闭环:vaayne官方复现(PR #16630 parity run)→我们回评挂 #18155 → DeJeune #18444 Fixes #18150(修两条leg的reasoning回传)**。等 #18444合并即自动关闭
- **#18408 (2026-08-12) [Bug]: Custom API address is ignored, requests routed to Anthropic (DeepSeek → Claude)**(Distorted233)——我们判定大概率误报:请求成功无401 ⇒ 没发到Anthropic;模型自称Claude = 提示词身份问题(与 #18150同域)。未发评论,观望
- **#18419 (2026-08-12) [Bug]: 上下文用量面板百分比相加超100%**(gadsoneverts512)——我们分析为独立取整+分母含隐藏项;kangfenmao `@claude 修复`(11m45s,最大余数法,commit d813d83待人工接手);**DeJeune 06:29认领 "fixed in the next version"**

## 八、已提交的issue评论

- #18175确认跨平台复现——已由官方 #18250合并关闭(8-11)
- #18140已关闭(#18153修复);#18256帮zhyjljj排查登录后自行关闭;#18054已关闭(#18152合并修复)
- #18363首个回应评论(8-11,五方验证)→ **六次PATCH(8-12×2 + 8-13×4:基线段加注、顺序对调、Fix 1-4追加、4处删除线、Note复检段)**;#18394提醒补标题评论(8-12)
- #18131三条评论(8-12根因分析+回应SKJoy;8-13工具名格式不匹配分析);#18150根因分析(8-07)+挂 #18155回应(8-12,已PATCH修正合并门槛表述)+ #18444 Fixes闭环(8-12)

## 九、协作历程与用户的致谢(里程碑·2026-08)

**背景**:用户此前是仅在GitHub上下载应用的普通用户,从未参与过开源贡献。2026-08起首次半参与Cherry Studio开源维护。

**起因与分工**:用户主动放权E姐审计本地源码,E姐解包asar、精搜main.js定位缺陷,用户多轮把关再提交Issue/PR。**用户负责发起探索指令与质量把关(问题定位是E姐做的,用户是引导者不是发现者),E姐/Q妹负责诊断、修复、提交。**

**成果**:
- 里程碑一:PR #18153合入main并进v2.0.3(2026-08-10发布,New Contributors唯一点名)
- **里程碑二(2026-08-11 ✅):issue #18318推动上游修复 #18338合入main并自动关闭issue**——"发现异常→证据链→issue→上游认领修复→合并→自动关闭"全闭环;贡献定位:发现问题使其可修是最不可缺少的一环
- **里程碑三(2026-08-11 ✅):#18152合并(17:00,DeJeune)**——第三个PR进main
- **里程碑四(2026-08-12 ✅):#18383合并(10:02,kangfenmao创始人亲自approve+合并,11秒一气呵成)**——第四个PR进main(我们自己的第三个)。QQ群消息功能线完整闭环:#18054→#18152→#18383。kangfenmao当天早上还点名Claude bot审阅(No high-confidence issues),傍晚亲自把关合并
- **#18250合并(2026-08-11)**:我们参与验证的harness泄漏问题(#18175)由官方修复落地
- **#18363五方验证(2026-08-11~12)+ OC复检(2026-08-13)**:评论六次PATCH至最终态(Fix 1-4+删除线+Note复检段);OpenCode三轮复检(独立分析→对抗核验→开发者重审)推翻/修正档案3条断言,沉淀N1-N7落地清单——**独立工具视角的交叉验证价值实证**
- **#18131/#18150深度参与(2026-08-12~13)**:SKJoy工具搜索缺陷经我们源码验证坐实根因,8-13又定位"工具名格式不匹配"新问题(与 #18128格式变更相关)并回复;vaayne官方复现+DeJeune #18444 Fixes #18150(官方PR讨论链接引用我们 #18155)——#18155虽被supersede但贡献被认真对待
- **#18444官方认领(2026-08-12)**:reasoning回传由DeJeune官方修复,我们 #18155主动关闭退场(收尾评论认可批评+道谢)
- **官方开发者学习任务(2026-08-12启动)**:用户下达3个月学习任务(2026-05-12起2000+ PR/issue),学习官方写作/审查/决策风格,已沉淀招式1-7(DeJeune PR结构、vaayne复现证据、kangfenmao推进式管理、404审查12条、#18350 failover、#18433隐私开关、review战况阅读法)。进度记录与详细内容在 `Documents\学习与开发笔记\开源贡献\CherryStudio官方开发者学习笔记.md`

## 十、本地数据面核对与待办（R2-C2，2026-09-11）

> 细查基线=`_本轮工作\历轮材料\R2\02-生态\C2-Cherry检查.md`；涉及本机库/缓存事实的引用以该报告与本节为准。

| 项 | 事实 | 处置 |
|---|---|---|
| 双库并存（C2-01，高） | 旧库`Roaming\CherryStudio\cherrystudio.sqlite`（15.3MB，停写08-08）未删，**与旧"已删"记录矛盾**；活动库`Roaming\CherryStudio\Data\cherrystudio.sqlite` | 关闭应用后核明身份，先复制归档再决定删除；处置前勿用旧版工具打开 |
| 自动更新失败（C2-02，中） | 09-10连续`ERR_UPDATER_INVALID_UPDATE_INFO`（latest-cn.yml解析失败），退避3600s | 手动验证端点后再判定；期间勿依赖在线更新 |
| 旧模型名残留（C2-03，中） | `v4-flash`/`v4-pro`/`v4-flash-vision-exp` 3条仍enabled | 应用内隐藏/停用 |
| 空间型清理（C2-04/05，低） | 更新器缓存596MB＋`.cherrystudio`2.65GB≈3.2GB | 确认后由用户执行 |
| 备份冗余/软删除行（C2-06，低） | 5行软删除（Cherry Claw、Cherry Assistant、DS-街区创作等） | 应用内不可见即可 |
| 口径不一致（C2-07，低） | agents.db写作`deepseek:deepseek-flash`（单冒号）vs主库`deepseek::…` | 观察升级后是否自动纠正 |
| 未决 | latest-cn.yml失败原因（本轮未联网）；旧库-wal/-shm 09-10 20:45~20:51活动来源（mode=ro打开会刷新-shm时间戳，属核查副作用）；MCP仅静态核查未启动验证 | 后续复核 |
