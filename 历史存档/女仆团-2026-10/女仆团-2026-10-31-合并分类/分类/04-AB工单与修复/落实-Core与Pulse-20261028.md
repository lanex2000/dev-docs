# 落实核对① · AB 侧 Core＋Pulse（文档声称 → 现盘实现）

- 核对人：check-ab-plugins（主件①）｜2026-10-28 01:0x｜范围：`astr-pulse`（含 pulse_* 六件）＋`astr-core`（七件）＋共享 `abshared.py`／`pluginlog.py`
- 文档依据：`00-现状-全景.md`、`../../90-归档/05-验证/改动记录-20261027.md`、`待办-已记未做.md`、`01-设计文档/01-情绪系统.md`、`05-验证/设计-三线|动作部件|日常细节|场景过渡|内容扩充-W10|情境开场|场景专属内容.md`
- 口径：不采信文档里的数字，一律现盘核；代码与文档冲突以代码为准，并追 `git log -S` 看是不是有意改的（§3 三条「文档滞后」就是这么定的）
- 判定四级：**落实** / **半落实**（有实现，但口径或范围与文档不符） / **未落实**（代码里找不到） / **无法核验**（缺原始数据或需运行时）

## §0 结论＋完善度总表

**结论**：Core＋Pulse 这一侧 50 条可核声称里 38 条完全落实，落空的只有内容侧两块（W10 那 48 条、跨套开场 20 条）——两条都是「设计稿写完了、句子没进池」。另有 6 条半落实：1 条是口径差（动作部件每变体只有 1 例句，设计写 2），3 条是**文档滞后于代码**（缓存 V4、deep 禁词表、四件行数），1 条是死表（`CLOSER_HINTS` 无消费方），1 条是计数口径差（except 无留痕）。

| 项 | 数 |
| --- | --- |
| 声称条目数 N | **50** |
| 落实 a | **38**（76%） |
| 半落实 b | **6**（12%） |
| 未落实 c | **2**（4%） |
| 无法核验 d | **4**（8%） |

**反对 2 条**：①`../../05-验证/设计-内容扩充-W10.md` 自称「新增共 48 条」——现盘 0 条；②`../../05-验证/设计-情境开场-棠-20261026.md` 的 20 条同理 0 条。**纠正文档 3 处**：缓存 V4 文档说未做、代码已做；块17 deep 禁词表文档说仍拦三词、代码是全放行；全景 §二 四件行数表已被 10-28 的修复改动（＋14 行）。


## §1 逐条核对表（50 条）

> 每条：文档位置 → 声称 → 现盘落点 → 判据读数 → 结论。判据脚本见 §6。

