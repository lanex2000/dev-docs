# 整理与规范化 · core-skills-dsh ＋ sister-mode-dsh（task-31）

> 时间：2026-10-29 16:48–17:35（北京）｜执行：女仆 bing-standard
> 边界：**未 commit**、**未重启 DSH**；只动 `core-skills-dsh/`、`sister-mode-dsh/`、`_shared/core/`（工作目录 E:/Dev）。
> 硬判据：注入文本 sha256 **改前改后必须相同** —— 见 §2，两读同值。

## 0 三行结论

1. **行为零变化**：17 段注入文本（6 段纪律＋路由表＋三档人设＋规则真源）总 digest 改前改后都是 `a2d8d8ca612ec903c20cbddc17d314b3424347030e542155f61acf50982611f2`，17153 字符一字未动；两道既有门禁（`check-rules`／`verify-sister-persona`）＋`check-chain-pointer` 全绿。
2. **四件事都做了**：①头注释按现况改正 8 处 ②重复收口 3 处（新建 2 个共享件，只加不删）③魔法数收口 5 个（取值未改）④静默点补日志 7 处。
3. **揪出「注释写了但代码没做」6 条**，其中 1 条就是你补的 `inject`；另外 2 条在范围外（`maid-agent-team-dsh`、仓根 README），只报不改。

## 1 四项判据读数

| # | 判据 | 读数 | 结论 |
|---|---|---|---|
| ① | `node --check` | 8 件全过（6 个改动件＋persona.js／obs-writer.mjs 邻件），无 FAIL | ✅ |
| ② | 注入文本 sha256 | 改前 `a2d8d8ca…2611f2`（17 段／17153 字符）→ 改后**同值** | ✅ 行为未动 |
| ③ | `check-rules.mjs` | 6 段全 `MATCH`，末行 `ALL MATCH`，`rc=0`；新增 `UNLISTED` 检查＝0 条 | ✅ |
| ④ | 改动行数 | 5 件 `+124 / −52`，另新增 2 件（共 3.1 KB） | 如实记 |

附带门禁（不是本次判据，但一并跑）：`verify-sister-persona` → **PASS**（八块逐字相同）；`check-chain-pointer` → **PASS**。

## 2 注入文本 sha256（改前/改后对照）

**怎么算的**：`E:/Dev/Cache/dsh-scratch/task31/dump.mjs` 用**真代码**取文本，不是抄常量——
`applyRulesOnly`＋`applyRouter` 喂假 ctx 收 `systemPrompt.section()` 的实参，`resolveSister()` 取三档人设，
再拼 `段名|order|字符数|sha256` 成总 digest。改前先跑一遍存 `baseline.txt`，改完再跑一遍。

| 段 | order | 字符数 | sha256（前 16） | 改后 |
|---|---|---|---|---|
| `core-skills:section:skill-router:map` | -11 | 1150 | `599d9dba21fd2404` | 同 |
| `core-skills:section:code-master:rules` | -10 | 807 | `ae38afc42cc58ae3` | 同 |
| `sister:persona:min` | 0 | 69 | `39c617aec5b4e2cf` | 同 |
| `sister:persona:base` | 0 | 2283 | `53cd6f03bef91746` | 同 |
| `sister:persona:full` | 0 | 2331 | `de0755664ba74e53` | 同 |

```text
改前：总 digest sha256  a2d8d8ca612ec903c20cbddc17d314b3424347030e542155f61acf50982611f2
改后：总 digest sha256  a2d8d8ca612ec903c20cbddc17d314b3424347030e542155f61acf50982611f2
      段数 17 ／ 字符 17153 ／ 逐段 sha256 全部相同
```

## 3 四件事逐项

### 3.1 结构梳理（头注释 vs 现况）

