# 09 DSH 结构与拆件深度 · 深化补充（独立提案）
> 本件为 2026-10-28 快照；读数以合订根 README 与 05-梳理-20261029（尤其 07-事实表与口径）为准，本件正文不改。

> 面：插件 `lib/` 的结构与拆件深度。本文件只提我这一面能落判据的东西，不重复 v2 的 18 项。
> 读数出处一律是本节末尾命令（自己跑的）；未跑过的数不写。

## ① 范围缺口

v2 §2 契约只写了三条阈值（入口 ≤300／域件 ≤400／`apply` ≤120），实测现状是 **53 件 lib `.js` 里 >300 行只剩 2 件**（`assemble.js` 678／`sister-mode-dsh/lib/index.js` 497），也就是说**阈值快要全绿了，而阈值本身没有回答四件事**：

1. **拆到哪停**：≤300 是「长度」判据，不是「职责」判据。今天 `maid-agent-team-dsh/lib/index.js` 340 行就是反例——它超阈值不是因为职责多，而是因为我把装配前置段留在里面；反过来同一天我把 `procedure.js` 从 395 拆成 37＋123＋102＋163，四件都 ≤300、`node --check` 全过、导出面逐字不变，但**没有任何一条判据能证明这四刀切在了职责边界上**（是我按规则/探测/报告闸切的，判据只验了语法与导出）。
2. **拆完谁保证不再长回去**：无。今天 8 个入口件全部有头注释，但**只有 8/53 件的头注释里写了「依赖谁／被谁用」**（实测），也就没有反向索引可查；新增一段代码回填进入口件时，唯一会响的是「行数超 300」——回填到 299 就永远静默。
3. **环怎么防**：无闸。今天 `maid` 插件静态 import 图 **0 条环**（实测 DFS），但这是人手修出来的：`notice↔assemble` 那条环今天才拆掉（`269d1af` 把 `tighten` 挪进 `notice.js`，import 面只剩 `node:child_process` 与 `./transcript.js`），`legacy→assemble` 改名也刚收口（`8d00c66`）。**环的复发不需要新事故，只需要下一次「顺手 import」**，而 `fixed-checks` 八条固定件里没有一条看 import 图。
4. **跨插件越界判据**：无。`lib/` 里引 `_shared` 的 **4 件**（`dsh-obs` 两件、`dsh-stream` 两件）今天都合法，但「什么算合法」没写下来；v2 第 6 项只做 `_shared` 三分划界，没管「谁能引、引什么算越界」。
5. **死件发现**：无。今天我自己就造过一个——`lib/anchored-store.js` 写完后索引里无人引用，靠人工想起才发现；而 `lib` 里被 import 0 次的件实测 **8 件**（含各目录 `index` 入口，扣掉入口后仍有非入口件）。没有周期性扫描，死件只能等下次拆件时被眼睛撞见。
6. **导出面靠手搓**：无机器基线（实测插件根下导出面基线文件 **0 件**）。今天两次拆件的「导出名逐字不变」都是我临时写 node 脚本比的（maid 16 名、dsh-inbox 3 名），脚本跑完就删——**下一次拆件谁都不会再写一遍**，改名事故会直接静默。

7. **拆件前后「行为等价」也没判据**：今天我拆 5 件，每一件的等价性都是我自己写桩 `ctx`（`on/get/tools.register/systemPrompt.section` 四类面）手搓出来的——`ctx.on` 名单、注册工具 17 件、`hatch → armed=true → read 被拦` 都是临时脚本，跑完就删。**下次拆件的人不会重写一遍**，于是「拆完功能少一半」只能靠人肉回归。
## ② 判据加深（对 v2 已有项）

- **T08（已覆盖，建议加深）**：v2 只要求「仓内无 ≥300 行入口件」。加深为**三条同时成立**才叫拆完：①入口件 ≤300 且入口件内**不出现业务正则/业务分支**（只允许注册、装配、转发）；②每个导出名在拆前拆后**逐字相同**（机器比对，非人眼）；③拆出的子件在头注释里写明「依赖谁／被谁用」，否则不计入完成。理由见 ①-1：`procedure.js` 四刀全绿但无人能证职责边界。
- **v2 §2 契约（已覆盖，建议加深）**：`apply ≤120` 之外再补一条 **`apply` 内不许出现 `try { await import(...) }` 之外的业务判定**——今天 `index.js` 的 `apply` 里还留着宿主判定与 solo 分支（我这一轮把前者留在原地、后者抽出失败后回退过），120 行阈值管不住这件事。
- **本组第 5 项（`assemble.js` 678 → 两件，已覆盖，建议加深）**：加深为「拆完跑一次导出面比对并落基线文件」，否则 678 拆成 350＋220 之后，`apply(ctx, config, {record})` 的第三参签名变化仍可能静默（今天 `wireSession` 就因为多传了块内私有的 `SOP` 直接 ReferenceError 一次）。
- **固定件集合（v2 §5，已覆盖，建议加深）**：验收写「默认集全绿」还不够——今天 `fixed-checks` 是 **6/8**（两条 FAIL：`shared:freshness` 因未重启、`maid:inject` 因他人未提交改动挪走基线）。加深为：**每条 FAIL 必须在报告里贴原文读数并注明「归因于谁」**，否则「全绿」会被当成可以糊过去的字。

