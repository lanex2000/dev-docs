# 09 · astr-pulse 专项分析（独立版）

> 时间：2026-10-29 14:35–15:05（北京）｜执行：女仆 bing-standard｜**只读**：没改任何插件、没改库、没重启、没装依赖、没生成 .bak
> 口径：每个读数都附命令；每条断言都带 `文件:行`。05-AB侧人设与插件.md／06-三方比对与裁定.md 只作对照，**结论一律以本件现场跑出来的为准**。
> 现盘：插件 C:/Users/LANE/.astrbot/data/plugins/astr-pulse（**17 个 .py，7,733 行**，14:50 实测）；库 data/pulse.db（208 KB ＋ WAL 708 KB）。
>
> ⚠ **读数时点与漂移**：我开始读是 14:35（那时 7,662 行）；**14:42 有人改了 4 件**（pulse_engine／pulse_rules／pulse_tables／pulse_tick，共 +71 行）。
> ✅ **行号复校基准：2026-10-29 14:55** —— 9 件 .py 逐条对照（engine=1167｜tick=687｜compose=1042｜text=682｜arbiter=293｜drives=392｜rules=114｜tables=130｜main=557，均为那一刻实测）。**结论：7 件（tick／text／arbiter／drives／rules／tables／main）行号已按现盘改齐；engine 与 compose 正被 ab-docs 按 R1／R4 改（我复校这十分钟里 engine 1155→1167、compose 1029→1060→1042 来回跳）⇒ 这两个件的引用**一律改成函数锚**（`_beat`／`_pick_reason`／`_send`／`_compose`／连发块注释「task-23 R1」），不再给行号**。`astr-core` 两处（core_hygiene.py:191-201、:201-215）复核过，该件 120 分钟内未改。
> ⚠ 但 **ab-docs 正在按 R1／R4 改 engine 与 compose**（我复校期间 engine 1155→1167、compose 1029→1060），这两个件的行号几分钟就失效——**找它们一律按函数名**（`_send`／`_compose`／`_beat`／连发块注释「task-23 R1」）。R1 的「5 次 <120s」是**改前的线上日志**，ab-docs 改完后该风险应降级，届时以新代码＋新日志重测。

## 0 判据与调用链（先给骨架，后面每节都能对上号）

### 0.1 行数（现跑）

```text
$ cd ~/.astrbot/data/plugins/astr-pulse && wc -l *.py | sort -k1 -n   # 17 件（14:50 快照；14:55 复校值见文首基准行）
    94 pluginlog.py      113 pulse_rules.py     129 pulse_tables.py    157 pulse_watch.py
   166 pulse_pools_scene.py   174 abshared.py    229 pulse_const.py    292 pulse_arbiter.py
   391 pulse_drives.py   498 pulse_text_guards.py  518 pulse_store.py  556 main.py
   683 pulse_tick.py     681 pulse_text.py     870 pulse_pools.py   1028 pulse_compose.py
  1154 pulse_engine.py
  7733 total
```

### 0.2 关键函数（grep -n 现跑，按调用链串）

```text
main.py:366   _loop           → sleep(5s) → engine._beat()；finally 落 _snapshot
engine.py 的 _beat _beat           → _load → _boot_notice → _stage_update → _boost_decay
                              → _tick_drives(tick_table) → _apply_aftermath → _balance
                              → 到点提醒 → 时段/独白闸 → _resolve_overdrive → _taste_action
                              → _allowed → _worth_saying → _compose → 四道守卫 → _send
tick.py:550   tick_table      ← 23 维一拍演化（26 段 STAGES 固定顺序）
tick.py:634   balance_table   ← 7 组互斥压值
arbiter.py:135 over_hits_table← 超限排序（欠账／超出度／表达优先／last_key／表序）
arbiter.py:231 resolve_table  ← ACTION_TABLE 逐条 first-match → 动作/连发数/静默分钟
arbiter.py:202 deep_ok_table  ← deep 五门（场景＋欲望＋信任＋当日已浅尝＋7 天≤1）
engine.py 的 _pick_reason _pick_reason    ← 静默分档 × 阈值并集，加权随机选由头
engine.py 的 _quota _quota / :681 _quota_limits / :696 _allowed  ← 配额与五道闸
compose.py 的 _compose       ← 选话题 → 生文 → 相似度闸 → 前情闸
compose.py 的 _send          ← 唯一出口：剥开头括号动作 → 配额预留 → NapCat 直发 → 记账
text.py 的 _scene_block   _scene_block    ← 亲密场景行为约束块（17 行）
main.py:175   inject_mood     ← 【此刻】＋四组状态＋心情＋场景块＋主动消息回放，挂当轮 prompt
```

