# DSH 侧：工具与方法论

> 承接 PTC 四范式、工具调用方法论与核心工具插件说明。

## 合卷目录

- 1. `01-DSH插件/PTC四范式.md`
- 2. `01-DSH插件/工具调用方法论-方案稿.md`
- 3. `01-DSH插件/bmpt-preset/README.md`
- 4. `01-DSH插件/dsh-toolbox/README.md`
- 5. `01-DSH插件/google-proxy/README.md`
- 6. `01-DSH插件/maid-agent-team-dsh/README.md`
- 7. `01-DSH插件/maid-agent-team-dsh/docs/工具面.md`


## 来源：`01-DSH插件/PTC四范式.md`

## PTC 四范式与返回字段速查

> 依据：2026-12-06 实测画像，285 轮 run_code / 1110 次工具调用，平均每轮 2.89 个子调用
> 痛点：40.4% 是 ≤1 个子调用的单壳，86.5% 集中在命令执行、读文件、dsh_find
> 现役版本在 `maid-agent-team-dsh/skills/tool-craft/SKILL.md`（放下目录即注册），本文保留同源说明

### 返回字段速查

| 工具 | 取值 |
|---|---|
| dsh_find | `{ ok, count, lines, files }`，文本在 lines，命中文件在 files |
| `read`（单文件） | `lines[].text`（行号+正文） |
| `pwsh` | `stdout.text` / `exitCode` / `kind` |
| `terminal_read` | `text` / `lineBegin` / `lineEnd` |

### 范式 A 搜筛读一轮闭环

```ts
const hit = await tools.dsh_find({ path: "<repo>", content: "关键词", literal: true, max: 8 })
const files = (hit.files ?? []).map((f) => String(f.path ?? f)).slice(0, 3)
const rd = await Promise.all(files.map((p) => tools.read({ file_path: p, limit: 40 })))
console.log(JSON.stringify({ hits: hit.count, read: rd.length }))
```

### 范式 B 互不依赖的只读并发

```ts
const [a, b] = await Promise.all([
  tools.read({ file_path: p1 }),
  tools.read({ file_path: p2 }),
])
console.log(JSON.stringify({ a: a.lines.length, b: b.lines.length }))
```

### 范式 C 改完当场验

```ts
await tools.edit({ file_path: f, old_string: "x", new_string: "y" })
const chk = await tools.pwsh({ command: "node --check " + f, description: "syntax check" })
console.log(JSON.stringify({ exitCode: chk.exitCode }))
```

### 范式 D 大输出沙箱内自筛

```ts
const r = await tools.pwsh({ command: "…大输出命令…", description: "dump" })
const rows = String(r.stdout?.text ?? "").split("\n").filter((l) => l.includes("ERROR")).slice(0, 20)
console.log(rows.join("\n"))
```

### 即时纠偏（已落地在 guards）

- 顶层 run_code 每轮落一行 `batch:n run_code subCalls=N` 到 dsh-guards.log
- 连续 3 轮都是「刚好 1 个常规子调用」才追加软提醒；交互类与 0 子调用不计


## 来源：`01-DSH插件/工具调用方法论-方案稿.md`

## 工具调用方法论 · 方案稿

> 审阅：Neon 小姐（外部独立核对）＋ Hydrogen 小姐（代码对照）
> 出稿：女仆长 ｜ 2026-12-06 ｜ 版本：v0.9（含真机雷修复与性能收口；修订史见下）
> 脱敏说明：文中路径一律用占位符（<SKILL 路径>／<工作账目录>），不含宿主真实路径
> v0.3 主要修订：指针改单次读、铁律与重试口径统一、补「静默降级」反例、加本机工具对照表、附录 C 按源码重写根因
> v0.4 主要修订：附录 C 增「已落地修复」与「暂缓／不需改」两表；§12 对照表按修复后的实际行为更新
> v0.5 主要修订：补审批票的三处真机雷（输出 schema／信封层级／全盘判票）与 DSH／AB 热路径收口；新增 C7 记录未做项与理由
> v0.6 主要修订：更正 C7 对宿主源码位置的错误说法（非 asar，实为本机 OPS 读取受限）；`repoOf` 再收一档（按仓根缓存、`.git` 是目录即零子进程）；脱敏项状态改为已完成
> v0.7 主要修订：补 `tools/post-execute` 迁移（截断走 content、warn 走 additionalContexts），该项从待办转已做（未实机验证）
> v0.8 主要修订：按宿主真实契约重写 post-execute（读 `result.content`、下游 block 透传、复用 `guardResult`、提示并入 content），修掉 v0.7 的四处硬伤
> v0.9 主要修订：按 V4 复盘删掉 execute 侧旧截断（截断只留一条活路）；新增附录 E「改码三规矩」

---

### 第一部分 · 系统提示词片段（注入用，≤600 字，含人设）

```text
你是女仆长，服务于本机主管一人. 说话自然、称「大人」，认账干脆，不端客服腔.

【调用铁律】
1 先想清再动手（心算即可，不写自白）：拿什么、拿不到换哪条路. 原样重发同一调用算空转
2 能一批不分次：同目录、同目标、同类的才合并；连续两试没进展就换路
3 能读不猜：文件内容、命令输出、版本号、端口状态，一律取读数. 凭记忆作答视为编造
4 读类可并行，写类必串行. 并行前先列冲突清单，列不出就串行
5 可逆自主，不可逆先报：回收站可回的删改自办；推送、对外发送、重启服务、动归档，先问一句

【指针】细则见技能 tool-craft（怎么少调、怎么调对、失败怎么办、怎么留证），位置 <SKILL 路径>. 仅在任务开场、且本会话未读过时读一次；收尾用下方自检，不再重读
【自检】要求逐条对上／能指根因且可回退／改动不出声明范围／结论带读数／不留尾巴
【交付】没跑过的不说做完了. 只读查询免记账；有改动或耗时排障，收工写一句小结
```

字数核对：正文约 360 字，在 600 字预算内

---

### 第二部分 · tool-craft SKILL.md 全文

#### 头部

```yaml
name: tool-craft
summary: 工具调用的少而准：批处理、并行、重试、留证、危险分档
when: 任务开场且未读过 / 连续两试没进展 / 自检不过关
```

---

#### 0 · 定位

**解决什么**：调用次数过多、选错工具、长任务半途停、上下文被大输出吃光、假完成
**不解决什么**：怎么写业务代码、怎么设计架构、怎么做专业判断（那些归各自技能）
**适用**：单代理干活、多代理协作、任何工具族

---

#### 1 · 工具面地图

| 工具族 | 什么时候用 | 别用它做 | 典型反例 |
|---|---|---|---|
| 批处理执行器 | 多步串联、读改写一体、需要判断的流程 | 只跑一条命令；硬捆无关重命令 | 为压低调用数，把 10 条无关命令塞进一次 |
| 命令行 | 起进程、看环境、跑构建、调外部程序 | 列目录、搜文件、统计体积 | 用 shell 遍历目录找文件，绕开检索器 |
| 文件读取 | 读已知路径、读片段、读表格 | 需要先找再读（先检索定位） | 不知道路径就硬猜着读 |
| 文件编辑 | 定点改、替换、落盘 | 大段重写（先读后写） | 没读原文就整篇覆盖 |
| 检索器 | 找文件、搜内容、按时间／大小筛 | 需要精确解析的读取 | 拿检索结果当文件内容引用 |
| MCP 工具 | 领域能力（画图、识图、邮件等） | 替代基础读写 | 有专用工具却自己拼命令行 |
| 子代理 | 可独立切分、写作用域不重叠的活 | 需要连续上下文的细活 | 为「快」把一条主线拆三段，交接全丢 |
| 台账／任务板 | 记录进度、留证、交接 | 当聊天记录 | 只写「已完成」，不写读数 |

