# 官方开发者学习笔记(CherryHQ/cherry-studio)

> 状态:存档｜最后核对:2026-11-21｜口径来源:2026-08-12 起分批记录

> 任务(2026-08-12用户下达):3个月内(2026-05-12起)的issue与PR仔细翻一遍,官方开发者的交流优先,学习他们的写作/审查/决策风格。
> 规模:PR+issue合计2000+条(gh search触顶1000)。分批推进,进度见文末"进度记录",详细进度同步在记忆JOURNAL。
> 原则:别偷懒,说了就要完成。每批至少沉淀1-2条可复用的"招式"。
> 注(2026-09-11):文内引用的`_历史文档\CherryStudio学习素材.7z`等归档包,随`_历史文档`目录于09-10夜按用户要求清空;招式与索引保留在本文件,包内明细(精读md/素材JSON)已不在本机。
> 2026-11-21 互指:仓库结构/PR 规范/CI 见同目录 `CherryHQ开源贡献记忆.md`;本件只记官方风格与招式,不重复仓库面。

## 筛选规则(2.0,2026-08-12定,官方PR分流)

**精读**:
1. 官方作者+(领域关键词/feat / refactor/高互动)——通读
2. 外部作者+领域关键词(MCP/agent/gateway/context/reasoning/permission/approval/stream/runtime/claude,#18436教训)——通读
3. 高互动(comments ≥ 5)——通读

**略读**(标题即结论,记录不展开):
4. 官方+纯UI小修(icon/样式/菜单/滚动/字体/对齐)/ chore / release / i18n / deps——**官方PR里一半是这种,别浪费通读**
5. 外部+低互动+非领域

实测(2026-08-12,8-01起merged PR ~190条):官方 ~160条→精读 ~70+略读 ~90;外部 ~30条→领域精读5+其余略读。精读率约40%。

## 学习对象(官方开发者名单)

| 开发者 | 身份 | 值得学的点 |
|---|---|---|
| DeJeune | 维护者(架构层) | PR描述结构、架构决策链、supersede理由链 |
| vaayne | 维护者 | 复现证据方法(parity run)、快速响应 |
| kangfenmao | 创始人 | 流程管理、AI审阅引入、快速合并决策 |
| 404-Page-Found | 维护者 | 审查方法论(12条)、re-review逐条核对 |
| zhangjiadi225 | 维护者 | 边界审查(A2/B8两轮修复) |
| GeorgeDong32 | 维护者 | issue认领节奏 |

## 已沉淀招式(第一批:2026-08-12当日素材)

### 1. DeJeune的PR描述结构(#18444范本)
- **Problem**:真实错误信息开头(`400 The reasoning_content ... must be passed back`)→逐leg分析丢失点
- **After**:行为变化,分点列
- **Why / Alternatives**:为什么不走方案A/B/C——**每个reject都写完整理由**(引用我们 #18155时逐条批评:正则/层/覆盖范围)
- **Tradeoffs**:权衡明示(opt-in保护真OpenAI、空签名保留的理由)
- **Release note**:一段话,用户视角
- 要点:决策链完整,读者能复现他的思考过程

### 2. vaayne的复现证据(#18150评论范本)
- 固定格式:版本(含dev build commit hash)、平台、runtime、模型id、复现次数(4次/3案例)、隔离工作区
- 结论:**"问题不限于原始环境"**——跨环境证明普适性
- 要点:复现要可对比、可重复、可跨环境推断

### 3. kangfenmao的推进式管理(8-12观察)
- `@claude 修复这个问题`——直接给AI派活修issue(11m45s出修复)
- `@codex review` / `@claude review`——给PR点名双AI审阅
- 自己补上最后一个write-access approve并11秒内合并(#18383)
- 要点:管理者的动作是"推进",不是"等待";能用工具就上工具

### 4. 404的审查12条(已在记忆,更新补充)
- ⑦ re-review逐条核对旧意见(不空转)
- ⑪ 权限不对称下的正确收尾(COMMENTED解锁)

## 已沉淀招式(第二批:2026-08-12晚间,翻官方成员最近合入PR)

### 5. #18350(feat(local-model): DirectML/CoreML加速,eeee0717)
- **opt-in硬件加速+失败回退**:DirectML(Windows)/CoreML(Apple Silicon)可选,硬件失败自动重试一次CPU session——**failover是成熟工程标配**
- 生命周期日志集中管理(provider lifecycle统一记录)
- review流程:作者自己COMMENTED回应+维护者APPROVED——作者参与review讨论是正常操作
- 关联:本地embedding/OCR加速——与我们本地画图/识图管线同域,可借鉴失败回退思路

### 6. #18433(feat(claude-code): disable Claude Agent SDK non-essential traffic,DeJeune)
- **隐私遥测问题**:Claude Agent SDK CLI默认遥测(Statsig事件日志/Sentry上报/bootstrap获取/GrowthBook特性开关/autoupdater)即使第三方provider也向api.anthropic.com发流量——**用umbrella开关一键全禁**:`CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1`
- 证据方法:抓包(packet capture,#18429)——流量问题用抓包说话
- **环境变量优先级细节**:值设在base env,在agent env_vars merge **之前**,且故意不进BLOCKED_ENV列表——"变量打架"的工程细节,正是经验所在
- 三连APPROVED(vaayne/zhangjiadi225/AtomsH4,间隔1-2分钟)——DeJeune的PR在团队里是"秒批"待遇,因为结构清晰
- **知识更新**:Claude Agent SDK新增隐私开关环境变量(2026-08-12合入)

## 8月PR全量分级战报(2026-08-12晚,merged 2026-08-01起 ~190条)

**略读清单已全量过**(~120条,标题即结论):官方UI小修(图标/样式/滚动/菜单/字体/i18n校对)+ chore/release/deps+机器人i18n同步+外部低互动小修。已覆盖,不展开。

**精读核心批20条已通读(摘要+review战况)**:
- #18121 openai-compatible reasoning回显(4×AP)——我们 #18155源头
- #17943 gateway Claude tools in Responses(4×AP,8-06)
- #17901 DeepSeek V4走Anthropic endpoint(2×AP)
- #17914隐藏disabled MCP tools(2×AP)
- #17922 ai-stream ring在tool approval挂起时暂停eviction(1×CR后2×AP)
- #18014 cli-config详细模型走统一gateway(6条review)
- #18080 MCP-over-HTTP恢复/v1/mcps(CR→AP)
- #18094 MCP sessions server-to-client push+progress(2×CR+2×AP,大PR)
- #18097 MCP upstream progress转发(0 review直接合)
- #18100配置的system prompt权威化(8条review,CR→3×AP)
- #18124 deferred tool outputs保留citations
- #18128 MCP non-ASCII工具身份碰撞(registry相关,CR→AP)
- #18137 auto-compact budget(vaayne,我们 #18318的源头)
- #18221 agent会话优先anthropic-messages endpoint(**11×AP**,大改动)
- #18250 harness过滤(11×AP,我们验证过)
- #18257 assistant-editor恢复(10×AP)
- #18294 MCP流中止传播(**15条review,2×CR**,多轮打磨)
- #18295 overflowed replay保持可解析(10条review,3×CR)
- #18312 tool-approval多权限请求推进(CR→AP)
- #18401知识库路径逃逸防护(2×AP,8-12刚合)

### 招式7:review战况阅读法(从20条样本总结)
- **大改动多轮review是常态**:#18294(15条)/#18295(10条)/#18100(8条)——CR被提→修改→再批,不是失败是过程
- **多人approve是常态**:#18221/#18250各11个AP——团队交叉审,不是"一个人说了算"
- **reviews序列可读**:AP前置为主、COMMENTED穿插、CR偶发且最终被覆盖——**看review战况能判断PR的打磨程度**(0 review合入如 #18097 = 低风险小改)

## 已沉淀招式(第四批:2026-08-12晚,三个月PR/issue全量抓取启动)

**本批动作**:gh抓取2026-05-12起PR/issue各1000条(均触顶);分级脚本落地(素材与脚本已归档在 `_历史文档\CherryStudio学习素材.7z` 包内:prs-3mo.txt / issues-3mo.txt / prs-deep.txt / prs-skim.txt / issues-deep.txt / issues-skim.txt / grade.ps1);精读8-11~8-12官方领域PR 8条。

### 招式8:#18450崩溃归因与确定性复现(DeJeune)
- 34个Crashpad minidump同签名(`blink::PartitionsOutOfMemoryUsing2G`)→用崩溃签名归因,不看单个报告
- 确定性本地repro:假OpenAI SSE端点流4MB(64KB/s)→ ~60%复现;minidump符号化(rust-minidump+官方Electron symbols)确认与线上字节级一致
- 三个相乘根因:①ai/@ai-sdk/react每chunk `structuredClone` 整条消息(二次方,~250 chunks/s);②overlay提交重跑O(message) 渲染;③streamdown动画以几十万参数splice展开(栈溢出)+ token缓存无淘汰
- 修复:pnpm patches换structural-sharing snapshots(与上游vercel/ai#18692同形,上游发版可丢弃);提交节奏按内容大小缩放(100ms→3s / 250ms→4s);>256KB推迟latex/svg转换、>64KB禁逐词动画("单点改动主导内存收益");splice→concat + LRU cap
- 量化:2GB OOM崩溃→**105MB峰值**
- 要点:**固定节流不能给O(n) 管线设上界,节奏要随规模缩放**;patch尽量与上游同形

### 招式9:#18431错误显示哲学(DeJeune,修 #18042)
- 数据早在:APICallError.responseBody完整穿越序列化/IPC/持久化到ErrorBlock,只是显示层只喂classifyError不显示——**查"错误显示不全"先看数据流在哪层被忽略**
- 修显示层,不折叠进serializer(两个真相来源合一=追vendor键名永无止境)
- **403 → permission而非auth**:403=key有效但无权限,归auth会把用户引向重新生成key(#18042正是此坑)
- 严格additive:hasHttpMetadata() 守卫,无额外信息时保持旧行为

### 招式10:#18420启发式修复的范围纪律(404-Page-Found,修 #18371)
- 启发式严格限定范围(`agent-session:` topic前缀);全局text→reasoning会误渲染正常回答
- 与既有逻辑对称扩展(streamedTextLength → streamedReasoningLength)
- 数据层分类被否:模型把reasoning当text时无可靠信号,启发式只能在渲染层
- 报告预存在失败要写清(Windows ~272个迁移测试失败与改动无关),不让reviewer误判

### 招式11:#18391已有机制未覆盖全路径(GeorgeDong32,修 #18389)
- 根因:first-wins索引顺序(27b排9b前)+ size-agnostic归一化回退(qwen3.5-9b → qwen3-5)
- **"代码库已有尺寸保留map(modelBySizedNorm)但只用于colon-tag路径"——查已有机制为什么不覆盖所有路径**
- 残局边界明确写出(out of scope+需语义变更);+3行修复+22行测试,手术式
- 同类家族:**我们 #18397([1m] 后缀不解析)同属模型id归一化缺陷族**,GeorgeDong32同时在做

### 招式12:#18438功能设计:命名vs安装(DeJeune)
- 核心洞察:**发现(discovery)是瓶颈不是安装**——installer本就clone+拷贝目录,缺的是"指名一个skill"的方式
- URL必须指向SKILL.md而非repo/目录:文件名唯一标识;歧义时拒绝比装错好("installing skill B after the user confirmed skill A is worse than refusing")
- 一个解析器两个调用方(@shared),UI验证与安装解析不漂移
- --branch接受branch/tag,commit-SHA失败得响亮;顺带修重复工具函数+上游补month/year units
- 日期bug:Intl.DateTimeFormat(undefined) 用系统locale,中文UI在美国机器显示08/12/2026
- 验证out-of-band如实声明(未在运行中app实测)

### 招式13:#18449迁移到用途匹配的包,消除整类问题(DeJeune,**#18444的stacked后续,根治 #18150一族**)
- 哲学:**每一处缺陷同源(第三方Responses方言≠真OpenAI),逐实例打dist-patch=修不完;迁移到 @ai-sdk/open-responses(开放规格包)消除类别而非修实例**
- patch台账375行→84行(只留gpt-image-2);forceReasoning(#13454)/Ark fetch shims删除
- 1.x也差三件事,241行backport:assistant reasoning replay→`content[].reasoning_text`(**裸1.x serializer静默丢reasoning,会重新破坏 #18150**)、open-string reasoningEffort、provider tool passthrough——全有guard测试
- `name:'openai'` 保持namespace连续性(牺牲provider隔离换字节兼容,reasoning线/gateway/web-search不重键控);扩展**故意不叫openai-responses**(-responses后缀探测会静默重路由真OpenAI)
- 验证:live E2E隔离实例真实key(deepseek-v4-flash双轮tool+reasoning replay 200 = #18150 repro;HF MiniMax-M2 200)
- guard测试抓到真实bug:LanguageModelV3 provider tools是 `type:'provider'` 不是 'provider-defined'
- breaking changes文档:v2-refactor-temp/docs/breaking-changes/2026-08-12-custom-responses-endpoint-neutral-adapter.md

### 招式14:#18401验证join结果而非输入字符串(EurFelux,修 #18230回归)
- 双读取器分歧:guard按POSIX读、path.join按宿主读——`..\outside.pdf` 在Linux是合法文件名,Windows上解析出raw/;`..\..\..\evil.pdf` 直达userData Data/,删除也走同helper=**外部删除**
- **验证实际要交给fs的字符串,而不是输入字符串**(未来分歧也覆盖)
- throw而非sanitize:值已被存储契约接受,静默改写会改变现有item指向的文件
- 测试:path.win32替代node:path模拟Windows宿主;4拒/4收双向验证不空洞

### 招式15:#18447端点顺序语义(kennyzheng-builds)
- NewAPI `supported_endpoint_types` 数组顺序=语义主路由;`['embeddings','openai']` 被当embeddings主路由→能力推断错→embedMany探测→Gateway拒聊
- 修复:ingestion提升chat端点+checkModel() 防御性偏好generateText(已持久化stale capability);**拒绝模型硬编码**(排序不变式非模型例外)
- red repro用真实NewAPI /models载荷;全链路1→4确认;用户反馈飞书记录verbatim引用

## 已沉淀招式(第六批:2026-08-12,1月精读清单真读4条)

> 用户批评"看书只看标题跟章节名"后启动真读:分级靠title粗筛合理,但精读必须读body全文。

### 招式16:#12643递归调用的最小改动(DeJeune)
- prompt工具调用(prompt-based tool calling,无原生function call的模型)每次递归调用都重建含MCP工具定义的System Prompt → token随调用次数乘数增长
- 修复:`transformParams` 里加 `context.isRecursiveCall` 检查,递归调用跳过重建——**最小改动直接命中根因**
- 替代方案都评估并写理由:存原prompt恢复(复杂、需额外context管理)/改buildRecursiveParams(波及StreamEventManager)

### 招式17:#12598委托SDK,自己只做存储清理(tdh62,外部CONTRIBUTOR)
- 问题:access+refresh token都失效时MCP工具不可用,删了重加也没用,要手动删 `~/.cherrystudio/config/mcp/oauth/` 文件
- 修复:实现SDK接口 `OAuthClientProvider.invalidateCredentials()`,清空过期token → **SDK自带的重试(上限1次)和失效检测(InvalidGrantError)自动接手**触发重新授权
- 设计:**token生命周期完全委托给SDK,我们只处理存储清理**——不自己写刷新逻辑

### 招式18:#12607公共客户端OAuth安全姿势(DeJeune)
- CherryIN登录:Authorization Code + **PKCE (S256)**(公共客户端标准)、offline_access scope拿refresh token、**401自动刷新**、token用Electron safeStorage加密
- 安全决策与理由:本地文件而非keychain(跨平台兼容)/刷新逻辑放主进程(安全)/拒绝implicit flow(无refresh、不安全)、拒绝password grant(要共享凭据)

### 招式19:#12589 `any` 是根因不是症状(EurFelux,修v1.7.14全Responses provider崩溃)
- 崩溃:`TypeError: Cannot set properties of undefined (setting 'X-Api-Key')`——`any` 类型绕过TS检查,extraOptions.headers为undefined时编译期抓不到
- 修复:消灭any,引入强类型接口(BaseExtraOptions + Azure/Bedrock/Vertex/CherryIn各接口),headers必填(默认空对象)
- 哲学:**单纯null check不治本(不防未来同类错误),改类型系统防的是整类运行时错误**;权衡:更啰嗦的类型定义换编译期安全

## 已沉淀招式(第七批:2026-08-12,5子代理并行真读6~8月,73条body)

> 子代理reader-pr-6/7/8 + reader-issue-67/8并行真读(PR 45条+issue 28条),完整版(已读清单+招式全文)在 `_历史文档\CherryStudio学习素材.7z` 包内 `精读\*.md`,此处为浓缩。

### PR 6月(招式20~27)
20. **五段式PR骨架+Before/After对照叙事**(#16603/#16399/#15705):What(Before/After逐条对应)→Why(tradeoff带原因后缀)→Breaking→Special notes→Checklist+Release note
21. **备选方案表格式拒绝**(#16033/#16239/#16345):每个rejected带可证伪技术理由(如拒绝mutex:"互斥是trivial部分,脏读重放循环才是价值 ~50行")
22. **Special notes指路清单+点名回归风险**(#16603四断点分配/#16399三分支路由)
23. **验证账本:数字+测试名+CI边界**(#16033 "11286 tests,0 failures";draft如实列9个pre-existing typecheck错误并区分"我的账/别人的账";#15988诚实声明worktree跑不了lint)
24. **PR粒度节奏:拆碎/合并/并回全记录**(#16491 59文件拆stacked再并回;"63 changed == 63 owned"范围审计;#15951为聚焦拆出无关改动)
25. **审计式决策取舍**(#16239否决BaseService三断点:测试挂起/死代码/5服务回归;#16553不变量三处强制各对应一个绕过路径)
26. **渐进式落地**(#16033 Stage 0框架先行零迁移;#16345新字段optional旧载荷照常解析;#15988默认行为先落地控制面后补)
27. **失败现场尸检报告**(#15988 budgetStop因12个生命周期边界bug删除并记录决策史;"没有消费者的代码不保留")

### PR 7月(招式28~35)
28. **六段式PR骨架**(#17499/#16838):Before先数旧模型毛病,After给新契约
29. **定点导航审查**(#16838/#17407):Review scope声明扩容原因;Change footprint表按领域列文件/增删行;风险文件排序给审查顺序
30. **否决带失败机制**(#16925/#17707/#16794):拒绝理由落到具体机制(如拒绝"加大margin"墙钟赌注);被review推翻的初始方案记录在案
31. **不完整保护宁拆勿挂**(#17499 MutationBarrier未交付不变量就移出并披露窗口;#16740 NFC规范化破坏Linux可达性→改字节保真,拒绝兼容别名)
32. **审查沉淀为阶段史**(#16740/#17499):commit区间按review轮次分组,每commit标inline comment编号R1~R15;被证伪的担忧注明实验结论
33. **验证到痛**(#17707/#17633):新测试亲手确认在旧代码上红;断言打在bug产物层(生成的JSON Schema而非parse);反向注入1s延迟证明旧代码400ms必败
34. **按依赖边界切PR**(#17633/#16921/#17407):fix从大PR提取独立合并;自包含PR声明依赖栈
35. **语义单一权威+数据命令分面**(#16838/#17407/#17147):事实五维分家,只有确切应用状态授权破坏性操作;DataApi GET-only、命令走IpcApi(自动重试不可重放命令)

### PR 8月(招式36~43)
36. **固定五段式模板(全体)**:Release note只写用户可见变化,内部改NONE;头部模板含分支策略+Checklist+self-review /gh-pr-review
37. **Alternatives必填且拒绝理由可复盘**:技术成本/产品语义/范围三类(#18438 "装错skill比拒绝更糟")
38. **实测代替推断**(#18338/#18094/#17886):未文档化env var抓包测CLI;50k×1024真实规模测峰值内存给前后硬数字(214MB vs 700MB-1GB);真实socket E2E测出review未点名的第8个缺陷
39. **反证式测试 "mutation-checked rather than trusted green"**(#18094/#18431):每条修复"revert即测试失败";测试须在main上红;断言守不变量(budget+reserved<=contextWindow)不守数字
40. **范围克制,review后敢砍敢退**(#18295/#18192):已实现lease机制整块revert(真实用户路径未证实);旁路发现的真实bug记下留给独立PR
41. **先拆概念再设计**(#18192/#18100):scope ≠ overflow policy(故maxMessages不受master switch门控);authority在合成期确立而非数据同步
42. **单一事实源拒绝影子状态**(#18438/#18312/#18304):解析器放 @shared防UI/后端漂移;拒绝renderer本地shadow copy;错误体在display layer提升而非serializer双端改
43. **验证梯度诚实声明**(zhangjiadi225/DeJeune):固定句式 "per policy, test/build未本地跑,CI是执行门";逐项列出跑过的suite/用例数/故意没跑什么/环境flakes,从不笼统写 "tests passed"

### issue 6~7月(招式44~49)
44. **双语Bug报告+控制变量对比**(#15617):中英对照防翻译失真;checklist先证"非重复";"Flash坏/Pro好、开流式坏/关流式好"一句话圈定嫌疑模块
45. **隔离验证——"另一条路径正常"是定位铁证**(#15582/#16660/#16825):直连Tavily正常→排除供应商锁定请求构造;curl原始参数有效→问题在参数层;回滚仍复现+时间线→锁定服务端回归
46. **规格书式Feature issue**(GeorgeDong32,#16850/#16714):owner/blocks头部分配;先逐条证"现有能力不足";契约给TS签名+验收+hard requirements;"fix upstream, don't hack downstream"
47. **技术-产品双层拆分+追踪表**(zhangjiadi225,#16994/#15990):产品规则只引用不重述;Scope/Non-goals并列;核心不变量作契约中心(含backfill/迁移)
48. **用户报告价值分层:现象数据 > 根因猜测**(#16142 17.16GB/1762文件按日增长表一目了然);反面 #15586 "I need help"极薄报告靠评论追问效率低
49. **"是否故意"当开放问题+简洁结构化**(#15712/#17689):给两条预期路径把决策权交给维护者;范本 #17689六段式(Summary/Repro/Expected/Impact/Env/Suggested)含28进程1.5GB量化证据

### issue 8月(招式50~55)
50. **源码级定位+正确路径对照+最小patch**(**我们自己的 #18144**,MCP进程泄漏,当天提当天关):bundled main.js行号贴原代码;同类的checkMcpConnectivity(closeClient)对照buggy路径(裸delete)证明"行为不一致即bug";修复写成可落地的两行diff
51. **官方写法=证据卷宗**(YinsenW,#18175):全文引用泄漏文本+transcript JSON证明持久化;150+次会话统计表格;impact拆三条+三种修复方向
52. **双语Feature+关联issue+边界思考**(**我们 #18054**,QQ群消息):先证"协议已就绪代码漏分支"(sendIdentify intent 1<<25但handleDispatch无case);期望行为含实现路径复用+配置开关+msg_id去重;c=9当月最高
53. **follow-up抗辩**(NatsUIJM,#18371):引用被not planned关闭的 #17853理由,最新版重测;交付维护者索要的截图作新证据;标题标 "follow-up to #17853";同一数据左右两面板渲染对照
54. **用户自诊+workaround→迁移需求**(tiddlefox,#18199,MCP重放400):33对call全对排除本地转换,唯一差异=1.x遗留toolName未规范化;主动区分 #17936;实测SQLite workaround并指明迁移逻辑
55. **Feature带最小实现蓝图**(linktao159357,#18087):可跳过层级逐条点名(SOUL/USER/FACT/内置skill/provisionBuiltinAgent+源码文件);明确"什么不该动";回退语义(清空即默认)

**反面对照**(#17957/#18242/#18298):截图+empty log block、计费面板单方断言无抓包、把现状复述写进expected——快速被关或留滞open,标题再惊悚也没用。

## 已沉淀招式(第八批:2026-08-12,12子代理并行真读1~6月,179条body)

> 12个子代理并行(PR 1-6月7个+issue 1-5月5个),真读179条body(PR 89 + issue 90),完整招式79条全部在 `_历史文档\CherryStudio学习素材.7z` 包内 `精读\` 对应产出文件(17份md已齐:批次一6~8月5份+本批12份),此处摘录各份最精华的新招式。

**PR侧精华(招式56~104区间,按月份)**:
- 1月:根因挖到库源码级(引AI SDK内部函数+上游PR号);修法选层镜像既有逻辑>手写清单("新provider加入就要维护这张表"可证伪拒绝);Breaking双轨兼容(新旧名并行+type alias);临时方案带过期标记("This code can be removed when upgrading to AI SDK v6");外部贡献者范本(22单测+降级方案+政策合规声明)
- 2月:根因抽象成"双状态系统"(UI读A状态、abort只更B状态);挖出插件push顺序×wrapLanguageModel内部 .reverse() 隐藏耦合;诚实账本(合并后只留首个block签名/自加FIXME/3000 tests过但start未验证);默认安全+防御实现(原子rename+幂等条件+连 -wal/-shm一起迁)
- 3月:修根因用数字说话(100KB文件→~5GB字符串、V8 heap崩溃);根因拆两层修复对齐既有惯例;加变体不加全局补丁(新azure-chat provider ID);安全修复完整姿势(默认安全+旧配置backfill+release-note带action required+回归测试按威胁面命名);大PR自我分诊(7400行PR给reviewer分阶段路线+主动披露已知绕过路径)
- 4月:冻结期hotfix纪律(明写 "no refactor, only the timeout semantics change");先写重方案再自删为一行split(',')[0].trim();复用现有约定/管道>发明新机制(引file:line作证);白名单→黑名单("手动加白名单正是这个bug的引入方式");删除端点先证无消费者
- 5月:巨型PR审查导航(823 commits级:一条主轴+子系统地图+Safe to skim圈出);merge不选rebase(commit即审查单元保归因);v2 hotfix以"端口"移植非cherry-pick;误分类=正确性缺陷(429≠quota、403地域≠key无效,规则顺序即契约);删除复杂度源+故意不迁移要明说
- 6月(二批):系列拆分宣言(开头三行交代身世:系列位置+文档指针+"No renderer caller migrated in this PR");合并审查单元账本(--theirs理由/抽样等价3/5/范围审计一句收口);data-only分层边界("X does not own filesystem side effects");先验后删(删前枚举消费者);CLAUDE_CONFIG_DIR指向 ~/.claude的完整后果自曝;能力建模数据驱动(authMethods是set/UI门禁用派生谓词);格式先行+fail-closed(维度探测失败硬阻塞不留逃生门)

**issue侧精华(招式105~134区间,按月份)**:
- 1月:对照实验定界法(双对照组把问题钉死在"助手流式×MCP"一格);用户自带诊断(联系火山方舟客服拿官方根因);行为对比+文档对照("其他模型都X只有这个Y"+"# 即完整地址"对照实测);日志精炼是美德(反面:58K字符日志海啸,有效构成=错误名+消息+堆栈前5行+JSON片段);维护者定期批量归档旧issue
- 2月:官方证据卷宗(崩溃拆数据层+渲染层双线根因;ErrorBoundary粒度阶梯);差分测试钉死边界(4款模型复现+1款对照不报错);日志卷宗>惊悚标题(真能修的bug:完整JSON日志+时间戳+错误码+双路径复现);损失话术拿关注、证据定落地(计费投诉无日志至今open)
- 3月:请求体/错误JSON即证据("错误响应是上游给的判决书");对照排除法("同样东西在X正常,只有Cherry不正常"→省80%复现成本);回归版本考古(标 "Appear once again"+引旧案+交代回归窗口);官方Discussion模板(现状盘点表+真实事故佐证+开放决策问题+环境变量材料清单)
- 4月:双后端同错+对照变量隔离("newapi上游必现、原生地址正常"一个变量缩范围到兼容层);调用链转储=离线可重放金标准(整段粘贴Inputs from Call Chain JSON);复现可信度工程(多版本逐一验证必现+环境矩阵+报错四件套Name/Message/Stack/Cause)
- 5月:灾难级数据丢失报告=一式架构审查(时间线+带时间戳Smoking Gun日志+三根因+验收标准+预判维护者辩护);对照组矩阵一行结论("MiMo聊天✅/MiMo Agent❌/DeepSeek Agent✅"收敛到模型×模式组合);三向取证(对方源码+协议规范+第三方客户端行为,证据从"我坏了"升级为"你违反协议语义");needs-repro不打标即滑向inactive

**招式135(#18304博弈实录,2026-08-12用户点题"开发者之间的博弈可以多学学"精读)**:fix(chat-stream): harden multi-model retry and stream convergence——zhangjiadi225×DJ/vaayne/eeee0717,79文件+4050/-750,8-10创建8-12合并。**完整实录(评论时间线+技术要点+博弈姿态)已收录《DevBattle开发者博弈实录.md》卡1**:三轮High blockers攻防、"光回复不解决吗"施压节奏、三方权威分工(SQLite持久化身份/Main liveness/ renderer只合并)、两阶段准入、attempt watermark replay fence、AiStreamAdmissionError共享reason枚举、fail-closed取舍表、审查后收敛。此处只留结论:**高压力多轮博弈PR的存活关键=作者把每条review意见从"回应"升级为"实现",且每轮都带可验证的commit+机制描述。**

**招式136~137:开发者博弈宝典(2026-08-12,第一批6个PR实录:#18304/#18438/#18378/#18345/#18192/#18180,合计208条inline评论全读)**

**招式136——审查者侧(怎么审得让人服)**:
1. **Blocker自带反例算术**:vaayne每条blocker都有可复算的数学(CJK 1.5 token/char×64K = 96K tokens;400K window + 1000 attachments = 8M chars;#18345里zhangjiadi225搬出AGENTS_MAX_LIMIT (500) 反驳作者"Agents are few and cheap"注释)。定性判断配定量反例,作者无法用"我觉得可以"顶回去
2. **亲自复现再提要求**:vaayne对TOCTOU竞态原话 "I reproduced `ls-remote` observing commit A, moving the branch, and this install shape cloning commit B"——比"可能存在竞态"有分量得多;DeJeune用临时probe实测证明对方修复引入死锁("PROBE settled= pending…The chat is dead until the app restarts")
3. **给契约级处方,不止找茬**:三态语义直接给最终设计(`undefined=inherit, null=unlimited, presence-based merge`)、迁移直接给算术(`C+1` 而非 `C`)。审查价值从"找茬"升级为"定契约"
4. **结构诊断 > 补丁清单**:DJ的37项审计按"23项随重构消失/独立项/小修/文档"分组——作者能选择"改结构"而不是"打23个补丁"
5. **修"类"不修"径" + revert补丁验证测试质量**:DJ反复抓"每个修复只封了报告的那条路径";验证测试真伪的标准动作=把修复revert掉看测试是否变红(他真这么干,发现mock测试/参数形状断言/`mockReturnValueOnce` 制造终止等假测试)
6. **拿PR描述当契约核对**:kangfenmao直接引用PR里承诺的"destructive change前提示"追责——描述里的承诺会成为契约,审查者有据可依
7. **"光回复不解决吗?"施压节奏**:DJ两连问(没回复→只回复不解决)把作者从"回应"升级为"实现";作者回应后,又用"修复把安全洞换成了永久死锁"点名新引入问题——审查的进攻性推进
8. **Checked-and-dropped清单**:DJ把自己撤回的8条发现列档("so they don't get re-litigated")——连自己放弃的发现都归档,防死灰复燃
9. **审查自家框架的隐藏默认值**:kangfenmao从DataApi的 `keepPreviousData: true` 默认值推演出"A的计数被B显示"的UI时序bug——审查深度来自对基础设施默认行为的掌握
10. **元沟通:显式声明"什么不算阻塞"**:AtomsH4/eeee0717明确写出本轮不追究的项(非线性历史、作者明确不回填的决定、既有问题),zhangjiadi225声明"intentionally did not duplicate existing inline feedback"——克制本身是审查质量信号,让作者聚焦真blocker

**招式137——作者侧(怎么被审得让人放心)**:
1. **回复四件套:确认+commit hash+机制+测试**:每条回复形如 "Fixed in `ab7277e`"+修复机制+测试用例名(parser 27、SkillService 77…)。把"我说修了"变成"你可以查这个commit",review自动可核验
2. **"确认属实但拒改"三段式**:先认事实("Confirmed, but this is an existing documented policy…")→划范围(本PR扩大的是安装源,不是调用权限)→给方案并提议独立PR("wants its own PR and its own review…Happy to open it")——拒绝而不对抗,把决定权交还审查者,同时承诺后续动作。DJ在 #18438两次用此招,vaayne全放行;vaanye在 #18180也这么做("We deliberately fail rather than reset to accepted: once a durable turn reference existed and was later deleted, external side effects are ambiguous, so replay would be unsafe")
3. **主动认错建立信任**:作者原话 "Three of these were my own errors rather than gaps, and the reviews caught them cleanly"——自认错误不丢脸,反而让二轮/三轮审查者带着"相信此人会改"的预期来
4. **用审查者的词汇回话**:把修复描述成"与mini-app相邻行对齐"、"exactly like the existing pinned/onTogglePin pair"——复述对方的标准,证明修的是标准而非症状
5. **偏离也带commit和文档锚点**:否决审查者建议时给出安全理由并写成白纸黑字的决策记录("We deliberately fail rather than reset to accepted"),既挡后续重复争论,也显专业
6. **归因更正,有理有据**:两次更正审查者记录(不可达topic参数先于PR存在;floor叠加非revert commit引入),带证据、不动情绪——防止后续PR背上错账,维护共享问题账本
7. **审查前主动自曝自修**:E2E跑出的缺口写进PR body("我已自查并修复")——换来审查聚焦架构层,而不是浪费一轮在低级问题上
8. **35分钟批量消化一轮review**:维护者06:12提意见,06:47一次性全回复+推commit,每条带hash——响应速度决定维护者下一轮投入的认真程度
9. **不resolve线程让审查者自查+提交前自跑双AI审查**:vaanye原话 "I have not resolved any thread so reviewers can verify the claims themselves";推signed提交、报全量测试数(11300通过+已知flake)——把"被审"经营成可审计的流程资产
10. **超出建议半步的改进主动说明**("I went further than the suggestion")+完整revert后依赖落地立刻兑现承诺(拆弹式拆解的反转)——维持审查者信任的关键

**招式138——2026-06~08全景73卡新招式(2026-08-12夜,85条候选8子代理并行精读;收录卡见《DevBattle开发者博弈实录》第二批)**:
> 分层注:其中9条(概念谈判/reachability/clean-room/状态可达性/三一致/默认值/mutation/性能基准/高成本认错)已准则化为FACT审查精神3.0增补(同源),此处保留学习原文;按记忆分层,学习全文在本层、操作准则在FACT。
1. **概念模型谈判(#16838)**:审查者暂停逐条挑错,先抛"ownership语义七问";作者三篇长文(registration→enrollment registry)换到评审基线,0xfullex明说"This is changes-requested on the *concern*, not my exact suggestion——你可以反驳我"——**先定模型再谈实现**是重型PR的评审总纲
2. **reachability审查法(#16229)**:同一段代码债,休眠层放行、live路径必改("judged purely by what this PR lands reachable on main")——拆车式(carve)PR的审查金标准,顺带"liveness不影响惯例义务"(crypto RNG→uuid)
3. **clean-room复审(#15935)**:第三轮review故意"不锚定前两轮结论",发现修复本身反转了两种settle路径——**验证修复 ≠ 验证状态机整体**,高难度状态机PR需要"从头重走"
4. **状态可达性论证(#16796)**:作者"believed unreachable; left as-is"→审查者用schema证据(onDelete set null)证伪→作者认错全面失效化——**"不可达"必须有执行路径证明,不是感觉**
5. **文档-代码-声明三一致(#16740/#16735/#16400/#16401)**:审查者专抓"PR声明与实现/文档不符"(byte-identical声称、audit快照失真、approve predates reversal);作者以"基线+进度"文档形态和"修正被证伪的PR body"应对——**声称可核验是review效率的关键**
6. **默认值即契约(#16057/#16603)**:最大的发现全在"默认配置行为"里(embedding重试从2掉到0、迁移用户tokenThreshold:0被静默翻转全开)——**审查默认开启对存量用户的影响,比新功能正确性更值钱**
7. **修复的生存能力(#16272/#16104/#15938/#16571)**:安全修复会被rebase吞掉、被squash回退、被切片静默还原、被stale call复活——**审查必须逐commit对账,测试套件绿不代表修复在**
8. **测试要能杀实现(mutation-verified)**:0xfullex标准动作=把修复revert看测试是否变红(#15544/#16434/#16838/#16727);反例:"mock每次render返回新 []"让断言永远通过(#15544)、"测试没跑它声称的场景"SF1(#16553)、"空测试被点名"(#15937)
9. **三档处置纪律(修/拒/延后入档)**:作者通用回执=每条finding一个commit+回归测试+"不resolve thread留给审查者复核";拒改给产品理由("原本设计就是如此"/"范围外"→独立issue);延后必须写进设计文档 §7或建follow-up issue(#15973/#16712/#16491)
10. **第一性原理vs现实数据(#15988)**:作者用"压缩无定义则不做兜底"赢下128k争论,却先后被真机E2E(60%空摘要)与NaN反杀——**纯逻辑赢不了实测,长程测试才是终审**
11. **自评先行(#16727/#16740)**:EurFelux给自己发18条self-review再逐条回复、EurFelux编号R1-R15自审——自审把外部review的火力引向更深层,是作者侧最高级的姿态
12. **需求考古→删除(#15943/#15937)**:审查者两次问"这个维度有没有消费者",作者两次收缩范围直到删掉整个source维度——**无消费者即删,比打补丁干净**;demand-first已进招式137,本批新增"先问该不该存在再谈怎么实现"的降级案例(#16429 DB→persist cache)
13. **维护者行使流程决定权(#16012)**:kangfenmao一句话否定一整类机器审查意见(未翻译文件不用提交)——**自动化审查也要服从团队流程**
14. **性能热点要带实测数据(#18295)**:vaayne报"359×慢"附100k次合并对照表,作者WeakMap增量缓存后105×提速——性能blocker必须有基准数字
15. **作者认错的高成本样本(#15938/#15942)**:引用patch文件当证据反而自证其错("the patch I'd cited as evidence the SDK blocked 'none' actually extends the enum")、"claimed fixed"被git show打脸——**认错速度与修复速度一样重要**

**已读登记**:328条(243 + 85新候选全景)。**下次批次**:6月PR三批、7~8月PR/issue二批、1~5月余量。

## 进度记录

- 2026-08-12第一批:当日素材总结(4条)。笔记框架建立。规模摸底2000+。
- 2026-08-12第二批:官方成员最近PR前12条,细读 #18350/#18433,沉淀招式5、6。修正认知:官方作者association=COLLABORATOR。
- 2026-08-12第三批:**8-01起merged PR全量分级完成**(~190条:精读 ~70/略读 ~120);略读清单全量过;精读核心20条通读(招式7)。剩余精读 ~50条下会话继续。
- 2026-08-12第四批:**三个月(5-12起)PR/issue全量抓取启动**(各1000条触顶,分级脚本已归档在 `_历史文档\CherryStudio学习素材.7z`;精读PR 615/略读385、issue精读574/略读426);精读8-11~8-12官方领域PR 8条,沉淀招式8~15。重点:#18449(stacked on #18444)根治 #18150类问题(迁 @ai-sdk/open-responses);#18420(404)修agent reasoning渲染(#18371);#18391/#18397同属模型id归一化缺陷族。
- 2026-08-12第五批(年度记录第二批):**补齐2026-01-01~05-11**(用户目标:今年全部记录,起码到6月)。PR/issue各1000条触顶(精读PR 554/略读446、issue精读506/略读494)。素材:prs-0101-0511.txt / issues-0101-0511.txt+分级清单。高互动重点:#14911 c36(refactor ai-service合并到主进程)、#14631/#14049/#13468(v2 data迁移系列)、#14362 c16模型列表乱码、#14387 c15可疑遥测(关联 #18433隐私)、#13959 c10 OpenClaw Playwright CDP、#13510 c10 Mermaid渲染性能、#14365 c11(404 symlink备份)。
- 2026-08-12第五批补(覆盖检查):**发现1000触顶截断缺口**(PR 5-12~7-12、issue 5-12~6-03、PR 1-01~1-07、issue 1-01~3-06),写grab-slice.ps1(触顶自动对半切)补抓,缺口全补,**年度素材无缝全覆盖**。
- 2026-08-12第六批:**真读启动**(用户批评"看书只看标题跟章节名"后,精读改为读body全文,不再只看title):1月精读清单读4条(#12643/#12598/#12607/#12589),沉淀招式16~19(MCP递归System Prompt去重、OAuth委托SDK、PKCE公共客户端姿势、any→强类型)。**读书节奏定:每次精读批次=读body全文→沉淀招式,分级只是书架不是读书。**
- 2026-08-12第七批:**5子代理并行真读6~8月**(PR 45条+issue 28条,73条body),沉淀招式20~55(36条):PR侧五段式骨架/备选拒绝/验证账本/粒度节奏/审计取舍/渐进落地/尸检报告/定点导航/否决带失败机制/反证式测试/实测代替推断/单一事实源/敢砍敢退;issue侧双语控制变量/隔离验证/规格书式Feature/现象数据>根因猜测/证据卷宗/最小实现蓝图。完整版在 `_历史文档\CherryStudio学习素材.7z` 包内 `精读\`(5个md,已读清单+招式全文)。**亮点:招式50/52是复盘我们自己的 #18144/#18054,证明我们的issue写法已够格当教材。**
- 2026-08-12第八批:**12子代理并行真读1~6月**(PR 1-6月7个+issue 1-5月5个,179条body),沉淀招式79条(浓缩摘录见上,完整版在 `_历史文档\CherryStudio学习素材.7z` 包内 `精读\` 12份新md)。**已读登记243条(重建去重)**。核心收获:官方模板高度一致化(模板承担规范性工作,外部贡献者套模板后质感接近官方);最高频决策模式=副作用归属单一层+删除前证据枚举;验证手段新增空diff断言/抽样等价性/CI双向锁生成物。
- 2026-08-12第九批(用户点题):**#18304开发者博弈实录精读**(用户"这种开发者之间的博弈可以多学学")——zhangjiadi225×DJ/vaayne/eeee0717三轮High blockers攻防、光回复不解决施压、"回应→实现→端到端审计"循环,沉淀招式135(博弈时间线+三方权威分工+两阶段准入+attempt watermark+结构化错误+fail-closed取舍)。关联:#18452(zhangjiadi225同日开"Consolidate chat stream transactions",同一领域先行版)。
- 2026-08-12第十批(用户续点):**5个博弈型PR评论流全读**(#18438 skill-install / #18378 prompt-bindings / #18345 sidebar pin / #18192 context-settings / #18180 cross-session delivery,合计208条inline全读),沉淀招式136/137(审查者侧10条+作者侧10条博弈宝典)。重点:#18180四轮审改复审(DJ 37项审计→vaanye所有权重构→6新Blocker→probe实测死锁→signed提交+双AI自审);#18192五审查者全APPROVED(附件预算三轮回退-重做-密度问题);#18345外部贡献者教科书(35分钟批量消化一轮review)。
- 2026-08-12第十一批(用户续点):**11个补充PR评论流全读**(#17632/#17499/#17206/#17230/#17627/#17721-19/#16508/#16630/#16510,合计400+条inline),收录进《DevBattle开发者博弈实录》(独立档案,17个PR全量)。重点:#17499 vs #17206被取代闭环("复杂性在为没人选择的契约服务",再好的补丁不如消灭问题类);#16630 AI审查全绿vs人类8个A1("AI的没有发现≠没有问题");#17721纯机械迁移要AST等价性证明;#16510四线围攻16天拉锯。
- 2026-08-12第十二批(用户指令"把DevBattle的记录都精读一遍"):**6月+高互动全景盘点**(实时抓取129条候选三类评论,总评论≥10共100条);85条新候选3119条评论全文抓取,8子代理并行逐条精读,产出73收录卡+10参考卡+2跳过卡,全部收录进《DevBattle开发者博弈实录》第二批(档案27KB→292KB)。沉淀**招式138**(15条全景新招式:概念模型谈判/reachability审查/clean-room复审/状态可达性论证/文档-代码-声明三一致/默认值即契约/修复生存能力/mutation-killing测试/三档处置/第一性原理vs实测/自评先行/需求考古删除/维护者流程权/性能实测/高成本认错)。**已读登记243→328条**。
- 下一批:①6月PR三批、7~8月PR/issue二批;②1~5月deep余量继续;③issue高互动(#16078 c10已收尾参考卡);④#18452(chat stream事务化)跟进,与 #18363讨论同域。

### 年度素材覆盖表(按月,2026-01 ~ 08,全部已归档在 `_历史文档\CherryStudio学习素材.7z`,**JSON格式含body全文**)

| 月份 | PR(总/精读/略读) | issue(总/精读/略读) |
|---|---|---|
| 2026-01 | 160/77/83 | 270/114/156 |
| 2026-02 | 169/82/87 | 267/125/142 |
| 2026-03 | 364/211/153 | 435/198/237 |
| 2026-04 | 293/165/128 | 493/263/230 |
| 2026-05 | 299/170/129 | 428/241/187 |
| 2026-06 | 617/440/177 | 472/298/174 |
| 2026-07 | 786/484/302 | 307/189/118 |
| 2026-08(至12日) | 433/261/172 | 286/131/155 |
| **合计** | **3121/1890/1231** | **2958/1559/1399** |

素材库结构(2026-08-12分类,当晚调整;整体已归档为 `_历史文档\CherryStudio学习素材.7z`,以下为包内结构):`01-分级清单\`(deep/skim完整JSON含body,精读直接读即可,无需逐个查)、`02-总库\`(prs/issues-2026-all.json + dropped-2026-archive.json)、`03-工具脚本\`(grab-month/grade-json/build-index,基于 $PSScriptRoot相对路径,目录可整体搬动)、`精读\`(精读笔记md + skim-审查)。**原始抓取JSON已删(信息含于分级与总库),抓新月份时grab-month输出到根目录临时文件,分级后即删**。旧pipe格式已清理(回收站)。

**总库(2026-08-12合并优化)**:`prs-2026-all.json`(12MB)/ `issues-2026-all.json`(12MB)——统一结构,每条含:
`{ number, kind(pr|issue), title, state, author, association, createdAt, closedAt, comments, labels, url, month, grade(deep|skim), related:{fixes[],linked[]}, body, quality(full|title-only) }`
去重校验:**零重复**(3121 PR + 2958 issue);关联解析(body中Fixes/Closes #n → related.fixes):PR 727条、issue 27条含关联。**精读优先看total库的deep条目,关联能顺藤摸瓜(issue→修复PR)**。

**数据治理(2026-08-12,8子代理审查+主会话把关)**:全部skim条目2630条经子代理逐条判定(规则:纯UI小修/chore/release/i18n/deps/bot/重复/一句话求助降级,逻辑/行为/性能/安全/领域/高互动保留,不确定一律保留)。**主会话把关捞回29条**(人工抽查18条发现5条误伤:空标题Feature有内容、行为修复被误判、官方Bug报告;系统扫描强信号词再捞12条;12条空标题 [Bug] 实测body有1.5-4.3KB内容全捞回)。最终:PR降级468 / issue降级174,**已从总库JSON直接删除(用户确认"真低质可在json也删除")**——总库现为PR 2653 + issue 2784条全量完整记录,642条低质条目存档在 `dropped-2026-archive.json`(0.4MB,可从按月原始JSON或存档重建)。子代理判定文件与把关记录在 `_历史文档\CherryStudio学习素材.7z` 包内 `精读\skim-审查\`。

**补抓批次亮点(后续精读线索)**:
- 6月:#15696 c21 search DataApi、#15941 c17 agent-data、#15705 c12 api-gateway ElysiaJS重写、#15939 c13 agent runtime warm sessions、#15988 context-build(context-chef压缩,auto-compact同域)、#15992成本分析、#15991 MiniMax-M3 thinking控制
- 7月:#16838 c13 mise加固、#16884/#16925 backup restore gate(quiesce)、#16922懒加载图标、#16894 open自动上下文压缩(用户提的auto-compact!)
- 1月:#12327 reasoning_content不支持provider(Groq,我们 #18150的最早同类修)、#12314 Deepseek hybrid reasoning effort、#12281 reasoning_content空值回退
- issue侧:#15617 c10 DeepSeek V4 Flash流式、#12913 c20 openclaw启动失败、#13209 c12 MCP图片内容(EurFelux)、#13184 MCP图片300k token、#13059 c16 webdav