| 件 | 原来的注释 | 现况 | 处置 |
|---|---|---|---|
| `core-skills-dsh/lib/index.js` | 头部「导出」没有 `inject` | 代码 :44 有 `export const inject = ['systemPrompt']` | 补进导出行，并写清这是 10-28 CJS→ESM 合并漏声明（你已补代码） |
| `sister-mode-dsh/lib/index.js` | 头部「入口」没有 `PERSONA_RULES` | 代码 :497 有 `export { PERSONA_RULES }` | 补进入口行 |
| `sister-mode-dsh/lib/index.js` | 「环境变量 DSH_TUI_SISTER=auto／s／e」「文件 mode: auto／s／e」 | `e` 已停用（resolveSister 里 e→s 并记弃用日志） | 改成 `auto／s`，注明 e 按 s 处理 |
| `_shared/core/check-rules.mjs` | 「做什么：`import { readFileSync } from 'node:fs'`」（抄了首行 import）、「入口：由同件其它模块 import」 | 它是脚本，没人 import；也没有「做什么」 | 重写头三段：做什么／入口（直接 `node` 跑）／判据（末行 ALL MATCH＋rc） |
| `_shared/core/README.md` | 纪律段消费者写 `lane-rules-dsh` | 该插件 10-28 已并入 `core-skills-dsh`，盘上无此目录 | 改成 `core-skills-dsh`（含「规矩」段同句） |

### 3.2 重复收口（共享件**只加不删**）

**新增 `_shared/core/inject-sections.mjs`（2141 B）**：6 段纪律的段名／文件／order 偏移单一真源。
原来同一张表写两份——`core-skills-dsh` 的 `RULE_GUARD_NAMES`（只有段名）与 `check-rules.mjs` 的 `map`（段名→文件）；
偏一处就两边不一致。现在 `core-skills` 的 `applyRulesOnly` 直接遍历表注入，`RULE_GUARD_NAMES` 由表派生；
`check-rules.mjs` 只借它的 `RULES_DIR`（**故意不借段名表**——检查器要独立预期，否则表写错检查也跟着错，等于自证）。

**新增 `_shared/core/dsh-paths.mjs`（914 B）**：`DSH_HOME` 推导单一真源。原来 `sister-mode-dsh/lib/index.js:39` 与
`naming.js:15` 各写一份同样的 `process.env.DSH_HOME || join(homedir(), '.dsh')`，naming.js 的注释自己都写着「与 index.js 同一推导」——
两处改一处就会把游标文件写到别处（表现：名号恒第 0 套）。

**复用既有 `_shared/core/obs-writer.mjs`**：`sister-mode-dsh` 的 `logLine` 里那套 `_p`/`_ts` 北京时间戳与 `bjTimestamp()` 逐字同口径，改调用共享件。

**顺手修的一处「假绿」**：`check-rules.mjs` 原来恒 `rc=0`（末行永远 ALL MATCH 之外也退 0），接进门禁也永远不会红；现按结果给退出码，并加 `UNLISTED` 检查（`rules/` 下多出未接线的 `.md` 会报）。

### 3.3 常量与魔法数（**取值一律未改**）

| 件 | 原来 | 现在 |
|---|---|---|
| `core-skills/lib/index.js` | `applyRulesOnly` 里散着 `base - 10`／`base - 9`，`applyRouter` 里 `-11` | 顶部 `ORDER = { ROUTER: -11, RULES: -10, SOP: -9 }`，注明「单位＝cordis section order，相对 config.order」 |
| 同上 | `MAX_LISTED = 10` 无单位 | 加注 `count：日志里每类最多列几条` |
| `sister-mode/lib/index.js` | `syncSisterSections` 里 `order: 0` | `PERSONA_ORDER = 0`，注明与部署档 `deployment:persona-prefix` 同档 |
| 同上 | `detectRole` 里 `timeout: 15000` | `WEZTERM_PROBE_TIMEOUT_MS = 15000`（ms） |
| 同上 | `'deepseek-flash'` 出现 2 次 | `DEFAULT_MODEL`（model id，assemble 到达前的初值） |

### 3.4 杀死静默（7 处补日志）

| 件:位置 | 原来的静默 | 现在 |
|---|---|---|
| `core-skills:applyRulesOnly` | `config.enabled === false` 直接 `return 0` | 先记一行「按配置关闭，非故障」 |
| `core-skills:applyRouter` | 同上 `return ""` | 同上；另加「路由表已注入：段长 N 字符｜技能根 3 个」 |
| `core-skills:enumerateSkills` | `ENOENT` 直接 `continue` | 记「技能根不存在，已跳过：<dir>（插件未装＝正常）」 |
| `core-skills:registerSkillsFrom` | 非目录条目 `continue`、目录无 `SKILL.md` `continue` | 两类分别计数；无 SKILL.md 的进 `skipped`（带原因）；摘要行加「扫到 N 项（非目录 M）」 |
| `sister:syncSisterSections` | `assembly` 形状不对直接 `return` | 记「assemble 形状异常（无 sections 数组）⇒ 人设段可能缺失」 |
| `sister:resolveSister` | 未知档位静默落回 `s` | 记「未知档位 \"x\" ⇒ 按 s 处理；合法值：auto／s」 |
| `sister:saveOverride` | 空 `catch {}` 一字不留 | `console.warn` 记「档位保存失败（本次生效，重启回 auto）」 |

