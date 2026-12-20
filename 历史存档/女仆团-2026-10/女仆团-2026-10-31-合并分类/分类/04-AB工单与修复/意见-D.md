# 意见-D：三项放弃项（第一轮·立场）

- 写下时间：2026-10-28 01:55（北京时间）｜写者：检查D（DSH 侧重构与样式梳理这条线）
- 读过的：`../../../06-落实核对/讨论/00-讨论规则.md`、底稿 `../放弃项讨论-20261028.md`、pulse 现盘（`pulse_engine.py`／`spec/sim.py`／`spec/baseline-20261028.json`）
- 没读过：其余三份意见件（按规则第二轮才互驳）；本文所有数字都是现盘现算，命令见文末附录。

## 一、三项立场（一句话）

| 项 | 我的立场 | 一句话理由 |
|---|---|---|
| ① 拆 `_beat`（303 行） | **降级做**：只抽 2 个纯计算段，**不做**「全 11 段编排拆分」 | 现盘唯一的自动判据（`spec/` 夹具）**一次都没跑过 `_beat`**（0 命中），拆了没有回归网；而 `_beat` 有 **12 个 return**（多出口），拆段先把控制流改形，收益在「可读」、代价在「可验证」 |
| ② 删 legacy 双实现 | **做**，但**顺序要改**：先补「能走到 legacy 的对拍入口」，再删；删时同批删 `_TABLE_ON` 与 5 处 wrapper 分支 | 这是三项里唯一「删完行为不可能变」的（默认分支就是表版），但现在**验不了**：夹具直调表版函数，`AB_PULSE_TABLE=0` 对它无影响（我实跑证过，见 §3.2） |
| ③ 规则显式化 | **降级做**：只做「决策快照 + 黄金用例」，**不做**「一张表 + executor」的状态机重写 | 表**已经在**（四张表 78 行、wrapper 已在用）；真缺的不是表，是「这一拍为什么发这条」的快照——而现有基线只有聚合，改阈值无法回归 |

## 二、理由（每条都带现盘证据）

## 2.1 ① 的难点不是 303 行，是「12 个出口 + 70 处 self」
```
_beat 1304–1606：303 行｜self. 引用 70 处｜await 13 处｜return 12 处｜8 空格缩进语句 99 条
隐式状态字段出现次数：self._last_tier×6、self._last_line×4、self._last_reason_src×3、self._last_over×2、self._overdrive×3、self._joy_pen×2
```
- **证据**：`pulse_engine.py:1304-1606`。70 处 self 里有 6 处是**写出去给后面的段用**（`_last_tier` 6 次含读写），这类字段是段间协议。
- **为什么这决定「拆分边界」**：12 个 `return` 意味着它不是「一条流水」而是**决策管线**（任一段可以提前收工）。按阶段拆方法时，每段都要回答「本段要不要中止」——不上协议就得让被拆出去的方法返回哨兵值，**拆完比不拆更难读**（这正是最典型的假拆分）。
- 我做过同类事（DSH 侧 `maid` 的 `index.js` 从 955 行切到 361 行，切成 `toolface.js`／`session-wire.js`／`assemble.js`），当时**踩的坑可以照抄**：切完之后才暴露「切走的文件漏带依赖 → 运行时 ReferenceError，而 `node --check` 全绿」。拆 `_beat` 同型：`_beat` 里 13 个 `await` 一旦换顺序，**发送顺序与记账顺序**都会变，而聚合基线看不出来。

## 2.2 ① 的关键问题：现在的判据**测不到 `_beat`**
```
spec/ 目录：sim.py(352 行) ＋ baseline-20261028.json(16,097 B) ＋ __pycache__
grep -rn "_beat" spec/   → 0 命中（控制组：全插件 grep "diff-harness" → 2 命中，均在 pulse_engine.py 注释）
sim.py 每拍实际调的是：eng.tick_table(:185) → eng.balance_table(:186) → eng.over_hits_table(:203) → eng.tier_table(:216)
sim.py 文件头自述：14 行「档位 = …tier_table（deep_ok 恒 False：夹具不模拟索取与深档放行）」
```
- 所以「同 seed 基线逐字节相同」这条判据，**只覆盖 4 个纯函数**，不覆盖 `_beat` 的编排、不覆盖 `_deep_ready` 的放行分支、不覆盖发送与记账。
- ⇒ 拆 `_beat` 若只拿这条判据背书，等于**「改完没测到改过的地方」**——比不改更危险（会给人「验过了」的错觉）。