（文件简称：tick＝pulse_tick.py，engine＝pulse_engine.py，compose＝pulse_compose.py，text＝pulse_text.py，arbiter＝pulse_arbiter.py，drives＝pulse_drives.py）

### 0.3 库与文件（状态存哪）

```text
$ sqlite3 data/pulse.db "select name from sqlite_master where type='table'"  → 4 表＋1 视图
pulse_state      1 行（单行 id=1；drives 是 JSON 文本）
pulse_log       82 行（sent 26／joy_pen 12／sent:band 11／relief 9／sent:overdrive 8／sent:threshold 7／soliloquy 4／sent:boot_notice 3／sent:reminder 2）
pulse_history  302 行（每小时一行；2026-10-17T07:43 → 2026-10-29T14:29）
pulse_reminders  3 行
文件：data/soliloquy.md（夜独白）｜data/peaks-YYYYMMDD.jsonl（峰值日志，10-27 那天 1.4 MB）｜data/offline.json（掉线看护）
```

pulse_state 有 52 列：除了 drives（23 维 JSON），还搁着 quota（JSON 分时段计数）、noreply、over_n/over_day/over_key/over_until、boost/boost_at、stage/stage_day、scene_sid/scene_started_at/scene_last_hit/scene_safety_at、deep_hist、last_proactive_text/at/replied。**状态全落这一行**，没有第二个真源。

## 1 模型：23 维驱动 ＋ 5 秒拍

### 1.1 23 维（键名／base／decay）

真源只有一处：drives.py:20-55 的 DEFAULTS；DRIVE_KEYS = tuple(DEFAULTS)（drives.py:254）。

| 维 | base | decay/拍 | 表里的原话 |
| --- | ---: | ---: | --- |
| attachment 依恋 | 45 | 0.0180 | 掉得更慢（10-26） |
| curiosity 好奇 | 40 | 0.05 | — |
| joy 愉悦 | 55 | 0.075 | 10-27 N-01：0.06→0.075 |
| stress 压力 | 30 | 0.04 | — |
| fatigue 疲惫 | 35 | 0.022 | — |
| missing 想念 | 18 | 0.0022 | 黏得久 |
| sulk 委屈 | 12 | 0.0058 | 消得慢 |
| calm 安心 | 55 | 0.08 | — |
| pride 得意 | 28 | 0.07 | — |
| shy 害羞 | 14 | 0.12 | 最快消 |
| anticipation 期待 | 38 | 0.06 | 慢慢攒慢慢退 |
| desire 欲望 | 20 | 0.045 | — |
| closeness 亲近 | 30 | 0.06 | — |
| afterglow 余韵 | 6 | 0.022 | 留 6–12h |
| trust 信任 | 55 | 0.01 | 慢变量 |
| boredom 无聊 | 25 | 0.0060 | 攒散都慢 |
| irritable 烦躁 | 10 | 0.030 | 她累+我有压力且她在 |
| disappoint 失望 | 8 | 0.020 | 久不说话才涨 |
| nostalgia 怀念 | 10 | 0.004 | 半衰期 ~14h |
| gratitude 感激 | 12 | 0.020 | 事件型（gave） |
| bodyfeel 体感 | 30 | 0.030 | 纯修饰，不给由头 |
| sleepiness 困 | 20 | 0.025 | 10-28 M2：原 decay=None |
| focus 专注 | 50 | 0.07 | 闲久了散 |

