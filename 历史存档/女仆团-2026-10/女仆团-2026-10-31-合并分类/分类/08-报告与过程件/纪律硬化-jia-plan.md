# 纪律硬化 · 三条软约束变硬（jia-plan · task-32）

> 时间：2026-10-29 16:50–17:20（北京）｜范围：只动 `DSH-Plugins/maid-agent-team-dsh/`｜未 commit、未重启 DSH、未改任务板字段与工具签名。
> 判据脚本：`E:/Dev/Cache/dsh-scratch/maid-gates-test.mjs`（桩测，16 case 全 PASS）。

## 0 三行结论

1. 三条都从「靠调用方自报」变成「按数据真算」：写作用域重叠真判（不再信 `sameFile`）、人数 ≥6 真摘 `spawn_teammate`、桌面档真挂装配钩子剥子代理——每条都有环境变量开关，默认开。
2. 桩测 16/16 PASS：重叠（大小写＋反斜杠混写）必拒、不重叠放行、`sameFile` 兜底仍在、开关设 0 能退回旧行为；`memberGate(6)` 给出「已达上限…先散班或复用现有格」；模拟桌面 assemble 在 6 人时工具面只剩 `read_file`、3 人时 `spawn_teammate` 保留、root 平面原样放行。
3. `node --check` 三条全过；仓里只多这三处未提交改动（另 `core-skills-dsh/lib/index.js` 与 `?? maid-flow-dsh/` 不是我的，未碰）。

## 一、① 同文件禁双写：从「自报布尔」改为「前缀重叠」

- **位置**：`lib/modules/division.js`（`judge()` 原第 79 行；新增 `normalizeScope`／`scopesOverlap`／`firstOverlap`）。
- **改前**：`if (sameFile) fails.push(有块要写同一个文件…)`——只认调用方传进来的 `sameFile: true`，自报 false 就没人拦（正是我们查出来的「其实是软的」）。
- **改后**：给了两份写作用域就算重叠——归一（反斜杠→斜杠、去 `./`、去尾斜杠、小写）后按路径段判前缀；命中即 push「写作用域重叠：A ↔ B（同文件禁双写）」，**是拒不是 warning**。`sameFile` 只作老调用方兜底；`v.members` 一并纳入人数判据。
- **判据（桩测）**：
  - `firstOverlap([DSH-Plugins/maid-agent-team-dsh],[dsh-plugins\maid-agent-team-dsh\lib\assemble.js])` → 命中 `{a,b}`；`judge` → `不叫，自己做完`（C1 通过）
  - 换成 `E:/Dev/Projects/pc-registry` → `可以叫`（C1 通过）
  - 只传 `sameFile: true` → 仍拒（C1 兜底通过）
  - `MAID_GATE_SCOPES=0` → 重叠不判、回到旧行为（C1 开关通过）
- **回退开关**：`MAID_GATE_SCOPES=0`（默认开＝空值即开）。

## 二、② 全体 ≤6：加计数闸

- **位置**：`lib/modules/division.js`（`MAX_MEMBERS`／`memberGate`／`readMemberCount`）＋ `lib/tool-strip.js`（`stripSpawnTool`／`wireDesktopStrips` 的 spawn 分支）＋ `lib/index.js`（桌面档挂 `countMembers`）。
- **改前**：`judge()` 只查 `blocks > 5`（要几块），**没有任何地方数现役人数**——`spawn` 是宿主工具，插件原先碰不到。
- **改后**：`memberGate(count)` ≥6 即 `{ok:false, text: 已达上限（6 人，含女仆长）：先散班或复用现有格，别新起。}`；装配边界在 `context.scope` 存在时，人数 ≥6 就把 `spawn_teammate` 从工具面摘掉（模型看不到就不会起人，与零提问／禁子代理同一手法）。人数来源＝`<DATA_ROOT>/state/members.json`（数组或 `{members:[]}`），读不到 ⇒ `null` ＝未知 ⇒ **不摘、不误拦**。
- **判据（桩测）**：`memberGate(6).ok===false` 且文案含「已达上限」「散班或复用」；`memberGate(5).ok===true`；`judge({members:6})` → 不叫；模拟装配 `count=6` → 工具面 `[read_file]`（`subagent`／`subagent_fork`／`spawn_teammate` 全摘）；`count=3` → `[read_file, spawn_teammate]`；`count=null` → `spawn_teammate` 保留。
- **回退开关**：`MAID_GATE_MAX6=0`（默认开）。

## 三、③ 禁子代理：桌面档也挂