## 2.3 ② 的现状：默认分支正确，但「等价」只剩一句注释
```
pulse_engine.py:90   _TABLE_ON = os.environ.get("AB_PULSE_TABLE", "1") != "0"     # 默认走表
pulse_engine.py:81   注释：「逐拍比空（spec/diff-harness.py，已跑 51840 拍 + 5000 组合 + 2640 格全空），再谈切换」
pulse_engine.py:370  """…与旧 _tick_drives 逐拍等价（spec/diff-harness.py 已比空）。"""
spec/ 里没有 diff-harness.py（只有 sim.py ＋ baseline）
```
- **证等价的那件工具已不在盘**：唯一出处是两句注释。删 legacy 之前，「等价」这条要么复验、要么承认「无证」。
- 规模更正：`_legacy_tick_drives` 614–814 共 **201 行**（底稿写 141 行；我数的是整段含注释/空行，差 60 行 ⇒ **口径请对齐后再写进决议**）；`_legacy_balance` 821–868 共 48 行（与底稿一致）。

## 2.4 我实跑的一次「假对照」（这条请务必看）
```
AB_PULSE_TABLE=1 py -3 spec/sim.py --seeds 7 --days 5 --out sim-table-a.json   → sha256 21754ff2e6f5cab5…
AB_PULSE_TABLE=1 py -3 spec/sim.py --seeds 7 --days 5 --out sim-table-b.json   → sha256 21754ff2e6f5cab5…（确定性 ✓）
AB_PULSE_TABLE=0 py -3 spec/sim.py --seeds 7 --days 5 --out sim-legacy.json    → sha256 21754ff2e6f5cab5…（★ 与表版完全相同）
三份 all 段 diff 为空；TIER daily=0.9632 / OVER rate=0.0437 / SENDS mean=3.20（两次都一样）
```
- **不能读成「legacy 与表版等价」**。真因：`sim.py:185-186` 直调 `eng.tick_table`／`eng.balance_table`，**不走** `_tick_drives`／`_balance` 这两个 wrapper ⇒ `_TABLE_ON` 在夹具路径上**根本不参与判断**。
- 这三份相同是**同一条代码路径跑三遍**。谁若拿它当「已验分叉」进决议，就是一次标准的假绿（我自己差点写进去，先在意见里记一笔）。

## 2.5 ③ 的现状：表已经在了，缺的是「快照」
```
四张表（现盘行数）：tick_table 63 ｜ balance_table 55 ｜ over_hits_table 23 ｜ tier_table 16 ｜ deep_ok_table 13 ｜ resolve_table 26（≈196 行）
五个 wrapper 已在用表：_over_hits(:579) _tier_by_state(:586) _resolve_overdrive(:593) _tick_drives(:608) _balance(:815)
baseline 结构：all{ticks 17280, sends{per_day_max 9, mean 3.17}, over_hits 9 键, over_rate 0.0487, tier_share{…}, thr_any, thr_hits, dims} ＋ seeds{7,11,23} ＋ meta{code_anchor_sha16×6, days 20, dt_min 5}
```
- 「由头→档位→动作 收成一张表」这句话，**在代码层已经完成大半**（超限/档位/放行都有表函数）；剩下的硬骨头是把 `ask_hist`／`after_key`／`_over_pending` 这类**运行态**也表化——那是状态机重写，不是"收成一张表"。
- 而 baseline 只有**聚合**（`ticks=17280`、`tier_share`、`over_hits` 九键），**没有逐拍记录** ⇒ 改一条阈值后，"为什么这拍变成那条"无法定位。快照才是这一项的真需求。

## 三、我的方案（分步＋每步判据）

> 顺序：**先补「能测到的东西」，再动结构**。理由：三项里有两项的判据缺口是同一个（`_beat` 级夹具）。