```text
$ py -3 …（读 pulse_state.drives）→ 维数 = 23
现值（高→低，摘）：trust 93.90／attachment 89.04／joy 70.77／calm 69.32／focus 69.18／
                  curiosity 66.10／closeness 61.13／…／missing 0.24／boredom 0.24／sulk 0.00
```

### 1.2 一拍（5 秒）到底做了什么

TICK_SECONDS = 5（pulse_rules.py:22），基准格 TICK_BASE_SECONDS = 300（:24）——**所有「每拍」的量都按 dt 折算回 300 秒这一格**，这是 5 秒拍与原 5 分钟拍能对上的关键。

tick_table（tick.py:550）按 STAGES 的 26 段**固定顺序**跑（pulse_tables.py:25-29）：

1. **noise**：每维一条独立随机流，按「基准格」量化——同一 300 秒格内只抽一次、按子拍平摊（tick.py:560-564、:544-550）。10-28 修过的坑：per-tick 抽样会让 5 秒拍与 5 分钟拍读到两次不同抽取（实测同时刻平均绝对差 1.19）。
2. **decay**：d += (base − d) × (1 − (1−decay)^units)，units = dt/300 封顶 3（tick.py:634-601；_CAP_UNITS=3.0）。
3. 其余 24 段：逐维逐源判 _WHEN → _src_delta 累加 → 过饱和阻尼（SAT_DAMP：>94 时上行 ×0.35，drives.py:60）。
4. 结果再走 balance_table（tick.py:634）做 7 组互斥压值（joy≥75 压委屈/想念；stress≥75 压欲望并把愉悦压到 70；fatigue≥88 压欲望/亲近……）。

**源的单位只有四种**（_UNIT_OF_KIND，tick.py:359-360）：per_hour／per_base300／tick／tick_lin。注释明确写了「tick 系在 5 秒拍上放大 60 倍」，所以新维度一律用 per_hour／base300（tick.py:318、drives.py:243）。

### 1.3 哪些维在 tick 里根本没源

```text
$ grep -n 'sources": \[\]' pulse_tick.py
290:    "shy": {"sources": []},
304:    "afterglow": {"sources": []},
305:    "trust": {"sources": []},
```

这三维只靠 _touch（用户说话时，engine.py 的 _touch）、AFTERMATH（余波，drives.py:339-355）与 _beat 的惩罚/奖励分支动——**不动是有意的**：shy 只在被夸时抬、afterglow 只在亲密余波里涨、trust 只在被接住时涨。

⚠ 但 tick.py:369-370 的注释写「现有 18 维里有 5 维（afterglow/curiosity/shy/stress/trust）在 tick 内无源」——**现盘只剩 3 维**（curiosity 与 stress 后来补了源：tick.py:258 与 :266）。注释过期，属可审性缺陷（见 §5-R9）。

## 2 决策：从驱动条到「说不说／说什么／发几条」

### 2.1 三段式：静默分档 ＋ 阈值并集 ＋ 加权随机

_pick_reason（engine.py 的 _pick_reason）是唯一出口，顺序是：

1. **超限优先**：_overdrive() 非空且 quiet ≥ MIN_QUIET_HOURS(1.0h) → 直接用 over_* 当由头（_pick_reason 里 od 判定那三行）；但 over_n ≥ OVERDRIVE_DAILY_CAP(2) 或还在 over_until 静默窗内时**不许**再用（_pick_reason 里 over_n／over_capped 那五行）——修过的坑：改前 cap=2 之后每拍仍返回 over_*，「13 条主动消息有 7 条是 sent:overdrive，cap 形同虚设」。
2. **静默分档**（_pick_reason 里静默分档那一段）：≥15h → long_absent；1–5h → [curious, joy]；5–10h → [miss]；10–15h → [miss, down]。
3. **阈值并集**（_pick_reason 里 THRESHOLDS 循环那一段）：THRESHOLDS 八条里过线的键并进候选，按超出幅度加权 1.0 + min(2.0, 超出/10)；再叠四条「明显高就 +1」（_pick_reason 里四条加权）。最后 random.choices(pool, weights)。

