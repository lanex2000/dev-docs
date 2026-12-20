# AB 聊天侧六条修复报告（P1–P7）

> 执行：女仆 jia-plan｜共享任务 task-10｜时间 2026-10-29 12:00–13:0x（北京时间）
> 范围：`C:/Users/LANE/.astrbot/data/plugins/{astr-pulse,astr-core,astr-tools,astr-memory}`；未改 DSH 侧；未重启 AB；未动 data_v4.db／pulse.db；未删件、未装依赖、未叫子代理。

## 0 一句话

七条全部落码、七笔 commit、逐条判据全绿；**改完没重启，所以运行期一条都还没生效**——真机判据（真撤回／真连发／真掉线）要等女仆长统一重启后再跑。

## 1 改了什么

| # | 改动 | 文件 | commit |
| --- | --- | --- | --- |
| P1 撤回判读降级 | judge_recall 三级：规则→模型(1.5s→3.0s)→规则再判／复数兜底；返回加 level；回执写「判读级别」 | `astr-tools/tools_recall.py`、`astr-tools/tools_napcat.py` | 4b621d7 |
| P2 重复发送闸 | guard 加跨回合同内容闸：同会话＋30s＋相似 ≥0.90＋>20 字 ⇒ 清空 chain 并记 dup_send | `astr-core/core_guard.py`（常量在 `core_const.py`，随 P3 那次提交落地） | e5e9567 |
| P3 没收到判据 | 运营口径加【收发判定·硬】：有入站行才算到，没有就是没到；要查用读回工具 | `astr-core/core_const.py` | 8734b23 |
| P4 读回工具 | 新件 tools_probe.py：session_tail(n)／event_probe(minutes)，只读归档库；main 注册两个 llm_tool | `astr-tools/tools_probe.py`（新）、`astr-tools/main.py` | 7c5e6dd |
| P5 路径口径 | AB_DATA_ROOT／AB_DB_PATH／AB_LOG_ROOT／AB_ARCHIVE_DB ＋ 运营口径【环境口径】直说真路径；tools 侧新件 tools_paths.py（tools_const 契约是零 import，故不塞那里） | `astr-core/core_const.py`、`astr-tools/tools_paths.py`（新） | ab7632a |
| P6 掉线看护 | 新件 pulse_watch.py：读日志尾 200 行认离线/重连标记→写 data/offline.json；inject_mood 30 分钟内注入「刚掉线过、可能丢消息」。**追补**：默认日志路径写死 NapCat bot 日志（`…\logs\bots\bots\2901266793.log`），回落 `AB_NAPCAT_LOG`，两者都不在则静默回空串；重连标记补「正在快速登录」 | `astr-pulse/pulse_watch.py`（新）、`astr-pulse/main.py` | e316d65 ＋ 追补 6990af4 |
| P7 称呼口径 | 场景块加「称呼：私聊一律『你』…」＋常驻块 _talk_rule 补同一句（只放亲密段会漏日常私聊）；人设 DB 未动 | `astr-pulse/pulse_text.py`、`astr-pulse/main.py` | 7e20828 |

**P1 细节**：`judge_recall` 原只有「规则→模型(1.5s)」，模型超时/空返回整条放弃（正是那三次「判读结果为空」）。现在超时 3.0s，超时/空/异常都进 `_fallback_after_model`：规则再判一次；仍空且是复数令（这几条／都撤）⇒ 撤最新 3 条（`RECALL_FALLBACK_N`）。返回 `level ∈ {rule, model, rule_fallback, none}`，失败回执从「判读结果为空（…）」改成「判读结果为空（…；判读级别=rule_fallback）」。

**P6 与 P7 的注入证据**（本地渲染 `_scene_block`，intimate 触发后 684 字符，节选）：

```
主导：给过一次准话就接手，中途不再请示；一轮一个动作组（起、推、收同一条做完），不拆碎不连发
中途：这组没做完之前不插别的事（不生成文档、不撤消息、不写交代）；手边事记下，做完再说
取舍：没把握一口气做完就当场说不做，别试半截；说的时候直说不做、接一句替代，不解释过多
称呼：私聊一律用「你」；只有公开场（群聊、多人可见）才用「您」——同一会话不许混着用
```

> 前两行是女仆长 475d52e 加的「中途/取舍」，**一字未动**（`grep -c` 仍 2 处）；第三行是本单 P7 新加。

## 2 怎么验（判据＋读数）

**① py_compile 四件（任务书验收②）**

```
$ py -3 -m compileall -q astr-pulse astr-core astr-tools astr-memory
RC=0        （astr-pulse / astr-core / astr-tools / astr-memory 全绿）
$ py -3 -m flake8 --select=F821 astr-pulse astr-core astr-tools astr-memory
F821_RC=0
```