### 第 0 步（前置·半天）夹具补两条腿
1. **对拍入口**：给 `spec/` 加一个 `--engine=table|legacy` 或 `--no-noise` 的开关，让同一批 drives 能分别流经 `_tick_drives`／`_balance`（**走 wrapper**，而不是直调表函数）。
2. **`_beat` 冒烟夹具**：stub `astrbot`（sim.py 已有 `_stub_astrbot()` 可复用）＋ stub `_send`，跑 200 拍，落「每拍：tier/line/是否发送/由头」一行。
- 判据：① 表版连跑两次 sha 相同；② `AB_PULSE_TABLE=0` 时输出**必须变化或报错**——若仍逐字节相同，说明开关没被走到（正是本次的假对照），夹具不算接上。

### 第 1 步（= ③ 降级·1 天）决策快照 + 黄金用例
- 每拍落一行 `decisions.jsonl`：`drives 快照 / quiet / win / over_key / tier / line / 是否发送 / 由头`（`_TRACE` 已有雏形，扩展它，不新起一册）。
- 用 20 天×3 seed 产出约 17,280 行当黄金用例（与 baseline 同 seed）。
- 判据：同输入同输出（逐行相等）；**故意改一条阈值 ⇒ 快照必须变**（能红）。

### 第 2 步（= ② · 半天，含删）
- 先跑第 0 步的对拍：表 vs legacy 逐拍比（`--no-noise` 下比精确值；带噪声时只比「同 draw 序」）；
- 然后**一次删三样**：`_legacy_tick_drives`(201 行)、`_legacy_balance`(48 行)、`_TABLE_ON`(90 行)＋5 处 wrapper 分支（579/586/593/608/815）。
- 判据：删后 `py -3 spec/sim.py --seeds 7,11,23 --days 20` 的 `all` 段与 baseline **逐字段相等**；`grep -c "_legacy\|_TABLE_ON" pulse_engine.py == 0`。

### 第 3 步（= ① 降级·半天）抽 2 段，不拆编排
- 只抽两段纯计算：`判罚段(1321-1364)` → `_apply_noreply_penalty(st, drv)`、`档位段(1431-1449)` → `_decide_tier(st)`；**入参出参显式**，不读 `self._last_*`（要 `_last_tier` 就以参数传）。
- 判据：第 0 步的 `_beat` 冒烟 200 拍**逐行相同**；快照（第 1 步）逐行相同。

### 不做的部分（明确写下来，免得下次又议）
- 不做「全 11 段编排拆分」：`_beat` 12 个 return、13 个 await，拆编排＝改控制流，收益是可读、代价是发送顺序不可回归；等第 1 步快照稳定跑过 2–3 轮再议。
- 不做「状态机重写」（真表化）：要把 `ask_hist`／`after_key`／`_over_pending` 都表化，2–3 天且无回归网，排在第 1 步之后、且届时是机械活。

## 四、工时（我的估）

| 步 | 内容 | 工时 |
|---|---|---|
| 0 | 对拍入口 ＋ `_beat` 冒烟夹具 | 半天 |
| 1 | 决策快照 ＋ 黄金用例（③ 降级） | 1 天 |
| 2 | 验分叉 ＋ 删 legacy ＋ 删开关/wrapper（②） | 半天（不含写夹具） |
| 3 | 抽 2 段（① 降级） | 半天 |
| 合计 | | **2.5 天**（底稿的「中级拆 ＋ 快照 ＋ 删 legacy」合计 3–3.5 天，我少在「不拆编排」） |

## 五、风险与回退

| 风险 | 触发条件 | 回退 | 退到位判据 |
|---|---|---|---|
| 拆坏了发送顺序 | 第 3 步抽段后 `await` 次序变 | `git restore pulse_engine.py`（单件） | 第 0 步冒烟 200 拍逐行回到改前 |
| 删 legacy 删错分支 | 第 2 步连 wrapper 一起删 | 同上；**先备份 `_TABLE_ON` 那 5 行的 diff 到记录里** | `grep -c "_TABLE_ON" == 0` 且 baseline `all` 段相等 |
| 快照噪声太大 | 每拍落行导致日志膨胀 | `_TRACE` 开关关闭即回到现状（不删代码） | 关掉后插件行数/延迟回到改前读数 |
| 中间态最脏 | 只删函数、留开关（或反之） | 禁止中间态：**第二步一次提交删三样** | `grep` 三样全 0 |

- 回退一律 git（本仓已是 git）；不做副本。
- 判据面：**聚合（baseline all）＋ 逐拍（快照/冒烟）双面**，只拿其中一面签字不算过。

## 六、我预计别人会怎么反对我（先自己答）