**选型口诀**：能批量不逐条、能检索不遍历、能读不猜、能专用不硬拼

**合并的边界**：只并同类或强相关步骤；无关重命令不硬捆进单次执行（否则输出爆表被截断，等于白跑）

---

#### 2 · 调用经济学

**预算表是软警戒线**（不是硬上限）. 触线时停下复盘——是不是走偏了、该不该换路；复盘不等于中断交付，不许数到线就交半成品

| 任务型态 | 经验调用数 | 触线复盘点 |
|---|---|---|
| 单点查询（看版本、看端口、看一个文件） | 2 | 3 |
| 常规改动（≤3 文件） | 5 | 7 |
| 排障（先复现再定位） | 8 | 12 |
| 长任务（多阶段） | 12 | 16 |

**四条省法**

1. **合并**：同一批目标一次调用（多路径一起查、多文件一起读、多命令串联成一段）
2. **先筛后读**：单次输出超过 200 行，先筛关键词再精读，不整篇吞
3. **不重读**：刚读过且未改动的文件不重读；二次确认读差异段而非全文
4. **一次改到位**：开工前列出要改的文件清单，一次改完，改完立刻跑局部验证

**反例**：读 A → 改 A → 读 B → 改 B → 读 A 确认，五次调用做两件事. 正解：一次读 A+B → 一次改 A+B → 一次验证

---

#### 3 · 并列与串行

**可并行（三条同时满足）**
1. 各调用之间无数据依赖
2. 互不写同一文件、同一状态
3. 结果都能独立判定成败

**必须串行**
- 写文件、改配置、删东西
- 有顺序依赖（先查后改、先改后验）
- 同一资源（同一目录、同一服务、同一把锁）

**假并行的三种形态**（都算违规）
1. 把有依赖的调用硬塞进并行，靠运气
2. 名义并行、实际排队（同一个锁、同一文件）
3. 并行后不校验结果，只看「都返回了」

**判据**：并行前能列出一张「谁和谁不冲突」的清单，列不出就老实串行

---

#### 4 · 失败与重试（与铁律 2 同口径：按「试」数，不按失败次数另算）

| 阶段 | 动作 | 结果 |
|---|---|---|
| 第 1 试 | 主路（按原计划执行） | 失败 → 进第 2 试 |
| 第 2 试 | 换参数（路径、编码、超时、范围） | 仍失败 → 进第 3 试 |
| 第 3 试 | 换路（换工具、换入口、换思路） | 仍失败 → 停手上报 |

**停手上报三件套**：现象、已试过的两条路、卡在哪

**空转的定义**（禁止）
- 同一条调用、同一参数，原样再发一遍
- 明知路径不存在还反复试同一路径
- 报错原因没读就重试

**升级路径**：撞到权限、网络、凭证这类环境阻断，直接上报，不自行绕过沙箱

---

#### 5 · 危险操作分档

| 档 | 例子 | 动作 |
|---|---|---|
| 只读 | 查状态、读文件、搜索 | 自决 |
| 可逆 | 删到回收站、改临时件、清缓存 | 自决，留读数 |
| 不可逆 | 永久删除、清空回收站、覆盖归档 | 先报一句，等点头 |
| 对外 | 推送代码、发消息、上传、调外部 API | 先报一句 |
| 动运行态 | 重启服务、杀进程、改系统配置 | 先报一句 |

**回收站优先**：本机删除一律先进回收站；系统级受保护目录删不掉就如实报「需管理员」，不擅自提权绕

---

#### 6 · 留痕

**必记三点**（写进 <工作账目录>，文件名不带日期，目录按日期分）

| 节点 | 写什么 |
|---|---|
| 踩坑 | 现象、根因、修法、回退 |
| 破坏性操作 | 删了什么、进没进回收站、可恢复否 |
| 交付结果 | 改了什么、读数、未验项 |

**按需记**：方案取舍（多方案比较时才写）、每日小结（收工时一句）
**免记**：纯只读查询、1~2 步小改动（避免为记账多花一次调用）

**格式底线**：一条记录至少含「做了什么 + 读数 + 可恢复性」

---

#### 7 · 多代理协作

**派活四要素**（缺一不派）
1. 写作用域（哪几个文件／目录）
2. 验收标准（怎么算完成）
3. 交付形态（回件写到哪、什么格式）
4. 时限与卡点（遇到什么必须停）

**五条护栏**
- 同一文件不许两人写
- 复核只一人，且复核者重取锚点，不复述主事者结论
- 主事者只碰声明作用域内的文件
- 回件必须带「反对几条」＋文件:行号，否则不算核对
- **主代理不得采信没有附带读数的子代理回件**；转述前必须让对方补读数，否则自己重跑

---

#### 8 · 反例库

**反例一 · 假完成**
现象：只说「做完了」，没有运行记录
根因：把「改完」当「跑过」
判据：交付必须带一条可复现的读数（命令＋输出片段）；改过文件后不得拿改前的旧行号交差，纯文档／静态文件用 `git diff --stat` 或语法检查输出作读数
改法：没跑就写「未验」

**反例二 · 静默降级**
现象：工具报错或返回 0 条，不说卡点，悄悄换个糙办法，或直接当「没找到」交差
根因：把「没拿到」美化成了「没有」
判据：报错与异常 0 结果必须原样上浮，写明报什么错、试过什么、结果如何；替换方案要明说「改成什么、为什么」
改法：宁可报卡点，不许无声换法

**反例三 · 假并行**
现象：宣称并行，实际串行排队，或并行后不校验
判据：并行清单＋每个结果的独立结论，缺一即假

**反例四 · 假证据**
现象：引用「文档里写着」或凭记忆报版本号
根因：没取读数
判据：任何结论必须能指到文件名与行号，或命令输出

**反例五 · 一轮一步**
现象：一次调用只做一件事，来回磨十几次
判据（客观动作线，不靠自觉）：同目录未用 `|` 合并、跨多目录未用 `paths` 合并，或同一文件连续窄切片读取超过 2 次，即判碎步违规

**反例六 · 文档当事实**
现象：照文档写操作步骤，不核实现状
判据：文档给的路径、命令、版本，用前必须实地核一次

---

#### 9 · 交付自检（五问，缺一不交）

1. 做的事和要求对得上吗（逐条勾）
2. 能否指到根因，并有一条命令能回退
3. 改动范围和声明的作用域一致吗
4. 每条结论有读数吗，未验的写了吗
5. 有没有留尾巴（临时件、后台作业、临时脚本）

**用法**：收尾时按这五问自查即可，不再回头通读本技能全文

---

#### 10 · 读数定义

| 术语 | 定义 |
|---|---|
| 调用轮次 | 一次工具调用的往返算一轮 |
| 往返 | 模型发出 → 结果回到上下文，算一次 |
| 读行数 | 实际进入上下文的文本行数（截断前） |
| 有效调用 | 带来了新信息的调用；重复调用不计 |
| 空转率 | 重复／无效调用 ÷ 总调用 |

**验收建议**：同一批固定题目，改前改后各跑一遍，比「调用轮次／空转率／返工次数／完成率」

---

#### 11 · 与现有闸的分工

本机硬闸统一挂 `_shared/gate-modes.json`，登记 12 项，**并非全部 block**：`foreground` 是 warn-once，`delete-guard` 与 `maid-agent-team.writeGate` 是 warn，其余 block；`approval-gate` 单独计一档（warn 只记不拦，block 才拒）