**② P1（撤回判读降级）**：`py -3 E:/Dev/Cache/dsh-scratch/judge-p1.py`

```
CASE1 相似3条+模型超时 -> {ids:[100,101,102], reason:"rule: 重复块 3 条（相似 ≥0.85）", level:"rule"}
CASE2 不相似3条+复数+超时 -> {ids:[100,101,102], reason:"rule: plural_floor 最新3条（timeout>0.2s）", level:"rule_fallback"}
CASE3 不相似+单数+超时 -> {ids:[], level:"none"}
CASE4 模型空返回+复数 -> {ids 3 条, level:"rule_fallback"}
CASE5 模型正常 -> {ids:[101], level:"model"}
CASE6 规则命中时模型调用次数= 0        ← 判据⑥（规则命中不许调模型）仍在
ALL PASS
```

任务书那条「构造 3 条相似消息、把模型判读 mock 成超时 → 仍能撤出同一组；回执含 rule: 级别」由 CASE1 直接对上（level=rule，reason 带 `rule:`）。

**③ P2（重复发送闸）**：`py -3 E:/Dev/Cache/dsh-scratch/judge-p2.py`

```
CASE1 同段+标点差异 → chain 长度 0（被拦）｜dup_send 日志条数 1
       日志原文：{"rule":"output","detail":"dup_send：30 秒内同内容已发过一次，本次拦下｜长度 26"}
CASE2 短应答「在」重复 → chain 长度 1（不拦）
CASE3 换内容 → chain 长度 1（不拦）
CASE4 超 30 秒窗口 → chain 长度 1（不拦）
ALL PASS
```

**④ P3（没收到判据）**

```
$ py -3 -c "...读 core_const.py 统计..."
【收发判定·硬】出现 1 次；「没有入站行就是没到」出现 1 次
运营口径块 RULES_CORE chars=1087（P3 落地时）→ 1305（P5 加【环境口径】后，仍 < _SYS_CAP_RULES 4000）
```

**⑤ P4（读回工具）**：`py -3 E:/Dev/Cache/dsh-scratch/probe-check.py`（拿真归档库只读跑）

```
umo: Lane的大Bot:FriendMessage:771126903
最近 5 条（旧→新）：
11:17:37｜我｜查到底了：那段时间进来的全是「对方正在输入」这类提示…
11:17:55｜她(白)｜行了
11:17:57｜我｜行，那就到这  锅里的汤我端下来了…
11:18:12｜她(白)｜闭嘴
11:18:14｜我｜不说了  抹布还搭在池边，我过去拧一把…
近 120 分钟：收到 19 条（最近 11:18:12）｜发出 19 条（最近 11:18:14）｜dup_send 拦下 0 次
FIELDS_OK
```

一次调用就是「收发对照」——任务书 P4 的判据要求达成（工具本身要重启后才挂得上，见 §3）。

**⑥ P5（路径口径）**：`py -3 astr-tools/tools_paths.py`

```
OK    C:\Users\LANE\.astrbot\data          （数据根）
OK    C:\Users\LANE\.astrbot\data\data_v4.db（会话库）
OK    C:\Users\LANE\.astrbot\data\logs      （日志根）
OK    C:\Users\LANE\.astrbot\data\logs\plugins（插件日志）
OK    C:\Users\LANE\Documents\AB存档\聊天记录.db（归档库）
```

**⑦ P6（掉线看护）**：`py -3 astr-pulse/pulse_watch.py --self-test`

```
CASE1 命中离线行: [12:01] 账号状态变更为离线
CASE2 状态往返 + 提示: 掉线：0 分钟前这边掉过线（看到的最后一行是「[12:01] 账号状态变更为离线」）…
CASE3 超窗口静默: OK
ALL PASS
```

**⑧ P7（称呼口径）**：渲染证据见 §1 末那段；另 `grep -c "称呼：私聊一律用「你」" astr-pulse/pulse_text.py astr-pulse/main.py` → 各 1 处。

**⑩ P6 实盘（用真日志、不重启）**：`py -3 E:/Dev/Cache/dsh-scratch/judge-p6-live.py`

```
candidates: ['C:\\ProgramData\\NapCatQQ Desktop\\logs\\bots\\bots\\2901266793.log']
default_exists: True size: 8170
CASE1 实盘 scan_offline -> 10-29 12:01:56 [info] 正在快速登录  2901266793
CASE2 note_offline -> 2026-10-29T12:10:46+08:00
CASE2 offline_hint -> 掉线：0 分钟前这边掉过线（看到的最后一行是「10-29 12:01:56 [info] 正在快速登录  2901266793」）…
CASE3 双路径缺失 -> note_offline = "" （未抛错）
CASE4 日志尾 200 行：接收行 0 条｜notice 行 2 条
ALL PASS
```