为什么要有第 2 段，注释写得很直白（_pick_reason 开头的「为什么改」注释）：joy/curious/down 是**交互驱动**的，静默期只衰减 ⇒「五个由头实际只剩 miss 一条在跑」。

### 2.2 仲裁：谁先说话（arbiter.py:135-169）

超过阈值的几条按五层排序：

| 层 | 键 | 代码 |
| --- | --- | --- |
| 1 | 欠账条数（封顶 3） | -min(_DEBT_CAP, pending[key])（:164） |
| 2 | 归一超出度（0.02 一格） | -round(ratio/_RATIO_STEP)（:165） |
| 3 | 表达优先：taste 压 close，单 close 不压别人 | _expr_rank（:121-127） |
| 4 | 上一拍用过的 key 排后 | 0 if key != last_key else 1（:167） |
| 5 | 表序（OVER_NEED 的书写顺序） | order.index(key)（:168） |

「欠账」是 10-27 加的：命中但因配额/闸没出手也算一次记账（_debt_step，pulse_text_guards.py:183-200；_beat 只在 _quiet_ok 那拍记，engine.py 的 _beat 里 _debt_step 记账那一段）——防「一直命中却永远轮不到」。

### 2.3 动作与连发（arbiter.py:231-270 ＋ pulse_tables.py:63-129）

ACTION_TABLE 九键、first-match-wins，每条给出 act（动作名）、burst（连发几条）、silence_min（之后静默多久）：

- over_miss：dawn→ask_awake；peak 且 trust≥60×k→burst_ask（burst 2）；peak 且 trust<60×k→half_say；否则 say_miss。
- over_joy：peak→burst_share（**burst 3**）；否则 share_twice（burst 2）。
- over_tired：peak→sleep_off（静默 480 分钟）；否则 one_line。
- over_taste：desire≥88 走顶格三档（自抑→索取→描述，drives.py:157-166、arbiter.py:247-259），**自抑档不计日上限**（engine.py 的 _beat 里 _over_counts）。

### 2.4 配额与闸（_quota／_quota_limits／_allowed）

```text
WINDOW_QUOTA = {day:(3,4), night:(3,4), dawn:(2,3)}          pulse_rules.py:56
COOLDOWN_RANGE = {day:(0.67,1.5), night:(0.67,1.25), dawn:(1.0,2.0)}  :58（单位：小时）
FLOOR_MIN_GAP_SEC = 120        :60   ← 两次主动消息的硬下限
FLOOR_TOPIC_GAP_SEC = 1800     :62   ← 保底走同一由头的重复间隔
PENALTY_DROP = {1:1, 2:2, 3:3}  drives.py:18  ← 被晾 n 次后配额上限递减
```

_allowed（engine.py 的 _allowed）五道闸，顺序固定：①开关 ②在场（PRESENCE_MINUTES=30，ask 可放宽到 15 分钟／20 分钟）③**硬间隔 120 秒**（保底也要过）④冷却（next_allowed，但**保底优先于冷却**）⑤配额上限。_quota_limits 把「被晾降频」也算进 hi（:681-694），与 _send 的预留同一处口径——10-26 修的坑：改前 _send 记账不知道上限，burst 每条 +1 会越界（day 7>6）。

现盘读数（select quota from pulse_state）：{date:2026-10-29, day:4, night:0, dawn:3}——白天已 4（= hi）、凌晨 3（= hi）⇒ 白天/凌晨被配额闸挡住，只剩夜晚可发。

## 3 说话：句池／去重／场景块

### 3.1 四个件的分工（不是四套重复实现）