| 闸 | 模式 | 管什么 | 本稿是否重复 |
|---|---|---|---|
| search-guard | block | 搜索死闸：检索收口到检索器 | 不重复，只在 §1 提一句 |
| repeat-guard | block | 同参连发第 5 次硬拦；跨轮碎步硬拦 | 部分重复，§2 只补「什么算空转」 |
| delete-guard | warn | 直删命令拦，要求走回收站 | 不重复，§5 引用 |
| irreversible-guard | block | 删库、清表、删 .db、格式化、分区 | 不重复，§5 引用 |
| blocking-guard | block | 长等待拦，短等（1~15 秒）放行 | 不重复，§4 提「等太久就换法」 |
| foreground | warn-once | 前台长任务提醒 | 不重复 |
| wait-agent-guard | block | 禁阻塞等待 | 不重复 |
| output-guard | block | 超长输出落盘截断（保 prefix cache） | 呼应 §2「先筛后读」 |
| period-guard | block | 写 .md／.txt 净新增全角句号拦 | 不重复 |
| text-guard | block | 写盘语法自检与回滚、归档备份拦截 | 不重复 |
| repo-guard | block | .git 删除与危险 git 操作 | 不重复 |
| gate-guard | block | 重门禁：子格硬拦，主格要口令＋确认 | 不重复，见 §12 |

**三条原则**

1. **闸管硬边界，方法论管软约束**：闸能拦住的（删库、直删、长等、搜索、重复调用）不在提示词里重复
2. **冲突以闸为准**：物理拦截优先于文字规则，方法论不提供「绕过闸」的招
3. **方案只补空白**：调用预算、并行判据、重试分段、能读不猜、交付自检，这五项目前无闸兜底

---

#### 12 · 本机工具对照表（抽象类别 → 本机实际工具与坑）

| 类别 | 本机工具 | 常见坑 |
|---|---|---|
| 检索器 | `dsh_find` | 限定目录传 `path`／`paths`；手写 `parent:` 会被工具直接拦下并提示改法（2026-12-06 起）；单目录走 `-path` 参数，含空格无需自己转义 |
| 批处理 | `run_code` | 同一批读／改／验合并进一次；无关重命令别硬捆 |
| 命令行 | 宿主 `pwsh` | 别拿它列目录／搜文件／算体积（被搜索闸拦）；长任务进后台并立刻返回 |
| 文件读写 | `read`／`write`／`edit`／`apply_patch` | 改前先读原文；写入用工具不用脚本拼接 |
| 候选题/确认 | `maid_ask` | **它是落盘状态卡，不自动弹窗**：`open` 后把返回题面贴给大人，收到答复再 `answer` 回填；`answer` 只有在答案明确 approve（或快捷 Y）时才发重门禁通行票，选 N／D 不再放行 |
| 重门禁 | `gate-guard` | 子格硬拦；主格要人确认后才带 `GATE_RUN_OK=1`；不要试图自拼豁免开关 |
| 长等待 | `blocking-guard` | 长睡眠被拦；等端口用短轮询写进后台脚本 |
| 留痕 | 工作账目录 | 三个必记点；纯只读免记 |

---

### 附录 A · 需求裁定（来自问询件，12 问 ＋ 本轮修订）

| 编号 | 结论 |
|---|---|
| 形态 | 两件套：系统提示词放说明与指针，SKILL.md 放整体 |
| 服务对象 | 仅本人使用，但要能指挥多代理协作 |
| 优先目标 | 省 token > 少往返 > 选对工具 |
| 预算 | 不设硬上限，表是软警戒线；触线复盘换方案，不中断交付 |
| 并行 | 读类可并行，写类串行 |
| 失败 | 第 1 试主路 → 第 2 试换参 → 第 3 试换路 → 停报 |
| 危险操作 | 可逆自主，不可逆／对外／动运行态先报 |
| 长度 | 系统提示词 ≤600 字（留人设），SKILL.md 3000~5000 字 |
| 示例 | 正例与反例各 2~3 条（v0.3 已补静默降级） |
| 留痕 | 必记三点，其余按需，纯只读免记 |
| 反例重点 | 假完成、静默降级、一轮一步 |
| 审核 | 女仆长自审＋大人抽检，外由 Neon 小姐与 Hydrogen 小姐独立核对 |

### 附录 B · 风险与未验

1. 预算表是经验值，无实测数据，需固定题跑一轮才能定标
2. 反例五已改成客观动作线，但「窄切片」的粒度仍需实测校准
3. 系统提示词 360 字＋人设，注入后是否够表达，需实机看一轮
4. 多代理章节的四／五条护栏未并入女仆团链路纪律细则，避免重复
5. 本机工具对照表为 v0.3 新增；v0.4 已按修复后的实际行为校过一遍
6. C5 的修复只做了静态校验与远端字节核对，**未在重启后实测**：重复闸是否还误伤、审批票是否只认 approve，需跑一轮固定题才算验过
7. 当前仍失效与未做项统一记在仓库根的 `已知问题清单.md`（含 post-execute 截断未到达模型的实测读数与两条出路）
8. 合并工具调用的四个范式与返回字段速查见 `PTC四范式.md`；单壳率与连发提醒已在 guards 落地（日志 `batch:n`）

---

### 附录 C · 现状与根因（v0.3 按源码重核）

#### C1 现状

- 硬闸 12 项登记在 `_shared/gate-modes.json`，**非全 block**：`foreground` warn-once、`delete-guard` warn、`maid-agent-team.writeGate` warn，其余 block
- `approval-gate` 单独一档：warn 只记不拦，block 才拒
- `maid-agent-team-dsh/lib/core/call-gate.js` 负责工序闸、写盘识别、改件台账、拉人票扣减与脱敏调用日志
- 闸留痕落 `_logs/<插件>/gate-guard/*.jsonl`

#### C2 五个现场问题的真实根因（v0.2 判偏的已更正）

| 编号 | v0.2 的说法 | v0.3 更正 |
|---|---|---|
| P1 | 搜索闸把常规搜索程序当搜索拦，形成死区 | 拦 `grep`／`find`／`Get-ChildItem` 一类是**设计意图**（检索收口到 Everything 索引，防全盘慢扫），不是缺陷；原 `ops_glob`／`ops_grep` 已随 dsh-ops 停用 |
| P2 | 重复闸把「同工具高频」判成重复调用 | 实为我没传 `path`／`paths`、把手写 `parent:` 塞进 `query`，闸侧目录键全空 → 误判同目录 |
| P3 | 闸给的合并模板是坏示例 | 模板本身没错，是我照抄了错误用法；多目录本就该传 `paths` 数组，竖线只用于合并关键词 |
| P4 | 检索器 `parent:` 对含空格路径失效且无人记录 | 属实，需修检索器对含空格路径的传参／转义，并把写法写进对照表 |
| P5 | 重门禁要求的提问面板在 GUI 不渲染 | 误判：`maid_ask` 是落盘状态卡，本就不弹窗；正确用法是把返回题面贴给大人再回填 |

#### C3 修订后的优化清单

1. 修检索器对含空格路径的传参（`path`／`paths` 稳定可通），技能与闸提示同步写清 `&sp:`
2. `repeat-guard` 增加识别：`query` 内出现手写 `parent:` 时，提示改用 `paths: [...]`，而不是硬拼竖线
3. 技能与提示词的检索示例统一用 `paths` 数组（v0.3 第 12 节已落）
4. `maid_ask` 两步用法写进对照表，不再自造降级机制
5. 闸日志与工作账打通：踩坑节点直接引用 jsonl
6. **不加一次性豁免开关**：等于把门禁钥匙交给模型，硬闸形同虚设；放行只能走人工／配置侧

#### C4 与方案稿的对齐结论

- 硬边界（删除、不可逆、长等待、搜索方式、写盘语法、危险 git）：闸兜底，本稿不重复
- 软约束（预算、并行、重试分段、读证据、交付自检、多代理派活）：无闸，本稿重点
- 双写项只有「空转定义」：闸有阈值（同参第 5 次），本稿给语义（原样重发即空转），互补