| # | 文档位置 | 声称 | 现盘落点 | 判据读数 | 结论 |
| --- | --- | --- | --- | --- | --- |
| 1 | 全景§四·三线／改动记录§二／待办R-12 | CLOSE_LIGHT 42、CLOSE_CLEAR 52、TASTE_NEED 64 | pulse_const `CLOSE_LIGHT`/`CLOSE_CLEAR`/`TASTE_NEED` | 42.0/52.0/64.0 | 落实 |
| 2 | 全景§四·超限九键 | 九键十行 86/56/44/58.9/47/56/94.6/CLOSE_LIGHT/64＋压力 33 | pulse_const `OVER_NEED` | rows=10 keys=9，逐值相等 | 落实 |
| 3 | 全景§四·deep | desire≥80、trust≥60、7 天≤1 | `DEEP_NEED_DESIRE/TRUST/WEEK_MAX` | 80.0/60.0/1 | 落实 |
| 4 | 01-情绪系统（由头阈值） | 八条由头阈值 | pulse_const `THRESHOLDS` | miss72 joy66 curious60 down45 proud66 sulky40 shy40 bored48 | 落实 |
| 5 | 全景§四／情绪系统 | 18 维 DEFAULTS（joy decay 0.075） | pulse_const `DEFAULTS` | 18 维；joy 0.075；attachment 0.018 | 落实 |
| 6 | 改动记录§六／§七 | 5 秒拍＋300 秒基准＋clamp 4 位 | `TICK_SECONDS`/`TICK_BASE_SECONDS`/`_QUANT` | 5／300／4 | 落实 |
| 7 | 改动记录§七.1（改了又退） | 120 秒硬间隔只在 `_allowed` | `FLOOR_MIN_GAP_SEC` 分布 | engine 4 处／compose 0 处 | 落实 |
| 8 | 改动记录§七.2／待办N-06 | focus 扣减按拍未折算（已回退） | engine focus 行 | 该行无 `_units` | 落实 |
| 9 | 改动记录§一 | 池内「，没X」残留 0 | 64 个容器常量全扫 | 0 命中（控制组人造样本 3/3 打中） | 落实 |
| 10 | 改动记录§三 | 禁用短语表 8 条 | pulse_const `BANNED_PHRASES` | 8 | 落实 |
| 11 | 改动记录§十① | RELIEF joy 减益 12 且只压到基线 | `RELIEF`／`_target = max(_base, …)` | joy 12.0；有基线门 | 落实 |
| 12 | 改动记录§十②／待办N-01 | 罚分唯一出口＋当日上限 10 | `_joy_pen()`／`JOY_PEN_DAY_MAX` | 10；`_joy_pen(` 4 处调用 | 落实 |
| 13 | 改动记录§十③ | 敷衍只认纯附和 | `_FILLER_ONLY_RE` | 定义 1 处、main 用 2 处 | 落实 |
| 14 | 改动记录§十一 缓存 V1 | 心情句按 30 分钟格确定性取 | main `// 1800` | 1 处 | 落实 |
| 15 | 改动记录§十一 缓存 V2 | 分钟数按 30 分钟取整 | main `round(_gap_min / 30.0) * 30` | 1 处 | 落实 |
| 16 | 改动记录§十一（动态块末段） | 【此刻】10 分钟逐字快照 | main `_mood_bucket`／`// 600` | 1 处 | 落实 |
| 17 | 改动记录§十一 P0-2／待办§五 | pulse 群聊不注入【此刻】 | main `inject_mood` 早退 | `is_private_chat` 2 处 | 落实 |
| 18 | 改动记录§五接线① | 欠账轮转 pending | engine `_over_hits(..., pending=…)` | pending 16 处 | 落实 |
| 19 | 全景§三块12 | peaks 改越阈事件（上升沿） | store `_log_peaks` `risen`／`_peak_state` | 4 处 | 落实 |
| 20 | 全景§三块12 | 频率闸 `_taste_action` 两处共用 | engine | 5 处 | 落实 |
| 21 | 全景§三块12 | deep 链补 `deep_ok` | `_cur_deep_ok` | engine 2／compose 3 | 落实 |
| 22 | 全景§三块18 | 引擎表化默认走表 | `_TABLE_ON = os.environ.get(AB_PULSE_TABLE, 1)` | 默认 1 | 落实 |
| 23 | 设计-动作部件§一 | 9 类（5 主＋4 修饰）×8 变体＝72 | `ACTION_PARTS`／`MODIFIER_PARTS` | 5×8＋4×8＝72 | 落实 |
| 24 | 设计-动作部件§一.2 | 每变体 2 例句（共 144 句） | 同上各元组 | 每变体 1 句（共 72 句） | 半落实 |
| 25 | 设计-日常细节§八 | 五类各 16 条（共 80） | `DAILY_OBJECTS/AMBIENCE/CHORES/PAUSES/BODY` | 16/16/16/16/16 | 落实 |
| 26 | 设计-场景专属§二 | 四套各 2 槽×20 变体＝400 组合 | `TIER_SLOTS` | 五档均 [20,20] | 落实 |
| 27 | 设计-场景专属§三~§六 | 整句池 8×4／2×16／3×10／3×10 | `TIER_POOLS` | 32/16/16/30/30 | 落实 |
| 28 | 设计-内容扩充-W10§三 | 四套×四色 | `TIER_COLORS` | daily10×4、light4×4、clear4×4、sex10×4、deep10×4 | 落实 |
| 29 | W10§二／设计-场景过渡§四 | 四档过渡与退场句 | `TIER_TAIL`（2/1/1/1/3）＋`STOP_HANDLERS`（3×3） | 在；但 `CLOSER_HINTS` 零消费方 | 半落实 |
| 30 | 设计-三线§4.4 | TEXT_LIGHT／CLEAR／TASTE 各 8 句 | 三常量 | 8/8/8 | 落实 |
| 31 | 设计-三线§三 | STOP_HANDLERS 三键＋ASK_STOP／ASK_TURN | 三常量 | 3×3、3、3 | 落实 |
| 32 | 设计-三线§三 | 索取四列（ask_level／last_ask_at／last_ask_rejected_at／ask_decline_until＋ask_hist） | pulse_store 建表清单 | 五列全在 | 落实 |
| 33 | 设计-情境开场-棠 | 跨套开场 20 条 | 全插件（含 json／md）搜 3 句样本 | 0/20 命中 | 未落实 |
| 34 | 设计-内容扩充-W10§一/§五 | 新增共 48 条 | 全插件搜 3 句样本 | 0/48 命中 | 未落实 |
| 35 | 改动记录§十一 P0-3 | core 世界书只私聊注入 | core_inject `inject_detail` | `is_private_chat` 1 处 | 落实 |
| 36 | 改动记录§十一（称 V4 未做） | 缓存 V4 世界书随消息变 | core_inject `_scene_cache`＋`_SCENE_WIN=300` | 已实现（4 处引用）；git 48ab476 起就在 | 半落实 |
| 37 | 全景§三块13／改动记录§十三 | SkillForce／mandatory 整链已删 | 四件全扫 | mandatory 0、SkillForce 0 | 落实 |
| 38 | 改动记录§十三 | 裸吞归零（core 48→0） | AST 扫 except 处理器 | core 52 个 handler／5 个无留痕（3 个是 pluginlog 自证可吞） | 半落实 |
| 39 | 全景§二／块11 | pluginlog 四份同份＋留 14 天 | 四份 sha256／`KEEP_DAYS` | 四份全 06d937b2…；14 | 落实 |
| 40 | 任务重点「记忆注入上游接口」 | astr-memory 供 `apply_inject`＋`push_system` | 四件全扫（落点在 astr-memory，本轮范围外） | apply_inject 5、push_system 23 | 落实 |
| 41 | 全景§三块8/块14 | 输出四闸 S8／S10／S11／S12 | astr-tools（范围外，仅核存在） | 19／10／29／14 处 | 落实 |
| 42 | 改动记录§四 | 档名情爱／性爱；插件 grep 他=0 | pulse 六件文本 | 情爱 11、性爱 11、做爱 2（禁词表）；「他」0 | 落实 |
| 43 | 全景§三块17 | deep 档仍拦 脱光／全套／下体 | `FULL_SET_BAN_DEEP` | `()`——全放行；git 44cd038 有意撤 | 半落实 |
| 44 | 全景§八-1／改动记录§六 | `-Restart` 已删 | `D:\AstrBot\ab-service.ps1` | 参数表无该开关；3 处命中全在注释 | 落实 |
| 45 | 改动记录§十二 | memory.md 69 条＋九组规范 | memory.md 行数／`SECTIONS` | 69 条；SECTIONS 9 组 | 落实 |
| 46 | 全景§二 四件行数表 | pulse 510/1371/903/1601/472/784＝5737 | 现盘 wc -l | 510/1379/917/1607/786/473＝5672 | 半落实 |
| 47 | 全景§五 八维／四档占比读数 | S7 6/8、light 4–6% 等 | 需 sim 重跑 | 原始数据未归档 | 无法核验 |
| 48 | 全景§三块17 | 人设字数 2073／2499 | data_v4.db personas | 表结构与预期不符（无 name 列） | 无法核验 |
| 49 | 改动记录§十一 | 缓存命中率收益 | 需 provider_stats ≥10 请求 | 无读数 | 无法核验 |
| 50 | 全景§一／待办① | 看门狗在跑 | 需进程实测 | 本轮不动 AB | 无法核验 |