| 件 | 管什么 | 关键入口 |
| --- | --- | --- |
| pulse_pools.py（870 行） | **纯字面量池**：TOPIC_POOL／LINE_POOLS／TIER_POOLS／TIER_SLOTS／ACTION_PARTS／DAILY_*／INTIMATE_POOLS／SEX_POOLS／DEEP_POOLS／SYSTEM_PROMPT／TEMPLATES／*_PROMPT | 无函数，全是常量 |
| pulse_pools_scene.py（166 行） | 场景向补充池（四档过渡 16＋四套四色 32＋跨套开场 20） | 常量 |
| pulse_text.py（681 行） | **取句与拼装**：_pick_slot_variants／_pick_parts／_pick_modifier／_line_pool／_dedupe_line／_diversify／_scene_block／_scene／_mood_of／taste_peak_act | 见 grep -n 清单 |
| pulse_compose.py（1028 行） | **生成与出口**：_gen_sync／_compose／_guard_prior／_ensure_diversity／_send | :673／:815 |

### 3.2 句子从哪来（四条路，优先级从高到低）

1. **模型现写**（主路）：_gen_sync 拼时间／静默小时／由头／姿态／该档文案池参考／禁项；**有 DEEPSEEK_API_KEY 才走**（compose.py 的 _gen_sync 里读 DEEPSEEK_API_KEY 那两句）。
2. **整句池**（无 Key 或生成失败）：_pool_fallback 先按动作取 LINE_POOLS（:202-208），且**先过前情词过滤**（prior_markers_in）——10-28 大人令：池子没有历史，「上回」一出口就是编的。
3. **两槽组合**：TIER_SLOTS[tier] 两槽 → _pick_slot_variants(slotA, slotB, recent, salt, tier)（:211-218），salt 用持久计数 combo_n，保证换句不走重复。
4. **TEMPLATES 最后兜一层**（_compose:737）。

### 3.3 去重与变体（三道，作用点不同）

- **相似度闸**（_compose:704-733）：与最近 10 条算 _max_similarity（:543），>0.55 或命中 REPEAT_MOTIFS／EXCEPTION_WORDS → **换话题重写一次**（只一次）；重写更差就保留原句。
- **句内去重**：_dedupe_line（text.py 的 _dedupe_line）按前缀/句式压重复；_diversify（:504）做变体替换；_diversity_stats（:509）给读数。
- **话题轮换**：_pick_topic（engine.py 的 _pick_topic）按「最近三个不重复」筛池，并按 [晨][昼][昏][夜] 标签匹配当前时段；夜里 25% 概率改用 INTIMATE_TOPICS、20% 概率换 SCENE_EVENTS（小剧场）。

### 3.4 场景块（text.py 的 _scene_block）

触发：_is_intimate(texts) 为真（近 8 轮含亲密词），或距 scene_last_hit ≤15 分钟。返回 17 行固定约束，逐行都是踩过的坑：

```text
【场景】陪伴中（亲密）｜角色：攻/受/交替｜阶段：起/中/后
  ← 角色由 glow/fatigue/desire+trust 判；阶段由场景起点分钟数（<15 起／<75 中／其余后）
节奏／读对方／主动／身体／语言
主导：给过一次准话就接手，中途不再请示        ← 10-29 大人令（等准话那条）
中途：这组没做完之前不插别的事               ← 10-29 第二刀（断 17 分钟那条）
对象：碰她自己的动作是自处，不解读；她打字慢，一条发出去就等
取舍：没把握一口气做完就当场说不做           ← 10-29 复盘第 8 条
称呼：私聊「你」，公开场「您」，同一会话不许混用  ← 10-29 P7
收尾／禁（安全话整场最多一次）／权利 ……
```

场景块依赖 st 的四个字段（scene_sid／scene_started_at／scene_last_hit／scene_safety_at），由 main.inject_mood 写入。

## 4 与主链的接缝

### 4.1 往哪写：当轮 prompt，不是 system_prompt

main.inject_mood（main.py:175-323）：