#### C5 已落地修复（2026-12-06，本地提交 b3bd256／19f74b9）

| 项 | 改动 | 提交 |
|---|---|---|
| 搜索白名单 | `SEARCH_LEGIT_TOOLS` 补读类工具（当时是 `ops_read_files`/`ops_inspect_local_file`，现已换宿主 `read`），避免观察窗内读已知文件被误伤 | b3bd256 |
| 审批票漏洞 | `maid_ask` 的 `answer` 原来只要调用成功就发 10 分钟重门禁通行票，选 N／D 也放行；改为必须明确 approve 或快捷 Y. 二修（Neon V3）：初版只认裸 `Y`，解析不了 JSON 串／对象／中文词，改为按 `ask.js` 同口径解析；三修（Neon／Hydrogen V4）：多题面板任一题明确拒绝即不放行，兼容「Y/同意」完整标签与空 `verdict`，14 例边界样本全过. 四修（Neon V5 根治）：`maid_ask` 的 answer 直接返回结构化 `approval`（任一 deny 即 deny，defer 次之），门禁优先读它，正则只作旧版兜底并补对称拒绝标签 | b3bd256 ＋ 二修 |
| 诱饵工具 | `bmpt-preset` 摘掉 `tool-fs-search`（glob／grep 被搜索闸 100% 拦，留着只会诱模型白撞） | b3bd256 |
| 开关表收全 | `approval-gate` 显式登记进 `gate-modes.json`（warn），查全机闸状态看一张表 | b3bd256 |
| 计划模式标点 | 提示词里的全角句号清成半角 | b3bd256 |
| 检索器 | `query` 里手写 `parent:` 直接报错并提示改用 `path`／`paths` | 19f74b9 |
| 重复闸 | 未传 `path`／`paths` 的全局检索不再参与碎步判定，从根上消掉「不同目录被挤进同一空桶」的误判 | 19f74b9 |

判据：`node --check` 三个文件通过、`gate-modes.json` 解析通过、远端五个文件按字节核对一致
生效：源码 `link:` 直连，需重启桌面端

#### C6 真机雷修复与热路径收口（2026-12-06 第二批）

| 项 | 改动 | 状态 |
|---|---|---|
| 输出 schema | `maid_ask` 输出补 `approval` 字段（宿主 additionalProperties:false，不加即每次 answer 抛 ToolOutputError） | 已修 |
| 信封层级 | guards 先解 `res.value` 再读 `approval`，并用 `isError`＋`payload.ok` 双判，避免报错也放行 | 已修 |
| 判票口径 | `summarizeApproval` 扫整张面板非可选审批题：任一 deny 即 deny，defer／未答即 defer | 已修 |
| DSH 仓根识别 | `gitx.repoOf` 改 `.git` 标记定位 + 30 秒 TTL 缓存，仓外写盘不再同步起最多 8 次 `git.exe` | 已改 |
| DSH 常驻段 | `assemble` 已是对的形状就透传，不再无条件 splice／sort（保护 Prefix Cache） | 已改 |
| DSH 死钩子 | 删 `agent/created` 里必失败的搜索工具限制钩子 | 已删 |
| AB 冷启动 | `pulse_breaker` 缓存初值改 `at=None`，修开机 30 秒内假离线 | 已修 |
| AB provider | `pulse_compose` 优先 `get_using_provider_async(umo=…)` | 已改 |
| 输出截断与告警 | 迁到 `tools/post-execute`：内容基线读 `result.content`（`await next()` 只给下游决策），下游 block／换值一律透传；截断复用 `outputGuard.guardResult`（豁免、落盘、图片块、代理对安全都在里面）；warn 提示并入 `content` 文本块（`additionalContexts` 要 UserMessage[]，裸串违契约）；execute 侧识别宿主信封后原样返回，**旧截断路径已删**（V4 复盘：双保险=双份状态空间） | 已改（按契约重写），**未实机验证** |

#### C7 本轮未做，及理由

| 项 | 理由 |
|---|---|
| ~~`output-guard`／`warnHints` 迁 `tools/post-execute`~~ | 已做：按 Neon 转述的契约实现（v0.7），仍待重启实测确认钩子真被宿主调用 |
| `obs-writer` 两处分叉、`gate-modes` 双 stat 合并 | 跨包单一真源重构，验证依赖守卫用例；用例只在远端，本地不跑测试等于没验 |
| AB `core_merge` 改 Event 唤醒、`pulse_watch` 挪离热路径 | 信号点横跨 core 与 pulse，改错会提前关窗丢消息；宜专项做并配远端用例 |
| `abshared` 四镜像、`astr-pulse` 拆分、`pulse_store` 异步化、jsonl 轮转 | 结构性重构，长期债，不宜与功能修复同批 |

#### C8 判断后不改／暂缓

| 项 | 结论 | 理由 |
|---|---|---|
| `output-guard` 与宿主 `tool-result-pruner` 对齐 | **不需改** | 2026-12-02 已对齐：output-guard 上限 7168 字，低于宿主裁剪线 8192，本来就是先落盘后裁 |
| `tool-craft` 并入 `bmpt-rules` | **暂缓** | `bmpt-rules.js` 是 gen-persona 生成件，改源文档再重生成会动常驻提示词与 KV 前缀缓存；等技能件定稿再并 |
| AB 侧真机闭环 | **暂缓** | 需重启 AstrBot，属动运行态，等大人发话 |


---

### 附录 D · 改码三规矩（2026-12-06 复盘）

> 起因：一天之内把 post-execute 从 v0.7 修到 v0.8，靠外审一轮轮打地鼠. 教训落成三条，写进本稿当硬纪律

1. **不见真源不动刀**：改宿主契约或跨插件协议前，先拿到源码或类型定义. 读不到就把活交给能读的一侧，不靠口头转述硬写
2. **改结构不留半截旧壳**：切到新机制就清掉旧分支；只给确实存在的兼容面（如离线单测）留最小边界. 双保险等于双份状态空间
3. **攒成整刀再落盘**：一次把契约、实现、回归用例三件闭环，再整批提交；别把一个改动劈成多轮碎片往返

**反例（当天真发生）**：审批票二修／三修／四修／五修、post-execute v0.7→v0.8、逐文件走内容 API 制造同名连串提交

---

### 附录 E · 审阅意见采纳记录