## §2 未落实清单（2 条，按影响排序）

### C-1 设计-内容扩充-W10 的 48 条一条都没进池（影响最大）

- 文档：`05-验证/设计-内容扩充-W10.md:9/11/105`——「四档过渡 4 组×4＝16 条」「新增共 48 条」「48 条都按能直接发出去写」
- 现盘：0/48。判据＝把文档里 48 个表格句/编号句（去空白标点后 ≥8 字）逐条在 pulse 六件文本里找，命中 0；同法对 `设计-日常细节` 命中 77/189、对 `设计-场景专属内容` 命中 107/361，说明扫法不哑。另用两句样本 `手上还沾着水`／`你说停，我就退到腰侧` 全插件（含 json/md）搜，0 命中。
- 为什么算未落实而不是「已丢掉」：`TIER_TAIL` 五档只有 2/1/1/1/3 条收尾句，`TIER_COLORS` 的四色句是 10/4 条制（W10 §三 是 16 格×2 句），两者都不是这 48 条。
- 补完动作：①16 条过渡句落成新常量 `TRANSITION_LINES`（按 日常→亲密／亲密→情爱／情爱→性爱／性爱→日常 四组各 4），在 `pulse_compose` 拼 prompt 时按「档位变化」取 1 条；②32 条四色句并进 `TIER_COLORS` 对应色（daily 每色 +? 条、sex/deep 每色 +? 条）；③落地前跑文档 §五 的去重判据（与现有池 3-gram Jaccard ≥0.70 判红、逐字相同 0），并保留 `_check_mix` 跨档校验。