1. 只私聊注入（:187-192；判不出来就不注入——群里误注入私域口径的代价更大）；
2. 同一 req 不重复注入：system_prompt 与 prompt **两处都查** 【此刻】（:181-183，10-28 缓存 A 之后才有的双查）；
3. 组块：【此刻】＋_scene()（五轴：时段/在场/手头/身体/关系）＋四组状态（只给「低/中/高」分档词，不给数值——DRIVE_BAND_WORDS，drives.py:123-127）＋心情与做法＋这一句的长度/提问口径＋时间规矩＋接话规矩（:244-246）；
4. **10 分钟一格逐字快照**：同格重复请求复用同一份文本（:250-256），让 DeepSeek 前缀缓存吃下「稳定头＋这一段」；
5. 场景块追加（:310-311），再把最近一条主动消息原样塞进来（_proactive_recall_note，:312-317）；
6. **挂在当轮消息末尾**（push_turn，:318-321）——10-28 大人令：挂 system 会让前缀每格一变，后面整段历史都不算命中。

### 4.2 缓存影响（三处刻意的「不变」）

- 心情句式：按「日期＋心情档」哈希定着挑（:219-221），不再每轮 random；
- 时间规矩里的分钟数：按 30 分钟取整（:227）；
- 注入块：10 分钟快照。

代价：**同一格内「此刻」最多滞后 10 分钟**（drives 每 5 秒变，块不变）——有意取舍，也是 §5-R5 的风险。

### 4.3 与 core.hygiene 的剥块关系

注入块会**落进 AB 的会话历史**（AB 把 prompt 当消息写库）。core_hygiene.py:191-201 记了 10-29 的实测：**1,026 条会话里 270 条挂着【此刻】/【场景】/【你还记得】/〔你刚主动跟她说过〕，注入块占正文 136,631/172,921＝79%**；后果是「每轮重发这 79% 的废文本」且「剥块只认当轮头部，对不上的就留在库里」。

现行改法（core_hygiene.py:201-215）：按**标记**整段截断（_cut_at_mark，从最早标记处砍），_KEEP_LIVE=2——当轮最后两条不动，保证刚注入的块与刚发的图还在上下文里。

我这边只读自测：

```text
$ sqlite3 data_v4.db "select count(*) from conversations"                → 2
$ sqlite3 data_v4.db "select count(*) from platform_message_history"    → 391（带【此刻】0 条）
```

⚠ 现盘 conversations 只有 2 条（库被清过或归档过），与注释里 1,026 条不是同一时点——**79% 是 10-29 那天量的历史读数，不是现在**。这点必须写清，别拿它当现行判据。

### 4.4 主动消息本身不进会话表

compose.py 的 _send 里「不再写 conversations 表」那段 写得很硬：「**不再写 conversations 表**……实测整表写回会被 AB 自己的回话路径覆盖（05:00:44 那条 hist op=append 成功，十分钟后 content 里却没有）」；改由 proactive_recall_note 注入块保证下一轮可读。发送也换成 NapCat HTTP 直发（_send_via_napcat，:883-895），失败才回落 context.send_message，两条原因各自 WARN、不吞。

## 5 风险与缺陷（9 条，每条带 file:line 与后果）

### R1【高】连发与报平安绕过 120 秒硬间隔

- 证据：_send 注释自承（compose.py 的 _send 里「120 秒硬间隔只在 _allowed」那段注释）——「120 秒硬间隔只在 _allowed，_send 不管 ⇒ 连发放 20–90 秒后直调 _send、到点提醒照样贴脸发」；连发实现在 engine.py 的 _beat 连发块（注释「task-23 R1」处）（burst>1 时 sleep(uniform(20,90)) 后直发）。
- 现盘读数：57 条主动消息里 **5 次间隔 <120 秒**，最小 **2 秒**：

```text
29→30 gap=76s（overdrive 连发）   31→32 gap=8s（overdrive）
37→38→39 gap=6s/6s（band；疑似 /pulse now 的 force 路径，main.py:505-507）
72→73 gap=2s（boot_notice 紧跟一条 overdrive）
```