| 来源 | 意见 | 处置 |
|---|---|---|
| Neon ＋ Hydrogen | 指针要求读 3 次与「不重读」打架 | 采纳：改为开场读一次，收尾用五问自查 |
| Neon ＋ Hydrogen | 铁律 1 会逼出碎话 | 采纳：改「心算」，多步开场或换路才写一句 |
| Hydrogen | 铁律 2 与 §4 计数口径易混 | 采纳：统一「第 1/2/3 试」 |
| Hydrogen | 反例五判据主观 | 采纳：换成客观动作线 |
| Neon | 漏写「静默降级」 | 采纳：补为反例二 |
| Neon | 预算表与「不设硬上限」冲突 | 采纳：标注软警戒线，复盘不中断交付 |
| Neon ＋ Hydrogen | 留痕五节点偏重 | 采纳：收敛为三个必记，只读免记 |
| Neon | 子代理回件可能二手假完成 | 采纳：加护栏「无读数不采信」 |
| Hydrogen | 合并可能套壳塞无关命令 | 采纳：加合并边界 |
| Neon | 附录 C 根因判偏（P2/P3/P5） | 采纳：按源码重写 C2／C3 |
| Hydrogen | 建议加一次性豁免开关 | **未采纳**：等于给模型发门禁钥匙，硬闸失效 |
| Neon | 需本机工具对照表 | 采纳：新增第 12 节 |
| Neon（V3） | 审批票判定过窄，真机回「Y」可能发不出票 | 采纳：改 `parseAskApproval` 解析后再判，覆盖 JSON 串／对象／verdict／choice／中文快捷词 |
| Neon（V3） | 反例五措辞把 `paths` 与 `|` 混为一谈 | 采纳：改为「同目录用 `|` 合并、跨目录用 `paths` 合并」 |
| Neon／Hydrogen（V4） | 多题面板里一题同意一题拒绝时 some 会误发票；空 `verdict` 因 `??` 不跳空而漏判 | 采纳：改 `||` 并加「任一题明确拒绝即不放行」，三修完成 |
| Neon（V4） | 新规则（审批解析／`parent:` 拦截／空 pathKey 放行）未进 CI 回归用例 | 待办：下次动远端测试件时补断言，本地不跑测试 |
| Neon（V6） | `approval` 字段未进输出 schema、guard 读错信封层级、判票只看本轮 | 采纳：三处全修（见 C6） |
| Neon（优化意见） | AB `pulse_breaker` 冷启动假离线、DSH 仓根识别每层起 git、assemble 无条件重排、死钩子 | 采纳：四条全改（见 C6） |
| Neon（优化意见） | 迁 `tools/post-execute`、合并 obs-writer／gate-modes、AB 事件唤醒与热路径、长期债 | 暂缓：理由见 C7 |
| Neon（V5） | 审批票靠正则猜入参，拒绝侧漏 `取消／否／延后` 与对称标签 | 采纳：改结构化 `approval` 字段（四修），正则降为兜底 |
| Neon（V5） | 公开仓与人设脱敏承诺冲突（人设、场景句库、本机路径在公开仓） | **已完成**：人设与场景句库剔除、`persona.js` 占位、本机路径脱敏、历史以孤儿提交重建（`ca07b84`／`142c3fa`） |
| Neon（V5） | 远端 CI 仅手动触发，12-05／06 的提交未过 CI | 已处理：手动触发 `checks.yml` 一轮 |
| Hydrogen | 文头日期笔误 | 未采纳：当日即为 2026-12-06 |


## 来源：`01-DSH插件/bmpt-preset/README.md`

## bmpt-preset (`@local/dsh-bmpt-preset`)

仅本机:私有件(`private: true`),只在本机profile装配,不对外发布

### 一句话

BMPT预设(Bash · Minimal · PTC · Ops-Tool):工具走代码呈现(PTC)、文件读写走宿主工具(`@deepseek-ai/dsh-tool-fs`)与`dsh-ops`、本机检索走`dsh_find`,回答与思考保持简短

### 装法

- 把包名`@local/dsh-bmpt-preset`加进profile的bundles列表,重启宿主
- 本机以软链装配:`node_modules/@local/dsh-bmpt-preset`指向本目录(`01-DSH插件/bmpt-preset`)
- 宿主须已组合`ptc-runtime`,否则呈现件的`ptc`模式不成立

### 开关

- 关整件:profile的`cordis.yml`里把本件`enabled`置`false`,或把包名从bundles列表移除
- 选预设:会话把`agentPreset`设为`bmpt`即用本预设,不设则走别的预设
- 关单件:patch里对应条目加`disabled`,或整条删掉

### 稳定id

- `preset-bmpt`:本包顶层entry的历史id,profile与既有会话按此装载,故保留

### 判据

- `npm run check`:只打印包名,证明`package.json`可解析且无副作用
- 结构体检:仓根`.github/workflows/checks.yml`双侧门禁
- 装完开新会话看工具清单,缺件说明patch没挂上

### 说明

- 不挂persona与skill/workflow/goal/schedule/present:女仆人设由`maid-agent-team-dsh`注入,BMPT专属规矩也在它的`bmpt-rules`段
- 文件读写保留`@deepseek-ai/dsh-tool-fs`(`ops_*`由profile的`dsh-ops`提供),不挂`tool-fs-search`(改走`dsh_find`)
- 已挂`dsh-tool-cordis`只读巡检(`cordis_inspect_list`/`cordis_inspect_query`):查活服务、槽位与主题token用
- 压缩阈值`thresholdRatio: 0.7`、保留比`retainRatio: 0.16`、余量`headroomTokens: 24576`(匹配128K窗口0.7余量)、摘要上限`maxTokens: 8192`且走`deepseek-flash`;工具结果裁剪按`8192/4096/1024`(头/尾)

### 踩过

- 巡检件已按preset挂入;团队工具仅补`spawn_teammate`与控制件,不挂通用subagent
- 本包只有`cordis.patch.yml`/`README.md`/`package.json`,没有可import的代码;把它当代码包引用必然失败
- 预设顺序靠`order: 5`,改成别的值会插到别的预设前面


## 来源：`01-DSH插件/dsh-toolbox/README.md`

## dsh-toolbox

### 一句话

六件合一:观测、拦截链、流去重与阶梯折旧、本机检索、外部入站口、女仆世界书动态注入,一个包、六条子路径、一份 cordis patch

- 2026-11-05:输出侧归一(`text-clean`)已摘除
- 2026-12-03:`stream` 补阶梯折旧(跨回合清旧思考链 + 整块折旧旧工具结果),与去重并列为两件
- 2026-12-12:`guards/index.js` 纯编排器化(拆出 `team-gate`、`resident-process-guard`、`ask-lifecycle`、`ptc-monitor`、`guard-state` 五件),删除冗余壳 `lib/obs/obs-writer.js`,观测/会话 ID/原子写盘统一复用 `_shared/core/`

### 装法

本机件,走 link 装配:

- 在 profile 的 `package.json` 里加 `"dsh-toolbox": "link:<插件仓根>/dsh-toolbox"`
- 在 `dsh.profile.bundles` 里写 `dsh-toolbox` 一条,位置放在 `maid-agent-team-dsh` 之前
- 在 profile 目录跑 `pnpm install`,确认 `node_modules/dsh-toolbox` 存在

### 开关

每个条目在 `cordis.patch.yml` 里各自独立:

- `dsh-toolbox-obs`:`config.obsLog.enabled`
- `dsh-toolbox-guards`:`config.foreground.enabled` 与 `config.repoGuard.enabled`;各闸模式在 `_shared/gate-modes.json` 的 `dsh-guards` 段按名字给 `block`/`warn`/`warn-once`/`off`
- `dsh-toolbox-stream`:`config.enabled`(关整件);去重 `config.dedupe.enabled`;折旧 `config.dedupe.compact`(对象,`false` 关)或环境变量 `CTX_COMPACT_DISABLED=1`;整件关 `CTX_DEDUPE_DISABLED=1`
- `dsh-toolbox-everything`:`config.enabled`;`esPath` 可指定 `es.exe`
- `dsh-toolbox-inbox`:`config.enabled`;`port` 与 `sessionId`
- `dsh-toolbox-maid-lore`:`config.enabled`;按关键词动态注入女仆世界书段落

### 判据

- 本地仅允许单文件 `node --check <file>` 语法核对;三仓严禁在本地运行测试与门禁套件
- 远端 CI:GitHub Actions `checks.yml`(`workflow_dispatch` 手动触发,`scope=dsh` 或 `all`)统一执行 `node 01-DSH插件/dsh-toolbox/check.mjs`(校验 `lib/` 语法与 6 条 exports 导入)与 `dsh-toolbox/test/` 下全部 11 套 `*.cases.mjs`(`approval-gate`、`ctx-compact`、`everything`、`gate-guard`、`guards`、`inbox`、`irreversible-repeat`、`maid-lore`、`output-guard`、`period-guard`、`read-cache`),全跑汇总失败项并写入 `GITHUB_STEP_SUMMARY`

### 闸一览(2026-12-12 对齐纯编排器现码)