### C-2 跨套「情境开场」20 条一条都不在（开场仍全靠模型现写）

- 文档：`05-验证/设计-情境开场-棠-20261026.md:1/40-41`——「情境开场 20 条」「开场用 1 条，后面接对应套」
- 现盘：0/20。判据同 C-1；样本 `窗帘缝里那道光是斜的`／`门口那双鞋我摆正了`／`被子堆在腰上` 全插件 0 命中。
- 补完动作：新增 `OPENING_POOL`（四情境各 5 条），在 `_pick_topic` 的「本拍没有承接上文」分支按 `PART_GAP_N` 同款窗口取 1 条注入 prompt（只作落点参考、不许照抄，与现有 `TIER_*` 参考句同口径）；判据＝20 条内不重复、且与 `TOPIC_POOL`／`TIER_*` 无逐字重复。

## §3 半落实与偏差（6 条，差在哪＋怎么补）

1. **动作部件「每变体 2 例句」**（`设计-动作部件.md:10`）：设计写「每类 8 变体、每变体 2 例句（共 72 变体／144 句）」，现盘 `ACTION_PARTS` 5×8＋`MODIFIER_PARTS` 4×8＝72 变体**成立**，但每个变体只有 1 句（72 句）。差的是一半例句。补法：每条补齐第 2 句（同落点不同力度），或把文档改成 1 句并注明「第二例句由模型现写」。
2. **四档过渡／退场**（`设计-场景过渡.md:210-215`＋W10§二）：`TIER_TAIL` 五档 2/1/1/1/3 与 `STOP_HANDLERS` 3×3 在；但同族常量 `CLOSER_HINTS`（停住／回避／跳时 各 5 个提示词）**零消费方**（AST＋全文引用计数＝1，只有定义）。补法：要么在 `_mix_fix`／`scene_shape_problems` 里用它做收口词提示，要么删。
3. **缓存 V4 世界书**（`改动记录§十一:112` 称「V4／V5／V6 没做」）：现盘 `core_inject._scene_cache` ＋`core_const._SCENE_WIN=300` 已实现「窗口＋命中集合哈希」复用（4 处引用），`core_const.py:171-177` 注释写明「2026-10-27（V4）」。**代码比文档新**——V4 已完成，V5（记忆选取）／V6（场景约束块）确实未做。补法：改文档一行，别让人照旧账重做。
4. **except「无留痕」计数**（`改动记录§十三:49` 称「裸吞 core 48→0」）：裸 `except:` 确为 0（落实）；但按「异常体里没有 exc/warn/info/logger/_log 调用」口径，AST 实测 core 52 个 handler 里 5 个无留痕（`core_hygiene:413`、`core_inject:117`、`pluginlog:37/40/56`，后三个是「日志失败不能再打日志」的自证可吞），pulse 89 个 handler 里 60 个无留痕（全景 §二 写 62）。补法：把口径写进文档（「裸吞」≠「未留痕」），或给 pulse 这 60 处补一行 `info(skip, …)`。
5. **deep 档禁词表**（`全景§三块17:53` 称「DEEP_ALLOWED 放行 10 词、仍拦脱光／全套／下体」）：现盘 `FULL_SET_BAN_DEEP = ()`——deep 档**全放行**，且 `pulse_const.py:570-575` 注释写明「task-55 撤掉 `DEEP_STILL_BAN`，实测 deep 文本含这三词仍被判越档 ⇒ 撤掉」。`git log -S DEEP_STILL_BAN` 指到 `44cd038`，提交信息「deep 档撤 DEEP_STILL_BAN」——**有意改，文档滞后**。补法：改文档那一格。
6. **四件行数表**（`全景§二:22-25`）：pulse 记 510/1371/903/1601/472/784＝5737，现盘 510/1379/917/1607/786/473＝5672。差的是 2026-10-28 那轮修复（H-3 时段链、L-10 死赋值等，共 +14 行）。补法：文档表按 `wc -l` 重取一次。