## ③ 新增提案（表格）

| 编号 | 要动的落点 | 为什么现在不做会出事 | 验收判据（怎么打红） | 风险与回退 |
| --- | --- | --- | --- | --- |
| S-结构-01 | `E:\Dev\DSH-Plugins\_shared\core\fixed-checks.mjs`（新增固定件 `shared:export-surface`）＋基线 `E:\Dev\DSH-Plugins\<插件>\docs\export-baseline.json` | 导出面今天 0 基线、靠手搓脚本；改名/删导出类事故在 `node --check` 与导入冒烟下**全绿**（ESM 允许导出减少，调用方运行时才炸） | 固定件对每个插件 `import()` 后比 `Object.keys().sort()` 与基线；**打红**：随手删 `procedure.js` 的 `checkNoStall` 导出重跑 ⇒ 必 FAIL 并指名缺哪名 | 新增件默认全绿才进默认集；回退＝从默认集摘掉该件，基线文件留档 |
| S-结构-02 | `E:\Dev\DSH-Plugins\_shared\core\fixed-checks.mjs`（新增 `shared:no-cycle`）＋落点覆盖 `E:\Dev\DSH-Plugins\*\lib\**\*.js` | 今天 maid 0 条环是人手拆出来的（`269d1af`／`8d00c66`），八条固定件无一看 import 图；下一次顺手 import 就复发，且环在 ESM 下表现为**首屏随机 TDZ/undefined**，最难查 | 对每插件 `lib/` 建静态 import 图跑 DFS，有环即 FAIL 并打印环路径；**打红**：临时在 `notice.js` 加一行 `import { gateNoticeText } from './assemble.js'` 重跑 ⇒ 必 FAIL 并打出 `notice → assemble → notice` | 静态解析只认相对路径 import（今天实测覆盖 53/53 件）；回退＝摘件 |
| S-结构-03 | `E:\Dev\DSH-Plugins\_shared\core\fixed-checks.mjs`（新增 `shared:dead-file`）＋白名单 `docs/dead-file-allow.txt` | 我今天亲手造过死件 `lib/anchored-store.js`（写完无人引用，人工想起才发现）；实测 `lib` 下被 import 0 次 8 件（含各 `index`） | 扫 `lib/**/*.js`，入口（`index.js` 与被 `package.json` 引用者）之外凡 indegree=0 即 FAIL 并列名；**打红**：新建 `lib/zz-dead.js` 导出个空函数重跑 ⇒ 必 FAIL 指名它 | 白名单给「即将接线的半成品」留口，条目须带日期与责任人；回退＝摘件 |
| S-结构-04 | `E:\Dev\DSH-Plugins\_shared\core\fixed-checks.mjs`（新增 `shared:assembly-only`）＋落点 `E:\Dev\DSH-Plugins\maid-agent-team-dsh\lib\index.js`、`sister-mode-dsh\lib\index.js` | v2 只卡行数（≤300/≤120），管不住「入口件里塞业务判定」；今天 `index.js` 340 行仍超、且 `apply` 里还留着宿主判定与 solo 分支（抽出失败已回退） | 入口件里**不许**出现业务正则字面量（`/…/` 出现在 `if`/`const` 右侧）与 `try/catch` 包裹的业务分支，只允许注册/装配/转发；**打红**：在入口件加 `const RE_X = /foo/;` 与一个 `if (RE_X.test(x))` ⇒ 必 FAIL | 会有误报（如 `HOST` 判定），白名单标注 `// assembly-exempt: 宿主判定`；回退＝摘件 |
| S-结构-05 | `E:\Dev\DSH-Plugins\_shared\core\fixed-checks.mjs`（新增 `shared:shared-boundary`）＋清单 `E:\Dev\DSH-Plugins\_shared\docs\consumer-allowlist.json` | `lib/` 里引 `_shared` 的 4 件今天都合法但无判据；下一次谁顺手 import 一个 `_shared` 私有件，就变成跨插件隐式耦合，改 `_shared` 时无声波及 | 4 件逐一登记「引了哪个文件、为什么」；新增引用即 FAIL；**打红**：在 `dsh-stream/lib/components/dedupe.js` 多引一个 `_shared` 未登记件 ⇒ 必 FAIL | 清单要人维护；回退＝摘件，保留清单当文档 |
| S-结构-06 | `E:\Dev\DSH-Plugins\maid-agent-team-dsh\lib\index.js`（继续拆）＋新件 `lib/apply-prologue.js` | 本单唯一未达标项：340 行 > 300。两次激进切法（anchored-store 接入／solo 分支抽出）都切出 `Unexpected token '}'`，回退后仍差 40 行 | 抽出「宿主判定＋三日志＋RECORDER」返回 deps 包后：index ≤300、16 名导出逐字不变、桩 ctx 的 `ctx.on` 名单与 17 件工具逐条不变 | 已试两次失败，第三次须先备份 `git stash` 语义的副本；回退＝`git checkout -- lib/index.js` 并保留本单其余拆件 |
| S-结构-07 | `C:\Users\LANE\Desktop\文档合订-20261029\01-大更新\大更新计划-v2.md` §2 契约（由汇总人改，我只提）＋落点 `E:\Dev\DSH-Plugins\*\lib\**\*.js` | 只有上限没有下限 ⇒ 会出现 10 行的「件」把一件事切碎：今天 `paths.js` 18 行、`session-wire.js` 19 行已到临界，再往下切，改一条规则要开四个文件 | 域件 <50 行默认不独立成件（并入最近邻域件）；**打红**：把 `procedure-probe.js` 再拆出一个 12 行的件重跑 ⇒ 该件必 FAIL（提示并入） | 少量「单一常量/单一工厂」天然短件需例外清单；回退＝摘件、契约回退到只写上限 |