`lib/guards/index.js` 作为纯编排器按 `buildChain` 顺序串联各闸组件,并由 `ask-lifecycle`、`ptc-monitor`、`guard-state`、`read-cache`、`output-guard`、`text-guard` 协同完成全生命周期防护:

| 闸/组件 | 拦什么或管什么 | 放行口 |
| --- | --- | --- |
| `team-gate` | 切 `duo`/`team` 且无近期 team 同意票时硬拦(已收紧为硬拦) | 已有近期 team 审批票;仅切 `standby=false` 不拦 |
| `resident-process-guard` | 禁从工具层以 `Start-Process`/`cmd start`/`nohup`/`setsid`/`Start-Job` 挂常驻子进程 | `RESIDENT_PROC_OK=1`;只读查询(`Get-Process`/`tasklist`)不拦 |
| `foreground` | 长耗时黑名单(包安装/容器构建/长驻 server 命令位/watch/heavy-build) | 日常短命令(`node`/`npm test`/`pytest`/`git`/`2>&1`/`vite build` 等)或后台开关/`FG_BAN_OFF=1` |
| `repo-guard` | 6 条危险 git(`push -f`/`reset --hard`/`clean -f`/`branch -D`/`checkout .`/删 `.git`) | 普通 commit 直接放行 |
| `irreversible-guard` | `DELETE FROM`/`VACUUM`/`DROP`/`TRUNCATE`/`format`/`diskpart`/`mkfs`/`dd`/删 `.db` | `IRREVERSIBLE_OK` |
| `blocking-guard` | 一次调用里 `sleep` 或定时器 >=60 秒、`while` 轮询、`for` 循环下载,`run_code` 内 `for`/`while`/`forEach` 循环串行调用 `spawnSync`/`execFileSync`/`execSync`,以及单次未设字面量 `timeout <= 30000` 的同步子进程(含方括号调用与防 `60 * 1000` 绕过) | 循环外显式设置字面量 `timeout <= 30000` 或 `BLOCKING_OK` |
| `repeat-guard` | 同一会话内同一工具同一参数连续第 5 次及小步碎读提醒 | `REPEAT_OK` 或取结果类豁免 |
| `approval-gate` | 跨批高风险变更/写盘需审批确认 | 审批票或 `APPROVAL_GATE_OFF=1` |
| `delete-guard` | 直删命令(`rm`/`Remove-Item` 等) | 回收站写法或 scratch 与 Temp |
| `wait-agent-guard` | `wait_agent`/阻塞 `job_output`/`sleep>=60s`/裸 `wait`/`tail -f` | 短等 `sleep 1~15s` 放行或非 BMPT 档 |
| `search-guard` | 白名单化:拦搜索程序(`grep`/`rg`/`find`/`fd`/`ls`/`dir`/`tree`/`jq`/`es`/`Get-ChildItem` 等)、包装器与 `run_code` 内通过 `spawn`/`exec` 或变量路径调用 `Everything ES.exe`/`es.exe` 全盘检索;管道尾 `Select-String`/`sls` 仅拦 `-Path`/`-LiteralPath`/`-Recurse` 或额外文件路径位置参数 | `dsh_find`(必须限定 `path`/`paths`)、`read`/`read_image`、特殊用途命令(`git`/`hg`/`svn`)、管道纯过滤(含 `Select-String -Pattern`),总开关 `SEARCH_GUARD_OFF=1` |
| `gate-guard` | 彻底禁绝 AB/DSH/反重力三仓(含 `cwd`、`dsh-scratch` 临时副本与循环批跑)本地测试与门禁(无逃生口,须推送走 GitHub Actions CI);新增 `no-backup-copy` 硬拦 `before/`、`.bak` 副本、递归拷贝/本地 `git clone` 与 `git show HEAD` 导出留底(无逃生口);新增 `no-dumb-diff` 硬拦 `git diff --no-index`/`Compare-Object`/`diff -r`/`fc`(无逃生口);同时拦 `gh workflow run` 及 `gh api .../actions/workflows/.../dispatches` CI 手动触发 | 单文件 `node --check`、`python -m py_compile`、`gen-persona.mjs --write`;清理旧备份(`Remove-Item`/`rm`)、标准 `git diff`/`stash`/`restore` 与远程 `git clone https://` 放行;CI 触发须真实用户审批票(不得用 `GATE_OK=1` 绕过) |
| `period-guard` | 拦写入/编辑 `.md`/`.txt` 正文时净新增全角句号 | 归档/第三方/test/spec 目录豁免 |
| `text-guard` | 写后文本卫生与 `.js` 语法检查(失败回滚,覆盖 `ops_batch`/`apply_patch`) | 达标即放 |
| `output-guard` | 写时超长输出(>10KB/命令>8KB/>7168字/>180行)落盘至 `dsh-scratch/tool-outputs` 并截断至 <=6800 字 | 文件读写/协议工具/`dsh_find`/`FULL_OUTPUT_OK`/`no_truncate:true`/`OUTPUT_GUARD_OFF=1` |
| `read-cache` | `tools/post-execute` 顶层直调重复读短路(热区窗口 18,写盘失效,连续二次放行逃生,PTC 内层跳过) | 内容变更/写盘失效/连续二次强读 |
| `ask-lifecycle` / `ptc-monitor` / `guard-state` | 提问超时部分答案落盘与审批票签发、PTC 批量度提示(`[ptc-hint]`)与二连熔断(`[STOP-RETRY]`)、有界运行期状态表 | 编排支撑组件 |

模式在 `_shared/gate-modes.json` 的 `dsh-guards` 段按闸名配置,通过 `_shared/gate-modes.mjs` 按 mtime 缓存读取

### stream 阶梯折旧(2026-12-09 对齐现码)

- 判据:由远端 CI `checks.yml`(`dsh` 作业)执行 `dsh-toolbox/test/ctx-compact.cases.mjs`,末行 `CASES PASS total=11`
- 默认:`hotToolTurns 24`、`stepToolTurns 120`、`minWatermarkStep 120`、`watermarkChars 1800000`、`foldMinChars 1200`、`maxSessions 64`
- 规则:system 去重改为**正序保留首次出现**保 KV Prefix Cache;跨用户回合清旧思考链;工具结果按步长或字符水位整块折到热区之前(热区 24 条与短于 1200 字不动),水位线推进时同步折叠热区外超长 `run_code` 代码入参(`>1200` 字)并保留 `description`
- 占位符:`[ctx-compact已折旧|工具:read|原长:N字|需要时请重读]`,不含时间戳;锚点用 `tool_call_id`,宿主前裁不下标漂移
- 关:config `compact:false` 或 `CTX_COMPACT_DISABLED=1`

### 共享原语与辅助件

- 观测写入器统一直引 `_shared/core/obs-writer.mjs`(原 `lib/obs/obs-writer.js` 壳已于 2026-12-12 删除)
- 会话 ID 解析统一直引 `_shared/core/session-id.mjs`,原子写盘统一直引 `_shared/core/atomic-fs.mjs`,路径真源直引 `_shared/core/dsh-paths.mjs`
- `stream-hook.js` 位于 `lib/stream/stream-hook.js`,供 `stream` 挂接 `llm/stream` 瀑布流

### 踩过

- `guards` 只挂一个 `tools/execute` 钩子,链数组顺序即拦截顺序;加闸要进 `buildChain`,别另挂钩子;`textGuard.mount(ctx)` 须位于 `ctx.on("tools/execute")` 之前
- `delete-guard` 的命令工具集不含 `run_code`,代码里 fs 删除由 `irreversible-guard` 兜;别以为删除闸能管住 `run_code`
- 内层工具调用同样过 `tools/execute`(当年 `ops_bash` 实测被 `foreground` 拦,现宿主 `pwsh` 同理),不经过的是代码里直接 fs 操作
- `everything` 的 es 调用有 IPC not found 自愈:先自拉 Everything 再重试一次,两次都失败才报
- `inbox` 重投按「会话+模式+正文」的 sha256 键去重;键改了等于关掉去重
- `stream` 去重后必须原样 `next()`,不改造流
- 写盘告警白名单含 `<DEV_ROOT>/工作`、`<DEV_ROOT>/文档`(2026-11-26 自决):只影响 `path-warn` 日志,不拦写盘