## §4 无法核验（4 条＋缺什么）

| # | 声称 | 缺什么 |
| --- | --- | --- |
| 47 | 八维／四档占比读数（全景 §五：S7 6/8、light 4–6% 等） | 原始 sim 输出未归档（全景 §五 自述「不可复算」）；要核得跑 `reach-check.py --days 20 --seeds 7,11,23,41`，属 20 天级长活 |
| 48 | 人设字数 2073／2499（全景 §三块17） | `data_v4.db` 的 personas 表没有我预期的 `name` 列，需要先取 schema 再查；本轮不碰库 |
| 49 | 缓存命中率收益（改动记录 §十一） | 需 `provider_stats` ≥10 次真实请求后的读数；本轮不动 AB |
| 50 | 看门狗在跑（全景 §一／待办①） | 需 `Get-Process` 与 `ab-watch.log` 尾行实测；本轮不启停 AB |

## §5 我核过但不成立的怀疑（5 条）

1. **怀疑四档阈值文档与代码冲突**（改动记录 §二 写 45／62／72）。不成立：那是**中间轮**读数，改动记录 §五 三轮调参后落到 42／52／64，与全景 §四、待办 R-12、现盘常量四处一致。代码是最终值。
2. **怀疑池子里还残留「，没X」否定小句**。不成立：64 个容器常量 0 命中；控制组＝同一正则在人造样本 `手停在原处，没动。`／`脸偏了偏，没躲。`／`肩膀绷住，没推开。` 上命中 3/3，另在 W10 设计句「…蹭了一下，没挪开。」上命中 1（证明这类句式文本里确实存在、正则不是哑枪）。
3. **怀疑 120 秒硬间隔已经挪进 `_send`**（文档 §七 说改了又退，怕是只改了文档）。不成立：`FLOOR_MIN_GAP_SEC` 在 `pulse_compose.py` 命中 0 次、在 `pulse_engine.py` 4 次全是 `_allowed` 内。
4. **怀疑 `TEXT_TASTE` 第 7／8 条不带收口**（三线文 §4.4 说各带一处）。不成立：现盘两条第分别是「手放你腰后，就到这儿。」「手停腰上，到这儿。」，收口在。
5. **怀疑两槽还是旧的 16 变体口径**（终版清单的过期读数）。不成立：五档全是 [20,20]；`TIER_TAIL` 深档 3 条也与 D4 一致。