**反-1（预计来自看重收益的人）**：「你说夹具测不到 `_beat`，所以别拆——那等于永远不拆；`maid` 那种大文件你都能切，为什么 `_beat` 不能？」
→ 我的答：我没说别拆，我说**先补夹具再拆**，而且只拆两段（半天）。`maid` 能切成功恰恰因为它的判据是「import 通 ＋ 桩 ctx 抓注册名单」，**切完立刻能跑**；`_beat` 现在没有等价物，切完只能 `compileall` 绿。给我半天做冒烟夹具，这活就能干。

**反-2（预计来自「零风险派」）**：「② 删掉就行，`AB_PULSE_TABLE` 生产根本没人设，等价不等价无所谓。」
→ 我的答：等价性不是给开关用的，是给**「删掉的东西和现在跑的东西行为一致」**用的。若不等价，说明线上跑的规则其实只写在表里、legacy 早就漂了——那更该删（且要在记录里写「这条退路已失效」）。但**这个结论必须有读数**，不能靠"应该一样"。我给的读数证明的是「现在验不了」，不是"验过了"；半天补一个入口就能验。真要「不验就删」也行，但记录里必须写「未验等价，删因：默认分支即表版」。

**反-3（预计来自「表化派」）**：「③ 只做快照是妥协，规则还是散在五处函数里，半年后照样没人读得懂。」
→ 我的答：同意终极目标，但**表已经在了**（四张表 196 行、wrapper 在调）；再进一步要表化的是运行态（`ask_hist`／`after_key`／`_over_pending`），那是状态机重写。而状态机重写**没有快照就没法验收**——所以快照是表化的前置，不是替代品。做完第 1 步，表化是纯机械（届时我赞成做）。

**反-4（预计来自 pulse 业务侧）**：「你是 DSH 侧的人，`_beat` 的业务语义你不懂，凭什么定边界？」
→ 我的答：我这份意见**不提业务语义**（哪条阈值该多少我不碰），只谈三件工程事实：① 现判据覆盖到哪一行（`sim.py:185-216`）；② 拆了以后谁验（0 命中）；③ 中间态怎么避免（一次删三样）。这三条与谁写业务无关；若业务侧认为某段不能抽，我按他们的边界改方案，不争。

## 附录：本意见的读数与命令（可复跑）

```bash
cd /c/Users/LANE/.astrbot/data/plugins/astr-pulse
# 规模与内核
wc -l pulse_engine.py spec/sim.py                                   # 1606／352
sed -n "1304,1606p" pulse_engine.py | grep -c ""                    # 303
sed -n "1304,1606p" pulse_engine.py | grep -oE "self\." | wc -l     # 70
sed -n "1304,1606p" pulse_engine.py | grep -c "return"              # 12
sed -n "1304,1606p" pulse_engine.py | grep -c "await "              # 13
sed -n "614,814p"  pulse_engine.py | grep -c ""                    # 201（legacy tick）
# 判据覆盖面
grep -rn "_beat" spec/                                              # 0 命中
grep -n "eng\.\(tick_table\|balance_table\|over_hits_table\|tier_table\)" spec/sim.py   # 185/186/203/216
grep -rn "diff-harness" .                                          # 2 命中，均在注释；spec/ 无此文件
# 假对照复现（三份 sha 相同）
AB_PULSE_TABLE=1 py -3 spec/sim.py --seeds 7 --days 5 --out /e/Dev/Cache/dsh-scratch/plug-check/sim-table-a.json
AB_PULSE_TABLE=0 py -3 spec/sim.py --seeds 7 --days 5 --out /e/Dev/Cache/dsh-scratch/plug-check/sim-legacy.json
sha256sum /e/Dev/Cache/dsh-scratch/plug-check/sim-table-a.json /e/Dev/Cache/dsh-scratch/plug-check/sim-legacy.json
# 基线结构（只有聚合）
node -e 'const j=require("C:/Users/LANE/.astrbot/data/plugins/astr-pulse/spec/baseline-20261028.json");console.log(Object.keys(j.all))'; echo  # dims,over_any,over_hits,over_rate,sends,thr_any,thr_hits,ticks,tier_share
```

> 一句话收口：**三项我都不反对做，但反对「在没有判据的地方先动结构」**。半个小时的夹具顺序换 303 行代码的安全——这笔账我认。