顺序建议（给汇总人，不占判据）：先 `S-结构-01`＋`02`（今天就能打红、无需新增白名单），再 `S-结构-03`＋`05`（要白名单，需要一天观察误报），最后 `S-结构-04`＋`07`（要动 v2 契约文字，必须一次说清「入口件允许什么」）。
`S-结构-06` 与上述判据无依赖，可独立进行；但它改的是 `lib/index.js`，与任何正在拆 maid 的人**必须错开**（同文件不许两人写）。

## ④ 风险

1. **判据通胀**：一次加 5 条固定件会把默认集从 8 条推到 13 条，`fixed-checks` 变慢、且每条都要维护白名单。建议**分批**：先 `shared:export-surface`＋`shared:no-cycle`（两条都能今天打红），其余三条等 T08 收口后再进。
2. **静态解析的盲区**：S-结构-02/03 只看相对路径静态 `import`；动态 `await import('./assemble.js')`（`toolface`／`call-gate` 里都有）与字符串拼接路径不在图里。**必须写明「本件只证明静态图无环」**，别当全局保证。
3. **`assembly-only` 最易误伤**：今天 `index.js` 的 `HOST` 判定就是入口件里的业务逻辑，会被误报。要么白名单，要么承认「入口件允许宿主判定」并把它写进 v2 契约——**两选一，必须写死**，否则下一个人按判据改代码会把功能改坏。
4. **拆过头**：`procedure.js` 四件（37/123/102/163）已接近「一件一函数」的边界，再往细拆会让「改一条规则要开四个文件」。建议在契约里补一句**下限**：域件 ≥50 行才配独立成件（今天 `paths.js` 18 行、`session-wire.js` 19 行已是临界）。
5. **S-结构-06 有再次切坏的风险**：同一份文件我已两次把语法切破（`Unexpected token '}'`），第三次若仍用一次性脚本改，建议先 `git add` 现状再改，坏了能直接回。
6. **本文件自身的数据有效期**：所有读数都是今天这一次扫描（53 件／2 件超 300／8 件头注释写依赖／4 件引 `_shared`／0 条环）。别人今天还在拆（T08 另 4 件、T10–T16），**明天这些数字就变了**；判据进 `fixed-checks` 之后应以固定件输出为准，不要引用本文件的数当结论。
7. **白名单会腐烂**：`S-结构-03/05` 都需要「例外清单」，而例外清单没有过期机制就会变成第二个真相源。建议每条例外必须写 `到期日`，到期未复评则固定件**主动 FAIL**（把腐烂变成报警，而不是把报警变成静音）。

---

读数命令（全部在本机跑过，2026-10-28）：
· 行数与件数：脚本遍历 `E:\Dev\DSH-Plugins\*\lib\**\*.js`，`readFileSync().split('\n').length - 1`；结果＝53 件、>300 两件（`assemble.js` 678／`sister-mode-dsh/lib/index.js` 497）。
· 环检测：同脚本对 `maid-agent-team-dsh/lib` 建 `from './x'` 静态图跑 DFS；结果＝0 条环。
· 头注释：取每件前 14 行，正则 `依赖|被谁用|上游|下游`；结果＝53/53 有头注释、8/53 写了依赖关系。
· 跨插件引用：统计 `lib/**` 内 `from '..._shared...'`；结果＝4 件（`dsh-obs` 2／`dsh-stream` 2）。
· 反向引用：同图算 indegree；结果＝被引最多 `dispatch.js×4`／`relay-source.js×4`，indegree=0 共 8 件（含各 `index`）。
· 导出面基线：插件根下按 `export.*baseline|baseline.*export` 匹配；结果＝0 件。
（本文件不改 `../../01-计划/历史/大更新计划-v2.md`、不碰 `../../04-执行/占用表.md`、不碰 `补充/01–08`；与我同面的 `01-DSH骨架与拆件.md` 有交叠处已在 ② 标注「已覆盖，建议加深」。）