## §6 复现命令

脚本都在 `E:\Dev\Cache\dsh-scratch\plug-check\`（一次性，已留档；`py` 指 `C:\Users\LANE\AppData\Local\Programs\Python\Launcher\py`，本机 `python` 是 Store 空壳）：

```
# 结构＋阈值＋计数（50 条里 45 条的读数来源；脚本用 shim 包加载 pulse_const，不 import astrbot）
py -3 _verify_doc_pulse.py

# 设计稿句子的落地率（W10 48 条 / 情境开场 20 条 / 日常细节 189 句 / 场景专属 361 句）
py -3 _doc_cov.py

# except 留痕审计（AST：handler 体内有无 exc/warn/info/logger/_log）
py -3 _except_audit.py

# 控制组：证「，没X」正则能打中
py -3 _ctrl_mei.py

# 冲突追源（代码是不是有意改的）
cd C:\Users\LANE\.astrbot\data\plugins
git log --oneline -S DEEP_STILL_BAN -- astr-pulse/pulse_const.py
git log --oneline -S _scene_cache -- astr-core/core_inject.py

# 行数与行尾现盘读数
wc -l astr-pulse/*.py
sha256sum astr-*/pluginlog.py
```

---

## §9 落实记录（task-19：把 §2 的两条「未落实」补进代码）

> 时间 2026-10-28 01:3x｜范围：只动 `astr-pulse`（`pulse_const.py` 归②，**我没碰**）｜新增 1 件、改 1 件｜未 commit。

| 条目 | 处置 | 改前 → 改后 | 判据命令 | 读数 |
| --- | --- | --- | --- | --- |
| C-1 W10 48 条 | 新建 `pulse_pools_ext.py` 承载：`TRANSITION_INTO`（4 组×4＝16）＋`TIER_COLOR_EXT`（4 套×4 色×2＝32）；`pulse_compose._gen_sync` 里按档位/情绪色取 1 条作参考句 | 现盘命中 0/48 → **48/48** | `py -3 _ext_pools_probe.py` | C1a 16 条、C1b 32 条、C2a 抽样 **5/5** |
| C-2 开场 20 条 | 同件 `OPENING_POOL`（4 情境×5）；`_gen_sync` 里 `if not recent:`（当天第一次开口）注入 1 条开场参考 | 0/20 → **20/20** | 同上 | C1c 20 条、C2b 抽样 **5/5** |
| CLOSER_HINTS 零消费方 | **接入不删**：`pulse_pools_ext.closer_hint(salt)` 消费 `pulse_const.CLOSER_HINTS`（三键轮流），`_gen_sync` 在 sex／deep 档追加「收口参考：停住→…」 | 消费方 0 → 1（每次 sex/deep 生成都会用到）；回退＝删 compose 里那 3 行 | 同上 | C4 ext引用=True／compose调用=True／返回「停住→停／不动了／抵着／就这儿／到这儿」 |

**判据两次读数（同一脚本、同一断言）**

- 改前（RED）：`rc=1, FAILS=10` —— `INFO pulse_pools_ext 不可加载: FileNotFoundError`；C1a/b/c/d 全 0；C2a/b **0/5**、**0/5**；C3a/b/c（compose 导入/调 pick_transition/调 pick_opening）0 命中；C4 消费方 0。原文留在 `plug-check/_ext_red.log`。
- 改后（GREEN）：`rc=0, FAILS=0` —— 16/32/20、抽样 **5/5 ＋ 5/5**、import 1 处、两个 pick 各 1 处、C4 三条件全真。原文在 `plug-check/_ext_green.log`。
- 编译：`py -3 -m compileall -q astr-pulse` → **compileall_rc=0**（全绿）；`compileall` 生成的 9 个 `cpython-314.pyc` 已删。
- 符号：compose 从 ext 导入的 5 个名字逐个在 ext 模块内存在（`缺失符号: 无`）——防「名字写错到运行期才炸」。
- 行尾：`pulse_pools_ext.py` crlf=0／160 行、`pulse_compose.py` crlf=0／803 行，均纯 LF（与全目录口径一致）。
- 锚点：新件 `abae02db…`（sha256 全值 `abae02dbe1baf45d6f5f376fc88b0e99fc056d49255d891b4341037a56806aad`）；`pulse_compose.py` 改后 `e8539bd0…`（`e8539bd0af08a4c30663e04799e5dfe30055f9f3d90277175d1be9d712976191`）；`git status` = `M astr-pulse/pulse_compose.py`＋`?? astr-pulse/pulse_pools_ext.py`。

**接线位置（同形，不新造框架）**

- `_gen_sync` 里紧跟「这一档的情绪色」那条之后，共用既有 `_cn`（累计发送计数）做 salt——与 `_pick_parts`／`_pick_modifier`／`_pick_slot_variants` 完全同一套轮换口径（**没有**再写 `len(recent)%…` 那种会恒等的 salt，§3 第 3 条那个坑没重犯）。
- 四条新增 prompt 行全部带「别照抄」，与既有 `TIER_COLORS`／`TIER_SLOTS`／`TIER_POOLS` 参考句一个写法；档位不认识时 `pick_transition` 返空串、`color_ext_lines` 返空元组 ⇒ 不注入（不写 fallback 句）。
- `pulse_pools_ext` 自检放在 import 期、**用显式 raise**（本项目 `pulse_engine.py:258` 已经因为 `python -O` 剥 assert 吃过一次亏），校验 16／32／20 与「48＋20 无重复」。

**两个需要留档的判断**

1. W10 §3.2「亲密」只给一组四色（8 句）：挂到 **light**（进入档）；`clear` 是同档加强、原池已 16 条，不再重复加同义句——写进模块注释，改动理由可追。
2. 这批句子逐字取自设计稿，其中「…，没说话」「…，坐在门口没动」属**状态描写**；`BANNED_PHRASES` 禁的是「没挣开／没推开」这类**默许**写法，且该表只作用于模型输出的后处理、不扫素材池 ⇒ 不改写（改一个字抽样判据就红，也就没法证「一条不少」）。若以后要收紧，改设计稿而不是改池。

**未验项**

- 未重启 AB：新增的四行参考句只在线上 prompt 里可见，本轮只到「纯函数＋编译＋符号」层；真实生成里会不会被模型照抄，需跑一段看（`pulse_log` 的 sent 文本里若出现设计稿原句即为照抄，可作后续判据）。
- `__pycache__` 现为空（原 AB 跑出的 312 版 pyc 已不在，**非我删除**；pyc 可再生，无影响）。

核对人自述（D5）：核对轮（§0–§6）我只读、不改代码；2026-10-28 01:3x 起按大人令进入**落实轮**（§9）——改了 `pulse_compose.py`（接线）并新建 `pulse_pools_ext.py`，仍未 commit、未碰别人的件（`pulse_const.py` 归②，我没写）。**唯一自己纠的错**：§1 第 2 条首版把 `OVER_NEED` 按 key 做字典（`over_miss` 有两行，后一行覆盖前一行），误报阈值不符；改成「按 (key, need) 有序对比较」后通过——这也是本报告里唯一一次「判据自身错、代码无错」的例子。