- 后果：同一分钟内两条主动消息＝贴脸；配额还是按条记（_send 里 _q[win] += 1），等于把配额浪费在连发上。

### R2【高】主动消息不写会话表，可见性只靠注入块

- 证据：compose.py 的 _send 里「不再写 conversations 表」（整段删除的历史）那段（整段删除的历史）；补偿在 main.py:312-317。
- 后果：注入块一旦被裁（core_hygiene._KEEP_LIVE=2 只保最后两条，或前端把 prompt 块截断），模型下一轮就看不到自己刚说过什么 → 重复发／断片。问题.md 里那条「AB 主动消息不入历史」是同一个病。

### R3【高】五条超限出口在现盘是死的

- 证据：drives.py:274-309 有四处「已知豁免」注释：over_miss/missing 56（missing 是累积量，阈值一落地就全命中）、over_stress 33.1（分布太密，降阈就爆）等。
- 现盘读数：drives 里 missing 0.24、stress 10.34——离阈值 56／33.1 差 30–56 分；57 条消息的由头分布只有 over_proud 2／over_miss 2／over_joy 2／over_close 2，**over_tired／over_bored／over_sulk／over_stress／over_taste 一次都没出现**。
- 后果：ACTION_TABLE 九条出口实际只有四条活着；「情绪顶格」在五个维度上是装饰，出问题时会给人「机制健全」的错觉。

### R4【中】群聊压制只在四个键上，且当前恒不生效

- 证据：arbiter.py:221-228（chat_is_group 要求「有 umo_group 且没有 umo_private」）＋ drives.py:313-322（GROUP_K 只列 over_taste/over_close/over_miss/over_joy）。
- 现盘：pulse_state 里 umo 与 umo_group **两个地址都在** ⇒ chat_is_group() 恒 False ⇒ 压制一次都没用过。
- 后果：私聊地址一丢（换号／改配置），压制瞬间生效，但 over_tired/over_bored/over_sulk/over_stress 仍不压——群里可能收到「累了想靠一下」这类本应只私聊的话。

### R5【中】注入块 10 分钟一格，情绪 5 秒一变

- 证据：main.py:250-256（快照）＋ :203-215（长度/提问档由疲劳、委屈、愉悦**当拍**决定）。
- 后果：同一格内模型读到的「此刻」可能是 9 分钟前的（比如 fatigue 从 70 掉到 30，块里还写着「只回一句」）；跨格才刷新，而跨格又让前缀缓存失效一次。

### R6【中】长停机只补 2 小时

- 证据：engine.py 的 _beat 里 dt_hours 封顶 2h：dt_hours = max(5s, min(真实间隔, 2.0))。
- 后果：停机 8 小时，情绪只推进 2 小时的衰减；sleepiness（夜里 +18/h）尤其失真——早上起来该醒的还困着。_apply_aftermath 用同一 dt（engine.py 的 _apply_aftermath 里 step 那一行），余波也一起少算。

### R7【中】每拍无条件落库（5 秒一次写）

- 证据：engine.py 的 _beat 里两处 _save（被晾分支／正常分支） 的 self._save(drives=…, last_tick=…) 无「有没有变」判断；_loop 的 finally 还每小时写一行快照（main.py:366-375）。
- 现盘：pulse.db 208 KB／**WAL 708 KB**；pulse_history 302 行（12.5 天，约 24 行/天 ✓）。
- 后果：一天 17,280 次写；WAL 持续涨，且与 astr-core 抢同一个库（早期注释实测单请求阻塞 6.76 秒，main.py:290-292）。

### R8【中】异常普遍被吞，失效不可见