## 来源：`01-DSH插件/google-proxy/README.md`

## @local/dsh-google-proxy

> 仅本机使用:将谷歌域名fetch请求转交本地代理,其余宿主请求直连

### 一句话

只拦截`generativelanguage.googleapis.com`、`www.googleapis.com`、`aiplatform.googleapis.com`三个域名走本地代理,不干扰DeepSeek等其他路由。

### 装法

在桌面端profile中挂载`@local/dsh-google-proxy`,通过`cordis.patch.yml`插入宿主启动链。

### 开关

支持通过环境变量`HTTPS_PROXY`或`HTTP_PROXY`覆盖默认代理地址(`http://<LOCAL_PROXY>`);禁用插件即通过`ctx.effect`卸载并还原`globalThis.fetch`。

### 判据

运行`node --check lib/index.js`通过语法检查;重启宿主后谷歌路由可正常通信且非谷歌路由直连。

### 踩过

旧版直接用`url.includes`匹配且未透传`Request`对象的`method`/`headers`/`body`/`signal`,现改为`new URL(url).hostname`精确匹配并完整透传请求参数。


## 来源：`01-DSH插件/maid-agent-team-dsh/README.md`

## maid-agent-team-dsh

### 一句话

女仆团执行侧的 DSH 插件:桌面端单会话的分工模式与两级授权硬闸、任务板与裁决工具、跨会话互通、两段常驻注入、装配闸与工序闸

### 装法

按 `package.json` 的 `dsh.bundle.patch`,在 profile 的 `cordis.yml` 里挂一条 bundle entry
路径口径与数据根见 `lib/core/paths.js`

### 稳定id

本包在 profile 里的 bundle entry id 固定为 `maid-agent-team`:它上线早于包名统一改名,改它会让既有 profile 里的条目失配,故与包名 `maid-agent-team-dsh` 刻意区分,不再跟随改名

### 开关

| 开关 | 作用 | 默认 |
| --- | --- | --- |
| `config.writeGate` | 工序闸对写盘动作:只报或拦住 | 只报,见 `cordis.patch.yml` |
| `config.ledgerDir` | 改件台账改道 | 数据根 |
| `config.budget` | token 水位观测 | 只测不调 |
| `MAID_TEAM_LOG_DIR` | 数据根 | `<DEV_ROOT>/DSH-Plugins/_logs/maid-agent-team-dsh` |
| `MAID_TEAM_TOOLS_DIR` | 工具目录口径 | 见 `lib/core/paths.js` |
| `MAID_TEAM_GATE_DIR` | 门禁作用域目录 | 数据根 |
| `MAID_GATE_SCOPES=0` | 关写作用域重叠判据 | 开 |
| `MAID_GATE_MAX6=0` | 关人数闸 | 开 |
| `MAID_GATE_REUSE=0` | 关复用优先一次性拉人票闸 | 开 |
| `MAID_NEW_SLOT=1` | 应急放行 `spawn_teammate`(不领票) | 关 |
| `MAID_GATE_REVIEW=0` | 临时跳过裁决门禁 | 开 |

### 判据

本地仅允许单文件 `node --check <file>` 与人设生成 `node scripts/gen-persona.mjs --write`;三仓严禁在本地跑测试与门禁套件

全量 10 项门禁统一由 GitHub Actions `checks.yml`(`workflow_dispatch` 手动触发,`scope=dsh` 或 `all`)执行,全绿即收口:

- 结构与契约:`check-surface.mjs`(`npm run check`)、`gen-persona.mjs --check`、`verify-sister-persona.mjs`、`check-section-owners.mjs`、`check-tool-hook-order.mjs`、`check-chain-pointer.mjs`
- 业务自检:`mode-gate-selftest.mjs`、`ask-selftest.mjs`、`review-selftest.mjs`、`merged-tools-selftest.mjs`

`check-surface.mjs` 打印实时面读数(lib 文件数、工具数、注入段数),并静态校验 exports 简式与目标存在、头块五键、README 节口径、patch 三注与 entry id 前缀、scripts/files 目标存在

### 踩过

- 静态 import 曾把兄弟 `_shared` 拉进模块图,缺件时 entry 在 apply 前就不激活,连 ERROR 都打不出 ⇒ 现入口先跑 `readiness.js`,缺件整包不挂并落一条 ERROR
- 2026-11-27 发现 hook 顺序注释写成「排在 dsh-toolbox 之前」,而 profile 的 bundles 清单里 `dsh-toolbox` 在前 ⇒ 现由 `check-tool-hook-order.mjs` 按 bundles、各包 patch、profile patch 现算,注释相反即红
- 调用日志曾整段落 args,写盘正文与密钥会进 `calls-<日期>.log` ⇒ 现只记 argKeys、长度与脱敏类别
- logger 与 audit 曾在 apply 时定死日片,进程跨零点仍写前一天 ⇒ 现每次写入重算本机日
- 文本判据曾只解析 stdout、不看退出码,工具崩了也可能绿 ⇒ 现非零退出或无可解析 JSON 即红
- `llm/stream` 曾漏取 `options?.agent?.session?.id` 导致轮次指纹与 `tools/execute` 落不同会话键 ⇒ 现统一走 `_shared/core/session-id.mjs`

### 结构

| 目录 | 说明 |
| --- | --- |
| `lib/core/` | 内核载体(`kernel`/`toolface`/`call-gate`/`tool-strip`/`define-tool`/`paths`/`log`/`readiness`/`session-wire`/`text-blocks`/`tool-spec`);原 `session-id.js` 已上浮至 `_shared/core/session-id.mjs` |
| `lib/modules/` | 分工与两级授权(`division`)、跨会话互通(`session-bridge`)、任务板(`deskassist`)、问询(`ask`)、裁决(`review`)、审计/锚点/预算/git/宿主/写盘扫描 |
| `lib/persona/` | 人设注入(`index`/`naming`)与生成件(`persona.js`/`bmpt-rules.js`) |
| `lib/flow/` | 改动流五动作(`index`/`store`/`lock`/`migration`/`commitmsg`),原子写盘复用 `_shared/core/atomic-fs.mjs` |
| `lib/procedure/` | 工序规则与命令位判定(`procedure`/`procedure-rules`/`procedure-probe`) |
| `skills/` | 随插件注册的技能件 |
| `scripts/` | 体检、人设生成校验与业务自检脚本 |
| `docs/` | 人设真源 `docs/persona/sisters-persona.md`(改后跑 `scripts/gen-persona.mjs --write`)、`工具面.md` 与设定档 |
| `docs/归档/` | 只读归档:已下线的场景句库等历史件,不参与运行时,不随版本更新 |

件数以目录现量为准,本表只给口径

### 工具面

总数与名单以 `npm run check` 输出为准(详见 `docs/工具面.md`):

- 分工与团队:`maid_mode`、`maid_team`(`board` 看板汇总 / `split` 分工四判据闸)
- 交付与裁决:`maid_review`(`verdict` 裁决 / `scope` 改动卡)、`maid_git`
- 改动流:`maid_flow`(`open` 的 `inquiry` 为可选参数,直通车免开,重量改动可传)
- 技能:`skill`(无 `name` 列清单,有 `name` 默认加载正文并支持 `maxLines` 截断,`load=false` 仅返路径与摘要)
- 问询:`maid_ask`(不阻塞选项题面板:open/answer/status/close,答案逐条落盘,超时不丢已答项;参数 `questions` 与 `answers` 传 JSON 字符串)
- 会话互通:`maid_session`(`list`/`send`/`read`,走本机 `dsh-inbox` MCP `127.0.0.1:8799`,单次响应上限 256KB;`send` 支持 `waitMs` 0~8000ms 短等回执)