## 4 「注释里写了但代码没做」清单（6 条）

1. **`core-skills-dsh` 漏 `inject`**（你已补）——10-28 CJS→ESM 合并时漏的；文件头 226 行都写着「三样一起注入」，代码却没声明 `inject`。症状是整件 activate 失败、日志只有一行 `1 entry did not activate`。**已核**：`:44` 在位。
2. **`core-skills` 头「导出」漏 `inject`**——同一次合并的连带（代码有、文档无）。已补。
3. **`sister-mode` 头「入口」漏 `PERSONA_RULES`**——代码 :497 一直 `export`，头部没写。已补。
4. **`sister-mode` 头把 `e` 档当现役**——代码里 `e` 只做兼容并记弃用日志，文档仍写 `auto|s|e`。已改。
5. **`check-rules.mjs` 头三段全错**：①「做什么」抄的是首行 `import`；②「入口：由同件其它模块 import」不实（全仓没人 import 它，它是脚本）；③「判据」没提退出码，实际恒 0 ⇒ 接门禁也不会红。已重写并加 `rc`／`UNLISTED`。
6. **`_shared/core/README.md` 的消费者写 `lane-rules-dsh`**——该目录 10-28 已并入 `core-skills-dsh`，盘上查无此件（`ls` 七个 profile 里也没有引用）。已改。

**范围内另有 3 处「历史名保留、故意不改」**（改它＝改行为，故只记）：`core-skills` 的日志前缀 `[lane-rules-dsh]`、折叠兜底 `marker: "lane-rules-dsh"`、段名 `dev-sop:*`／`code-master:*`——这些名字是**运行时身份**（fold-fallback 靠 marker 找段、guardNames 靠段名兜底），换名等于换接线，留给后续专门的迁移批次。

## 5 改动清单

```text
 _shared/core/README.md        |  16 +++++++--     纪律段消费者改正 + 2026-10-29 加件表
 _shared/core/check-rules.mjs  |  29 +++++++++----   头改正 + 目录引共享 + UNLISTED + 退出码
 core-skills-dsh/lib/index.js  |  84 ++++++++++++---  ORDER 常量、6 段循环注入、4 处静默补日志、头改正
 sister-mode-dsh/lib/index.js  |  37 ++++++++----    共享件导入、4 个常量、3 处静默补日志、头改正
 sister-mode-dsh/lib/naming.js |   6 ++--           DSH_HOME 改引共享件
 5 files changed, 124 insertions(+), 52 deletions(-)
 新增（未跟踪）：_shared/core/inject-sections.mjs、_shared/core/dsh-paths.mjs
```

## 6 未核

1. **没在真机验证「注入到 system prompt 的最终文本」**：只验到「插件交给 `ctx.systemPrompt.section()` 的实参」这一层（这正是本件能控的全部）；宿主拼装／折叠兜底之后的成品文本没抓（不许重启 DSH）。
2. **两处超范围发现，只报不改**：`maid-agent-team-dsh/lib/text-blocks.js:17` 注释仍写「dev-sop.rules.md 的 R17 已由 lane-rules-dsh 每轮注入」（该件已不在盘）；`E:/Dev/DSH-Plugins/README.md:45` 仍把 `lane-rules-dsh` 说成现役。这两处不在允许目录内。
3. **`UNLISTED` 检查的边界**：只查 `rules/` 下多出来的 `.md`；反向（map 里写了但文件不存在）由原有 MISSING 分支管，已覆盖。
4. **`process.exitCode` 是行为改动**（虽然只影响检查脚本）：若某处调用方习惯「rc 恒 0」，现在会因真错误变红。我判这是修正假绿，但若你不接受，回退只需删最后一行。
5. **`sister-mode` 的 `Config`/`runtimeTier` 没动**：档位优先级（env > 设置文档 > profile 推导）是 2026-10-09 裁过的口径，未复核、未改。
6. **`core-skills` 的 `parseSkillFile` 未动**：其 CRLF 正则（`/^---\r?\n/`）与技能件写法有关，属既有约定，未复核全部 11 件技能的实际换行。