- 证据：compose.py 的 _send 里配额预检的 except 分支（配额预检读库失败→按未满）、engine.py 的 _beat 里「首次定档失败退回 daily」那句（定档失败→退 daily）、:1106-1108（最终定档失败→swallow）、text.py 的 _scene_block 里那个 swallow（场景起点坏→阶段「中」）。
- 后果：档位/守卫悄悄降级，日志里只有 swallow 一行；要判断「是不是按档发了」只能翻 pulse_log.meta 的 tier。

### R9【低但真】注释与表脱节（会害下一个人）

- tick.py:369-370：说「5 维无源」，实测 3 维（shy/afterglow/trust）；
- drives.py:252：说「DRIVE_GROUPS 18 维」，实测分组里 23 个键（关系 6＋身体 6＋心情 7＋状态 4）；
- engine.py 的 _allowed 注释 附近注释曾写「白天 4~6」，常量是 3~4（10-28 已校，属改对的那类）。
- 后果：按注释改表的人会改错维度/配额——这类错 import 期守卫抓不到，只会静默少一条出口。

## 6 可测性：如果只建一条固定判据，我会测什么

### 6.1 已有的东西（别重建）

```text
$ ls spec/ | head
sim.py  compare-baseline.py  baseline-20261028{,b..n}.values.json / .anchors.json  line-endings.snapshot.json
$ py -3 spec/sim.py --seeds 7,11,23 --days 20     # 3 seed × 20 天 × 5 分钟拍 = 17,280 拍
$ py -3 spec/compare-baseline.py --old spec/baseline-20261028m --new <本次 prefix>
```

三层判据（spec/README）：L1 元信息精确／L2 数值容差／L3 锚点只打印；**同前缀直接 VERDICT REFUSED（自我比较恒真）**——这个设计很好，别绕过。

### 6.2 我会加的 pulse:selfcheck：只读库 ＋ 结构，不跑模型

设计成一条 fixed-checks 项，**只读 pulse.db 与源码**，五条断言：

| # | 断言 | 怎么测 | 现状 |
| ---: | --- | --- | --- |
| 1 | 任意两条 sent* 间隔 ≥120 s，白名单只许 burst／boot（同 reason 且相隔 20–90 s） | select ts,kind from pulse_log where kind like sent% → 相邻差 | **现盘 5 次违反**（R1）——会当场红，要先定白名单 |
| 2 | 每时段条数 ≤ _quota_limits 的 hi（含 noreply 降频） | 解析 pulse_state.quota 与 WINDOW_QUOTA 对比 | day 4/4、dawn 3/3（贴上限，合规） |
| 3 | drives 维数＝len(DEFAULTS)＝23，且所有值 ∈[0,100] | json.loads(drives) | 现盘 23 维、全在界内 |
| 4 | 有源维集合＝STAGE_OF 键集合，且「无源维数」与注释一致 | import 后对 DRIVE_TABLE 断言 | 现在 **3≠注释的 5**（R9）→ 可在 import 期 raise |
| 5 | pulse_history 每小时至少一行（缺行＝_loop 挂了或快照丢了） | 按小时 group by 计数，缺口 >1h 红 | 302 行/12.5 天，小时级连续 |

另建议一条**离线**判据（不进线）：over_* 五条出口 20 天 0 命中就报「死出口」——把 R3 这类问题从「注释里的豁免」变成「看得见的红」。

### 6.3 不建议测的

- 「说到位没说错」：那是 S8/S10 闸与人工评审的事，塞进自动判据只会恒真；
- 「句池覆盖率」：池子有 LINE_POOLS／TIER_SLOTS 多层兜底，覆盖率低不代表坏；
- 线上生成质量：非确定性（random.choices、random.random()<0.08 追加请求，engine.py 的 _beat 里 random.random() < 0.08），只能比基线分布，不能逐条比。

## 7 与现成文档的关系（交代一句）

本件所有读数都是 2026-10-29 14:35–15:05 现场跑的；05-AB侧人设与插件.md／06-三方比对与裁定.md 我只用来确认「该看哪几个件」，没有引用它们的结论。凡是与它们表述不同的地方（例如「5 维无源」），以本件的 grep 输出为准。