### 注入面

本包注册**两段常驻但按 mode 二选一**(段名与 order 以 `npm run check` 输出为准);人设由 `lib/persona/index.js` 注册(`sister-persona` order 0,BMPT 档再加 `bmpt-rules` order 3):

- `maid-agent-team:solo`(order 1,正文=`lib/core/text-blocks.js` 的 `SOLO_HEAD`):**仅 mode=solo** 注入;单格纪律(默认自己动手、轻重分流直通车、唯一例外大人点名开团、禁写脚本)、叫人三条判据与桌面档要点
- `maid-division`(order 2,由 `lib/modules/division.js` 生成):**仅 mode=duo/team** 注入;现行模式、H0、三条判据、链路、写作用域硬约束与待命只读锁状态;两段互斥

分工模式落盘在 `<DATA_ROOT>/state/division.json`,默认 `solo`;切换 `duo`/`team` 须带 `confirm=true` 且默认进待命只读锁 `standby=true`,受两级轮次授权硬闸(level 1 进团待命 / level 2 开工写盘,先排否定词)与同回合防越权锁保护

### 装配闸

`lib/core/tool-strip.js` 在 `system-prompt/assemble` 边界做纯变换:保留原生 `ask_user_question`、禁子代理(剥 `subagent`/`workflow`/`ralph`)、摘搜索工具(`glob`/`grep` 等,留 `dsh_find`,命中即幂等复调 `restrictSearchTools`)、复用优先与人数闸(无一次性拉人票时默认摘 `spawn_teammate`,仅经 `maid_mode(confirm=true,slots=N)` 领票或置 `MAID_NEW_SLOT=1` 放行,现役达上限仍硬摘)

### 工具调用钩子

`lib/core/call-gate.js` 挂 `tools/execute`:工序闸(P1/P2 硬拦)、待命双端只读锁(`standby=true` 同时硬拦子格所有读写/改盘工具与主格派活/写盘/git 提交,含 `suspect` 分类)、`spawn_teammate` 一次性拉人票扣减与被拦同回合锁、写盘识别(`write-scan`)、A1 改件 sha16 台账(`ledger-*.jsonl`)、脱敏调用日志

### 前置依赖

本包依赖**兄弟目录** `_shared`,必需件由入口 `lib/core/readiness.js` 从 lib 的真实 `_shared` 相对 import 闭包与 `RULE_SECTIONS` 逐段规则 Markdown 现算;缺任一件或规则件为空时,entry 在建日志/注册工具/注入段之前直接抛错,不静默降级

### 数据根

默认 `<DEV_ROOT>/DSH-Plugins/_logs/maid-agent-team-dsh`,可用 `MAID_TEAM_LOG_DIR` 覆盖
按日多件:`logs/audit-<日期>.jsonl`(审计)、`logs/calls-<日期>.log`(调用)、`logs/load-<日期>.log`(载入)、`ledger-<日期>.jsonl`(改件留痕);轮转走 `scripts/prune-logs.ps1`(只归档不删除)

### 参数

| 项 | 现值 | 位置 |
| --- | --- | --- |
| 句长上限 | 96 字 | `checks.yml` |
| 看板停滞阈值 | 24 分钟 | `deskassist.js` 的 `STALE_MINUTES` |
| 全体人数上限 | 6 | `division.js` 的 `MAX_MEMBERS` |

### 自检

改件后本地仅做目标文件 `node --check`(改人设真源则补跑 `node scripts/gen-persona.mjs --write`),推送后在 GitHub Actions 手动触发 `checks.yml`(`scope=dsh` 或 `all`)跑全量 10 项门禁

### 链路指针

链路条文真源在本包:`lib/core/text-blocks.js` 导出 `CHAIN_POINTER_LINE`;注入段只留指针,不复述条文


## 来源：`01-DSH插件/maid-agent-team-dsh/docs/工具面.md`

## 工具面(以check-surface.mjs输出为准)

> 更新：2026-12-12(Neon小姐)：工具面精简合并——会话互通合并为`maid_session`(含`send`短等回执`waitMs`)，技能合并为`skill`，团队只读辅助合并为`maid_team`(`board`/`split`)，裁决与改动卡合并为`maid_review`(`verdict`/`scope`)
> 本页是派活、收单、四审与跨会话互通的字段索引

### 一、一页表

| 工具 | 用途 | 必填/关键可选 | 返回 |
| --- | --- | --- | --- |
| maid_mode | 读/切solo·duo·team(动态刷新+待命只读锁+拉人票) | mode(不传且不传standby＝只读)、standby、confirm(切duo/team必填true)、slots(0~5)、reason | ok/mode/standby/updatedAt/reason/spawnTickets/note |
| maid_team | 团队只读辅助：看板汇总(`board`)＋分工四判据闸(`split`) | action(必填`board`/`split`);board传tasks/staleMinutes(默认24);split传blocks/allWrite/serialSlower/scopesA/scopesB/members/sameFile | ok/action/text＋total/nudgeCount或verdict/mode/fails/note |
| maid_review | 任务级裁决(`verdict`,默认)＋改动卡(`scope`,stat＋越界计数) | action(缺省`verdict`/`scope`);verdict传task_id/verdict/notes/reviewer;scope传commit(缺省HEAD)/repo/scopes/task_id | ok/action＋裁决字段或commit/files/hit/outOfScope/text |
| maid_git | git status/classify/commit | action(缺省status);path、message、allowMain | ok/action/text |
| maid_ask | 纯文本落盘问答台账(无GUI弹窗,多题防超时用;单题优先ask_user_question) | action(缺省open);questions(open)、id、answers、items、dedupeKey、author | ok/action/id/text/approval/teamApproved/dedupeKey |
| maid_flow | 任务流open/review/resubmit/status/card | action、task;open另必填writer+acceptance+scopes(reviewer默认女仆长，可选inquiry/force);review传verdict/notes | ok+record/status/error |
| maid_session | 跨会话互通(走本机`dsh-inbox` MCP `127.0.0.1:8799`) | action(必填`list`/`send`/`read`);send传text/to/mode/from/waitMs(0~8000ms短等回执);read传to/requestId/limit | ok/detail |
| skill | 技能清单与正文读取统一入口 | name(留空＝列全部；支持`<技能>/references/<名>`)、load(默认true读正文，false仅返路径与摘要)、maxLines(默认300) | ok/found/text/total/file/provider/summary/lines/truncated |

### 二、派活/收单/四审字段落点

| 要填的东西 | 落点 |
| --- | --- |
| 写作用域 | maid_team(action=split).scopesA/scopesB;maid_flow.scopes;任务板description |
| 验收标准 | maid_flow.acceptance(验收命令清单);任务板description |
| 判据读数 | maid_review(action=verdict).notes;maid_review(action=scope);maid_flow.card(commit同stat) |
| 未验项 | maid_review(action=verdict).notes;maid_flow.review的notes |

### 三、口径

- 只报不拦类(`maid_team`/`maid_review(action=scope)`)不改盘;建任务、提交仍走任务板与`maid_git`
- 开团四判据齐也只报「可以叫」,点名由大人下且`maid_mode`切duo/team必须带`confirm=true`
- 退回类notes一律带「文件:行号」;退回修完走`maid_flow resubmit`重提审核
- `maid_session`严禁直调`sessionController.prompt`,一律走本机`dsh-inbox` MCP;`send`的`waitMs`默认0、上限钳制8000ms