- **位置**：`lib/tool-strip.js`（新增 `wireDesktopStrips`／`noSubagentGateEnabled`）＋ `lib/index.js`（桌面分支调用）。
- **改前**：两个 strip 只在 TUI 分支生效——`index.js` 里 `if (IS_TUI) legacy.apply(...)`，桌面档走 else，**压根没经过 `system-prompt/assemble`** ⇒ 桌面档这条只是提示文字。
- **改后**：桌面档单独挂一条 `system-prompt/assemble`，只做两件纯变换（剥子代理类／≥6 剥 `spawn_teammate`）；与 TUI 同口径——只在 `context.scope` 存在（agent 平面）时动手，root 平面原样放行（否则撞注册，10-02 那次事故的教训）。
- **判据（桩测）**：模拟桌面组装，`scope={kind:agent}` 且 6 人 → 结果只剩 `read_file`；3 人 → 子代理已摘、`spawn_teammate` 留；`context={}`（root）→ 原样含 `subagent`；`MAID_GATE_NOSUBAGENT=0` → `subagent`／`subagent_fork` 保留。
- **回退开关**：`MAID_GATE_NOSUBAGENT=0`（默认开）。

## 四、怎么验（命令＋读数）

```
$ node --check lib/modules/division.js && node --check lib/tool-strip.js && node --check lib/index.js
OK lib/modules/division.js
OK lib/tool-strip.js
OK lib/index.js

$ node E:/Dev/Cache/dsh-scratch/maid-gates-test.mjs
PASS  C1 前缀重叠（大小写+反斜杠）  [{a:DSH-Plugins/maid-agent-team-dsh, b:dsh-plugins\\maid-agent-team-dsh\\lib\\assemble.js}]
PASS  C1 重叠 ⇒ 拒  [不叫，自己做完]
PASS  C1 不重叠 ⇒ 过  [可以叫]
PASS  C1 sameFile 兜底仍在  [不叫，自己做完]
PASS  C1 开关 MAID_GATE_SCOPES=0 ⇒ 不判重叠  [可以叫]
PASS  C2 memberGate(6) ⇒ 拒  [已达上限（6 人，含女仆长）：先散班或复用现有格，别新起。]
PASS  C2 judge(members=6) ⇒ 拒  [不叫，自己做完]
PASS  C3 现役6人：subagent 已摘  [read_file]
PASS  C3 现役6人：spawn_teammate 已摘  [read_file]
PASS  C3 现役3人：subagent 摘、spawn 留  [read_file,spawn_teammate]
PASS  C3 人数未知：spawn 保留（不误拦）  [read_file,spawn_teammate]
PASS  C3 root 平面（无 scope）：原样放行  [subagent,spawn_teammate]
PASS  C3 开关 MAID_GATE_NOSUBAGENT=0：subagent 保留  [read_file,subagent,subagent_fork]
合计 PASS=16  FAIL=0
```

## 五、没验什么

1. **没在真机装配上验**：三条都只有桩测（构造重叠 scopes、构造 6 人、模拟桌面 assemble）。真判据要重启 DSH 后看日志里有「装配闸：已挂（桌面档：禁子代理／人数闸）」＋ 一轮真实装配的「摘子代理 N 件」行——按边界没重启。
2. **人数来源是「名册文件」而不是宿主 roster**：插件拿不到宿主 `list_agents` 的调用权（`deskassist.js:16` 同款约束），所以 `readMemberCount` 读 `state/members.json`；盘上现在没这个文件 ⇒ 人数＝未知 ⇒ 人数闸**实际是静默的**（不误拦，但也不拦）。要让 ② 真生效，得有人维护名册（列成待办，没自作主张去写）。
3. **`judge()` 的新参数没人传**：`maid_split` 工具签名按边界没改，它的 `sameFile` 仍是布尔输入 ⇒ ①的真算只在调用方传 `scopes` 时生效。要彻底变硬得让 `maid_split` 收两份 scopes（改工具面，超出本单边界）。
4. **`index.js` 桌面分支没在真宿主跑过**：`ctx.on` 存在性、`RECORDER.note` 打点、`LOGGER` 复用只做了静态核对（`node --check` 过）。

## 六、风险

1. **摘 `spawn_teammate` 是「静默能力消失」**：模型只看得到工具不存在，收不到「已达上限」提示（`memberGate.text` 没人注入上下文）。要让人知道为何不能叫人，得把该文案拼进分工注入段——本单未做，留待裁。
2. **前缀判据误伤面**：`E:/Dev` 与 `E:/DevX` 不会误判（按段边界），但 `DSH-Plugins` 与 `DSH-Plugins/maid-agent-team-dsh` 会判重叠——这是**有意**（父目录 vs 子目录确实会撞文件）。只想表达「同一棵树的两个目录」时，作用域要写得更细。
3. **名册写了却忘更新**：会变成「明明散了班还摘 spawn」的假阻。缓解：读不到或 JSON 坏 ⇒ 当未知；只有名册明确 ≥6 才摘。
4. **两处未提交改动与我并存**：`core-skills-dsh/lib/index.js`（M）与 `maid-flow-dsh/`（??）不是本单产物；按边界没 commit、也没碰，报账点名以免被当成我的。