三例对应任务书 P6 的要求：认得出掉线/重连行（例1）、认得出后就产出注入提示（例2）、两处日志都不在时静默不炸（例3）。例4 顺手把 P3 的真实窗口也量了：**日志里只有 notice 行、没有接收行**。

**⑪ P3 引的那行原文（本机实录）**

日志：`C:\ProgramData\NapCatQQ Desktop\logs\bots\bots\2901266793.log`（12:00 清空后重新长到 8,170 字节／76 行，尾部三行原文）：

```
10-29 12:01:56 [info] 正在快速登录  2901266793
10-29 12:01:57 [info] [Notice] [OneBot11] [network] 配置加载
10-29 12:05:07 [info] 烟青 | [Notice] [输入状态] 771126903
```

> 有 notice（输入状态）、**没有「接收 <- 私聊」** —— 按 P3 的硬口径，这窗口就是「没收到」，不是「我没发出去」。这正是 10:58 那次误判的同型窗口。
**⑨ 仓**：`git log --oneline -7` 七笔（4b621d7 / e5e9567 / 8734b23 / 7c5e6dd / ab7632a / e316d65 / 7e20828），`git status --porcelain` 空；每笔正文都带「判据：」行（repo-guard 已放行）。

## 3 没验什么

1. **运行期全部未验**：改完按要求**没有重启 AB**，而热重载跨盘已死（改模块只有重启才生效）⇒ 现在盘上是新代码、跑的是旧代码。
2. **P1 真机撤回未做**：桩测试证明判读链行为对；真实 NapCat 上「这几条都撤」是否撤对，要重启后撞一次。
3. **P2 真机连发未做**：假 event 上验的是 guard 逻辑；真实 result_chain 多组件、带图片/引用的情况没跑过。
4. **P3 的「接收 <- 私聊」行今天还没出现**：日志路径已由女仆长给定并核实存在（见 §2-⑪），但 12:00 清空后至今只有 notice 行、**没有一条真文本入站**，所以「有接收行」那一半没实例可对照——只有「没接收行＝没收到」这半边有实盘。要等下一次真人发文本再抽一行入报告。
5. **P4 工具未真调**：工具要重启后才注册到工具表；现在只验了底层函数（拿真库只读跑通）。
6. **P6 只差最后一步真机**：路径已定、识别与提示文本已用真实重连行验过（§2-⑩）；「人为重启 NapCat → 下一轮注入块出现提示」没做——重启归女仆长，我不动。
7. **P7 的「连续 10 条私聊不出现『您』」没验**：那是运行期读数；现盘反证是——最近 10 条我方回复里 **9 条含「您」**（`~/Documents/AB存档/聊天记录.db` 只读查得），重启后要重新数这 10 条。
8. **ab:acceptance／fixed-checks 没跑**：属 AB 窗口内/重启后的判据，按边界没动。

## 4 风险

1. **P2 闸可能误伤「有意复述」**：30 秒内把同一段 >20 字的话再说一遍会被拦，且是**清空 chain**（该轮等于没回复）。有 `dup_send` 日志可回溯；紧急关法：把 `core_const._DUP_SEND_WINDOW_S` 调 0 或 `_DUP_SEND_SIM` 调到 1.0（改完同样要重启）。
2. **P1 降级可能撤多**：复数令＋模型超时 ⇒ 撤「最新 3 条」，而旧行为是一条不撤。已限 3 条并在 reason 里写 `plural_floor` 留痕；若嫌多，把 `RECALL_FALLBACK_N` 调 1。
3. **P3/P5/P7 都动了注入文本**：运营口径块与常驻块逐字变了 ⇒ 重启后**第一次请求的前缀缓存必然失效**（一次性成本），之后恢复。P5 那条含绝对路径，换机换盘要同步改 `_DATA_DIR`／`tools_paths`。
4. **P6 每轮读日志尾**：有日志文件时每次最多读 64KB／200 行；日志巨大且请求密集时会有少量 IO，已限长度。offline.json 只增一行（覆盖写），不会长胖。
5. **重启顺序建议**：`py_compile` 已过，但重启后请先看 `astrbot_debug.log` 里四个插件载入 0 ERROR，再撞 P1／P2／P7 三条真机判据；P6 需先把 NapCat 日志路径告诉我（或设 `AB_NAPCAT_LOG`）才有得验。

