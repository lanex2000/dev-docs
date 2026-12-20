# AB 与 DSH · 总本（修复与优化用材料）

> 2026-11-02 10:5x｜女仆长汇编｜全本只读合成，未改任何插件代码
> 本文件把此前十类零散材料逐字并成一本，原件仍在 `事项总账/梳理/` 与 `事项总账/方案/`，行号与内容以本文件为准。

## 〇、这本怎么用

按任务看卷，不必通读：

- 要查某个文件在哪、干什么、跟谁耦合 → 卷一（六册梳理，逐件五段：内容／结构／作用／组成／实现）
- 要看已经记录的问题 → 卷二（62 条原文）
- 要知道哪条已经被推翻或订正 → 卷四第三节勘误表（**卷二的原文保留未改，冲突以卷四为准**）
- 要谈精简与合并 → 卷五（三份单子：精简／合并／不可动）
- 要排优先级 → 卷六（必改六条与性价比排序）

## 一、勘误：卷二的原文里这些已作废

比对本轮五组核对（问题清单 × 梳理册），62 条里 46 一致、6 矛盾、10 条梳理没覆盖。六条矛盾：

| # | 条目 | 谁错 | 事实 | 依据 |
| --- | --- | --- | --- | --- |
| 1 | Q05 | 清单错 | 命令类工具确实抽锚落痕，真缺口只在 ops_*/run_code | call-gate.js:80 在 :59 的 if 内 |
| 2 | Q10 | 清单与分册同错 | assemble 不是整件不执行 | index.js:227/:239/:308 三次 import 且在用其工厂 |
| 3 | Q14 | 分册过头 | 「静态注入正文唯一落点」不成立，存在双注入 | text-blocks.js:14-16、persona.js:35 |
| 4 | P-06 | 清单错 | 「27 方法」应为类内 25 个 def | 梳理:67 口径正确 |
| 5 | Q-10 | 梳理自相矛盾 | 册内 210 行与 213 行打架，代码站 213 | 梳理:210 vs :213 |
| 6 | G10 | 清单错 | everything 已含同一组 ES 候选 | dsh-everything/lib/index.js:42 |

另有四处计数订正：P-01 30 方法／22 被引用、P-07 131 处 except、P-08 35 处 try、P-09 304 行占 55%。
撤回一条我自己报的错：先前正则扫 import 得出「AB 侧 4 个依赖环」，作废——模块级无环，三条 lazy 边是有意破环。

十条「梳理未覆盖」已记在卷四核对总表第四节，补进分册后才算口径一致。

## 二、三条立刻要知道的

1. 系统层最重的一条不是任何单个 bug，是 pulse 的 `st` 字典型：store 造、engine 九处写、beat 一处写、store 落库，无锁、无版本、无单一写入口
2. 必改六条里有四条是分钟级小改（guards 空链、legacy 死码、_overdrive 少传参、chain 空 pane），先做这些
3. 精简的第一批全在装载面与死码，不在结构：profile 七条死链、dsh-inbox 注册两次、pulse 161 行坏码、两个零引用 CLI



---

# 卷一 · 梳理（六册）

## 梳理总纲

> 原本：梳理总纲.md（62 行，逐字收录）

# 梳理总纲（AB/DSH）

> 2026-11-02｜五份分册合成｜只读梳理，未改任何插件

## 一、五册索引

| 册 | 范围 | 看什么 |
| --- | --- | --- |
| 梳理-pulse.md | pulse 21 件／9147 行 | 23 维演化、仲裁打分、拼装发送、时间单位 |
| 梳理-core-memory-tools.md | core 11＋memory 8＋tools 15＝34 件 | 钩子执行序、清洗注入、记忆窗口、工具权限 |
| 梳理-女仆组.md | maid lib 38＋scripts 11＋sister 3 | 两条装配链、三台状态机、工具面三层、两套账 |
| 梳理-dsh其余.md | 八件 | 同一条 tools/execute 上的四层挂载、技能注册、两套账 |
| 梳理-链路与人设.md | 跨侧 | 一条消息走位、两条人设真源 |

## 二、AB 侧总图

```
入站事件
  → astr-core（钩子）: 清洗 core_hygiene → 会话拆分 → 条件段注入
  → astr-memory: 命中挑 ≤2 条 / ≤600 字，挂当轮消息末尾（push_turn），600 秒窗口复用
  → astr-pulse: 情绪 23 维按拍演化 → 仲裁出动作 → 拼装文本 → 唯一发送出口
  → LLM
  → astr-core(on_llm_response): 输出规范化 → 去重/连发合并
  → astr-tools: 若模型要动工具，走 8 个 llm_tool，按 S8/S10/S11/S12 边界放行
  → 出站
```

钩子执行序实测为 0 → -10 → -20 → -30 → -40；core 注释称 cond(-10) 落在 pulse(-40) 之后，与实际相反。

**pulse 一拍从醒到发（七步）**：取 dt → 噪声与表驱动演化（tick_table:551，26 段）→ 欠账与档位判定（arbiter）→ 超限解析出动作 → 拼装文本（compose 五簇）→ 发前守卫（text_guards）→ 唯一出口发送。

## 三、DSH 侧总图

```
宿主一个回合
  → maid: call-gate 热路径（:26 死闸 → :57 → :94 → :115 → :125 → :137 收口门禁 → :269）
  → maid: assemble 注入段（:113/:120/:127）
  → sister: 人设注入（index.js:493-502）
  → 工具面三层: toolface.js:130/189 注册 → toolface-collab 协作件 → assemble 装配
  → 桩落盘: ledger-core（:23/:141）与 anchors（:84）两套账
```

同一条 `tools/execute` 上挂着四层：maid 的 call-gate、guards 的前置链、text-guard 的写后闸、obs 的观测钩子，谁包谁由 desktop 的 bundle 顺序决定。

## 四、三处「同一件事两处实现」

| 事 | 甲 | 乙 | 现状 |
| --- | --- | --- | --- |
| 超限判定 | arbiter 表版（活码） | text_guards 命令版（一调即 NameError） | 活码只认 arbiter，改 guards 白改 |
| 进度账 | 任务板 team_task | maid-flow 的 flow/*.json | 同一个 task-6 一边 completed 一边 in_review |
| 信箱 | maid 的文件信箱 | dsh-inbox 的 MCP＋jsonl | 两套邮路，peer 自己注 inbox 在 rc.2 拿不到会话 |
| 人设 | AB 的 DB personas（烟青 3810／群聊 3484） | DSH 的 sister persona.js | 两份真源，无同步口径 |

## 五、与问题清单的对应

- 结构性问题（engine/beat 重叠、compose 过载、pools 纯数据、main 三方法占 55%）→ 见 问题-pulse.md
- 装配与闸（空链跳过 text-guard、两道闸在 IS_TUI、ops_*/run_code 绕过、空 pane 归头）→ 见 问题-女仆组.md 与 问题-dsh其余.md
- 口径与真源（dt 60 倍差、priority 顺序、人设两份、两套账）→ 见 问题-pulse.md、问题-core-memory-tools.md、问题-耦合与人设.md

## 六、边界

本轮只梳理与检查，未改任何插件、未重启 AB、未动台账原文。要动手另开施工阶段。

## 梳理-pulse（astr-pulse 21 件）

> 原本：梳理-pulse.md（217 行，逐字收录）

# 梳理-pulse｜astr-pulse 分册

> 对象：`C:/Users/LANE/.astrbot/data/plugins/astr-pulse` 运行时 21 件，共 9147 行（含 `spec/` 夹具备查）。只读梳理，未改任何文件。
> 口径：行数按物理行；入口名与行号取自现盘；调用关系按 import 与 `self._x(` 实扫。

## 〇、组成图（先给图）

```text
                        ┌─────────────┐
   AstrBot 加载器 ─────▶ │  main.py    │  AstrPulse(StoreMixin, EngineMixin, ComposeMixin)  :90
                        └──────┬──────┘
       ┌───────────────┬───────┴────────┬────────────────┐
       ▼               ▼                ▼                ▼
  pulse_store    pulse_engine      pulse_compose     pulse_watch
  (SQLite/状态)   (EngineMixin)     (ComposeMixin)    (掉线看护)
       │               │                │
       │        ┌──────┴──────┐         │
       │        ▼             ▼         ▼
       │   pulse_beat    pulse_tick   pulse_text ──▶ pulse_text_guards
       │   (BeatMixin)   (演化表)     (装配)          (判据闸)
       │        │             │         │
       │        ▼             ▼         ▼
       │   pulse_arbiter ◀ pulse_tables  pulse_pools / pulse_pools_scene
       │   (仲裁)          (动作表)      (纯数据池)
       │        │
       │        ▼
       │   pulse_gates（_over_level/_debt_step 纯函数）
       ▼
  数值与常量面：pulse_drives(23 维默认/阈值) ◀ pulse_rules(时间/路径) ◀ pulse_const(shim)
  外部面：abshared(NapCat/共用纯函数) · pluginlog(日志) · pulse_archive(归档) · pulse_memory(MemoryPack)
```

分层一句话：**壳(main) → 三 Mixin(store/engine+beat/compose) → 表与纯函数(tick/arbiter/tables/gates/text) → 数据(const/drives/rules/pools) → 外部(abshared/archive/memory/watch)**。

## 一、逐件五段

### main.py（565 行）
- 内容：插件壳：注册 AstrBot 钩子与命令、起后台心跳、把三个 Mixin 拼成一个 AstrPulse 类；自己不做情绪计算与文案字面量。
- 结构：一个类 AstrPulse（:90）承 StoreMixin/EngineMixin/ComposeMixin/BeatMixin；方法 11 个：__init__:93、check_state:114、inject_mood:194、scene_shape_on_reply:335、_loop:375、_on_plugin_loaded:390、_on_loaded:397、_on_unload:404、_on_msg:410、pulse_cmd:501；另有模块级 _shape_of:82 与 _MainModule:557。
- 作用：整条链的入口与出口：AstrBot → main.钩子 → mixin 方法；心跳 _loop:375 每 TICK_SECONDS 调一次 _beat。可替换性低（换壳即换框架契约）；与 store/engine/compose 三者强耦合。
- 组成：模块级：_shape_of、AstrPulse、on_tick:532／on_select:538／on_send:544 三个空扩展位、_MainModule。
- 实现：心跳：`await asyncio.sleep(TICK_SECONDS)`（:378）后调 `_beat`；注入侧 inject_mood:194（140 行）分「取状态→拼段→写盘」三段，scene_shape_on_reply:335 走异步超时闸；异常 11 处，其中 :208／:253／:290 三处静默降级。

### pulse_store.py（676 行）
- 内容：存储层：SQLite 建表与迁移、状态读写、日志/快照/提醒/记忆落盘、群元数据与安全注记。
- 结构：StoreMixin:127；模块级纯函数 _state_columns:40、_dump_schema_before_migrate:55、_dirty_fields:90、_sends_audit:109；类内 24 个方法（_conn:128、_init_db:140、_init_db_raw:148、_load:300、_save:325、_record:482、_snapshot:504、_log:543、_log_decision:557、_write_memory:609、_remember:668 等）。
- 作用：唯一的库边界；engine/compose 的一切持久化都经它。可替换性低（表结构即事实源）；与 archive 同库不同表，与 text（_now）耦合。
- 组成：StoreMixin + 4 个模块级辅助 + `_TS_COLS` 列名表；外部依赖 sqlite3/json/os/io。
- 实现：建表与迁移挤在 _init_db_raw:148（133 行，35 个 try/34 个 except）；快照按 `SNAPSHOT_SECONDS`（:490）判间隔，即 300 秒一行；_save:325 按 _dirty_fields:90 只写脏列。

### pulse_engine.py（876 行）
- 内容：引擎编排：每拍算 dt、推驱动、跑 aftermath、挑由头与动作、分配配额、发启动通告；演化与仲裁都委托出去。
- 结构：类 EngineMixin:204（约 30 个方法）；模块级 load_force_daily_cfg:183；方法分三簇：演化调用（_tick_drives:234、_stage_update:238、_boost_*:269/:284、_settle_step:320）、取用与闸（_pick_topic:380、_pick_reason:415、_taste_action:593、_quota:714、_allowed:755、_overdrive:793）、通告（_boot_notice:802、_send_boot_with_retry:857）。
- 作用：拍循环的「主脑」一半住这里（另一半在 beat，见下）；对 main 只暴露方法，对 tick/arbiter/text 是调用方。与 beat 存在职责重叠（engine 32 个 def 中 21 个被 pulse_beat 调用）。
- 组成：EngineMixin + 一批再导出（把 tick/arbiter 的表函数转给 main 与 sim 用，:99-131）。
- 实现：dt：_beat_dt_hours:205 用 `last_tick` 差值算小时，缺记录时兜底 `TICK_SECONDS/3600`（:212），并封顶 2.0h（:213）。顶格判定 _overdrive:793 调 `_over_hits` **不传 stage/hour/group**，与 resolve_table 口径不同。

### pulse_beat.py（602 行）
- 内容：拍内编排：把「静默门槛→仲裁→档位→场景闸→超限出手→投递」串成一条 _beat_impl，一节一拍。
- 结构：单个类 BeatMixin:183，11 个方法：_beat:191（wait_for 超时闸）、_beat_impl:203（75 行主链）、_beat_penalize_ignored:278、_beat_preempt:335、_beat_night_gate:365、_beat_tier_now:389、_beat_taste_gate:409、_beat_overdrive:438、_beat_allowed_gate:493、_beat_deliver:510（93 行）。无模块级函数。
- 作用：与 engine 共同构成拍循环；beat 管「顺序与闸」，engine 管「算」。可替换性低（_beat_impl 是行为契约）；与 arbiter/tables/text 全耦合。
- 组成：BeatMixin 一个类 + 与 engine 完全同构的 import 面（同一组符号从 pulse_text 与 pulse_arbiter 各导一次，后者覆盖前者）。
- 实现：_beat:191 用 `asyncio.wait_for(..., BEAT_TIMEOUT_S=30)` 包住整拍，超时 WARN 后抛出（:198-200）；_beat_impl:203 里先算 dt（调 engine._beat_dt_hours:221）→ `_resolve_overdrive`（:248/:258 两处）→ `_beat_tier_now` → `_beat_taste_gate` → `_beat_overdrive`；日上限与自抑豁免在 :449-455。

### pulse_compose.py（1097 行）
- 内容：生成与发送：prompt 拼装、模型调用、发前校验（混用/场景体/去重/多样性）、唯一发送出口与归档。
- 结构：ComposeMixin:134（类内 25 个方法；连模块级 2 个共 27 个 def，1097 行）；模块级 proactive_recall_note:104、_act_of:127。方法分五簇：生成（_gen_sync:292，约 207 行；_gen_with:213；_gen_via_provider:630）、校验（_worth_saying:243、_banned_imagery:262、_ensure_scene_shape:646、_guard_prior:767）、多样性（_max_similarity:536、_diversity_window:552、_ensure_diversity:562）、发送（_send:850，171 行；_send_via_napcat:797）、状态（_state_feel:1021、_night_soliloquy:1060）。
- 作用：链路最后一段也是最长一段：engine 决策给出 act/tier，compose 负责「说出来并送出去」。可替换性中（发送出口可换）；与 text/guards/pools_scene/archive/memory 全耦合，29 处 except 里 21 处不落日志。
- 组成：ComposeMixin + 2 个模块级辅助；依赖 const/text/pools_scene/archive/memory/abshared。
- 实现：_gen_sync:292 内含 prompt 拼装、模型调用、失败回落与三次重试；_send:850 统一记账（写库、归档 write_direct、回执 mid）；多样性用 bigram 相似度窗口；场景体校验在 _ensure_scene_shape:646 用 text_guards 的判据。


### pulse_tick.py（688 行）
- 内容：演化核心：23 维驱动的表驱动推进——源增量、衰减、噪声、阶段顺序、平衡与需求折算。
- 结构：模块级 14 个函数：_now:105、_q:145、limit_step:211、_src:244、_tide_of:385、_noise_rng:400、_noise_slot_rng:416、_boost_applies:428、_src_delta:442、stage_need_eff:495、eff_need:528、stage_when_k:543、tick_table:551、balance_table:636；另 6 张表常量（_WHEN/_SCALE/DRIVE_TABLE/STAGE_OF/STAGES/SAT_DAMP）。
- 作用：唯一演化真源；arbiter 只读它的 eff_need/stage_when_k，engine 只调 tick_table/balance_table。可替换性低（等价性已按 17,280 拍对拍锁定）。
- 组成：6 张表 + 14 个纯函数 + 3 个 module 级 RNG 生成器。
- 实现：tick_table:551 按 `STAGES` 26 段顺序逐段推进：先补默认值（:559-560），算 `units = dt/300s`（:561）与 `sub`（:567），建 ctx（:568-581，含 quiet/dt/slot/tide/night/hour/gave/boost），再逐段：noise 段按 slot 播种加均匀噪声（:585-594），decay 段按 `1-(1-decay)**units` 复利回基线（:595-603），其余段遍历 23 维的 sources、按 `STAGE_OF[dim][idx]==stage` 与 `_WHEN` 命中决定是否加增量（:604-624），末段做 94 分饱和阻尼 `SAT_DAMP`（:620-623）。

### pulse_arbiter.py（334 行）
- 内容：仲裁：把驱动读数折成「该不该出手、出手是哪一档、动作是什么、什么档位」。
- 结构：14 个纯函数 + 三个兼容壳：_expr_rank:120、over_level_table:129、over_hits_table:139、tier_table:176、_tier_base:190、deep_ok_table:206、chat_is_group:233、resolve_table:249；壳：_over_hits:293、_tier_by_state:298、_resolve_overdrive:309；need_force_daily:315。
- 作用：决策的唯一打分处；engine/beat 每拍都过它，sim 也直接调表函数。可与 tick 分离测试（纯函数）；与 tables 的动作表强耦合。
- 组成：5 张表（OVER_NEED/ACTION_TABLE/GROUP_K/STAGE 系数）+ 上述函数；依赖 tick 的 eff_need。
- 实现：打分：归一超出度 `(v-need)/(100-need)`（:161），排序五层——欠账 `min(3,pend)` 压 1e6、超出度按 0.02 取整压 1e3、表达优先 `_expr_rank`（taste 先 close 次）、last_key 轮换、表序（:168-172）。阈值折算：`eff_need(need, stage, hour, key)` 再乘群聊 `GROUP_K`（over_taste 是 0 ⇒ 直接跳过，:154-158）。峰值线 `over_level_table` = `need+2` 封顶 100（:136）。

### pulse_tables.py（158 行）
- 内容：动作与阶段两张纯数据表：执行顺序 STAGES、段归属 STAGE_OF、深档门 DEEP_GATE、超限动作表 ACTION_TABLE、未启用维 DISABLED_DIMS。
- 结构：零函数、零类；5 个顶层常量，全部字面量。
- 作用：仲裁与演化的共同字典：tick 按 STAGES/STAGE_OF 走，arbiter 按 ACTION_TABLE 出动作。可替换性＝改数据即改行为（风险最高的一面）。
- 组成：STAGES（26 项）／STAGE_OF／DEEP_GATE／ACTION_TABLE／DISABLED_DIMS。
- 实现：ACTION_TABLE 每键是 (when, spec) 列表，when 是谓词键、spec 给 act/burst/silence_min；resolve_table:283 逐条 first-match。DISABLED_DIMS 在 pulse_drives.py:66-69 登记，THRESHOLDS 建完即在 pulse_drives.py:112 按它过滤，故未启用维不会产出没有文案的由头。

### pulse_gates.py（37 行）
- 内容：两个判据纯函数：超限强弱折算、欠账步进。
- 结构：仅 2 个函数：_over_level:12、_debt_step:21；无依赖、无状态。
- 作用：被 text_guards 再导出、engine 用 _debt_step；可替换性高（纯函数，便于假输入判据）。
- 组成：_over_level(v, need)、_debt_step(pend, hit_keys, picked, picked0, blocked)。
- 实现：_over_level 返回 over/peak 两档（peak 线由 arbiter 的 need+2 口径决定）；_debt_step 维护「连续命中却没出手」计数，封顶 3（与 arbiter 排序的 1e6 权重对应）。

### pulse_text.py（821 行）
- 内容：文案装配：池子取句、部件与修饰、去重/多样性、场景与心情渲染、时间与窗口工具。
- 结构：40 个模块级函数：taste_peak_act:150、taste_peak_counts:165、boost_after:170、boost_factor:185、_window:190、_daypart:200、_now:247（全局时钟真源）、min_interval_ok:259、_parse:272、_pick_slot_variants:314、_emotion_color:354、_scene_block、_scene、_mood_of 等；无类、无全局状态（除 _now 被 sim 打桩）。
- 作用：文本层门面：compose 与 engine 都从这里取装配函数；它再把判据委托给 guards。可替换性中；与 pools/pools_scene/guards 耦合。
- 组成：40 个纯函数 + 从 guards 与 pools 的再导出；依赖 re/random/datetime。
- 实现：_now:247 是全仓时钟真源（arbiter:110、tick:105 都在运行期转发它，`:117` 注释说明了为什么不能改成导入期绑定）；_pick_slot_variants:314 按槽位稳定取变体（同一 slot 同句），_diversify 用 bigram 距离挑不同句。

### pulse_text_guards.py（490 行）
- 内容：文本判据闸：前情出处核验、混用校验与修正、违禁清洗、场景体判据、超限旧实现残留。
- 结构：20 个模块级函数：prior_markers_in:82、prior_corpus_set:88、prior_unsourced:93、_is_warm:118、_rank_score:123、_over_hits:140、_resolve_overdrive:195、_scene_only_guard:285、_tier_proxy:320、_check_mix:336、_mix_fix:356、_strip_mei_clause:380、_strip_banned:392、_variant_hits:402。
- 作用：只判不改；text 装配时调、engine 发前再调。可替换性中（判据可换、口径要同步 sim）；与 const 词表强耦合。
- 组成：20 个纯函数 + `_tier_by_state = _tier_proxy` 兼容别名（:333）+ 从 pulse_gates 的再导出（:11）。
- 实现：_tier_proxy:320 运行期转发到 arbiter 的 _tier_by_state（TD-47 消重）；但 `_over_hits:140` 与 `_resolve_overdrive:195` 仍是旧实现，`_rank_score:134` 引用的 `_expr_rank` 只在 _over_hits 内部定义（:172）⇒ 这两条一调即 NameError，属残留死码。

### pulse_drives.py（428 行）
- 内容：数值面：23 维驱动的 base/decay 默认值、9 条阈值、超限与档位系数、未启用维登记。
- 结构：零函数零类；顶层常量组：DEFAULTS:20（23 键）、THRESHOLDS:71（9 条：miss/joy/curious/down/proud/sulky/shy/bored/grateful）、DISABLED_DIMS:66、SAT_DAMP:60 等。
- 作用：所有阈值的唯一真源；tick 读 DEFAULTS、arbiter 读 THRESHOLDS/OVER_NEED。可替换性低（改一个数即改行为，标定记录都在注释里）。
- 组成：常量块 + 大段标定注释（每条约 3-6 行历史）。
- 实现：DEFAULTS 每维 {base, decay}，decay 是「每 300 秒基准格」的衰减率，实际衰减按 `1-(1-decay)**units` 折算（tick:599）；THRESHOLDS 每键 {drive, value}（down 另带 alt），rebuild 后按 DISABLED_DIMS 过滤（:112）。

### pulse_const.py（233 行）
- 内容：const 面 shim：把 drives/pools/rules 三个新件的名字按原名再导出，自身不写字面量、不写逻辑。
- 结构：零 def、零 class；只有 import 与 `__all__`（158 个公开名）。
- 作用：兼容层：老代码一行不改仍 `from .pulse_const import X`。可替换性高（可删，但牵动 5 个调用件）。
- 组成：三组 re-export：pulse_drives、pulse_pools、pulse_rules（时间常量在 :155-162 一组，含 TICK_SECONDS/TICK_BASE_SECONDS/SNAPSHOT_SECONDS）；末尾 __all__:223。
- 实现：纯装配件；风险是「同名两份来源」——rules 定义、const 再导出，改常量要认准 rules。

### pulse_rules.py（121 行）
- 内容：时序与闸门常量：拍长、基准格、窗口、冷却、静默、路径与端点。
- 结构：零 def 零 class；顶层常量 + 一条整数倍校验（:30-32 抛 ValueError）。
- 作用：时间口径唯一真源；const 再导出、tick 用它算 units、main 用它 sleep。可替换性低（改拍长=改全链口径）。
- 组成：TICK_SECONDS:22=5、TICK_BASE_SECONDS:24=300、TICKS_PER_BASE:28=60、SNAPSHOT_SECONDS:34=300，加路径/端点组。
- 实现：5 秒拍与 300 秒基准的换算全在这三个常量：`TICKS_PER_BASE = 300//5 = 60`；tick 的 `units = dt_sec/300`，engine 的 dt 兜底 `5/3600 h`，tick_table 默认 `5*60/3600 = 0.0833 h`（即 5 分钟）——**两处兜底差 60 倍**。

### pulse_pools.py（964 行）
- 内容：文本池与容器常量：话题池、句池、文案池、提示词、正则、黑名单。
- 结构：仅 2 个函数：motif_blacklist:67、desc_pick:949；其余 962 行是 92 个顶层赋值与字符串字面量（约 750 行纯数据）。
- 作用：文本素材唯一来源；text/compose 取句。可替换性高（数据可外置为 json）；与 pools_scene 同层。
- 组成：92 个常量容器 + 2 个选句函数。
- 实现：容器多为 list/tuple，desc_pick 按槽位取；motif_blacklist 把意象词表压成集合供 _strip/校验用。数据住代码里导致改文案必动 .py、diff 噪声大。

### pulse_pools_scene.py（166 行）
- 内容：场景池：四档过渡 16 条、四套四色 32 条、跨套开场 20 条 + 选句纯函数。
- 结构：4 个函数：pick_transition:138、pick_opening:144、color_ext_lines:153、closer_hint:158；4 个池常量。
- 作用：只被 compose._gen_sync 的三处（过渡参考/开场参考/收口提示）使用。可替换性高。
- 组成：TRANSITION_INTO／TRANSITION_FROM／TIER_COLOR_EXT／OPENING_POOL + 4 个纯函数。
- 实现：pick_* 用随机或稳定槽位选句；color_ext_lines 按名号色取色层文案；closer_hint 给收口提示，避免 compose 里再嵌字面量。

### pulse_memory.py（88 行）
- 内容：MemoryPack 适配层：显式 bind 或惰性从注册表取 pack，取不到就降级跳过。
- 结构：8 个函数：_from_obj:17、bind:23、_try_lazy:30、_reset_for_test:50、available:57、seed_text:61、near_lines:71、write:81；模块级 _PACK/_TRIED 两个状态。
- 作用：对外部记忆面的唯一接口；compose._memory_seed/_prior_corpus 与 store._write_memory 调它。可替换性高（接口窄）；与 abshared.get_memory_pack 弱耦合。
- 组成：_PACK/_TRIED + 8 个函数。
- 实现：惰性绑定：_try_lazy:30 只在首次可用性检查时试一次注册表，用 _TRIED 防每拍打表；拿不到就 `available()==False`，调用方静默降级（4 处 except 都不落日志）。

### pulse_archive.py（125 行）
- 内容：主动消息归档：NapCat 直发绕过 core 钩子，这里补一行 role=assistant 落归档库并带 receipt_id。
- 结构：6 个函数：archive_db:43、_mid_for:51、_prepare:55、_has_col:71、_insert:78、write_direct:86。
- 作用：compose._send 成功后的归档出口（napcat 直发与 context 回落各一次）。可替换性中（表结构对齐 astr-core）；与 core 的 ARCHIVE_DB 口径耦合。
- 组成：_mid_for/_prepare/_has_col/_insert + write_direct；依赖 sqlite3/threading。
- 实现：同一张表同一 src 口径；_has_col:71 先探列再写，兼容老库；receipt_id 由 napcat_send 的 mid 填，回落路径留空。

### pulse_watch.py（157 行）
- 内容：掉线看护：读 NapCat 日志尾 200 行，认出离线标记就记时刻，30 分钟内注入一句提示。
- 结构：10 个函数：_now:27（自带真实时钟）、data_dir:31、state_path:35、log_candidates:44、tail_lines:53、scan_offline:68、note_offline:77、load_state:103、offline_hint:112、_self_test:130；无类。
- 作用：唯一不参与情绪链的旁路；main.inject_mood 读它的 hint。可替换性高；与 NapCat 日志格式耦合。
- 组成：常量（OFF_MARKS/RECV_MARKS/DEFAULT_LOG:41）+ 状态文件 data/offline.json + 10 个函数。
- 实现：_now:27 直接 `datetime.now(TZ)`，**不经 pulse_text._now**，所以 sim 假时钟管不到它；DEFAULT_LOG:41 写死含 QQ 号的绝对路径，找不到候选就静默跳过（:40 注释自认）。

### abshared.py（421 行）
- 内容：四插件共用纯函数：sha12、push_system/push_turn、purge_marks、bigrams、swallow、NapCat 发送、reply_guard、MemoryPack 注册表。
- 结构：17 个函数：sha12:23、push_system:36、push_turn:53、purge_marks:78、bigrams:109、swallow:127、_napcat_token:151、napcat_send:158、_split_clauses:214、_tidy:227、reply_guard:237、_pack_box:366、set_memory_pack:382、get_memory_pack:395。
- 作用：pulse 与 core/memory/tools 的共用层（四份逐字节副本）；pulse 只用到其中发送与 bigram 两簇。可替换性低（副本要同步）。
- 组成：17 个纯函数 + SWALLOWED 计数 + 全局 pack 槽。
- 实现：napcat_send:158 直连 NapCat HTTP 端点并返回 mid；reply_guard:237 是出口闸（可吞异常计数）；_pack_box:366 把 MemoryPack 塞进全局槽供 pulse_memory 取。

### pluginlog.py（100 行）
- 内容：统一日志：时间/件名/级别/事件 + k=v，只追加，失败不挡业务。
- 结构：8 个函数：_plugin_name:22、_cleanup:29、_write:49、log:68、info:77、warn:81、error:85、exc:89；模块级 LOG_ROOT/KEEP_DAYS/MAX_BYTES。
- 作用：四插件共用的日志面；main 与各 mixin 都调 exc/info/warn。可替换性高；与文件系统耦合。
- 组成：常量 + 8 个函数。
- 实现：_cleanup:29 删过期日志失败时只静默跳过（否则会递归回 _cleanup，:6 注释记着）；_write:49 按日切文件、超 MAX_BYTES 轮转。

## 二、横向链路：一拍从醒到发

1. main._loop:375 每 5 秒醒一次（`TICK_SECONDS`），调 `_beat`。
2. pulse_beat._beat:191 用 `wait_for(…, 30s)` 包住整拍；超时只 WARN 再抛，由外层记一条进下一拍。
3. _beat_impl:203 先算 dt（engine._beat_dt_hours:205，缺记录兜底 5 秒、封顶 2h）→ 演化 tick_table:551（23 维、26 段）→ 平衡 balance_table:636。
4. 仲裁：`_resolve_overdrive`（arbiter:309→resolve_table:249）→ over_hits_table:139 打分排序 → ACTION_TABLE first-match → 档位 tier_table:176。
5. 闸：_fatigue_override:661 / _beat_night_gate:365 / _beat_allowed_gate:493 / 日上限 OVERDRIVE_DAILY_CAP（自抑档不占额）。
6. 生成：compose._gen_sync:292 拼 prompt → 模型 → 发前校验（_check_mix／scene_shape／_ensure_diversity）→ 失败回落池子句。
7. 发送：compose._send:850 → napcat 直发（abshared.napcat_send:158）或 context 回落 → 记账（store._record:482）→ 归档（archive.write_direct:86）→ 回执 mid。

## 三、四条口径要点（重点写）

**23 维演化**：DEFAULTS 与 DRIVE_TABLE 各 23 键（实读 `len=23`）。每维 {base, decay, sources[]}，sources 每条带 when 谓词；tick_table 按 STAGES 26 段顺序推进，段内再按 `STAGE_OF[dim][idx]` 判归属，命中后调 `_src_delta` 累计（tick:604-624），>94 分打 0.35 阻尼（SAT_DAMP）。衰减用 `1-(1-decay)**units` 复利，units=dt/300s。

**仲裁打分**：10 条 OVER_NEED；归一超出度 `(v-need)/(100-need)`；排序五层——欠账(≤3)×1e6、超出度/0.02×1e3、表达优先(_expr_rank)、last_key、表序（arbiter:168-172）。阈值先经 `eff_need` 按 stage/hour 折算，群聊再除 GROUP_K（over_taste 的 GROUP_K=0 ⇒ 群里恒不命中）。

**拼装发送**：compose 27 方法五簇（生成/校验/多样性/发送/状态）；_gen_sync:292 207 行、_send:850 171 行是两处最长函数；发送只有 _send 一个出口，两条路径（napcat 直发与 context 回落）都要过归档与记账。

**5 秒 vs 300 秒**：TICK_SECONDS=5、TICK_BASE_SECONDS=300、TICKS_PER_BASE=60（rules:22-28）。换算三处：tick 的 `units = dt_sec/300`（tick:561）、tick_table 默认 dt = 5*60/3600 = 0.0833h 即 300 秒（tick:551）、engine 兜底 dt = 5/3600 = 0.00139h 即 5 秒（engine:212）——**后两者差 60 倍**，首拍/无 last_tick 场景会分叉；快照间隔 SNAPSHOT_SECONDS=300 是另一回事（store:490）。

## 四、判据与夹具（spec/ 17 件，不进运行时）

- 等价性：`spec/sim.py`（表驱动全链仿真，:330 调 over_hits_table、:342 调 resolve_table）、`harness-4seed.py`、`harness-5s.py`（SELF sha16 可复现）。
- 端到端：`beat-cases.py` 6 条（quiet/boost/taste/swallow/tiergate/grateful），`_beat_stub.py` 给假时钟与桩。
- 标定与比对：`live-calib.py`、`compare-baseline.py`、`golden-20d.py`、`reason-stats.py`、`audit-coverage.py`。
- 件级自检：`check-banned.py`、`check-group-meta.py`、`test-push-turn.py`、`test-s3.py`、`test-send-bookkeeping.py`、`run.py`、`regen_const_exports.py`。

## 五、边界与已知缺口（只记，不改）

- `pulse_text_guards.py:140/195` 的 `_over_hits`/`_resolve_overdrive` 是旧实现，`_rank_score:134` 引用的 `_expr_rank` 只在函数内定义（:172）⇒ 一调即 NameError；活码走 arbiter 表版。
- `pulse_beat.py:99-131` 与 `pulse_engine.py` 同构：同名符号从 pulse_text 与 pulse_arbiter 各导一次，后者覆盖前者。
- `pulse_engine.py:793` 的 `_overdrive` 不传 stage/hour/group，与 `resolve_table:256` 口径不同，生档下同一拍可能两把尺。
- `pulse_pools.py` 964 行里约 750 行是数据；`pulse_watch.py:27` 自带真实时钟、`:41` 写死路径。完整问题清单见 `问题-pulse.md`。

## 梳理-core-memory-tools（34 件）

> 原本：梳理-core-memory-tools.md（290 行，逐字收录）

# 梳理 · astr-core / astr-memory / astr-tools 分册

> 对象：astr-core 11 件、astr-memory 8 件、astr-tools 15 件（2026-11-02 只读梳理）。
> 口径：先给组成图，再逐件写「内容/结构/作用/组成/实现」五段；行号取自现盘。
> 边界：只读，未改插件、未重启、未动台账。

## 〇、组成图

```
AstrBot 宿主
├─ 请求链（on_llm_request，priority 越小越靠后）
│   core.inject_chain(0) ─ rules_tail → hygiene → inject_detail → merge
│   core.inject_cond(-10) ─ 触发词命中才注入条件段
│   core.cache_probe(-20) ─ 只读插桩，记前缀分叉
│   memory.inject(-30)    ─ 记忆块 push_system
│   pulse.inject_mood(-40)─【此刻】(不在本册)
├─ 响应链（on_llm_response）
│   core.capture_reasoning → empty_reply_fallback → polish_response
├─ 出站链（on_decorating_result）
│   core.guard（改写）→ core.archive_out（归档）
├─ 工具链（on_using_llm_tool）
│   core.remember_send → core.guard_tool
└─ 工具面（8 个 llm_tool，astr-tools 注册）
    web_search / web_fetch → tools_search
    recall_messages / onebot_action → tools_napcat → napcat_api + tools_recall
    find_files → tools_files（es.exe）
    session_tail / event_probe → tools_probe（归档库只读）
    scene_probe → scene_probe（16 例，写 data/scene-probe）
共享件：abshared.py × 4（core/memory/pulse/tools，逐字节同源）
```

**装配顺序**：插件按 profile 的 cordis.yml 装载；core 先于 memory 先于 pulse。工具插件独立装载，工具面挂在宿主 tools 服务上。

## 一、astr-core（11 件）

### 1. abshared.py
- 内容：四件共用纯函数：sha12、push_system、purge_marks、bigrams、swallow、reply_guard，外加记忆包注册表。
- 结构：纯函数库，无类；被 core_inject、memory_select 等 import，不反向依赖插件常量（:144）。
- 作用：跨插件重复逻辑的单一模板；四份副本逐字节同源，改一处即四件同变。
- 组成：由生成器从模板复制到各插件目录，本册三件各一份。
- 实现：push_system 写 req.contexts（:36）；purge_marks 只删 role=system 且前缀匹配；记忆包挂 sys.modules["abshared_mempack"]（:359-363），set/get/clear 在 :382-402。

### 2. core_archive.py
- 内容：入站/出站各另存一份到 SQLite 归档库，图片按内容哈希落 media/。
- 结构：class ChatArchive；archive_in 挂 event ALL，archive_out 挂 on_decorating_result（main.py:87-93）。
- 作用：正本 conversations 之外的留证层；失败不得挡回复（头注）。
- 组成：依赖 core_const 的 ARCHIVE_* 与 _ARCH_DDL，日志走 pluginlog。
- 实现：_arch_connect/_arch_write/_arch_media_save；媒体按 sha 命名，避免重复落盘。

### 3. core_cache.py
- 内容：请求装配末端插桩：算 system 前缀 sha、找第几个字符分叉，只写日志。
- 结构：class CacheProbe，纯插桩不继承 Star；main.py:106-108 注册 priority=-20。
- 作用：缓存命中率排障；不改 req、不拦请求。
- 组成：不在 main 的基类列表（main.py:22），靠 __init__ 直接调用（:38）与静态方法 probe。
- 实现：_PRE2K=2000 截前缀；日志记 sys_cp/diff_idx；usage 命中字段做过多 provider 映射（:57 起）。

### 4. core_const.py
- 内容：机制层全部常量：规则文本、五个块标记、_NEVER_PURGE、去重/密文/路径正则、归档 DDL、AB_* 路径。
- 结构：零 import 本包（:3），纯数据加三个无状态原语。
- 作用：规则文案与块标记的唯一真源；改口径只改这里。
- 组成：被 hygiene/inject/merge/guard/archive/toolguard 六件 import。
- 实现：_NEVER_PURGE=("【你还记得】",)（:189）；_MAX_LEN/_SCAN_MAX/OG_MAX_LEN 三处长度兜底；AB_* 与 tools_paths.py 同名同义（:223-225）。

### 5. core_guard.py
- 内容：输出侧规范器：标点/全角斜杠/Markdown 修正、尾巴问句、密文打码、同回合去重、思考块兜底。
- 结构：class OutputGuard；main 挂 on_llm_response 两条（:74-81）、on_using_llm_tool（:70-72）、on_decorating_result（:83-85）。
- 作用：出口最后一道改写；与 archive_out 的顺序耦合（guard 先跑）。
- 组成：依赖 core_const 的 SECRETS/_TERMS/_PATH_RE 等词表与正则。
- 实现：normalize/fix_punct；_protect/_restore 保护代码块与行内码；_is_dup_send 按窗口＋相似度判重。

### 6. core_hygiene.py
- 内容：洗历史（前缀/时间戳/思考块/旧拒答/旧工具输出/注入副本）、后台扫库、人设锚、推理捕获。
- 结构：class Hygiene；hygiene() 在 inject_chain 第二步（main.py:45）；_start_sweeper 挂 on_astrbot_loaded（:49-51）。
- 作用：控上下文长度与污染；与 inject_detail 的场景块共用清除口径。
- 组成：依赖 core_const 与 sqlite（conversations）。
- 实现：_strip_history（:509）逐段清；_warn_inject_budget（:460）超预算告警；_live_head 读库取人设锚。

### 7. core_inject.py
- 内容：注入通道：运营规则尾（:88）、条件段（:106）、世界书卡（:150）。
- 结构：class Inject；三入口分别由 inject_chain 与 inject_cond 调用。
- 作用：system 注入主体；与 memory/pulse 块同面，先后由 priority 定。
- 组成：依赖 abshared 的 push/purge 与 core_const 的规则/标记。
- 实现：每处先 purge 旧副本再 push；_scene_block 在 _SCENE_WIN 窗口内复用同段文本；世界书 ≤600 字。

### 8. core_merge.py
- 内容：同会话连发防抖：窗口内只放行最后一条，前几条正文并入 prompt 前缀。
- 结构：class MsgMerge；on_msg 挂 event ALL（main.py:66-68），inject 在 inject_chain 末尾（:47）。
- 作用：减少重复请求；与注入面耦合（写 prompt 而非 system）。
- 组成：依赖 core_const 的 DEFAULTS/STALE。
- 实现：asyncio 定时 flush；_flush_into 拼前缀；STALE 兜底防永久挂起。

### 9. core_toolguard.py
- 内容：工具调用前护栏：命中危险模式就把可执行字段改写成 SAFE_CMD（fail-closed）。
- 结构：class ToolGuard；guard_tool 挂 on_using_llm_tool（main.py:95-97）。
- 作用：参数层防护，与 dsh-guards 的写盘闸分属两层。
- 组成：依赖 core_const 的 RULES/RULE_GUARDS/CMD_FIELDS。
- 实现：_scan 遍历参数，_command_blob 拼命令串；命中即替换；不新增参数键以免撞宿主签名校验。

### 10. main.py
- 内容：插件壳：唯一 Star 子类，钩子集中注册，方法体只转发。
- 结构：class AstrCorePlugin(Hygiene, Inject, OutputGuard, ToolGuard, MsgMerge, ChatArchive, star.Star)（:22）；__init__ 逐基类初始化（:32-38）。
- 作用：装载入口；这里的方法顺序就是执行序。
- 组成：CacheProbe 不列入基类，靠直接调用；其余六件全继承。
- 实现：inject_chain 合并四条旧钩子（:41-47）；priority 0/-10/-20；on_llm_response 三条（:57/74/79）。

### 11. pluginlog.py
- 内容：四件统一日志：时间/件名/级别/事件＋k=v，append-only，失败不挡业务。
- 结构：无类；LOG_ROOT/KEEP_DAYS/MAX_BYTES 常量加 log/info/warn/error/exc。
- 作用：四插件日志落点统一，排障可并读。
- 组成：四插件各一份副本，逐字节同源。
- 实现：TZ 东八；直写 append；_cleanup 按天惰性执行，失败静默避免递归打日志。

## 二、astr-memory（8 件）

### 1. abshared.py
- 内容：与 core 侧同源的共享纯函数，另含记忆包注册表。
- 结构：纯函数库；本插件只用 push_turn/sha12/purge_marks/bigrams 与 pack 注册。
- 作用：memory→pulse 的跨插件通道；注册表落进程级 sys.modules。
- 组成：四份副本之一，由生成器同步。
- 实现：set_memory_pack 存三键（seed/near/write），get 取用，clear 可清；无 owner/version 校验。

### 2. main.py
- 内容：插件壳：记忆注入、抽取触发、/mem 命令。
- 结构：class AstrMemory；on_llm_request(-30)（:130）注入，on_llm_response 里按轮触发 run_extract（:108），/mem 在 :136。
- 作用：记忆系统总入口；把 store 函数 bind 给 select/extract。
- 组成：依赖 memory_const/store/select/extract/pluginlog；__init__ 里注册 pack（:78）。
- 实现：_pairs 缓存轮次；EXTRACT_EVERY 控制抽取频率；注入委托 apply_inject。

### 3. memory_const.py
- 内容：常量、上限、提示词、全部正则（纯数据）。
- 结构：不 import 本插件任何文件。
- 作用：记忆口径单一真源。
- 组成：被 store/select/extract/main 四件 import。
- 实现：MAX_INJECT=2、MAX_CHARS=600（:15-16）；INJECT_PRIORITY/KEEP_GROUPS（:18-19）；EXTRACT_EVERY=6（:24）；_MEMO_WIN=600 秒（:67）；CAP_SELF/CAP_ADULT/JINKUANG_TTL/DAILY_CAP 在 :49-54。

### 4. memory_extract.py
- 内容：一次抽取的完整流水：拼 blob→过闸→调模型→过滤→落组→写盘→记流水。
- 结构：run_extract 主流程，_gen_facts 调 provider，_scrub_upstream 脱敏。
- 作用：写入侧；决定记住什么。
- 组成：不 import store，store 函数与 _chat 由 main bind 注入。
- 实现：MIN_BLOB=200 才抽；单次最多 3 条；_SENSITIVE_RE 拦截手机号/证件/密码；_SCENE_RE 排除亲密细节；used>=cap 封顶。

### 5. memory_pack.py
- 内容：把 seed/near/write 三件能力注册进 abshared，供 pulse 主动消息取用。
- 结构：register() 返回 bool；seed_text/near_lines/write 三个函数。
- 作用：跨插件 provider；pulse 未 bind 时惰性取注册表。
- 组成：依赖 memory_select/store/pluginlog；共享层缺失即降级。
- 实现：拿不到 set_memory_pack 就打一行 warn 返回 False（:74-79）；write 复用 _put/_save 带溯源。

### 6. memory_select.py
- 内容：选条与拼块：关键词、相似度、窗口内固定一组，注入段落进 system_prompt。
- 结构：_keys/_pick_memo_block/_memo_block/apply_inject；store 侧函数由 bind 注入。
- 作用：注入侧；与 core 的规则块同面，顺序在 -30。
- 组成：依赖 memory_const、abshared 的 push_system/sha12/purge_marks。
- 实现：_MEMO_WIN 600 秒分桶固定；MAX_INJECT=2、MAX_CHARS=600；INJECT_PRIORITY 先占预算，超预算先砍大组。

### 7. memory_store.py
- 内容：memory.md 读写、条目分区、计数表、usage 流水——一切落盘都在这里。
- 结构：_ensure/_load/_load_sections/_render/_route/_put/_prune/_save 等纯函数集。
- 作用：唯一写盘口；select/extract 都经 bind 调它。
- 组成：依赖 memory_const；不碰 req。
- 实现：九个 SECTIONS；_prune 按 TTL 与条数上限；usage.jsonl 记每日写入；_cutover_ts 处理迁移时点。

### 8. pluginlog.py
- 内容：四件统一日志：时间/件名/级别/事件＋k=v，append-only。
- 结构：无类；LOG_ROOT/KEEP_DAYS/MAX_BYTES 加 log/info/warn/error/exc。
- 作用：日志落点统一，排障可并读。
- 组成：四插件各一份副本，逐字节同源。
- 实现：东八时区；直写 append；_cleanup 按天惰性执行，失败静默。

## 三、astr-tools（15 件）

### 1. abshared.py
- 内容：四件同源共享纯函数，含记忆包注册表。
- 结构：纯函数库。
- 作用：本插件只用 push_turn/sha12/reply_guard 与注册表取用。
- 组成：四份副本之一。
- 实现：push_system 落 req.contexts；reply_guard 做出口纯字符串校验。

### 2. main.py
- 内容：插件壳五个类，注册 8 个 llm_tool。
- 结构：AstrWebSearch/NapCatRecall/AstrFiles/AstrProbe/AstrSceneProbe 合成为 AstrToolsPlugin（:211）。
- 作用：工具面注册与权限第一道（gate_future_task 裁群域工具）。
- 组成：各方法体委托到 tools_search/tools_napcat/tools_files/tools_probe/scene_probe。
- 实现：llm_tool 8 处（:42/57/102/123/143/172/181/196）；gate_future_task 挂 on_llm_request（:92）。

### 3. napcat_api.py
- 内容：NapCat/OneBot 底层：取 token、调接口、取消息对象、拉历史。
- 结构：_token/_call/_ctx/_pull 四个函数。
- 作用：所有 NapCat 动作的唯一通道。
- 组成：被 tools_napcat 与 tools_recall 调用。
- 实现：API 基址 127.0.0.1:3000；token 从 onebot11_*.json 的 httpServers[0] 取；文件纯 CRLF。

### 4. pluginlog.py
- 内容：四件统一日志：时间/件名/级别/事件＋k=v，append-only。
- 结构：无类；同一组常量与五个日志函数。
- 作用：日志落点统一，排障可并读。
- 组成：四插件各一份副本，逐字节同源。
- 实现：东八时区；直写 append；按天清理，失败静默。

### 5. scene_probe.py
- 内容：16 例边际场景探针，用真链路跑回复看是否出戏。
- 结构：run(context,limit) 主入口，CASES/RED_FLAGS 常量表。
- 作用：找茬质检；不碰真实会话。
- 组成：依赖真 provider 与现盘 personas/core 规则。
- 实现：每例独立 session_id；判红词清单列；scorecard 写 data/scene-probe（:136、:182）。

### 6. tools_const.py
- 内容：常量/阈值/词表（纯数据，零 import）。
- 结构：只存数据，正则存字符串由 gates 编译。
- 作用：搜索/NapCat/四道闸的阈值单一真源。
- 组成：被 gates/napcat/search/main import。
- 实现：WINDOW_SEC=118（:54）、HIST_COUNT=120（:57）、BATCH=6（:59）、DEL_TIMEOUT=4（:61）；OB_ALLOW 已迁 gates；STATE_NUM_PATTERN 现无消费（gates 自建 :73）。

### 7. tools_files.py
- 内容：本机文件检索（Everything es.exe，只读）。
- 结构：find_files → _es_path/_run/_filetime_to_dt/_fmt_size。
- 作用：找文件工具；不删不开。
- 组成：依赖 tools_gates 的 _int_arg 与 pluginlog。
- 实现：ES_CANDIDATES 三条（:28-32，含 D:\Everything）；NUM_MAX=100；子进程查询，超时兜底。

### 8. tools_gates.py
- 内容：S8/S10/S11/S12 的纯函数判据。
- 结构：零 self、零 IO；OB_ALLOW 集合与三条状态正则。
- 作用：闸的判据层，供 napcat/main/search 调用。
- 组成：依赖 tools_const 与 pluginlog.warn。
- 实现：OB_ALLOW 白名单（:31-46）；STATE_NUM_RE（:73）；_texts_in 递归取转发正文；_bad_image_path 限作品目录；_int_arg 夹取。

### 9. tools_imgprobe.py
- 内容：图片链路只读观察：入站/进模型/产出回复三问。
- 结构：CLI，argparse 取时间窗。
- 作用：取证件，不拦任何调用。
- 组成：读归档库与 NapCat 日志。
- 实现：_default_db 优先 AB存档/聊天记录.db；库不可读时 in:0 并给原因，退出码 0。

### 10. tools_napcat.py
- 内容：NapCat 通道：任务域记录、future_task 闸、撤回、动作透传。
- 结构：gate_future_task/recall_messages/onebot_action；底层走 napcat_api，判读走 tools_recall。
- 作用：对外动作面；四道闸的落点。
- 组成：依赖 tools_const/tools_gates/napcat_api/tools_recall。
- 实现：白名单校验（:351）；S8 群正文词表（:363-373）；S10 发图限目录（:374-382）；S11' 删单条三判据（:383-423）；send_private 统一走 napcat_send（:427-429）。

### 11. tools_paths.py
- 内容：环境口径：数据根/会话库/日志根/归档库。
- 结构：纯常量加 describe()。
- 作用：路径单一真源；避免模型去 D:\AstrBot 找库。
- 组成：被 tools_probe/tools_napcat 使用。
- 实现：AB_DATA_ROOT 等（:12-17），支持 AB_DATA_DIR/AB_ARCHIVE_DB 环境变量覆盖。

### 12. tools_probe.py
- 内容：本会话读回：session_tail（最近 n 条收发）与 event_probe（窗口统计）。
- 结构：_ro/_rows/_fmt_ts 加两个入口。
- 作用：一次调用给收发对照，替代翻日志。
- 组成：路径取自 tools_paths；只读归档库。
- 实现：sqlite 一律 mode=ro；--check 自检打印最近 5 条；窗口默认 15 分钟、上限 720。

### 13. tools_props.py
- 内容：从 memory.md 抽世界书/日常/近况名词，给质量脚本一份清单。
- 结构：load_props(limit) 加 CLI。
- 作用：只观察不拦截。
- 组成：跨插件只读 memory.md，不 import 插件包。
- 实现：MEM 路径可用 AB_MEMORY_MD 覆盖；停用词表过滤高频虚词。

### 14. tools_recall.py
- 内容：撤回判读与执行两段式：收集候选→判读→复核执行。
- 结构：collect_recall_candidates/judge_recall/execute_recheck/model_recall_judge。
- 作用：撤回工具的大脑；禁止末尾数 N 条。
- 组成：依赖 napcat_api._call 与 tools_const 的 RECALL_*。
- 实现：规则→模型（3 秒超时）→规则兜底；_fallback_after_model 处理模型失败；_cmd_text 曾被正则误删（头注）。

### 15. tools_search.py
- 内容：网页搜索与抓取，直连 DeepSeek /v1/tools/{search,fetch}。
- 结构：web_search/web_fetch → _post_sync；_get_key/_redact/_mask_query。
- 作用：联网工具面；Key 与日志一律脱敏。
- 组成：依赖 tools_const 的 URL/超时与 tools_gates._int_arg。
- 实现：Key 取用顺序 DEEPSEEK_API_KEY→DS_API_KEY→注册表；请求头 Bearer；错误只回状态码与脱敏 detail。

## 四、四条重点链路

1. **钩子注册与执行序**：core 的 inject_chain(0)→inject_cond(-10)→cache_probe(-20)，memory 在 -30，pulse 在 -40；响应侧 core 三条 on_llm_response 按注册序；出站 guard→archive_out。框架按 -priority 排序（star_handler.py:26），数值越小越靠后。
2. **上下文清洗与注入链**：Hygiene._strip_history 先洗历史，Inject 再按块 push；每个块用 _SYS_MARK_* 标记，_purge_ctx 只删本块旧副本，_NEVER_PURGE 保住 memory 的【你还记得】。merge 只改 prompt 前缀，不动 system。
3. **记忆抽取与注入窗口**：每 6 轮抽一次（EXTRACT_EVERY=6），blob 需 ≥200 字；单次 ≤3 条、每日 ≤20 条；注入每轮 ≤2 条/600 字，600 秒窗口内固定同一组；总量 768 条，分 256/512 两通道封顶。
4. **工具面与权限边界**：8 个 llm_tool；可发消息的是 onebot_action（白名单＋S8/S10）、recall_messages（S11）；可落盘的是 scene_probe（scorecard）；只读的是 find_files/session_tail/event_probe/web_*。群域 future_task 在入口被裁（gate_future_task）。

## 五、跨件耦合与可替换性

- core 的规则/场景块与 pulse 的【此刻】同在 system 面，靠 priority 定序；改一个的 priority 就改另一个的缓存位置。
- memory 与 pulse 通过 abshared 的进程级注册表相连，方向固定为 memory 注册、pulse 取用。
- tools 的四道闸依赖 tools_const 的阈值与 tools_gates 的纯函数；napcat_api 是唯一动作通道。
- core_const 与 tools_paths 各算一套 AB_* 路径，属可收敛的重复真源。

## 梳理-女仆组（maid 38＋scripts 11＋sister 3）

> 原本：梳理-女仆组.md（334 行，逐字收录）

# 梳理-女仆组分册（S3）

> 范围：`maid-agent-team-dsh`（lib 38 件／scripts 8 件）＋ `sister-mode-dsh`（lib 3 件／scripts 3 件）
> 读数：两插件 lib+scripts 合计 6571 行（wc -l，2026-11-02）；只读梳理，未改任何件
> 写法：先组成图，再逐件写五段（内容／结构／作用／组成／实现）；关键处带 文件:行号

## 组成图

```text
DSH 宿主（profile: lane-tui / desktop / web）
│
├─ maid-agent-team-dsh ────────────── 团队机制层
│   ├─ 入口      lib/index.js ── apply(): 档位判定(:108) → 注入段 → 工具面(:372) → 钩子(:149)
│   ├─ 装配      lib/session-wire.js（只做转发，21 行）
│   │            └─ lib/call-gate.js（tools/execute 钩子本体，298 行）
│   ├─ TUI 专线  lib/assemble.js（614 行：inject / 技能 / 五工具 / 折叠兜底）
│   ├─ 工具面    lib/toolface.js（10 名）→ lib/toolface-collab.js（8 名）
│   │            lib/tool-strip.js（桌面档摘 ask／子代理）
│   ├─ 链路      lib/chain.js ← lib/relay-source.js（GRID_ROLES）＋ lib/text-blocks.js
│   │            lib/modules/relay.js（互告体例）｜lib/modules/peer.js（信箱）
│   ├─ 台账      lib/ledger-core.js（回件台账 .md）
│   │            lib/modules/anchors.js（锚 jsonl）｜lib/anchored-store.js
│   │            lib/modules/review.js（裁决 jsonl）
│   ├─ 工序闸    lib/modules/procedure.js（门面）
│   │            ├─ procedure-rules.js   P1–P4 命令类（拦）
│   │            ├─ procedure-probe.js   锚/行尾/临时件探测
│   │            └─ procedure-gates.js   P7–P11 正文类（报／拦）
│   ├─ 计划      lib/modules/plan.js（phase 状态机，落 state/plan.json）
│   ├─ 诊断      lib/transcript.js｜lib/effort.js｜lib/modules/dispatch.js
│   │            lib/modules/deskassist.js｜lib/modules/division.js
│   ├─ 通知      lib/notice.js｜lib/log.js｜lib/modules/audit.js｜lib/modules/budget.js
│   └─ 环境      lib/paths.js｜modules/host.js｜modules/gitx.js｜modules/inject.js
│                lib/hatch-gate.js（死闸状态机）｜lib/define-tool.js｜lib/tool-spec.js
│
└─ sister-mode-dsh ─────────────────── 人设文本层
    ├─ lib/index.js（552 行：assemble 段改写 + BMPT 段 + 名号色 + 职分字头）
    ├─ lib/persona.js（109 行：8 段静态文本，import maid 的 CHAIN_POINTER_LINE）
    └─ lib/naming.js（168 行：罗名/色/职分解析）
        依赖方向：sister → maid/lib/text-blocks（单向；maid 不 import sister）
```

## 一、内容（这个组到底做什么）

maid-agent-team 是「多格协作的机制层」：它不聊天，只负责**谁该开口、活怎么派、干完怎么记账、危险动作怎么拦**。
具体五类判断：

1. 档位判断：`index.js:108` 用 `HOST === 'tui'` 判 TUI 档；非 TUI 走 solo（`index.js:196` 注入 SOLO_HEAD，团队机制不装）。
2. 链路判断：链规／职分／档位三件都在 `chain.js`，靠 `roster/latest.json` 快照把 pane id 映射成职分（`chain.js:86-102`）。
3. 工具面判断：按档位与 config 决定注册哪些工具（`toolface.js:130` 的 `if (!IS_TUI)` 是分水岭）。
4. 危险动作判断：命令类 P1–P4（`procedure-rules.js:59-92`，拦）、改件类 P5/P6/P12（报）、正文类 P7–P11（报，selfError 才拦）。
5. 记账判断：回件台账（.md，六列表）与锚台账（.jsonl，一行一 JSON）两套，落点都在 `DATA_ROOT/ledger`（`ledger-core.js:122-124`）。

管的数据：`state/plan.json`（计划）、`state/reviews-<task>.jsonl`（裁决）、`roster/latest.json`（职分）、`ledger/*.md|jsonl`（账）、`mail/<收件人>/inbox/`（信箱，`peer.js:50`）、`logs/*.log`（ao）。

读写状态：读＝roster、config、env（WEZTERM_PANE / MAID_TEAM_LOG_DIR / MAID_TEAM_SKIP）；
写＝ledger、state、mail、logs；改＝仅当宿主调 edit/write 类工具时替它记锚，不自己改内容。

## 二、结构（分层、调用链、状态机）

**装配链（TUI 档）**：
`index.apply` → `wireSession`（`session-wire.js:20` → `mountCallGate`）→ `legacy.apply`（`index.js:191-193`）→ `registerToolFace`（`index.js:372`）。
**装配链（solo／桌面档）**：`index.apply` → solo 段（`:196`）→ solo 技能（`:227`）→ solo 工具（`:239-360`，maid_mode/split/review/change_scope）→ `registerToolFace`（`toolface.js:130` 内再挂 maid_probe + collab 8 名）。

**热路径（每次工具调用）**，顺序不可换（`call-gate.js`）：
1. 叫格死闸（`:26-41`，仅 IS_TUI）
2. 命令工序闸 P1–P4（`:57-82`）
3. 改件闸：git 闸（`:94-113`）→ P6 锚（`:115-124`）→ P12 接口冻结（`:125-131`）
4. 收口门禁（`:137` 起，仅 IS_TUI 且工具名命中 maid_report/ack/handoff）
5. 写后 P5 行尾（`:269-278`）→ 调用日志（`:279-285`）

**状态机一：叫格死闸**（`hatch-gate.js`）。状态 `HATCH_GATE_ARMED`（`:25`）：false →（head 发出 hatch 且带旗标）→ armed →（下一次装配 consume）→ false。
armed 期间任何非 hatch 调用返回 block（`:34`）。边界：只对 isHead 生效（`:29`），桌面档无 WEZTERM_PANE ⇒ isHead 恒 false。

**状态机二：计划 phase**（`plan.js`）。phase: pending → running（`:66-67`）→ verifying（`:145`）→ done；task: pending → done（`:100`，由 step 置）。
串行硬闸：上一 phase 未 done 时 `begin` 抛错（`:62-65`）。

**状态机三：回件线**（`assemble.js` 的 maid_report/ack/handoff_status）：待报 → 已报 → 已回；`maid_ack` 只带 `ids`，`maid_report` 才写台账行（`call-gate.js:140` 注释所述边界）。

## 三、作用（链路里担什么、可替换性、耦合）

- 担「纪律执行器」：注入段（HINT/CHAIN/SOLO）负责说，call-gate 负责拦，两者必须同口径；改文案不改闸＝纸面纪律。
- 可替换性：`chain.js`、`ledger-core.js`、`text-blocks.js` 是纯函数/纯常量，可单测替换；
  `call-gate.js`、`hatch-gate.js` 带模块级可变状态（`TOUCHED_PATH`、`HATCH_GATE_ARMED`），不可多实例。
- 耦合：sister-mode 单向依赖 maid 的 `CHAIN_POINTER_LINE`（`persona.js:58`）⇒ 改链路指针只改一处，但改错会同时污染两插件。
  maid 的 `division.MAX_MEMBERS=6`（`division.js:39`）与 `chain.PANE_LABELS`（`chain.js:104`，取 GRID_ROLES 前 6）必须同步；
  `procedure-gates.checkCommitEvidence` 与 `gitx.classifyPath` 共用 A 类受控件定义（`gitx.js` CLASSES）。
- 与宿主的关系：一切能力都经 `ctx.on('tools/execute')`（`call-gate.js:20`）与 `ctx.tools.register`，宿主不给钩子则整层退化成纯文本。

## 四、组成（件清单、装配顺序、职责边界）

| 组 | 件（行） | 职责边界 |
| --- | --- | --- |
| 入口 | index.js(376) | 只做判档、注入、挂工具与钩子；不定义工具实现 |
| 装配 | session-wire.js(21)、call-gate.js(298) | 钩子本体；不产文本、不定义工具 |
| TUI 专线 | assemble.js(614) | TUI 才有：注入、技能、五工具、折叠兜底 |
| 工具面 | toolface.js(190)、toolface-collab.js(188)、tool-strip.js(133) | 注册名单 + 桌面摘除；实现懒加载 assemble.defineTool |
| 链路 | chain.js(124)、relay-source.js(43)、modules/relay.js(135)、modules/peer.js(110) | 判链规/职分；互告体例；信箱收发 |
| 台账 | ledger-core.js(212)、modules/anchors.js(104)、anchored-store.js(32)、modules/review.js(76) | 六列表、锚 jsonl、锚清单持久化、裁决 jsonl |
| 工序闸 | modules/procedure.js(39)、-rules(127)、-probe(105)、-gates(167) | 规则判定与探测，只判不改 |
| 计划 | modules/plan.js(149) | phase/task 状态与串行闸 |
| 诊断 | transcript.js(154)、effort.js(95)、modules/dispatch.js(200)、deskassist.js(80)、division.js(199) | 读数、档位、派单形状、分工判据 |
| 通知 | notice.js(193)、log.js(63)、modules/audit.js(91)、budget.js(81) | 推送/日志/审计/用量 |
| 环境 | paths.js(21)、host.js(65)、gitx.js(108)、inject.js(93)、hatch-gate.js(45)、define-tool.js(39)、tool-spec.js(28) | 路径、宿主探测、git 分类、字符规则、死闸、工具样板 |
| sister | index.js(552)、persona.js(109)、naming.js(168) | 段改写与 BMPT；八段文本；名号与色 |
| 脚本 | maid scripts 8 件 + sister scripts 3 件 + docs/ghp 3 件 | 快照指纹、台账金样、预提交、体检 |

装配顺序（TUI）：判档 → 注入段（hint → head-check → 折叠兜底）→ 技能注册 → 五工具 → 零提问摘除 → 禁子代理 → 工具面 10+8 名。
装配顺序（solo）：判档 → SOLO_HEAD → 技能 → 四工具 → 工具面（probe + collab 8 名）。

## 五、实现（逐件五段）

### lib/index.js（376）
- 内容：判档、注入九段中的 solo／TUI 两套、工具与钩子总装。
- 结构：`apply` 是唯一入口；`IS_TUI` 在 `:108` 定死。
- 作用：装配面唯一真源，任何件的挂载必须经它。
- 组成：引 12 个 modules + toolface + session-wire（`:30-43`）。
- 实现：`:191` TUI 才 `legacy.apply`；`:227` solo 才注册技能；`:239-360` solo 四工具用 `legacy2.defineTool`；`:372` 无条件挂工具面。

### lib/call-gate.js（298）
- 内容：`tools/execute` 前的全部拦截与留痕。
- 结构：单函数 `mountCallGate`，内部按 5 段顺序执行（见二、结构）。
- 作用：红线的实际执行点；桌面档只保留改件与命令闸的一部分。
- 组成：引 anchors、gitx；其余走 deps 注入（`:16-17`）。
- 实现：`TOUCHED_PATH` 是模块级单变量（`:13`）；命令闸只在 `args.command|cmd|script` 且工具名命中 /bash|exec|terminal/（`:58-59`）；block 级发现才留痕（`:66-72`）；改件锚 `:89` 用 `anchors.sha16`。

### lib/hatch-gate.js（45）
- 内容：叫格死闸的三态（pass/arm/block）。
- 结构：模块级布尔 `HATCH_GATE_ARMED`（`:25`）+ 两方法 + state()。
- 作用：保证「叫格期间只许跑 hatch」；装配时摘空工具面。
- 组成：只依赖正则常量（`:23-24`），无外部依赖。
- 实现：`onToolCall` 先判 isHead（`:29`）；hatch 判定＝shell 工具名 ∧ 命令含 hatch.ps1 ∧ 含旗标（`:31-32`）；armed 后一律 block（`:34`）；`consumeForAssembly` 一次性复位（`:38-42`）。

### lib/session-wire.js（21）
- 内容：四处 ctx.on 的装配入口。
- 结构：只有一次 `mountCallGate` 调用（`:20`）。
- 作用：把 deps 与钩子解耦，避免 index 直接依赖 call-gate。
- 组成：import call-gate（`:17`）。
- 实现：无自有状态；deps 透传（头注释 `:6-10` 记录过「anchors/gitx 漏传致 ReferenceError」的踩坑）。

### lib/chain.js（124）
- 内容：pane→链规、pane→职分、pane→档位、助理格定位。
- 结构：全部纯函数，唯一可变是 `SUPPORT_FROM/EFFORT_PHASE`（`:44-45`）。
- 作用：链规注入与投递目标的真源。
- 组成：import GRID_ROLES（`:19`）、dataRoot（`:20`）、CHAIN_*（`:21`）。
- 实现：`chainRuleOf` 按 0/1/支援/女仆 四支（`:35-42`）；空串会被 `Number('')===0` 判成长（未挡，见 P3 清单 Q01）；`roleOfPane` 读 roster（`:93-99`）；`ROLE_LABELS` 只有长/助理/女仆1-4（`:106-109`）。

### lib/relay-source.js（43）
- 内容：`GRID_ROLES/HEADER_ROLES/RELAY_SOURCE` 常量与来源校验。
- 结构：纯常量 + 两个校验函数。
- 作用：格位名的唯一表，chain 与 notice 都取它。
- 组成：无 import。
- 实现：`chain.js:104` 取前 6 项做 `PANE_LABELS`，故增删格位要同步两处。

### lib/text-blocks.js（72）
- 内容：两段常驻文本（METHOD/HINT/HEAD_CHECK）＋ CHAIN 四段＋ SOLO_HEAD（`:34-72`）。
- 结构：函数 `textBlocks({skillsDir})` 与 6 个常量导出。
- 作用：静态注入正文的唯一落点（`:28-33` 自述），sister 侧只 import 指针行。
- 组成：不 import 任何件。
- 实现：SOLO_HEAD 是字符串数组 `.join('\n')`（`:39-72`）；HINT 拼 `skillsDir`（`:22`）；改文案不动逻辑。

### lib/toolface.js（190）
- 内容：TUI/DSH 共用的窗格工具面（maid_git/target/board/assign/probe）。
- 结构：单函数 `registerToolFace`，按档位分段注册。
- 作用：工具名与宿主能力对齐；`:130` 的 `if (!IS_TUI)` 决定桌面是否补挂 maid_probe。
- 组成：import `registerCollabTools`（`:16`）、懒加载 assemble.defineTool。
- 实现：每个工具用 `toolSpec` 三元组（名/参/输出）包装；`:189` 末尾转 collab；注册前后成对打日志（`:54/:76/:121/:182`）。

### lib/toolface-collab.js（188）
- 内容：协作线 8 名工具（peer_box/send/take、plan_init、phase_begin/done、step、audit）。
- 结构：单函数 `registerCollabTools`（`:14`）。
- 作用：团队任务板与信箱的对外口。
- 组成：懒加载 assemble，无顶层重依赖。
- 实现：全部转调 modules/peer.js 与 modules/plan.js；与 toolface 主面零重名（实测交集 0）。

### lib/tool-strip.js（133）
- 内容：桌面／非 TUI 档摘 `ask_user_question` 与子代理类工具。
- 结构：`stripAskTool/stripSpawnTool/stripSubagentTools/wireDesktopStrips` 四函数。
- 作用：把「零提问／禁子代理」从提示词变成机制摘除。
- 组成：依赖宿主装配钩子。
- 实现：头注释 `:77` 自认「桌面档压根没经过装配钩子 ⇒ 只是纸面纪律」，是本组最该补的机制缺口。

### lib/assemble.js（614）
- 内容：TUI 专线：注入段、技能注册、五工具、折叠兜底。
- 结构：导出 `apply/registerMaidSkills/defineTool` 与台账转发函数（`:83-87` index 再导出）。
- 作用：TUI 档一切「有格才用得上」的实现都在这里；桌面档整件不执行。
- 组成：import core-skills-dsh 的 `registerSkillsFrom`（`:40`）。
- 实现：`:113` hint 段、`:120` head-check 段（仅 pane0）、`:127-169` 折叠兜底、`:171` 零提问、`:225` 禁子代理、`:308-311` 工具白名单、`:323/399/440/548/579` 五工具注册。

### lib/ledger-core.js（212）
- 内容：回件台账的六列表格式与读写。
- 结构：常量（表头/状态/锚）＋ 纯函数（format/parse/pending/audit）＋ 路径函数。
- 作用：报账硬证的真源（`:196-206` 读失败会抛，不再静默空账）。
- 组成：无外部依赖，只用 node:fs/path。
- 实现：表头 `:23` 六列；`appendLedger` 在最后一格前置「实证=待核｜」（`:182-188`）；`ledgerPathOf` 默认 `回件台账-YYYYMMDD.md`（`:141-143`）。

### lib/modules/anchors.js（104）
- 内容：改件锚：sha16、touch 记录、jsonl 台账。
- 结构：四函数，`makeLedger` 返回 `{file, append}`。
- 作用：与 ledger-core 并行的第二套账（自动锚账）。
- 组成：node:fs。
- 实现：`:84` 文件名 `ledger-<day>.jsonl`；`:87` 一行一 JSON 追加；只记路径/前后锚/行尾，不记正文。

### lib/anchored-store.js（32）
- 内容：锚清单持久化（哪些件本会话取过锚）。
- 结构：`createAnchoredStore(DATA_ROOT)` 返回 `{ANCHORED, load, save}`。
- 作用：P6 判「改件前是否取锚」跨重启仍有效。
- 组成：node:fs。
- 实现：单 JSON 数组，`:19-22` 读失败静默退回空集；`:29` 写盘只留最后 200 条，失败退回内存口径不拦活。

### lib/modules/procedure.js（39）＋ procedure-rules.js（127）
- 内容：命令类工序闸 P1–P4 的判定。
- 结构：procedure 是门面（`:21` 规则表注释），rules 是逐条实现。
- 作用：P1 边枚举边改盘（实测一次少搬 5,174 件）、P2 顺 junction 递归、P3 永久删除、P4 大范围递归（`:59-92`）。
- 组成：纯正则与字符串，不读盘。
- 实现：`evaluateCommand` 返回 `{level, findings}`；只有 block 级才拦（`call-gate.js:73-77`），report 级不再逐条留痕（降噪取舍见 `:61-65`）。

### lib/modules/procedure-probe.js（105）
- 内容：锚纪律、行尾探测、临时件判定、路径归一。
- 结构：五纯函数。
- 作用：给 P5/P6/P12 提供读数，不判红。
- 组成：node:fs（探行尾）。
- 实现：`extractAnchoredPaths` 从命令里抠路径（`call-gate.js:80` 用它记锚）；`isTempArtifact` 免掉临时件告警。

### lib/modules/procedure-gates.js（167）
- 内容：正文类 P7–P11：标红、未判定、交付、停工、接口冻结、提交证据。
- 结构：8 个纯函数（`:31-156`）。
- 作用：maid_report 正文的软校验（`isDeliveryReport` `:31` 决定是否适用）。
- 组成：无 import。
- 实现：`checkRedAcknowledgement`/`checkUndeterminedAck` 关注「红项/未判定项是否在正文认领」；`checkNoStall` 查停摆；返回 `{ok, why}`。

### lib/modules/plan.js（149）
- 内容：phase/task/step 三层状态与串行闸。
- 结构：`init/load/save/begin/step/finish/audit`（`:45-146`）。
- 作用：团队计划的任务板真源（`state/plan.json`）。
- 组成：node:fs + ledger 风格的时间戳。
- 实现：`:62-65` 串行硬闸；`:100` step done 连带 task done；`:145` 缺口存在时落 verifying 而非 done。

### lib/modules/peer.js（110）
- 内容：同僚信箱的收发与已读。
- 结构：`mailRoot/send/take/peek/boxes`。
- 作用：格与格之间的异步传话（不走用户面）。
- 组成：node:fs + homedir。
- 实现：`:50` 落 `<root>/<收件人>/inbox/`；`:44-52` 每条一个文件，id 由时间戳+随机；take 后标记已读。

### lib/modules/relay.js（135）
- 内容：互告体例：谁对谁发、行格式、链规校验、回执证据。
- 结构：`roleOf/rolesIn/parseIntercomRow/checkChain/checkAckEvidence`。
- 作用：台账里互告行的合法性判据。
- 组成：纯字符串处理。
- 实现：`checkChain`（`:92`）按「女仆→助理→长」的相邻层校验，越级即违例。

### lib/modules/gate.js（138）
- 内容：收口门禁执行器：跑脚本、解析结果。
- 结构：`NAME/parseScriptResult/runGate`。
- 作用：只判断门禁自身是否跑得起来（selfError），业务违例留给长裁（`call-gate.js:133-136` 注释）。
- 组成：child_process + 超时（`:32`）。
- 实现：`runGate` 在 IS_TUI 且工具名命中 maid_report/ack/handoff 时由 call-gate 触发。

### lib/modules/division.js（199）
- 内容：分工判据：块数/改盘/串行/同文件四条 + 成员上限。
- 结构：常量 `MAX_MEMBERS=6`（`:39`）、`judge/firstOverlap/normalizeScope/readMemberCount`。
- 作用：maid_split 的实现，兼桌面端「最多五女仆」的闸。
- 组成：纯函数 + 读 roster。
- 实现：`judge` 任一条不成立即判「不叫」；scope 重叠按前缀比对。

### lib/modules/dispatch.js（200）
- 内容：派单形状校验与预检（写作用域、验收标准、LIMIT）。
- 结构：`preflight/checkDispatchScope/noticeShapeViolations`。
- 作用：派活前的机械校验，缺项直接拒。
- 组成：纯函数。
- 实现：`LIMIT` 是短提示正文总长（`:37`），与 LIMIT_LANE／SEG_MAX 分属三个维度，改长度先问改哪个；shapeViolations 给出缺哪几项。

### lib/modules/deskassist.js（80）
- 内容：桌面助理看板：任务板汇总与停滞催办。
- 结构：`summarize/shapeCheck/STALE_MINUTES`。
- 作用：只读汇总，不改盘。
- 组成：纯函数。
- 实现：按 status 分组、超时阈值算 nudge。

### lib/modules/host.js（65）｜gitx.js（108）｜inject.js（93）
- 内容：宿主探测（tui/web/headless）、git 分类与提交、字符规则（CHAR_RULES/HIT_RULES）。
- 结构：三个无状态模块。
- 作用：为 index 判档、为 git 闸判 A 类件、为文本卫生提供规则表。
- 组成：gitx 用 child_process，其余纯函数。
- 实现：`CLASSES` 分 A–F 六类（A 受控件须走分支＋提交、B 运行时数据 append-only 不入仓、F 用户配置默认不动）；`classifyPath` 按前缀归类，`detect` 读 env。

### lib/transcript.js（154）｜effort.js（95）
- 内容：读会话转写（maid_probe）与读各格思考档（maid_effort）。
- 结构：transcript 提供 `pickSession/decompress/inWezTermSession`；effort 提供 `readEffortOfPane/readEffortFromScreen`。
- 作用：读数的两条腿；都不改盘。
- 组成：node:fs/zlib + wezterm cli（effort 侧）。
- 实现：`MAX_DECOMPRESS_BYTES` 64 MB 上限（`:21`，超限只报文件读数不解压）；`MAX_TAIL_LINES` 384（`:22`）。

### lib/notice.js（193）｜log.js（63）｜modules/audit.js（91）｜modules/budget.js（81）
- 内容：推送（lane msg / 通知）、日志、审计记录器、用量观察。
- 结构：notice 组参数与 payload；audit 暴露 `makeRecorder`；log 暴露 `makeLogger/makeCallLogger`。
- 作用：留痕与外部提示；审计行是所有拦截的唯一事后证据。
- 组成：node:fs + 宿主通知通道。
- 实现：audit 的 `note` 一行一写，失败吞掉（不许反过来拦活，`call-gate.js:8` 注释）。

### lib/modules/review.js（76）｜lib/paths.js（21）｜define-tool.js（39）｜tool-spec.js（28）
- 内容：裁决落盘、路径常量、工具样板。
- 结构：review 暴露 `record/changeCard`；paths 四个常量；define-tool 与 tool-spec 是包装器。
- 作用：让工具定义与裁决记录不各写一份样板。
- 组成：node:fs/path。
- 实现：review 写 `state/reviews-<task>.jsonl`，一行一裁决含 round；paths 统一 `PLUGIN_ROOT/DATA_ROOT/TOOLS_DIR/GATE_DIR`。

### sister-mode-dsh/lib/index.js（552）
- 内容：把我们的人格段写进宿主 assembly，并加 BMPT 段与名号色。
- 结构：单 apply；核心是 `assembly.sections` 的删旧插新（`:493-502`）。
- 作用：人设文本的唯一注入点；与 maid 的链路段通过指针行对齐。
- 组成：import persona 的 8 段 + naming。
- 实现：倒序遍历删同名段（`:493-496`），再 push `sister-persona`（`:499`）与 BMPT 段（`:502`，order+1）。

### sister-mode-dsh/lib/persona.js（109）
- 内容：8 段静态文本：共通原则、模式协同、链路、名号色、核心人格、场工程、语气层、min 档。
- 结构：全部 `[].join('\n')` 常量（`:25-109`）。
- 作用：文本真源的运行时副本（头注释 `:1-23` 自述真源＝docs/sisters-persona.md）。
- 组成：import maid 的 `CHAIN_POINTER_LINE`（`:58`）。
- 实现：`CHAIN_RULES` 只留指针行（`:60-64`），完整条文仍在 maid 的 CHAIN_HEAD；`TUI_ROLE_ASSIGNMENT`（`:93`）未进校验清单。

### sister-mode-dsh/lib/naming.js（168）
- 内容：名号与颜色：后缀解析、取名、label 格式化、职分解析。
- 结构：四纯函数（`:99/122/140/151`）。
- 作用：保证「名号+色」同套同位取色，换窗口一起换。
- 组成：无 import。
- 实现：八套×6 色的固定表；`formatLabel` 出「女仆N 名号·色」；`resolveRole` 从 roster 或 pane 推职分。

### scripts（11 件）
- 内容：inject-snapshot（注入段指纹）、ledger-golden（台账金样）、maid-check（体检入口）、commit-ledger、gen-handoff、budget-report、pre-commit-cross-task、review-selftest；sister 侧 verify-sister-persona、check-chain-pointer；docs/ghp 三件（check-readme/check-toc/gen-ghp）。
- 结构：全部单文件 CLI，读多写少。
- 作用：给「文本没被顺手改」「台账格式没漂」提供可复跑判据。
- 组成：node 内置模块 + 少量相对 import。
- 实现：`inject-snapshot --check` 判段文本 sha；`verify-sister-persona` 覆盖八段，独缺 TUI_ROLE_ASSIGNMENT。

## 梳理-dsh其余（八件）

> 原本：梳理-dsh其余.md（111 行，逐字收录）

# 梳理 · DSH 其余八插件分册

> 2026-11-02 只读梳理；范围 dsh-guards、dsh-inbox、dsh-stream、dsh-obs、dsh-everything、core-skills、maid-flow、liang-mode。
> 行号以现盘为准；文件路径省略前缀 E:/Dev/DSH-Plugins/。
> 口径：只写「它是什么、怎么转」，不重复检查清单里的问题。

## 一、组成图(文字)

```
DSH-Plugins/
├─ 拦截面  dsh-guards
│    tools/execute → [foreground → repo-guard → delete-guard → wait-agent → search-guard → commit-lint]
│    tools/execute → text-guard(写后验语法/回滚，单独一条钩子)
│    components/ 7 件；日志 _logs/dsh-guards.log
├─ 观测面  dsh-obs
│    tools/execute(旁路) + skills 服务快照 + 插件加载事件 → _logs/obs-*.jsonl
│    components/ obs-log、compaction-tune；共用 _shared/core/obs-writer.mjs
├─ 流面    dsh-stream
│    llm/stream(dedupe：改 options.messages) → llm/stream(text-clean：包输出流)
│    components/ dedupe、text-clean、text-clean-rules；共用 _shared/core/stream-hook.mjs
├─ 检索面  dsh-everything
│    dsh_find 工具 → es.exe(Everything 命令行) → count/lines
├─ 入站面  dsh-inbox
│    POST /mcp(JSON-RPC) → sessionController.prompt → 桌面会话
│    _logs/dsh-inbox/sends.jsonl + replies.jsonl；与 maid 的 peer 文件信箱并存
├─ 技能面  core-skills
│    ctx.get("skills").register(自家 10 件；maid 复用 registerSkillsFrom)
│    systemPrompt：6 段纪律(order -10/-9) + 路由表(-11) + skill/skill_load 工具
├─ 流程面  maid-flow
│    maid_flow 工具 + lib/cli.mjs → ~/.dsh/flow/<task>.json + .reviews.jsonl + current.json
└─ 模式面  liang-mode
     systemPrompt section(order -8) + HTTP /liang-mode/* + client dock
```

装配关系三条主线：

- 同一条 `tools/execute` 上挂着四家：maid 的 call-gate(call-gate.js:20)、guards 的前置链(index.js:109)、guards 的写后闸(components/text-guard.js:111)、obs 的观测钩子(obs-log.js:211)。desktop 档装载序是 maid(1229) → guards(1332) → obs(1339)，所以「谁包谁」由 profile 的 bundle 顺序定，不是各插件自己定。
- 两套「壳式组件」用了同一套共享骨架：dsh-stream 两件共用 `stream-hook.mjs`，dsh-obs 两件共用 `obs-writer.mjs`。
- 两处「技能/规则注入」共用折叠兜底 `_shared/fold-fallback.mjs`：core-skills 的路由段(index.js:237)与 liang-mode 的模式段(index.js:162)。

装载现状：desktop 的 bundles 里 6 件在位(guards 1332、obs 1339、everything 1346、core-skills 1351、stream 1257、inbox 1434)；maid-flow 与 liang-mode 两件在 profile 里 0 命中(在盘未装)。

## 二、逐件五段

### 1 dsh-guards

- **内容**：在工具真正执行前做六类判定——前台阻塞命令、危险 git/备份路径/提交信息、直删命令、BMPT 档的 wait_agent、非 dsh_find 的搜索、写盘路径与语法；只读 `exec.name/arguments`，不写业务状态，命中即 throw，日志写 `_logs/dsh-guards.log`(index.js:48-59)。
- **结构**：入口 `buildChain`(index.js:75-84) 按数组顺序 push 六个组件，`apply`(index.js:101-123) 过滤 enabled 后挂一条 `tools/execute`；text-guard 不在链里，单独在 `apply` 末尾 mount(index.js:121)，因为要在 `next()` 之后验语法并可回滚。每个组件拆成 `decide/check`(纯函数) + `mount`(装配)，测试直接打纯函数。
- **作用**：宿主工具面的第一道闸；与 maid 的 call-gate 同挂 `tools/execute`，两套规则各判各的；obs 的同事件钩子只观测不拦。可替换性高——单组件可用 config.enabled:false 或 env 关掉。
- **组成**：`lib/index.js` + 7 个组件(foreground、repo-guard、delete-guard、wait-agent-guard、search-guard、commit-lint、text-guard) + 8 个 test + `cordis.patch.yml`。
- **实现**：前台闸白名单 27 条(foreground.js:51-55)、参数级写动词/重定向/命令替换(index.js:59-63)、git 只读子命令集(:65-72)、`decideForegroundCommand`(:103)；仓库闸六条危险 git + 提交信息三段(repo-guard.js:17-36)；删除闸 DELETE_VERB + 回收站/临时目录豁免(delete-guard.js:34-45)；等待闸从 `exec.agent.session.header.agentPreset` 读档，默认只拦 bmpt(wait-agent-guard.js:13-29)；搜索闸按会话 key 记解锁，调过一次 dsh_find 即全放(search-guard.js:68-90，注意 index.js:96 的「拦两次第三次放」是旧说法)；提交体检按 staged 文件打分，阈值默认 0.8(commit-lint.js:124-141)；写后闸先分类路径(text-guard.js:107-121)，`next()` 后验语法、失败逐字节回滚(:124-127)。

### 2 dsh-inbox

- **内容**：本机 MCP over HTTP 入站口，把外部(QQ/AB)消息投进桌面端会话；对外三工具 `inbox_send/list/read`(index.js:156-186)；读写 `_logs/dsh-inbox/sends.jsonl`、`replies.jsonl`(inbox-store.js:23-25)。
- **结构**：`apply`(index.js:51) 依次做四段——盘→内存水合(:60-67)、会话解析(:74-107)、工具实现(:110-197)、JSON-RPC(:200-230)、HTTP server(:230-266)，最后订阅 `session/event` 收集助手回复(:269-280)。存储层、鉴权层各自成件。
- **作用**：跨进程投递通道；与 maid 的 peer 文件信箱职责重叠但实现不同(peer.js:11-17 自述 dsh-inbox 在 rc.2 拿不到会话，才另起文件信箱)；与 guards/obs 无直接耦合。
- **组成**：`lib/index.js`(287 行) + `inbox-store.js`(65) + `inbox-auth.js`(44) + 1 个 test + `cordis.patch.yml`。
- **实现**：端口默认 8799(index.js:58)；token 走 `resolveToken`(inbox-auth.js:23)；去重键 `sha256(session+mode+text)` 取前 24 位(store:28-30)；重启后从两份 jsonl 水合去重表与 50 条回执(:63-66)；投递先选会话(`pickSession` :94-107)再 `ctl.prompt`(:127)；`tools/list`/`tools/call` 两个方法(:207-208)；listen 失败只 warn(:259-266)，不改变插件自报状态。

### 3 dsh-stream

- **内容**：宿主 `llm/stream` 上两条钩子——dedupe 改 `options.messages`(去重、剥 DSML 泄漏)，text-clean 包输出流(清洗文本、推理段去重、围栏保护)。
- **结构**：`apply`(index.js:35-47) 先 `mountDedupe` 再 `mountTextClean`，顺序固定为「先改 messages 再建流」(index.js:19-25)；两组件都走 `installStreamHook`(stream-hook.mjs:22) 读开关、判挂点，再 `registerStream`(:36) 挂 `llm/stream`。
- **作用**：模型 I/O 面的清洗层；只碰 messages 与 text-delta，不碰工具面；与 dsh-obs 的「工具面观测」互补，互不调用。
- **组成**：`lib/index.js` + `components/dedupe.js` + `text-clean.js` + `text-clean-rules.js` + `scripts/selfcheck.mjs`。
- **实现**：dedupe 以 `fpOf`(dedupe.js:27) 算消息指纹去重，`stripLeakedDsml`(:88) 清被当正文发出去的调用标记，整条清空时留一行注记而不是整条丢(:115-122)；text-clean 的 wrap 返回 async generator(:117)，缓冲未闭合行，围栏内不折行(:124、:138)；文本归一规则在 text-clean-rules.js:86 的 `cleanLine`。

### 4 dsh-obs

- **内容**：观测件。记插件加载、技能目录快照、技能取用、工具调用/结果；另有一个压实参数组件 compaction-tune(默认关)。
- **结构**：`apply`(index.js:32-38) 挂 `mountObsLog` 与 `mountCompactionTune`；obs-log 先写 plugin-load(:78-87)，再轮询等 skills 服务就绪(:92-103)，随后包 `skills.list/get`、挂 `tools/execute`(:209-231)。
- **作用**：旁路观测，任何写失败都不许影响宿主；与 guards 同挂 `tools/execute`，只记录不拦截；与 core-skills 通过技能表耦合(快照其目录)。
- **组成**：`lib/index.js`(40) + `components/obs-log.js` + `components/compaction-tune.js`；日志落 `_logs`(obs-log.js:43)；共用 `_shared/core/obs-writer.mjs`(:30)。
- **实现**：`makeJsonlWriter` 按日分片(obs-log.js:74)；技能轮询间隔 50ms(:47)；自调用抑制 `SELF`(:45、:98、:212)；工具面只记 argKeys 不记值(:216)；compaction-tune 读 `~/.lane-tui/compaction-tune.json`(:46)，因宿主不 provide compaction 服务而默认关(index.js:34-37)。

### 5 dsh-everything

- **内容**：注册 `dsh_find` 工具，用 Everything 命令行 `es.exe` 检索本机文件；只读，回 `count/lines/note` 三类读数。
- **结构**：入口 `apply`(index.js:273) 先解析 `defineTool`、找 es、注册工具(:332-366)；中间是一组纯函数：`buildArgs`(:221)、`renderRows`(:256)、`decode`(:173)、`runEs`(:90)、`runEsWithRevive`(:141)。
- **作用**：检索面唯一入口；被 guards 的 search-guard 指为「唯一允许的搜索工具」；与 AB 侧 `astr-tools/tools_files.py` 是同一 es 口径的两份实现(那边路径是 D:\Everything，这边候选三条含 D:\Everything)。
- **组成**：`lib/index.js`(367) + `_probe.mjs` + `cordis.patch.yml`；无子组件。
- **实现**：es 路径优先级 env → config → 三个候选(index.js:77-87)；参数走数组不过 shell(:90-92)；超时 16s(:49)；IPC not found 时自拉 Everything 并 12×250ms 重试(:141-158)；stderr 非空一律判失败而不是空结果(:101-107)；编码 UTF-8 失败再试 GBK(:162-170)；`renderRows` 非 JSON 回 count=-1(:256-264)，工具层把它映射成 `count=limit` 的「满页」(:342-345)。

### 6 core-skills

- **内容**：三件事——扫 `<dir>/<技能>/SKILL.md` 注册进宿主技能表；注 6 段纪律(规则/编码/SOP 等)与折叠兜底；生成技能路由表并注册 `skill`/`skill_load` 两工具。
- **结构**：`apply`(index.js:334-341) 四步串行：`registerSkillsFrom`(自家 skills) → `registerSkillTools` → `applyRulesOnly` → `applyRouter`；注册函数(:69-125) 扫目录、解析 front matter、逐件 register；路由段走 `systemPrompt.section` order -11(:219-251)。
- **作用**：技能与规则的真源；maid 直接 import `registerSkillsFrom` 注册自家 10 件(assemble.js:40、:77)，所以全生态只有一套注册逻辑；与 liang-mode 共用 fold-fallback。
- **组成**：`lib/index.js`(341) + `skills/` 10 件 + `cordis.patch.yml`；依赖 `_shared/core/inject-sections.mjs`、`_shared/fold-fallback.mjs`。
- **实现**：`SKILL_ROOTS` 两根——自家与 maid(index.js:165-170)，第三根 rea-dsh 已删(:168-169)；`enumerateSkills` 只数目录(:174-193)，`buildPointer` 用目录名生成清单(:196)；`parseSkillFile` 解 YAML front matter(:45-52)，缺 SKILL.md/空正文/缺描述分别计数跳过(:86-123)；order 三档 `ROUTER -11 / RULES -10 / SOP -9`(:39-43)；`skill` 工具列举与查路径(:277-304)，`skill_load` 读正文并截断 400 行(:307-332)。

### 7 maid-flow

- **内容**：本机版 Issue+Review 记录：`open` 建流(验收、写作用域、reviewer 必填)、`review` 裁决(approve/changes_requested，退回必须带 文件:行号)、`status/card` 读；工具面只有 `maid_flow` 一件(index.js:35-73)，另有 CLI(cli.mjs)。
- **结构**：`apply`(:78) → `registerFlowTools`(:29)；数据层在 store.mjs——一条任务一个 JSON，裁决追加 `.reviews.jsonl`，`current.json` 记当前指针(store.mjs:14-38)；作用域比对在 scopes.mjs，提交信息与 precommit 是两个 CLI 辅助件。
- **作用**：流程真源之一，但**不碰任务板**(store.mjs:4 明写)，与 team_task_* 并存，同一 task-N 在两个系统里各有一份状态；与 maid-agent-team 的 review/ledger 不是同一件。
- **组成**：`lib/index.js` + `store.mjs` + `cli.mjs` + `scopes.mjs` + `commitmsg.mjs` + `precommit.mjs` + 两个测试 + `scripts/install-hooks.mjs`。
- **实现**：task id 必须 `task-<数字>`(store.mjs:19-20)；状态机 `open → in_review`(:49)，`review approve → approved`、`changes_requested → changes_requested 且 round+1`(:72-73)；退回意见逐条验 `:数字`(:64-66)；reviewer 必填、写审分离(:45、:61-63)；`status` 汇总 review 条数与 commit 列表(:88-96)。

### 8 liang-mode

- **内容**：按北京时间切两档回复风格：峰段 09:00-12:00、14:00-18:00 极简，其余正常；08:50-09:00、13:50-14:00 为提醒窗。支持 auto/feng/gu 手动锁定并持久化，HTTP 暴露状态与切换，client 在输入框下方显示模式条。
- **结构**：server 侧 `module.exports`(index.js:125) 是 CommonJS(其余七件多为 ESM)；`apply`(:128) 依次 loadOverride → snapshot(:131-144) → `provide('liangMode')`(:147) → `systemPrompt.section` order -8(:152-156) → fold-fallback(:162-174) → webServer 路由(:179-208)。client 侧是 `window.__ModuleLoader__.load`(client.js:24) 的 UI 件。
- **作用**：模式/人设注入面；order -8 保证恒在 persona 之前(index.js:149-155)；与 sister-mode 在人设表达上可能重叠；当前两个 profile 都没装，只有盘上实现。
- **组成**：`lib/index.js`(269) + `lib/client.js`(228) + `cordis.patch.yml` + `lib/assets/`。
- **实现**：北京时间用 UTC+8 直接偏移(:62-71)；窗口是分钟区间数组 `FENG_WINDOWS/WARN_WINDOWS`(:52-53)，`classify` 判档与提醒(:73-78)；规则文本常量 `RULES`(:36-43)；override 落 `~/.dsh/liang-mode.json`(:56)，对话打点落 `liang-mode-sessions.jsonl`(:58)；HTTP 三条路由 state/override/conversation-start(:187-208)，切换后 `ctx.emit('system-prompt/change')`(:205)。

## 三、一句话总览

拦、观、洗、找、收、记技能、记流程、记模式——八件里 guards 与 maid 的 call-gate 同层，inbox 与 maid 的 peer 同职，core-skills 是技能唯一入口，maid-flow 与任务板是两套账；stream/obs/everything 是三件单一职责件。

## 梳理-链路与人设（跨侧）

> 原本：梳理-链路与人设.md（123 行，逐字收录）

# 梳理-链路与人设（S5）

> 2026-11-02 10:0x；只读梳理，未改插件、未重启、未动台账
> 范围：AB 侧（astr-core／astr-memory／astr-pulse／astr-tools）与 DSH 侧（maid-agent-team-dsh／maid-flow-dsh／sister-mode-dsh）里与链路、人设相关的件
> 依据：事项总账/梳理/测绘-AB.md（55 件/17147 行）、测绘-DSH.md（42 件/6049 行）＋本轮逐件读码；行号以 2026-11-02 盘上文件为准

## 组成图（文字）

```
AB 侧（AstrBot 四插件，根 C:/Users/LANE/.astrbot/data/plugins/）
  入站 event ──► core: event_message_type(on_msg: MsgMerge) / archive_in
  请求装配（on_llm_request，框架按 -priority 排序，数值越小越靠后）
    core   0   inject_chain: rules_tail ─► hygiene ─► detail ─► merge
    core -10   inject_cond（命中 COND_TRIGGERS 才追加）
    core -20   cache_probe（只读记账）
    memory -30 apply_inject（purge MEM_MARK → 选块 → push_turn）
    pulse  -40 inject_mood（【此刻】＋状态；push_turn）
    tools   0  gate_future_task（群聊摘未来任务工具）
  LLM
  响应（on_llm_response）
    core   capture_reasoning ─► empty_reply_fallback ─► polish_response
    memory after_response（每 6 轮抽事实）
    pulse  scene_shape_on_reply（缺身体反馈/超长/踩禁词重写一次）
  发出（on_decorating_result）core.guard ─► core.archive_out
  主动消息 pulse.engine ─► pulse.compose._send ─► pulse_archive.write_direct

DSH 侧（十插件，根 E:/Dev/DSH-Plugins/）
  会话输入 ──► systemPrompt.assemble
    maid 包装（TUI: assemble.js；桌面: index.js）
      hint -8 / head-check -8 / chain -8 / solo 1 / division 2
    sister 包装（index.js）
      删 persona 段 → sister-persona 0 → BMPT 1
  模型/工具（maid inject=['systemPrompt','tools']；sister inject=['systemPrompt']）
  出站
  人设真源：AB＝DB personas（烟青 3810／烟青-群聊 3484）；DSH＝docs/sisters-persona.md → persona.js（运行时副本）
```

## 一、内容

### AB 侧

- astr-core：七个职责块，全挂 `main.py`。`core_hygiene.py:448` hygiene 洗历史：剥思考块、旧工具输出、旧注入副本、历史图片，钉人设，超 1800 字只告警；`core_hygiene.py:509` strip_history、`:568` pin_persona。`core_inject.py:78` 注入运营口径（RULES_CORE），`:93` 条件段（COND_TRIGGERS），`:129` 世界书卡。`core_merge.py:143` 同会话连发合并，`:218` 把被并正文塞进前缀。`core_guard.py:370` 响应规范化，`:403` 发送前整段规范，`:313` 记 send_message_to_user 供去重。`core_archive.py:216` 入站归档，`:245` 出站归档（同库 messages 表）。`core_cache.py:3` 只读记账前缀分叉。`core_toolguard.py` 危险命令改写成无害命令。
- astr-memory：`memory_select.py:195` 每轮注入记忆块——先 `:205` 清历史 MEM_MARK 副本，`:217` 少于 4 字不注入，`:224-229` 群聊默认不注入私域记忆，`:236` push_turn 进当轮消息；`memory_store.py` 读写 memory.md 分区；`memory_extract.py:73` 每 6 轮抽事实，只私聊；`memory_pack.py:17/30/47` 把种子/近况/写入注册成 MemoryPack，`:65` register；`abshared.py` 四件共用纯函数＋记忆包注册表。
- astr-pulse：`main.py:193` 每轮注入【此刻】＋状态，`:200-201` 查 system_prompt/prompt 防叠份，`:330` push_turn；`:334` 回话场景整形（缺身体反馈/过长/踩禁词重写一次）。`pulse_beat.py:191` 每拍入口，`:203` 主体；`pulse_compose.py:688` 拼 prompt，`:850` 唯一发送口，`:797` NapCat 直发；`pulse_tick.py` 表驱动演化；`pulse_drives.py` 驱动常数；`pulse_arbiter.py` 看状态定动作；`pulse_text.py` 装配；`pulse_guards.py` 只判不改；`pulse_memory.py:37` MemoryPack 适配；`pulse_store.py:611` 写记忆；`pulse_archive.py:2` 直发归档；`pulse_watch.py` 掉线看护。
- astr-tools：`main.py:92` 群聊摘 future_task；tools_recall 两段式撤回；tools_search 搜索/抓取；tools_files 本机检索；tools_probe 会话读回；tools_gates 四个闸的纯函数。

### DSH 侧

- maid-agent-team-dsh：`lib/assemble.js:53` 取 textBlocks（HINT/HEAD_CHECK/METHOD），`:102` inject=['systemPrompt','tools']，`:107` 段序 -8，`:113` hint，`:120` head-check（仅 pane0），`:293` 链规；`lib/index.js:196` 桌面档 solo 段（order 1），`:204` 分工段（order 2），`:90` inject。`lib/chain.js:38` 按 pane 职分选 CHAIN_HEAD/ASSISTANT/MAID/SUPPORT。`lib/text-blocks.js:13-26` 产出 HINT/HEAD_CHECK，`:34-39` 静态 CHAIN_* 与 SOLO_HEAD。`lib/toolface.js` 注册 maid_git/maid_target/maid_board/maid_assign/信箱/批次工具；`call-gate.js` tools/execute 钩子；`hatch-gate.js` 叫格死闸；`ledger-core.js` 台账行；`transcript.js` 会话读取；`tool-strip.js` 摘 ask/子代理。
- maid-flow-dsh：`lib/store.mjs:5` 任务一个 JSON、裁决追加 jsonl；`:8` 状态机只允许 pending→in_review→approved|changes_requested→(回 in_review)；`:42` open、`:56` review、`:88` status。`lib/cli.mjs` open/review/card/status/current。`lib/scopes.mjs` 作用域归一；`lib/precommit.mjs` 提交前作用域闸；`lib/commitmsg.mjs` 提交信息格式闸。
- sister-mode-dsh：`lib/index.js:368` inject=['systemPrompt']，`:458-465` 先清 persona 段名，`:499` 推 sister-persona（order 0），`:501-502` BMPT 段（order 1），`:514-535` 包 systemPrompt.assemble。`lib/persona.js:25-109` 九段注入文本（PERSONA_RULES/MODE_SYNERGY/CHAIN_RULES/NAME_COLOR_RULES/MAID_PERSONA/SCENE_ENGINEERING/TUI_ROLE_ASSIGNMENT/VOICE_LAYER/MIN_PERSONA）。`lib/naming.js` 按 pane 定职分/名号/色。

### 人设

- AB 的 DB personas：`personas` 表三行——烟青（system_prompt 3810B，begin_dialogs 316B）、烟青-群聊（3484B，无 begin_dialogs）、default；两行 updated_at 均为 2026-11-01 04:21:45。两条烟青的差异只在【亲密】/【情爱档】段：私聊版整段、群聊版压成「亲密的事私下说，群里不接」。
- DSH 的 sister persona：文本真源 `docs/sisters-persona.md`（48.9KB，13 个二级节：女仆人设/精简档/共通原则/模式协同/甲组细则全本/工程纪律/职分判定/链路纪律/对话语气层/名号色层/同步说明/场景差分/变更记录）；`persona.js` 是其运行时副本（109 行，九段导出）。

## 二、结构

- 分层：AB 侧是「插件壳（main.py 注册钩子）→ 职责类（Hygiene/Inject/MsgMerge/OutputGuard/ChatArchive/CacheProbe/ToolGuard、memory 的 select/extract/store、pulse 的 compose/engine/beat/tick）→ 纯函数与常量（abshared、core_const、memory_const、pulse_* 常量/表/池）」。DSH 侧是「插件入口（index.js/assemble.js 的 apply）→ 工具面/链路/台账（toolface/call-gate/chain/ledger）→ 纯函数（tool-spec、scopes、text-blocks 文本、persona 常量）」。
- 调用链：AB 一条消息依次经过 `event_message_type`（on_msg/archive_in）→ 6 个 `on_llm_request`（core 0→-10→-20→memory -30→pulse -40，tools 0 与 core 0 同序靠加载）→ LLM → 5 个 `on_llm_response` → 2 个 `on_decorating_result` → 发送。DSH 一回合经过 `systemPrompt.assemble`：maid 包装（hint/head-check/chain -8）＋ sister 包装（sister-persona 0、BMPT 1）＋ maid 的 solo 1/division 2，再进模型与工具。
- 入口与纯函数：入口＝AB 的 `main.py` 钩子、DSH 的 `apply/inject`、`maid-flow` 的 CLI；纯函数＝abshared 的 sha12/push_system/push_turn/purge_marks/bigrams/swallow/reply_guard、`scopes.mjs`、`text-blocks` 文本、`persona` 常量、pulse 的表/池。
- 状态机：
  - pulse：状态在 `pulse.db`（drives 五条、over 档、tier、last_tick、step_pending、combo_n、recent_topics）。一拍＝`pulse_beat.py:191 _beat` → `:203 _beat_impl`：读状态→tick 演化→仲裁动作→闸（夜间/口味/超限/配额）→`pulse_compose._send`→写回；未回复的拍由 `:278 _beat_penalize_ignored` 记欠账。
  - maid-flow：任务状态 `pending→in_review→approved|changes_requested→(回 in_review)`（`store.mjs:5/8`）；open 建记录（`:42`，必须有 reviewer），review 追加裁决（`:56`，退回要带行号），status 读。
  - maid 分工：solo/duo/team 三档，落 `state/division.json`，`index.js:204` 注入分工段；sister 预设：`readAgentPreset` 读会话预设，BMPT 时追加 BMPT 段（`index.js:501`）。
- 数据面：AB 的 conversations（归档库）、memory.md、persona_detail.json、pulse.db、data_v4.db 的 personas；DSH 的 `~/.dsh/flow/`（任务流）、state/division.json、profiles 的 cordis.yml。

## 三、作用

- AB 侧：core 管「上下文卫生＋口径注入＋输出规范＋归档＋合并＋缓存观测＋工具护栏」；memory 管「长期记忆的选、注、抽、写」；pulse 管「主动消息与情绪拍」；tools 管「搜索/撤回/文件/读回」。
- DSH 侧：maid 管「链路纪律、分工、台账、工具面、叫格」；maid-flow 管「任务流与提交闸」；sister 管「女仆人设、名号、systemPrompt 装配」。
- 可替换性：core 的七个块是独立 mixin，单块可摘；memory 的 MemoryPack 是接口，pulse 只认接口（`pulse_memory.py:5` 不 import astr-memory）；pulse 的 compose/beat 可分别改；DSH 的 maid/sister 各自包一次 assemble，段文本与逻辑分离（text-blocks/persona.js 是文本，index/assemble 是装配）。
- 耦合：abshared 四副本同源（sha16 均为 3c629644cfcbd3ca），只有 mempack 走 `sys.modules[abshared_mempack]` 跨插件；sister 的 persona 硬 import maid 的 text-blocks（`persona.js:58`）；两条人设真源各写各的；maid 与 sister 都包 `systemPrompt.assemble`，靠段 order 拼序。

## 四、组成

- 件清单：AB 四插件 55 件（测绘-AB.md），DSH 十插件 42 件（测绘-DSH.md）；本分册细写链路与人设相关的 core 11 件、memory 8 件、pulse 20 件、tools 8 件、maid 的 assemble/index/chain/text-blocks/toolface/call-gate/ledger、maid-flow 的 store/cli/scopes/precommit/commitmsg、sister 的 index/persona/naming。
- 装配顺序：AB 四个插件按目录加载，钩子内按 -priority 排；DSH 的 cordis/profile 按插件加载，maid 与 sister 各包一次 assemble，段按 order 排（-8→0→1→2）。
- 职责边界：AB 侧 core 不写 memory.md、memory 不读 pulse.db、pulse 不 import memory 代码（只认 MemoryPack）；DSH 侧 maid 不改人设（`assemble.js:11` 明写人设注入归 sister），sister 不管工具与台账。

## 五、实现

- 注入原语（`abshared.py:36/53/78`）：push_system 往 `req.system_prompt` 末尾追加带标记块（幂等，cap 可截断），push_turn 往当轮消息尾插（保前缀缓存），purge_marks 只清 role=system 且带指定前缀的副本（`:9` 踩过：早期子串匹配误删真消息，已收紧）。
- 记忆注入（`memory_select.py:195-238`）：先 purge 历史 MEM_MARK → 短消息/无关键词早退 → 群聊默认不注入 → `_pick_memo_block` 窗口内固定同组 → push_turn；MemoryPack 侧 `memory_pack.py:17` 种子走同一选择器、`:30` 近况读 memory.md、`:47` 写入复用 `_put/_save`。
- 历史清洗（`core_hygiene.py:509`）：按 `_strip_inject_tails`/`_strip_user_blocks`/`_strip_assistant_think`/`_strip_old_tool_outputs` 逐类剥；`:234 _budget_check` 量四段（1800 字总预算）；`:476` 后台每 1200 秒扫库回收。
- 输出规范（`core_guard.py:206 fix_punct`、`:238 normalize`）：半角标点/全角斜杠/Markdown 尾巴/问句/密文打码；`:62 _is_dup_send` 同回合双通道去重；`:370 polish_response` 落 response，`:403 guard` 落最终 chain。
- 主动拍（`pulse_beat.py:203 _beat_impl`）：drives 演化→仲裁→闸（`:365` 夜间、`:409` 口味、`:438` 超限、`:493` 允许）→`pulse_compose.py:850 _send`（配额/间隔/归档）；`:688 _compose` 拼 prompt 时 `:147 _memory_seed` 只从 MemoryPack 取。
- DSH 段装配（`assemble.js:107-120`、`index.js:196-204`、`sister index.js:483-504`）：maid 的 hint/head-check/chain 用 `config.hintOrder ?? -8`；sister 先 splices 掉 persona/sister-persona/deployment:persona-prefix|suffix/BMPT，再 push 自己的 sister-persona（order 0）与 BMPT（order 1）；两个插件都包 `systemPrompt.assemble`，一个包一个。
- 人设文本（`text-blocks.js:34-39`、`persona.js:25-109`）：maid 的 CHAIN_HEAD 是完整链路纪律；sister 的 CHAIN_RULES 只留 `CHAIN_POINTER_LINE` 指针（`persona.js:58` 从 maid 的 text-blocks 硬 import）；MAID_PERSONA 与 docs 的「女仆人设」同源，persona.js 是运行时副本。
- 任务流（`store.mjs:42-90`）：open 要求 reviewer（写的人不许自审），review 追加 `<task>.reviews.jsonl`，退回必须带「文件:行号」；`scopes.mjs` 归一作用域，`precommit.mjs` 比对暂存件与作用域。

## 重点

### 一条消息从入站到出站（AB）

1. 入站：AstrBot 事件进 `core/main.py:66 on_msg`，`core_merge.py:143` 判断同会话连发（窗口内并入前缀，记 `set_extra("abmerge_pre")`）；`core/main.py:87 archive_in` 把文本/图片写进归档库（`:240` 同 msg_id 写 receipt）。
2. 装配：`core/main.py:41 inject_chain` 依次 `inject_rules_tail`（RULES_CORE → push_system）、`hygiene`（洗历史、钉人设、量预算）、`inject_detail`（世界书卡）、`MsgMerge.inject`（并合前缀）；`:110 inject_cond` 命中 COND_TRIGGERS 才追加条件段；`:106 cache_probe` 只读记账；`memory/main.py:130` 注入记忆块（push_turn）；`pulse/main.py:193` 注入【此刻】（push_turn）；`tools/main.py:92` 群聊摘 future_task。
3. 模型调用。
4. 响应：`core/main.py:57` 记 usage；`:74 empty_reply_fallback` 从 reasoning 捞正文；`:79 polish_response` 规范化；`memory/main.py:83` 每 6 轮抽事实；`pulse/main.py:334` 场景整形（必要时重写一次）。
5. 发出：`core/main.py:83 guard` 改最终文本并查重；`:91 archive_out` 落归档；框架发送。
6. 主动消息不走上述入口：`pulse_beat.py:191` 每拍 → `pulse_compose.py:850 _send` → `pulse_archive.py` 直发归档（不经 core 的 on_decorating_result）。

### 两条人设真源

- AB 的 DB personas：`personas` 表；烟青 3810B（私聊，含【名字】【样子】【亲密】全段、【情爱档】、316B 的 begin_dialogs）、烟青-群聊 3484B（【亲密】压成一句，无【情爱档】，无 begin_dialogs）、default；两条 updated_at 同为 2026-11-01 04:21:45。
- DSH 的 sister：`docs/sisters-persona.md` 48.9KB 为文本真源；`persona.js` 109 行为运行时副本，九段：PERSONA_RULES（18 条甲组）、MODE_SYNERGY（2 条）、CHAIN_RULES（指针）、NAME_COLOR_RULES（4 条）、MAID_PERSONA（10 条）、SCENE_ENGINEERING（3 条）、TUI_ROLE_ASSIGNMENT（1 条）、VOICE_LAYER（8 条）、MIN_PERSONA（2 条）。
- 差异：AB 是「烟青这个人」——名字、样子、私聊/群聊差分、亲密档、示例对话；DSH 是「女仆这个职分」——链路三层、分工、名号色、场景、语气、最小人设；重合在「称大人/自称我/公开场称您」与「硬边界三条」；DSH 另有「遇事」「格式」「推理」，AB 另有名字/样子/私密差分/亲密段/示例对话；长度 3810/3484 vs 48.9KB 文档（注入只用其中数段）。两边各自更新，无交叉校验。

### DSH 一个回合：maid 与 sister 各注入什么、按什么顺序

- maid：`inject=['systemPrompt','tools']`（`assemble.js:102`）。TUI 档由 `assemble.js:113/120/293` 挂 hint（order -8）、head-check（order -8，仅 pane0）、chain（order -8）；桌面档由 `index.js:196/204` 挂 solo（order 1）与 division（order 2）。hint 里含停手线、零提问、禁子代理、工具顺序；chain 按 pane 职分给 CHAIN_HEAD/ASSISTANT/MAID/SUPPORT。
- sister：`inject=['systemPrompt']`（`index.js:368`）。`syncSisterSections`（`:483-504`）先从 assembly.sections 里删 persona/sister-persona/deployment:persona-prefix|suffix/BMPT，再 push sister-persona（order 0）；会话预设是 BMPT 时再 push BMPT 段（order 1）。
- 合并后段序：maid 的 -8 三段 → sister-persona 0 → BMPT 1 与 maid solo 1 同序（按装配先后）→ maid division 2。两个插件都包 `systemPrompt.assemble`（maid `assemble.js:131-157`、sister `index.js:514-535`），包套顺序由插件加载序决定。

## 复跑

- AB 钩子：`grep -n "on_llm_request\|on_llm_response\|on_decorating_result" C:/Users/LANE/.astrbot/data/plugins/*/main.py`
- AB 注入原语：`sed -n '36,90p' C:/Users/LANE/.astrbot/data/plugins/astr-memory/abshared.py`
- 记忆注入：`sed -n '195,240p' C:/Users/LANE/.astrbot/data/plugins/astr-memory/memory_select.py`
- 人设 DB：见 Cache/dsh-scratch/audit-20261102/m5/query_personas.py 与 diff_personas.py（sqlite 只读）
- DSH 段序：`grep -n "systemPrompt.section\|sections.push\|inject = " E:/Dev/DSH-Plugins/maid-agent-team-dsh/lib/*.js E:/Dev/DSH-Plugins/sister-mode-dsh/lib/index.js`
- 任务流状态机：`sed -n '1,20p' E:/Dev/DSH-Plugins/maid-flow-dsh/lib/store.mjs`


---

# 卷二 · 问题清单（五份＋证据附录）

## 问题-pulse（14 条）

> 原本：问题-pulse.md（43 行，逐字收录）

# 问题-pulse｜astr-pulse 21 件深查

> 只读深查（2026-11-02），口径：21 件 9147 行；证据脚本在 `E:/Dev/Cache/dsh-scratch/audit-20261102/m1/`，脚本只读插件。

## 一、六列表

| id | 位置（文件:行号） | 严重度 | 证据（可复跑） | 修法 | 与其他件的关联 |
| --- | --- | --- | --- | --- | --- |
| P-01 | pulse_engine.py:204 起 EngineMixin；pulse_beat.py:183 起 BeatMixin | 高 | 复跑 A1：engine 32 个方法中 21 个被 pulse_beat 调用（_beat_dt_hours:205、_overdrive:793、_boot_notice:802 属拍内逻辑） | 把拍内方法搬进 BeatMixin，engine 只留情绪演化；加一行 lint「engine 不许新增 beat 时方法」 | 拍循环住两处，改一处置漏另一处；05-159 判据锚在 engine:213，搬移须同步判据 |
| P-02 | pulse_text_guards.py:140、:195（legacy 两份）；pulse_text_guards.py:123 _rank_score 引用 :172 的函数内局部 _expr_rank | 高 | 复跑 B1：`tg._over_hits(drives)` 四例全抛 `NameError: name '_expr_rank' is not defined`；legacy `_resolve_overdrive` 同因不可用 | 删掉两份 legacy（真源＝arbiter 表版），或把 `_expr_rank` 提到模块级；pulse_text:84/86 的再导出改指 arbiter | pulse_text:75-91 仍在再导出这两个名字；beat/engine 的第一次 import 就取它们（见 P-03）；与 02-020「导出面≠实际来源」同型 |
| P-03 | pulse_beat.py:99-116 与 :119-131；pulse_engine.py:99-116 与 :119-131 | 高 | 复跑 C1：同文件两次 import 同名 3 个符号（_over_hits/_resolve_overdrive/_tier_by_state），后者覆盖前者 | 删掉 pulse_text 那一组 import，只留 pulse_arbiter；spec 加断言「同名符号只许一处来源」 | 与 P-02 同根：改 pulse_text 里的实现完全不生效，维护者会以为改的是活码 |
| P-04 | pulse_engine.py:793-800（_overdrive）｜pulse_arbiter.py:256-257（resolve_table 带 stage/group） | 高 | 复跑 D1：生档下 9 个键的临界值出现「无 stage 命中、有 stage 不命中」，如 attachment=64.96（need 64.86→74.589） | _overdrive 改传 st 的 stage/hour/group，或直接改调 resolve_table 的 hits | pulse_beat.py:379/382/526 用 _overdrive 做门，同拍另一处用 resolve_table ⇒ 一拍两把尺 |
| P-05 | pulse_engine.py:212-213（兜底 5 秒）｜pulse_tick.py:551（默认 5 分钟） | 高 | 复跑 E1：`5/3600=0.001389h` 与 `5*60/3600=0.08333h` 差 60 倍，同是「无 last_tick/首拍」场景 | 两处统一到 TICK_BASE_SECONDS/3600（或都按 5 秒），并在 pulse_rules 出常量 BASE_DT_HOURS | 05-159（dt 上限 2.0）判据直接吃这个口径；pulse_rules.py:22-28 是唯一真源 |
| P-06 | pulse_compose.py:134 起 ComposeMixin（27 方法/1097 行）；_gen_sync:292（约 207 行）、_send:850（171 行） | 中 | 复跑 A2：compose 29 处 except，21 处不落日志；方法名横跨生成/查重/场景体/发送/夜话 | 拆 generate / guard / deliver 三件；先拆 _send（它已同时管 napcat、记账、守卫） | abshared.napcat_send 与 _send_via_napcat 两条发送路并存；pulse_text_guards._check_mix 在生成与发送两处都调 |
| P-07 | main.py:208、:253（静默）｜pulse_engine.py:315/517/525/646/676/690/718/736/777 | 中 | 复跑 F1：全插件 125 处 except＝31 处只留注释、38 处记日志、56 处有分支处理 | 注入与落库类改 exc() 记一条；comment-only 保留但统一加原因码，lint 拦新增 | 02-020（_is_warm 无读数）就是静默降级导致无读数；pulse_store 34 处 except 同型 |
| P-08 | pulse_store.py:148 _init_db_raw（133 行）｜全件 34 处 except | 中 | 复跑 A3：建库与迁移同函数，35 个 try 挤在 676 行里 | 按迁移步拆 _migrate_vN，每步一条判据；失败必须抛一次总和 | 与 04-084（cache 落库读数）同库面；pulse_archive.py:106/115 两处静默写盘 |
| P-09 | main.py:194 inject_mood（140 行）、:410 _on_msg（90 行）、:114 check_state（79 行） | 中 | 复跑 A3：三方法合计 309 行，占 main.py 565 行的 55% | 注入按「取状态／拼段／写盘」拆三段；_on_msg 的回复分支外移 | AstrPulse 同时继承 4 个 Mixin，main 只该做装配 |
| P-10 | pulse_pools.py（964 行，2 个 def，92 条顶层赋值） | 中 | 复跑 G1：字符串字面量行占大头，代码面只有 2 个函数 | 迁到 pools/*.json 或数据包，加载期验 schema；改文案不再产生代码 diff | pulse_pools_scene.py（166 行）同类；spec/check-banned.py 依赖词表结构 |
| P-11 | pulse_watch.py:27（自带 datetime.now）｜pulse_text.py:247（真时钟） | 中 | 复跑 H1：_now 共 4 份——text:247 实现、arbiter:110 与 tick:105 运行期转发、watch:27 自带 | watch 也转发 text._now；否则显式标注「仅真机、sim 不覆盖」 | sim.py:101-102 只换 pulse_text/pulse_engine 两处 ⇒ watch 读数不可复现 |
| P-12 | spec/sim.py:330（over_hits_table 不传 stage/hour）、:342（resolve_table 传 {}） | 中 | 复跑 D1 同源：stage=None 走恒等，线上按 stage/hour 折算；sim「超限命中」与线上不同尺 | sim 加 --stage/--hour，默认再跑一遍生档对照 | 与 P-04 同一根；04-074 群聊对照只开了 group 一个乘子 |
| P-13 | pulse_watch.py:41（硬编码 NapCat 日志绝对路径含 QQ 号） | 低 | 复跑 H1：默认路径写死，换号/多实例时静默跳过（:40 注释自认） | 改「环境变量＞配置＞默认」，未命中时记一条 info | 与 AB 侧配置（main.py 一带）耦合；属人设无关的环境面 |
| P-14 | pulse_rules.py:24（TICK_BASE_SECONDS=300）｜pulse_rules.py:34（SNAPSHOT_SECONDS=300） | 低 | 复跑 E1：两个 300 语义不同（一拍基准 vs 快照间隔），都经 pulse_const:160-162 再导出 | 快照常量改名 SNAPSHOT_EVERY_S，const 只导一次 | pulse_store.py:490 用 SNAPSHOT_SECONDS 判快照；与 P-05 的 dt 口径同族 |

## 二、复跑脚本（都在 m1/ 下，只读）

- A1 结构统计：`E:/Dev/Python/Python314/python.exe -X utf8 E:/Dev/Cache/dsh-scratch/audit-20261102/m1/struct.py`（行数/def/except/noqa/重名）
- A2 方法归属：`…/m1/refs3.py`（engine 方法被谁调用、compose except 分类）
- A3 长函数与规模：`…/m1/fn2.py`（按缩进判界的函数长度）
- B1 两版实现对照：`…/m1/compare.py` → `…/m1/compare.json`（NameError 原文）
- C1 双 import 现场：`…/m1/refs.py`（同名 import 行号）
- D1 生档口径差：`…/m1/stage_gap.py` → `…/m1/stage_gap.json`（9 键临界值）
- E1 时间换算：`…/m1/units.py`（常量出现处）；算术见 P-05
- F1 吞没面：`…/m1/ev.py` → `…/m1/evidence.json`（125 处 except 三类划分、_now 四份）
- G1 数据面：`…/m1/ev.py` 的 pools 段（964 行/92 赋值/2 def）
- H1 watch 时钟与路径：`…/m1/ev.py` now_defs 段 + pulse_watch.py:27/41

## 三、结论（与谁相关）

五条高的问题串成一条链：`pulse_beat` 与 `pulse_engine` 把拍内逻辑分住两处（P-01），导致同一拍出现两把尺（P-04）；
而「哪把尺是活的」又被双重 import 掩盖（P-03），legacy 那份早已 NameError（P-02）；
时间基准两处兜底差 60 倍（P-05），使 sim 与线上在首拍、长停机后读数分叉，sim 自己又少传 stage/hour（P-12）。
中低七条集中在「吞没面」与「数据面住代码里」：compose 的 21 处不落日志 except、main 三巨型方法、pools 964 行数据、watch 自带时钟与写死路径。
本条清单与 02-020、04-084、05-159、04-074 四条既有判据直接相关，修任何一条都要同步那边读数。

## 问题-core-memory-tools（11 条）

> 原本：问题-core-memory-tools.md（34 行，逐字收录）

# 问题清单 · astr-core / astr-memory / astr-tools

> 口径：2026-11-02 只读审计；每条带文件:行号与可复跑证据；「关联」写与哪些件/插件相关。
> 范围：astr-core 11 件、astr-memory 8 件、astr-tools 15 件（测绘-AB.md 同口径）。

## 一、问题清单

| id | 位置（文件:行号） | 严重度 | 证据（可复跑） | 修法 | 与其他件的关联 |
| --- | --- | --- | --- | --- | --- |
| Q-01 | `astr-tools/tools_napcat.py:344-373` | 高 | `grep -n "_ctx(event)" astr-tools/tools_napcat.py` 只回 93、415（均撤回/删单条支路）；send_msg/send_group_msg/send_private_msg 分支无会话归属比对，群号/用户号全取自 params | 发送类也取 `_ctx(event)`：群发目标必须等于当前群，私聊目标必须等于当前私聊，否则拒并 warn | 与 S8 私域词表（:363-373）、S10 发图（:374-382）、S11 撤回（tools_recall.py）、pulse 的 napcat_send 同属出口面 |
| Q-02 | `astr-tools/main.py:203`；`astr-tools/scene_probe.py:133、136、182` | 中 | `grep -n "open(" astr-tools/scene_probe.py` 回 136；`_write_card` 在 133，调用 182；主件 docstring 写「只读判定；不写库」 | 改口径为「写 data/scene-probe/scorecard」，或改成只回不落盘 | 与 tools_probe 的读库面、data 目录权限面相关 |
| Q-03 | `astr-memory/main.py:76-81`；`astr-memory/abshared.py:382-402` | 中高 | `grep -rn "clear_memory_pack" astr-memory astr-pulse --include=*.py` 只回定义（abshared.py:400），0 调用；memory main 无 terminate/unload | 卸插件时调 `clear_memory_pack()`，pulse 侧同时 reset `_PACK` | 与 Q-04/Q-05 同一注册表；pulse_memory.py 依赖它 |
| Q-04 | `astr-pulse/pulse_memory.py:13、31-35` | 中 | `grep -n "_TRIED" astr-pulse/pulse_memory.py` 回 13/31/33/35；首次 bind 后永久置 True | 注册表带版本/对象身份，pulse 每次比对；或 memory 注册时回调 pulse 重置 | 与 Q-03 联动：memory 热重载后 pulse 仍拿旧闭包 |
| Q-05 | `astr-memory/abshared.py:359-363` | 中 | `grep -n "abshared_mempack" astr-memory/abshared.py` 回 363；进程级 sys.modules 单格，无 owner/version | 注册表加 owner+version，取用时校验；或改为显式注入 | 四份 abshared 同源件（core/memory/pulse/tools）共用该格 |
| Q-06 | `astr-core/main.py:99、106-112`；`astr-pulse/main.py:191-193` | 中 | `grep -n "priority=-40" astr-pulse/main.py` 回 193；`grep -n "priority=-10" astr-core/main.py` 回 110；注释称 cond 落在 pulse 之后，实际 -10 先于 -40 | 改注释，或把 cond 调到 -50 并复核 cache_probe(-20) 顺序 | 与 pulse 的【此刻】块、core 的规则/场景块同属 system 注入面 |
| Q-07 | `astr-core/main.py:57、74、79` | 低中 | `grep -n "on_llm_response" astr-core/main.py` 回 57/74/79；三个同 priority 处理器靠注册序，注释要求 empty_reply 先于 polish | 合并成一个 handler 或显式 priority | 与 OutputGuard 出口闸、CacheProbe 记账相关 |
| Q-08 | `astr-core/main.py:83-93` | 低 | `grep -n "on_decorating_result" astr-core/main.py` 回 83、91；guard 先注册、archive_out 后注册 | 归档存守卫前原文快照，或调换并写明取舍 | 与 OutputGuard.polish、ChatArchive.archive_out 相关 |
| Q-09 | `astr-core/core_const.py:223-225`；`astr-tools/tools_paths.py:12-14` | 中 | `grep -n "AB_DATA_ROOT" astr-core/core_const.py astr-tools/tools_paths.py`；两处各自算数据根/库/日志路径 | 单一真源（tools_paths 或 config），core 引用之 | 与 pulse 的 DB_PATH、core 的 _DB_PATH 同属路径真源 |
| Q-10 | `astr-core/core_const.py:223-225、437`；`astr-tools/tools_const.py:116`；`astr-tools/scene_probe.py:60` | 低 | `python -X utf8 E:/Dev/Cache/dsh-scratch/20261101-总账施工/C/p2-unused.py`：core 4 个 AB_* 0 引用；tools STATE_NUM_PATTERN 0 引用（gates:73 自建 STATE_NUM_RE）；ALLOWED_SELF_REF 仅作字符串标签（scene_probe:212） | 删或真用；STATE_NUM_PATTERN 与 STATE_NUM_RE 二选一 | 与 Q-09 同一路径真源问题；与 tools_gates 正则面相关 |
| Q-11 | `astr-tools/main.py:42、57、102、123、143、172、181、196` | 低 | `grep -c "@filter.llm_tool" astr-tools/main.py` = 8；第 9 个「future_task」是 on_llm_request（:92），不是 llm_tool | 修测绘口径为 8 个 llm_tool＋1 个裁剪钩子 | 与 P4 的 8 插件工具面统计口径相关 |

## 二、必查四项结论

1. **core 钩子**：`on_llm_request` 共三条——inject_chain(0) 依次跑规则尾/清洗/场景卡/前后合并（main.py:41-47），inject_cond(-10) 只在触发词命中时注入条件段（:110-112），cache_probe(-20) 只观测（:106-108）；`on_decorating_result` 两条——guard 改写（:83-85）、archive_out 归档（:91-93）。注入面与 pulse 有重叠：core 的【场景设定】只给私聊（core_inject.py:132-150），pulse 的【此刻】也只给私聊（pulse/main.py:203-210），两块都进 system，且 pulse 排最后，见 Q-06。
2. **memory 与 pulse 共用 abshared**：3 处 import 是 memory_pack（注册）、memory_select（push_turn/sha12/purge_marks）、memory_store（bigrams）；共享面是 sha12/push_system/purge_marks/bigrams＋记忆包注册表。依赖方向是 memory 注册、pulse 取用（pulse_memory.py:38），反向不 import。风险见 Q-03/04/05。
3. **tools 工具面与权限**：实际 8 个 llm_tool；可发消息的是 onebot_action（send_* 白名单，S8 只滤群正文）与 recall_messages（S11 会话/窗口/dry-run）；可落盘的是 scene_probe（scorecard，见 Q-02）；只读的是 find_files（Everything）、session_tail/event_probe（归档库）、web_search/web_fetch（外网）。跨会话发送无归属判据是最大口子（Q-01）。
4. **死代码/死常量**：见 Q-10 的 AST 扫描；另有 memory main 无卸载钩子（Q-03）、pulse 单次 bind（Q-04）。

## 三、复跑入口

- 常量扫描：`python -X utf8 E:/Dev/Cache/dsh-scratch/20261101-总账施工/C/p2-unused.py`
- 工具计数：`grep -c "@filter.llm_tool" C:/Users/LANE/.astrbot/data/plugins/astr-tools/main.py`
- 会话归属：`grep -n "_ctx(event)" C:/Users/LANE/.astrbot/data/plugins/astr-tools/tools_napcat.py`
- 注册表清理：`grep -rn "clear_memory_pack" C:/Users/LANE/.astrbot/data/plugins/astr-memory C:/Users/LANE/.astrbot/data/plugins/astr-pulse --include=*.py`

## 问题-女仆组（15 条）

> 原本：问题-女仆组.md（37 行，逐字收录）

# P3 · 女仆组深查（maid-agent-team-dsh 20 件／sister-mode-dsh 3 件）

> 只读：未改任何插件代码、未重启 AB、未动台账原文；所有读数均可复跑
> 取证时刻 2026-11-02 01:2x；插件根 E:/Dev/DSH-Plugins

## 口径

- 行数按 wc -l；注释占比按「// 与 /* */ 行 ÷（代码行＋注释行）」
- 每条问题六列；关联列写「与谁相关」，不孤立看待
- 复跑命令统一在 `E:/Dev/DSH-Plugins/maid-agent-team-dsh` 下执行

## 问题清单

| id | 位置（文件:行号） | 严重度 | 证据（可复跑） | 修法 | 与其他件的关联 |
| --- | --- | --- | --- | --- | --- |
| Q01 | maid-agent-team-dsh/lib/chain.js:35-38 | 高 | `node E:/Dev/Cache/dsh-scratch/audit-20261102/m3/chain-probe.mjs` → empty -> head? **true**；空串被 Number('')===0 归成 pane0 | 与 effortTargetOf(:52-57)/roleOfPane(:86-90) 同法先挡空串：`if (String(paneEnv ?? '').trim() === '') return CHAIN_ASSISTANT` 或返回最严 MAID | sister-mode-dsh/lib/index.js 也按 pane 判职分；空 pane 在桌面/BMPT 常态 ⇒ 两插件同源风险 |
| Q02 | maid-agent-team-dsh/lib/call-gate.js:26、:137 | 高 | `grep -n "IS_TUI" lib/call-gate.js`：死闸与收口门禁都在 `if (IS_TUI)` 内；桌面档 IS_TUI=false（index.js:108 HOST==='tui'）⇒ P7/P8/P9/P11 与叫格死闸整段不跑 | 把「拦」类规则从 IS_TUI 解耦：死闸按 hatchGate 状态判、收口门禁按「是否 maid_report」判，与档位无关 | index.js:191 只在 TUI 跑 legacy.apply；tool-strip.js:77 注释自认「桌面档禁子代理只是纸面」 |
| Q03 | maid-agent-team-dsh/lib/call-gate.js:58-59 | 高 | `sed -n '58,59p' lib/call-gate.js`：命令闸只在 `cmd = args.command\|\|args.cmd\|\|args.script` 且工具名命中 /pwsh\|bash\|shell\|exec\|terminal/i 时跑；ops_run_background／run_code 不命中 | 改为「凡 args 里出现 command/script/argv 就评估」，或按工具名白名单外置到 procedure-gates | P1/P2 曾实际造损失（:50 注释）；与 tool-strip.js 的禁子代理面同属「桌面不挂」 |
| Q04 | maid-agent-team-dsh/lib/call-gate.js:13、:54、:86 | 中 | `grep -n "TOUCHED_PATH" lib/call-gate.js` → 模块级单变量；并发工具调用时后写覆盖 | 改为 AsyncLocalStorage 或按 exec 对象携带状态 | 与 anchors.buildTouchRecord 落台账耦合：路径错 ⇒ ledger jsonl 记错件 |
| Q05 | maid-agent-team-dsh/lib/call-gate.js:84 | 中 | `sed -n '83,89p' lib/call-gate.js`：只在 `file_path\|path\|filePath` 且工具名命中 edit/write/replace/apply/create 时算锚；bash/脚本写盘不落痕 | 补一条「命令类工具按 extractAnchoredPaths 反推目标件」的留痕路径 | modules/anchors.js:78-95 写 ledger-*.jsonl；ledger-core.js 只读 .md 表 ⇒ 两账不相通 |
| Q06 | maid-agent-team-dsh/lib/ledger-core.js:23、:49、:135-143 | 中 | `ls _logs/maid-agent-team-dsh/ledger/\|tail -5` → 回件台账-*.md 到 20261028；同目录 ledger-*.jsonl 停在 20261003–05，两套文件两套字段 | 定单一账：jsonl 为留痕原始流、md 为回件视图，md 由 jsonl 生成；或明确 md 只做回件线 | call-gate.js:259 写 jsonl；assemble.js maid_report 写 md；两边消费者不同 |
| Q07 | maid-agent-team-dsh/lib/ledger-core.js:42-55、:180-188 | 中 | `sed -n '42,55p;180,188p' lib/ledger-core.js`：formatLedgerRow 出 6 列，appendLedger 又往最后一格塞「实证=待核｜」 | 把「实证」列写进表头与 formatLedgerRow，别在 append 时动态改列数 | 与 Q06 同链；parseLedgerRow 按 \| 切分，列数漂移会错位 |
| Q08 | maid-agent-team-dsh/lib/chain.js:45、:124 | 低 | `grep -rn "EFFORT_PHASE" lib/\|grep -v 注释` → 只有声明与 setEffortPhase 写，零读点 | 删变量与 setter，或把阶段化接回 effortTargetOf 并补读点 | index.js:372 附近 registerToolFace；effort.js:1-95 档位面 |
| Q09 | maid-agent-team-dsh/lib/chain.js:106-119 | 中 | `node chain-probe` → paneLabelOf(6) = **[女仆]**；ROLE_LABELS 只有 长/助理/女仆1-4，无「支援N」 | ROLE_LABELS 补 支援1..N 与 女仆5；兜底前先日志告警一次 | hatch/roster 落「支援N」；sister 侧名号色层按「支援N」写，字头不由 maid 取 |
| Q10 | maid-agent-team-dsh/lib/index.js:191-193、:227、:239、:308 | 中 | `grep -n "import('./assemble.js')" lib/index.js` → 4 处动态 import；桌面档 legacy=skipped(solo)，assemble 615 行整件不执行 | 把 defineTool/registerMaidSkills 抽到独立小件，assemble 只做 TUI 装配；桌面不 import 615 行件 | index.js:374 载入行记 legacy=skipped(solo) 可作复跑口诀 |
| Q11 | maid-agent-team-dsh/lib/toolface.js:126-139 与 lib/assemble.js:308-392 | 中 | `sed -n '126,139p' lib/toolface.js`：靠 `if (!IS_TUI)` 防重名；TUI 由 assemble 注册、桌面由 toolface 挂同名 maid_probe | 工具定义单点化（一个注册表按档位过滤），别用 host 分支防重 | 与 Q10 同因：装配分叉在前，守卫只是补丁 |
| Q12 | maid-agent-team-dsh/lib/toolface.js 与 toolface-collab.js | 低 | `comm -12 <(grep -oE "maid_[a-z_]+" lib/toolface.js\|sort -u) <(grep -oE "maid_[a-z_]+" lib/toolface-collab.js\|sort -u)` → 交集 0；toolface 10 名／collab 8 名 | 无重名，不动；建议在判据件里固化这条交集为 0 的断言 | 与 Q11 相反：这两个文件之间没重复，重复在 toolface 与 assemble 之间 |
| Q13 | maid-agent-team-dsh/lib/ 全目录 | 低 | `py -3 -X utf8 E:/Dev/Cache/dsh-scratch/audit-20261102/m3/ratio.py` → 合计代码 3167／注释 1550＝**32.9%**；procedure-probe.js 54.7%、procedure-gates.js 48.7% | 注释里「历史踩坑」压成一行，长叙事迁 docs；procedure-probe 的注释比代码多一倍 | call-gate.js 里同类长注释亦占 96 行（index.js 27.5%） |
| Q14 | maid-agent-team-dsh/lib/text-blocks.js:14-16 与 sister-mode-dsh/lib/persona.js:35 | 低 | `grep -n "禁子代理" lib/text-blocks.js ../sister-mode-dsh/lib/persona.js` → 两处都有；text-blocks 注释自认「有意双注入」 | 保留双份但从同一常量生成，避免措辞漂移 | persona.js 的 CHAIN_RULES 已 import CHAIN_POINTER_LINE（:58）⇒ 指针面是单源，纪律面不是 |
| Q15 | sister-mode-dsh/lib/persona.js:93-94 与 scripts/verify-sister-persona.mjs:34-43 | 低 | `sed -n '34,43p' scripts/verify-sister-persona.mjs`：WANT 覆盖 core/min/common/mode/voice/namecolor/chain/scene 八段，**独缺 TUI_ROLE_ASSIGNMENT**（persona.js:93） | 把 TUI_ROLE_ASSIGNMENT 加进 WANT 与 docs 的 gate 标记；该脚本已挂 fixed-checks 的 sister:persona，补段即自动生效 | 与 Q14 同源；maid 侧 text-blocks 号称「静态正文只在本件定义」，两插件各有一套真源口径 |

## 结论摘要

- 桌面/BMPT 档，maid 侧只挂工具面（17 件）与 solo 段；**死闸、工序闸、收口门禁三条红线都在 IS_TUI 里**，纸面纪律（Q02）最该先修
- 链路判定有一处真 bug：空 pane 归成女仆长链规（Q01），与 chain.js 自己注释里点过的 Number('')===0 同坑
- 留痕面分叉：.jsonl 自动锚账与 .md 回件账两套，字段与落点都不同（Q05/Q06/Q07）
- 装配面分叉：assemble 615 行桌面整件不跑，toolface 靠 host 守卫补注册（Q10/Q11）；toolface 与 toolface-collab 之间反而干净（Q12）

## 问题-dsh其余（10 条）

> 原本：问题-dsh其余.md（33 行，逐字收录）

# DSH 其余八插件 · 问题清单

> 2026-11-02 01:5x 只读巡检；范围：dsh-guards(123)、dsh-inbox(396)、dsh-stream(49)、dsh-obs(40)、dsh-everything(367)、core-skills(340)、maid-flow(465)、liang-mode(497)。
> 未改任何插件、未重启、未动台账原文；桩测脚本在 `Cache/dsh-scratch/audit-20261102/m4/`。
> 六列：id｜位置（文件:行号）｜严重度｜证据（可复跑）｜修法｜与其他件的关联。

## 一、必查五问的答案

1. **guards 的拦截层**：挂在宿主 `tools/execute`（`dsh-guards/lib/index.js:109` 前置链；`components/text-guard.js:111` 另挂一条写后闸）。maid 的 `call-gate.js:20` 也挂同一事件 ⇒ 同一次工具调用要过**两套闸**，先后由 profile 装载序定（`cordis.yml` maid:1229 先于 guards:1332），两边各写各的日志，没有共享裁决。
2. **inbox 与 maid 信箱三件**：确是两套实现。inbox＝MCP over HTTP ＋ `_logs/dsh-inbox/sends.jsonl|replies.jsonl`（`inbox-store.js:23-25`）；peer＝文件信箱 `~/.dsh/mail/<收件人>/inbox/*.json`（`peer.js:14-17`）。peer 头注自述「桌面端进程内投递(dsh-inbox)在 rc.2 拿不到会话」——两套并存是补偿，不是分工。
3. **core-skills 与 maid 的 skills**：不是两套。maid 直接 `import { registerSkillsFrom } from '../../core-skills-dsh/lib/index.js'`（`assemble.js:40`），注册只此一个入口；core-skills 的 `SKILL_ROOTS` 把 maid 的 skills 目录纳入路由清单（`index.js:166-167`），现盘 10＋10＝20 件，与 `SKILL.md` 实件数一致。
4. **maid-flow 与任务板**：两套进度真源。flow 写 `~/.dsh/flow/<task>.json`＋`current.json`，自称「不动任务板(team_task_*)」（`store.mjs:2-6`）；现盘 `current.json` 指 `task-6`、状态 `in_review`（2026-11-01 16:17），而任务板 `task-6`（B3 · N-08 dsh-guards）已是 completed ⇒ 同一 id、两个状态。
5. **liang-mode**：在盘未装载。`E:/Dev/DSH-Plugins/liang-mode-dsh`（index.js 269＋client.js 228）在，两个 profile 的 `cordis.yml` 对 `liang-mode` 均 0 命中 ⇒ 497 行死码，且其 client 注入面永不生效。
6. **异常吞没／死配置**：见 G7（listen 死 try/catch）、G9（compactionTune 默认关且宿主无 compaction 服务）、G8（非 JSON 输出冒充满页）；guards 的 `emit` 空 catch 与 text-guard 的回滚清理属有意豁免，未计入问题。

## 二、问题清单

| id | 位置（文件:行号） | 严重度 | 证据（可复跑） | 修法 | 与其他件的关联 |
| --- | --- | --- | --- | --- | --- |
| G1 | dsh-guards/lib/index.js:105-108 | 高 | `node E:/Dev/Cache/dsh-scratch/audit-20261102/m4/guards-off.mjs` ⇒ `{"enabled":false,"hooks":0}`；配置里 textGuard.enabled=true 也没挂上 | 先把 textGuard.mount 提到早退之前，或链空时单独挂写后闸 | 写盘闸属规范体系 v1 H1/H4；与 maid call-gate 同钩子 |
| G2 | dsh-guards/lib/index.js:17-20；components/text-guard.js:111 | 中 | `grep -rn "tools/execute" E:/Dev/DSH-Plugins/dsh-guards` ⇒ 2 处 | 头注改成「前置链＋写后闸两条 handler」，别再说「只有一个 next() 调用点」 | 与 G1/G3 同源；影响对拦截顺序的判断 |
| G3 | dsh-guards/lib/index.js:109；maid-agent-team-dsh/lib/call-gate.js:20 | 中 | `grep -n "tools/execute" 两件`；`cordis.yml` 行序 maid:1229 < guards:1332 | 明确两闸先后与日志合并口径，或在 call-gate 里显式调用 guards 链 | 与 maid 台账/审计两套留痕；blocked 调用可能被一边记「已尝试」 |
| G4 | dsh-inbox/lib/inbox-store.js:23-25；maid-agent-team-dsh/lib/modules/peer.js:11-17 | 中 | `ls E:/Dev/DSH-Plugins/_logs/dsh-inbox` 与 `ls ~/.dsh/mail`；`sed -n 11,17p peer.js` | 二选一：inbox 标废弃或把 peer 迁到 inbox 的实时通道 | 与 AB/QQ 投递口（astr-tools）与 maid_peer_* 三件 |
| G5 | maid-flow-dsh/lib/store.mjs:2-6；~/.dsh/flow/current.json | 中 | `cat ~/.dsh/flow/current.json` ⇒ task-6；`cat ~/.dsh/flow/task-6.json` ⇒ in_review；任务板 task-6 completed | flow 与 board 收敛成一处，或建 id 映射并加一致性校验 | 与任务板 team_task_*、12-416 的 maid_flow 工具面 |
| G6 | liang-mode-dsh/（package.json、lib/index.js:1） | 中 | `grep -rn "liang-mode" C:/Users/LANE/.dsh/profiles` ⇒ 0 | 卸载或补进 profile bundles；若为实验件移出插件根 | 与 sister-mode 的双模式/人设有职责重叠 |
| G7 | dsh-inbox/lib/index.js:259-266 | 中 | `node -e "const s=require('http').createServer();try{s.listen(1,'300.300.300.300')}catch(e){console.log('caught')}console.log('no-sync-catch')"` ⇒ 只打 no-sync-catch | listen 后用 `server.on('error')` 置 enabled:false 并把失败回给调用方 | 与 AB 投递链；现盘 8799 若被占，插件仍自称就绪 |
| G8 | dsh-everything/lib/index.js:260-264、342-345 | 低 | `node -e "import('./lib/index.js').then(m=>console.log(m.renderRows('Error 8: IPC not found',20)))"` ⇒ count:-1；工具层把它报成 count=limit | count<0 时返回 ok:false，别把错误原文当命中 | 与 AB astr-tools/tools_files.py 同一 es.exe 两种写法 |
| G9 | dsh-obs/lib/index.js:34-37 | 低 | `grep -rn "provide('compaction')" E:/Dev/DSH-Plugins` ⇒ 0；`dsh_find compaction-tune.json` ⇒ 无 | 删组件或注明「本宿主永不生效」，别留可调开关 | 与宿主 compaction 服务、dsh-stream 的壳式组件 |
| G10 | dsh-everything/lib/index.js:43-44；astr-tools/tools_files.py:11,27 | 低 | 两处候选路径不同：DSH 认 C:\Program Files(x86)，AB 认 D:\Everything | 把 D:\Everything 加进 DSH 候选，或统一走环境变量 | 与 AB 侧检索工具；es 版本不一致时两边结果会差 |

## 三、结论

八件里 1 条高危（G1，写盘闸可被配置静默关掉）、5 条中、4 条低。最该先处理的是 G1 与 G5：前者让「写后验语法/回滚」在特定配置下失效，后者让同一 `task-6` 在两处显示不同状态。G4/G6 是「两套实现/死码」类，属治理问题，不影响当前运行。

## 问题-耦合与人设（12 条）

> 原本：问题-耦合与人设.md（29 行，逐字收录）

# 问题-耦合与人设（P5）

> 2026-11-02 01:2x；只读梳理，未改插件、未重启 AB、未动台账原文
> 范围：AB 侧 55 件 / 17147 行，DSH 侧 42 件 / 6049 行（测绘-AB.md、测绘-DSH.md）
> 每条六列；证据均为可复跑命令或只读查询

| id | 位置（文件:行号） | 严重度 | 证据（可复跑） | 修法 | 与其他件的关联 |
| --- | --- | --- | --- | --- | --- |
| C-01 | astr-core/main.py:100-102 | 中 | grep -n "priority=" C:/Users/LANE/.astrbot/data/plugins/astr-core/main.py | 改注释：-10 之后还有 memory(-30)、pulse(-40)，且后两者走 push_turn 进 prompt 不进 system | 与 memory/main.py:128-130、pulse/main.py:191-193 冲突；core 注释把 memory 记忆块、pulse 此刻块说成 0 优先级 |
| C-02 | astr-memory/memory_select.py:205,236；astr-pulse/main.py:330 | 中 | sed -n '195,240p' astr-memory/memory_select.py；sed -n '325,333p' astr-pulse/main.py | 声明 prompt 尾块顺序＝memory 先、pulse 后；给 pulse 块补 purge 口 | memory 只 purge 自己的 MEM_MARK，pulse 的【此刻】块无 purge 标记；pulse 的重复闸只查【此刻】 |
| C-03 | astr-pulse/main.py:334-344；astr-core/main.py:79-81 | 高 | grep -n "on_llm_response" astr-core/main.py astr-memory/main.py astr-pulse/main.py | 给 on_llm_response 加 priority，或把 scene_shape 挪到 polish 之前 | pulse 的场景改写跑在 core 的 polish 之后，可能把刚规范过的标点/句尾改回去；顺序靠插件加载序 |
| C-04 | astr-core/main.py:83-93；astr-pulse/pulse_archive.py:2 | 中 | sed -n '83,93p' astr-core/main.py；sed -n '1,10p' astr-pulse/pulse_archive.py | 明确 pulse 直发只走 pulse_archive，或 core 归档加一条 pulse 直发入口 | pulse 直发绕过 core 的 on_decorating_result；两条归档写同库同表，src 不同（core vs ab-pulse-direct） |
| C-05 | astr-memory/abshared.py:1,10,359-363；astr-pulse/pulse_memory.py:37-47；astr-pulse/pulse_compose.py:96-97 | 中 | sha256sum astr-core/abshared.py astr-memory/abshared.py astr-pulse/abshared.py astr-tools/abshared.py | 四副本生成时校验同源；注释写清只有 mempack 走 sys.modules 共享，其余函数各副本独立 | memory_pack.py:68,74-81 注册、pulse_memory.py:37 惰性取；四插件各一份 abshared，靠 sys.modules[abshared_mempack] 搭一格 |
| C-06 | astr-memory/memory_pack.py:65-84；astr-pulse/pulse_memory.py:61-88；astr-pulse/pulse_store.py:611-613 | 中 | sed -n '61,88p' astr-pulse/pulse_memory.py | memory 注册失败/缺插件时，pulse 的 seed/near 缺失要打一行 warn；write 已有 write_skip | memory_pack 注册失败只 warn；pulse 的 read 静默空，write 有日志；load 序 memory 先于 pulse |
| C-07 | sister-mode-dsh/lib/persona.js:58；maid-agent-team-dsh/lib/text-blocks.js:37 | 中 | grep -n "CHAIN_POINTER_LINE|text-blocks" sister-mode-dsh/lib/persona.js maid-agent-team-dsh/lib/*.js | 把 CHAIN_POINTER_LINE 挪 _shared 或双方各留一份；注释标明硬依赖 | sister 的 persona 硬 import maid 的 text-blocks；maid 5 件（text-blocks:14、index:182、assemble:11/290、chain:25/34、effort:21）是文本引用，非硬依赖 |
| C-08 | sister-mode-dsh/lib/persona.js:2,15；DB personas | 高 | 见 C:/Users/LANE/Documents/女仆团-工作区/事项总账/梳理/问题-耦合与人设-证据.md 的 personas 查询 | 明确 AB 的 DB 人设与 DSH 的 persona.js 同步口径，或把共用段抽一份 | DB 烟青 3810、烟青-群聊 3484（updated_at 2026-11-01 04:21:45）；DSH 真源 docs/sisters-persona.md 48.9KB；两侧各自更新，无交叉校验 |
| C-09 | maid-agent-team-dsh/lib/text-blocks.js:14-15；sister-mode-dsh/lib/persona.js:35 | 中 | grep -n "同文同义|双注入|格式自查" maid-agent-team-dsh/lib/text-blocks.js maid-agent-team-dsh/lib/index.js maid-agent-team-dsh/lib/modules/inject.js | 保留一处或写明双份的同步责任人 | maid 的 HINT 禁子代理/零提问与 sister persona 甲组同文；maid 九条与 sister 格式自查同义重复（index.js:182、modules/inject.js:22） |
| C-10 | maid-agent-team-dsh/lib/assemble.js:113,120,293；sister-mode-dsh/lib/index.js:499,502 | 中 | grep -n "systemPrompt.section|sections.push" maid-agent-team-dsh/lib/assemble.js maid-agent-team-dsh/lib/index.js sister-mode-dsh/lib/index.js | 段 order 建一张登记表；solo(1) 与 BMPT(1) 拉开或合并 | 两个插件各包一次 systemPrompt.assemble；段 order：maid hint/head-check/chain -8、sister-persona 0、BMPT 1、maid solo 1、maid-division 2 |
| C-11 | maid-agent-team-dsh/lib/index.js:176；lib/modules/inject.js:14 | 低 | sed -n '170,185p' maid-agent-team-dsh/lib/index.js；sed -n '10,25p' maid-agent-team-dsh/lib/modules/inject.js | 只留判据表一处，常驻段留指针 | 同一份纪律（INJECT_TEXT）两套注入：dispatch 判据 + systemPrompt 常驻段；与 sister 的格式自查又同义 |
| C-12 | astr-tools/main.py:92；astr-core/main.py:41 | 低 | grep -n "on_llm_request" astr-tools/main.py astr-core/main.py | 给 tools 的 gate_future_task 显式 priority | 同为 0 优先级，靠插件加载序；tools 摘 future_task 与 core 的 inject 链谁先无声明 |

## 说明

- C-01/C-02 是同一处块序的两面：core 注释说 -10 是末段，实际 memory(-30)、pulse(-40) 在其后，且后两者写 prompt 不写 system。
- C-03/C-04 是 AB 出口两条链：on_llm_response 的改写顺序、on_decorating_result 的归档分叉。
- C-05/C-06 是 abshared 的共享面：只有 mempack 跨进程格，其余函数四副本独立。
- C-07/C-08 是 DSH 人设的两处耦合：sister 硬依赖 maid 的 text-blocks；DSH 的 persona.js 与 AB 的 DB personas 各一份真源。
- C-09/C-10/C-11 是 DSH 注入面的重复与顺序：双注入、两个 assemble 包装、同纪律两套注入。
- C-12 是 AB 的 0 优先级并列。

## 问题-耦合与人设-证据（附录）

> 原本：问题-耦合与人设-证据.md（31 行，逐字收录）

# 问题-耦合与人设·证据（P5）

> 2026-11-02 01:2x；只读；复跑用绝对路径

## personas 查询

脚本：E:/Dev/Cache/dsh-scratch/audit-20261102/m5/query_personas.py
命令：E:/Dev/Python/Python314/python.exe -X utf8 E:/Dev/Cache/dsh-scratch/audit-20261102/m5/query_personas.py

结果：
- personas 三行：烟青 3810B（updated_at 2026-11-01 04:21:45）、default、烟青-群聊 3484B（同 updated_at）
- 烟青的 begin_dialogs 有 316B 示例对话；群聊 begin_dialogs 为 []
- 两行 system_prompt 开头相同：「你是烟青，头衔一个字「屿」。女仆团在 AB 聊天域的这一侧…」

## 关键读取

- C:/Users/LANE/.astrbot/data/plugins/astr-core/main.py:41,57,74,79,83,91,106,110
- C:/Users/LANE/.astrbot/data/plugins/astr-memory/main.py:128-130,83
- C:/Users/LANE/.astrbot/data/plugins/astr-pulse/main.py:191-193,330,334-344
- C:/Users/LANE/.astrbot/data/plugins/astr-tools/main.py:92
- E:/Dev/DSH-Plugins/sister-mode-dsh/lib/persona.js:2,15,58,63
- E:/Dev/DSH-Plugins/sister-mode-dsh/lib/index.js:368,458-465,499,502,514-535
- E:/Dev/DSH-Plugins/maid-agent-team-dsh/lib/text-blocks.js:14-15,22,34,37
- E:/Dev/DSH-Plugins/maid-agent-team-dsh/lib/assemble.js:102,113,120,131-157,293
- E:/Dev/DSH-Plugins/maid-agent-team-dsh/lib/index.js:176,182,196,204
- E:/Dev/DSH-Plugins/maid-agent-team-dsh/lib/modules/inject.js:14,22
- C:/Users/LANE/.astrbot/data/plugins/astr-pulse/pulse_archive.py:2

## 待补

- 人设重合度与冲突点逐段比对（docs/sisters-persona.md vs DB 烟青）未做逐字 diff，只做了开头/长度/更新时间的对照；要逐段需要另跑 diff。


---

# 卷三 · 交叉复查（四份）

## 复查-AB看女仆组

> 原本：复查-AB看女仆组.md（28 行，逐字收录）

# 复查-AB看女仆组｜X1 交叉复查结论

> 复查对象：`问题-女仆组.md` 的 Q01–Q15，覆盖 15/15；原清单一个字未改。
> 复查人＝AB 侧（本会话）；取证 2026-11-02；仓根 `E:/Dev/DSH-Plugins`，复核脚本在 `E:/Dev/Cache/dsh-scratch/audit-20261102/m1/x1-*.py`。

## 逐条结论（原 id｜判定｜依据｜理由）

Q01｜成立｜`chain.js:35-38`；实跑 `m3/chain-probe.mjs` → `empty -> head? true`｜`Number('')===0` 落进 `p===0` 分支，空 pane 确实归女仆长。
Q02｜成立｜`call-gate.js:26`（死闸）、`call-gate.js:137`（收口门禁）；P7/P8/P9/P11 全部在 `:148-221` 的同一块内；`index.js:108` `IS_TUI = HOST === 'tui'`｜桌面档 IS_TUI=false ⇒ 这两段整段不执行，纸面纪律判断成立。
Q03｜成立｜`call-gate.js:58-59`；全 lib 递归 grep `evaluateCommand` 只有 `:60` 一个调用点｜`ops_run_background`/`run_code` 不命中 `/pwsh|bash|shell|exec|terminal/i`，命令闸对它们一次不评估。
Q04｜成立（位置要补）｜`call-gate.js:13/:54/:86` 这份从不被读（全文件无读取点）；真正被读的是 `index.js:78` 声明、`index.js:121` 在 `makeRecorder` 闭包里读、`index.js:152` 由 `notifyTouched` 写｜并发覆盖风险成立，但原清单点的那份是死副本，改了它没有效果。
Q05｜质疑｜`call-gate.js:80`（缩进 12，正处在 `:59` 的 `if (cmd && …)` 内）对命令类工具抽锚并 `saveAnchored()`｜原句「bash/脚本写盘不落痕」过头：名字命中正则的命令工具会落锚，真缺口只在名字不命中的 `ops_*`/`run_code`（与 Q03 同根），建议改成「命令闸未覆盖的工具不落锚」并补 `call-gate.js:80`。
Q06｜成立｜`ledger-core.js:23` 表头六列、`:135-143` 拼 `回件台账-YYYYMMDD.md`；实测目录 `_logs/maid-agent-team-dsh/ledger/` 内 jsonl 只有 `ledger-20261003`/`-20261005`，md 到 `回件台账-20261028.md`｜两套文件两套字段属实，jsonl 断在 10-05。
Q07｜成立｜`ledger-core.js:42-45` 生成六格；`:180-188` 在 `appendLedger` 里往末格插 `实证=待核｜`；`:49-52` `parseLedgerRow` 按 `|` 切后取 `cells[0..5]`｜插入一个竖线后列数变 7，`cells[5]` 变成「实证=待核」、备注被挤掉，列漂移真的会错位。
Q08｜成立｜`chain.js:45` 声明、`chain.js:124` `setEffortPhase` 写；全 lib 递归 grep `EFFORT_PHASE` 只有这两处｜零读点属实，是死状态。
Q09｜成立（证据命令要换）｜`chain.js:106-109` `ROLE_LABELS` 只有长/助理/女仆1-4；直接 import 实测 `paneLabelOf(6)` 返回 `"[女仆]"`、`chainRuleOf(6)` 已是支援链规｜字头掉兜底属实；但 `m3/chain-probe.mjs` 只打 `chainRuleOf` 四条，复跑拿不到 `paneLabelOf(6)` 这条读数，建议把该 print 补进脚本再引用。
Q10｜质疑｜`index.js:191-193`（TUI 才 `legacy.apply`）没错；但 `index.js:227`（桌面分支）、`:239`、`:308` 三处仍 `await import('./assemble.js')` 并调用 `registerMaidSkills`/`defineTool`；实测 `assemble.js` 615 行｜「615 行整件不执行」不成立，准确说法是「`apply()` 不执行，模块在桌面档仍被导入三次、技能与工具定义仍由它提供」。
Q11｜成立｜`toolface.js:130` `if (!IS_TUI)`，注释自认 TUI 由 `index.js:191 → assemble.apply()` 注册；`assemble.js:308-311` 是 TUI 侧 `maid_probe…` 名单｜同名工具靠档位分流防重，判断成立。
Q12｜成立｜实跑统计：`toolface.js` 10 个 `maid_*`、`toolface-collab.js` 8 个、交集 0（空）｜两件之间确无重名，重复面在 toolface 与 assemble 之间。
Q13｜成立｜实跑 `m3/ratio.py` → `code=3167 comment=1550 comment_pct=32.9`，`procedure-probe.js 54.7%`、`procedure-gates.js 48.7%`、`index.js 27.5%`｜数字可复现，注意口径是全 `lib/` 含 `modules/`（只数顶层会得到 28.9%）。
Q14｜成立｜`text-blocks.js:14-16` 注释自认「同文同义双注入、有意保留」；`persona.js:35` 确有同句「禁子代理」；`persona.js:58` `import { CHAIN_POINTER_LINE }`｜纪律面双份、指针面单源，判断成立。
Q15｜成立｜`persona.js:93-94` 定义 `TUI_ROLE_ASSIGNMENT`；`scripts/verify-sister-persona.mjs:34-43` 的 `WANT` 八段里没有它｜校验脚本漏一段属实，补进 WANT 即可挂上。

## 统计

- 成立 13 条（Q04 需补位置、Q09 需补证据命令），质疑 2 条（Q05、Q10），证据不足 0 条。
- 两条质疑的共同点：都把「某条路径没生效」写成了「整类操作都没生效」，范围放大了一格；按原行号补读 `call-gate.js:80` 与 `index.js:227/:239/:308` 即可改准。
- 原清单的结论摘要（桌面只挂工具面、死闸在 IS_TUI 里最该先修）与本次复查一致。

## 复查-AB看dsh其余

> 原本：复查-AB看dsh其余.md（19 行，逐字收录）

# 复查 · AB 组看 DSH 其余清单

> 复查人：AB 组（原查 core/memory/tools）｜2026-11-02｜只读，未改原清单。
> 覆盖：原清单 G1–G10 全 10 条，逐条判定；依据均可复跑。

- G1｜成立｜`dsh-guards/lib/index.js:105-108`（chain 空即 return）、`:121`（textGuard.mount 在其后）｜早退发生在写后闸挂载之前，全关配置下 textGuard.enabled 也挂不上。
- G2｜成立｜`dsh-guards/lib/index.js:20`（头注称只有一个 next() 调用点）、`:109` 与 `components/text-guard.js:111`（两条 tools/execute）｜头注与现盘两处 handler 矛盾，确需改口径。
- G3｜成立｜`dsh-guards/lib/index.js:109`、`maid-agent-team-dsh/lib/call-gate.js:20`、`~/.dsh/profiles/desktop/cordis.yml:1228-1229` 与 `:1332-1333`｜同一事件两套闸，装载序 maid 先于 guards，先后确由 profile 定。
- G4｜成立｜`dsh-inbox/lib/inbox-store.js:23-25`（sends/replies.jsonl）、`maid/lib/modules/peer.js:11-17`（文件信箱）｜两套实现并存，peer 头注自述是 rc.2 补偿，判断准确。
- G5｜成立｜`~/.dsh/flow/current.json`=task-6、`task-6.json` verdict=in_review（2026-11-01T16:17）、任务板 task-6=completed（rev3）｜同一 id 两处状态，实测复现。
- G6｜成立｜`~/.dsh/profiles/desktop/cordis.yml` 对 liang-mode 0 命中；`~/.dsh/profiles` 现盘只有 desktop 一个 profile｜死码结论成立；但「两个 profile」现盘只有一处可核，第二处路径需补。
- G7｜成立｜`dsh-inbox/lib/index.js:259-266`（error 只 warn，try/catch 包 listen）｜listen 错误异步到达，同步 catch 抓不到，失败后仍会继续启动流程。
- G8｜成立｜`dsh-everything/lib/index.js:263`（count:-1）、`:343-344`（ok:true、count:limit）｜非 JSON 被报成满额命中，工具层未按失败处理。
- G9｜成立（低）｜`dsh-obs/lib/index.js:34-37`（默认关＋注释自述宿主无 compaction 服务）｜死开关确实存在；但「未注明」不成立，注释已写「默认关是有意的」，只剩删件或再明示。
- G10｜质疑｜`dsh-everything/lib/index.js:42` 已含 `D:\Everything\Everything ES.exe`，`astr-tools/tools_files.py:29` 同路径｜两处候选集实为同一组（D 盘＋Program Files 两条），「DSH 不认 D 盘」的前提不成立。

## 小结

10 条里 9 条成立、1 条质疑（G10）；其中 G6 的「两个 profile」需补第二处路径、G9 的修法已部分由注释覆盖。G10 建议原清单改判或删除。

## 复查-DSH看pulse

> 原本：复查-DSH看pulse.md（30 行，逐字收录）

# 复查-DSH看pulse（X3 · 交叉复查）

> 复查对象：事项总账/梳理/问题-pulse.md（P-01…P-14，共 14 条，覆盖 100%）
> 复查方式：只读复核行号与数字，独立跑探针；未改原清单、未改插件、未重启
> 判定三档：成立／质疑／证据不足；质疑带文件:行号并说明为什么

## 逐条

| 原 id | 判定 | 依据（文件:行号，可复跑） | 理由 |
| --- | --- | --- | --- |
| P-01 | 成立（计数订正） | pulse_engine.py:204 `class EngineMixin(BeatMixin)`；pulse_beat.py:183 `class BeatMixin`；`py -3 -X utf8 E:/Dev/Cache/dsh-scratch/audit-20261102/m3/x3check.py` → engine 方法 30、被 beat 引用 22 | 结构判断成立；原文「32 个方法／21 个被调用」数字不准，应按实测 30／22 订正 |
| P-02 | 成立 | pulse_text_guards.py:123 `_rank_score`、:140 `_over_hits`、:172 函数内 `def _expr_rank`、:195 `_resolve_overdrive`；探针 `m3/p02probe.py` 调两函数都抛 NameError | 实测 `_over_hits` 与 `_resolve_overdrive` 均 NameError: name '_expr_rank' is not defined，行号与因全对 |
| P-03 | 成立 | pulse_beat.py:99-116 与 :119-131 两段 import；同名 `_over_hits/_resolve_overdrive/_tier_by_state` 各出现两次 | 双 import 覆盖是事实，后一段 `pulse_arbiter` 生效、`pulse_text` 那一组是死码 |
| P-04 | 成立 | pulse_engine.py:793 `def _overdrive`、:800 `hits = _over_hits(drives, ...)`；pulse_arbiter.py:256 `hits = over_hits_table(..., stage=_stage, hour=_hour, group=...)` | 同一拍两把尺：一处不带 stage/hour，一处带，判断成立 |
| P-05 | 成立（口径收窄） | pulse_engine.py:213 `TICK_SECONDS / 3600.0`（5 秒＝0.00139h）；pulse_tick.py:551 `dt_hours=TICK_SECONDS * TICKS_PER_BASE / 3600.0`（300 秒＝0.0833h） | 60 倍差成立；但 :551 是默认形参、不是「无 last_tick/首拍」分支，原文那句口径要收窄成「两处兜底量纲不一致」 |
| P-06 | 质疑 | pulse_compose.py:134 `class ComposeMixin`、:292 `def _gen_sync`、:850 `async def _send`（行号都对）；但实测该类 25 个方法（原文 27）、全件 except 30 处（原文 29） | 拆件建议成立，**计数两处不符**：方法 27→25、except 29→30；按原文数字排工作量会偏 |
| P-07 | 质疑 | main.py:206-209／:251-254 确为注释型静默 `except Exception:  # noqa: BLE001`；但全插件实测 except 131 处（原文 125） | 现象成立、行号成立，**总数 125 与实测 131 不符**；三类划分（31/38/56）需按 131 重算后再引用 |
| P-08 | 成立（微差） | pulse_store.py:148 `def _init_db_raw(self)`；全件 except 实测 35 处（原文 34） | 建库与迁移同函数成立，只差 1 处 except 计数 |
| P-09 | 成立（微差） | main.py:114 `check_state`（缩进式量得 76 行）、:194 `inject_mood`（139 行）、:410 `_on_msg`（89 行） | 三巨型方法成立；合计 304 行，原文 309，微差可订正 |
| P-10 | 成立 | pulse_pools.py 964 行、`grep -cE "^(async )?def " pulse_pools.py` = 2、顶层赋值实测 92 条 | 三数与实测全对，纯数据件结论成立 |
| P-11 | 成立 | pulse_text.py:247、pulse_arbiter.py:110、pulse_tick.py:105、pulse_watch.py:27 各有一处 `def _now` | `_now` 四份、行号全对；watch:27 自带真时钟判断成立 |
| P-12 | 成立 | spec/sim.py:330 `eng.over_hits_table(drives, "", None, group=group)`；:342 `eng.resolve_table(drives, {}, ...)` | 两处都没传 stage/hour，与线上 arbiter:256 不同尺，成立 |
| P-13 | 成立 | pulse_watch.py:41 `DEFAULT_LOG = r"C:\ProgramData\NapCatQQ Desktop\logs\bots\bots\2901266793.log"`；:40 注释自认静默跳过 | 硬编码含 QQ 号、默认路径写死，成立 |
| P-14 | 成立 | pulse_rules.py:22 `TICK_SECONDS = 5`、:24 `TICK_BASE_SECONDS = 300`、:34 `SNAPSHOT_SECONDS = 300` | 两个 300 语义不同成立；改名属建议非缺陷，判定成立 |

## 复查结论

- 14 条全覆盖：12 条成立（其中 P-01/P-05/P-08/P-09 附计数或口径订正）、2 条质疑（P-06/P-07 计数不符）、0 条证据不足
- 两条高价值判断都经独立复现：P-02 的 NameError 两函数实测皆抛；P-04 的两把尺在 engine:800 与 arbiter:256 对照成立
- 计数类偏差集中在 P-01/P-06/P-07，建议原清单按本条实测数订正后再进施工排序

## 复查-DSH看core

> 原本：复查-DSH看core.md（32 行，逐字收录）

# 复查 · DSH 侧看 core/memory/tools 清单

> 2026-11-02 只读交叉复查；对象：问题-core-memory-tools.md（Q-01～Q-11，共 11 条）。
> 覆盖 11/11，未改原清单；判定：9 成立、2 质疑、0 证据不足。
> 依据里的路径省略前缀 C:/Users/LANE/.astrbot/data/plugins/。

Q-01｜成立｜astr-tools/tools_napcat.py:344-435；tools_gates.py:40｜send_private_msg 直接取 payload.user_id（:427-435），send_group_msg/send_msg 走通用 _call（:438），整条链路只在 :93/:415 两处取 _ctx；OB_ALLOW 又放行三种 send，跨会话目标确无归属比对。

Q-02｜质疑｜astr-tools/main.py:202-203；scene_probe.py:136、182｜同一 docstring 已写明「scorecard 落 data/scene-probe/」，且「不写库」指不写会话数据库；写 scorecard 是明示行为，不构成「只读 vs 写盘」矛盾，建议降为措辞建议或撤销。

Q-03｜成立｜astr-memory/main.py:76-81；abshared.py:400｜clear_memory_pack 全场 0 调用（grep 只回定义），memory 无 on_plugin_unloaded/terminate 钩子；卸载后注册表仍持有旧闭包。

Q-04｜成立｜astr-pulse/pulse_memory.py:13、31-35｜_TRIED 首次惰性探测即置 True，失败后不再重试；:50-54 的 _reset_for_test 只服务测试，生产无复位路径。

Q-05｜成立｜astr-memory/abshared.py:363-397｜注册表挂在 sys.modules["abshared_mempack"].pack，只有 pack/time_tell 两个字段，无 owner/version 校验；四份 abshared 共用一格。

Q-06｜成立｜astr-core/main.py:99-102、110-112；astr-pulse/main.py:191-193｜框架 sort(key=-priority)：0 → -10 → -20 → -40，inject_cond(-10) 在 pulse 的 -40 之前；core 注释「落在 pulse 之后、成为最后一段」是旧假设，与 pulse 显式 -40 冲突。

Q-07｜成立（低）｜astr-core/main.py:57、74、76、79｜capture_reasoning/empty_reply_fallback/polish_response 三条同为默认 priority，靠类体注册序；现序正确，属改动即破的脆弱点，不是现症。

Q-08｜质疑｜astr-core/core_archive.py:245-246、252-253；core_guard.py:431-434｜archive_out 的 docstring 明写「取最终 chain 文本」，即有意存发送后文本；清单未给出「必须存守卫前原文」的验收要求，判据不足。

Q-09｜成立｜astr-core/core_const.py:219-225、435-437；astr-tools/tools_paths.py:12-17｜两处各自算数据根/库/日志/归档；归档变量连 env 名都不同（AB_ARCHIVE_DIR vs AB_ARCHIVE_DB），漂移面真实存在。

Q-10｜成立｜astr-core/core_const.py:223-225、437；astr-tools/tools_const.py:116；astr-tools/scene_probe.py:60｜复跑 E:/Dev/Cache/dsh-scratch/20261101-总账施工/C/p2-unused.py：core 4 个 AB_*、tools 2 个常量 0 引用；STATE_NUM_RE 在 tools_gates.py:73 自建，STATE_NUM_PATTERN 确无消费方。

Q-11｜成立｜astr-tools/main.py:42、57、102、123、143、172、181、196；:92｜grep -c "@filter.llm_tool" = 8，行号逐条对上；第 9 个 future_task 是 :92 的 on_llm_request，不是 llm_tool。

## 备注

- 必查四项里的「core 钩子三条 / tools 8 个 llm_tool / 死常量扫描」与抽查一致；「memory 与 pulse 共用 abshared」未逐 import 复核，不影响上列判定。
- 两条质疑都不推翻原清单的价值：Q-02 是措辞层，Q-08 是判据缺验收口径；其余 9 条证据可复跑、行号对得上。


---

# 卷四 · 核对与系统层

## 核对-pulse

> 原本：核对-pulse.md（30 行，逐字收录）

# 核对-pulse｜问题清单 × 梳理分册

> 对象：`问题-pulse.md`（P-01…P-14，14 条）× `梳理-pulse.md`（217 行，五节）
> 判法：逐条落到梳理的节与行，判一致／矛盾／梳理未覆盖；不跳条
> 只读：未改任何清单与分册

| 问题id | 对应梳理位置(册:节) | 判定 | 依据(文件:行号) | 处置 |
| --- | --- | --- | --- | --- |
| P-01 | 梳理-pulse:一·pulse_engine.py 段＋pulse_beat.py 段 | 一致 | 梳理:54「engine 32 个 def 中 21 个被 pulse_beat 调用」；梳理:62 beat 与 engine 同构 | 两侧同数同错：我实测 engine 30 方法、被 beat 引用 22（X3 复查），两件一起订正 |
| P-02 | 梳理-pulse:一·pulse_text_guards.py 段＋五·边界 | 一致 | 梳理:113（_over_hits:140/_resolve_overdrive:195 旧实现、_expr_rank 只在 _over_hits 内:172、一调即 NameError）；梳理:214 同述 | 保留；我另用探针实测两函数均抛 NameError，与两侧一致 |
| P-03 | 梳理-pulse:一·pulse_beat.py 段＋五·边界 | 一致 | 梳理:62「同一组符号从 pulse_text 与 pulse_arbiter 各导一次，后者覆盖前者」；梳理:215（beat:99-131 与 engine 同构） | 保留；建议把 engine 侧行号 :99-131 也写进梳理 |
| P-04 | 梳理-pulse:一·pulse_engine.py 段＋五·边界 | 一致 | 梳理:56（_overdrive 不传 stage/hour/group，与 resolve_table 口径不同）；梳理:216 | 机制一致；9 键临界值读数只在问题清单，梳理未复述 → 修时以清单数值为准 |
| P-05 | 梳理-pulse:一·pulse_rules.py 段＋三·口径要点 | 一致 | 梳理:134（engine 兜底 5/3600、tick_table 默认 5*60/3600，两处差 60 倍）；梳理:203 复述 | 保留；建议统一到 TICK_BASE_SECONDS（两侧同建议） |
| P-06 | 梳理-pulse:一·pulse_compose.py 段 | 矛盾 | 问题写「ComposeMixin:134 起（27 方法/1097 行）」；梳理:67 写「类内 25 个方法；连模块级 2 个共 27 个 def」；我实测类内 25（X3） | 以梳理为准：27 是 def 总数、不是方法数；问题清单改术语 |
| P-07 | 梳理-pulse:一·main.py 段（仅局部） | 梳理未覆盖 | 梳理:42 只记 main 11 处异常、:208/:253/:290 三处静默；全插件 125 处与 31/38/56 分布梳理未记 | 把总量与三类分布补进梳理五节；另我实测全插件 except 131（X3），问题清单 125 需订正 |
| P-08 | 梳理-pulse:一·pulse_store.py 段 | 一致 | 梳理:46（_init_db_raw:148、24 方法）；梳理:49「35 个 try/34 个 except」 | 保留；仅 34 与我实测 35 的 1 处差，按行重数后订正 |
| P-09 | 梳理-pulse:一·main.py 段 | 一致（局部） | 梳理:39 列 check_state:114/inject_mood:194/_on_msg:410；梳理:42 只记 inject_mood 140 行 | 补「三方法合计 304–309 行、占 main 565 行约 54%」进梳理 |
| P-10 | 梳理-pulse:一·pulse_pools.py 段 | 一致 | 梳理:138「仅 2 个函数；其余 962 行是 92 个顶层赋值（约 750 行纯数据）」 | 保留；三数与实测全对 |
| P-11 | 梳理-pulse:一·pulse_text.py 段＋pulse_watch.py 段 | 一致 | 梳理:106（text:247 为时钟真源，arbiter:110/tick:105 运行期转发）；梳理:166/:169（watch _now:27 自带、sim 管不到） | 保留；四处 _now 行号全对 |
| P-12 | 梳理-pulse:四·判据与夹具 | 一致 | 梳理:207「sim.py :330 调 over_hits_table、:342 调 resolve_table」 | 参数缺口（:330 不传 stage/hour、:342 传 {}）仅清单有 → 补一句进梳理 |
| P-13 | 梳理-pulse:一·pulse_watch.py 段 | 一致 | 梳理:169「DEFAULT_LOG:41 写死含 QQ 号的绝对路径，找不到候选就静默跳过」 | 保留；改环境变量优先时两侧同步 |
| P-14 | 梳理-pulse:一·pulse_rules.py 段 | 一致 | 梳理:133 列出 :22=5、:24=300、:28=60、:34=300，并区分快照语义 | 保留；改名属建议，不算缺陷 |

## 汇总

- 14 条全覆盖：12 条一致、1 条矛盾（P-06）、1 条梳理未覆盖（P-07）
- 矛盾唯一：P-06 的「27 方法」是 def 总数误作方法数，梳理 :67 的口径正确
- 未覆盖唯一：P-07 的全插件 125 处 except 与三类分布，梳理只记了 main 的三处静默
- 两条计数在两侧都错、需一起改：P-01（32/21 → 30/22）、P-08（34 → 35）；P-07 的 125 我实测为 131
- 逻辑面（P-02/P-03/P-04/P-05）两侧表述逐条对得上，无需互相改

## 核对-core

> 原本：核对-core.md（25 行，逐字收录）

# 核对 · core/memory/tools 问题清单 × 梳理册

> 2026-11-02 只读核对；对象：问题-core-memory-tools.md(Q-01～Q-11) × 梳理-core-memory-tools.md。
> 判定三档：一致／矛盾／梳理未覆盖；矛盾与未覆盖都写依据行号；不跳条，11/11。
> 文件路径省略前缀 C:/Users/LANE/Documents/女仆团-工作区/事项总账/梳理/。

| 问题id | 对应梳理位置(册:节) | 判定 | 依据(文件:行号) | 处置 |
| --- | --- | --- | --- | --- |
| Q-01 | 核心册 §三.10 tools_napcat(236-241)、§四.4(283) | 一致 | 梳理:241 只列白名单/S8/S10/S11'/send_private，未称发送类有归属判据；代码 tools_napcat.py:427-435 直接取 payload.user_id，tools_gates.py:40 放行三种 send | 梳理补一句「发送类无归属判据」；问题保留 |
| Q-02 | 核心册 §三.5 scene_probe(201-206) | 一致 | 梳理:206「scorecard 写 data/scene-probe(:136、:182)」与问题同；scene_probe.py:136 写、:182 调用 | 问题侧「只读 vs 写盘」的定性宜改措辞(见复查-DSH看core Q-02) |
| Q-03 | 核心册 §二.1 abshared(115-120)、§二.2 main(122-127) | 梳理未覆盖 | 梳理:120 只说「clear 可清」，全册无卸载/清理小节；abshared.py:400 定义、0 调用，memory main 无 on_plugin_unloaded | 梳理 memory 册补「生命周期/卸载」一段 |
| Q-04 | 跨册：pulse 册(本册范围见梳理:3) | 梳理未覆盖 | pulse_memory.py:13、31-35 的 _TRIED 不在 core/memory/tools 册范围；pulse 册未纳入本核对对象 | 交 pulse 册核对；本册不改 |
| Q-05 | 核心册 §二.1 abshared(115-120) | 一致 | 梳理:120「set_memory_pack 存三键…无 owner/version 校验」；abshared.py:388-397 | 保留 |
| Q-06 | 核心册 §一.main(99-104)、§四.1(280) | 一致 | 梳理:280 给出 0→-10→-20→-30→-40 的实际序，与问题「cond 先于 pulse」同；core main.py:100-102 的注释仍称「最后一段」 | 梳理 §一.main 补「注释与 -40 冲突」一句 |
| Q-07 | 核心册 §一.main(104)、§四.1(280) | 一致 | 梳理:104「on_llm_response 三条(:57/74/79)」、:280「按注册序」；core main.py:57、74、79 三条同 priority | 保留 |
| Q-08 | 核心册 §一.core_guard(64-69)、§四.1(280) | 一致 | 梳理:67「与 archive_out 的顺序耦合(guard 先跑)」、:280「出站 guard→archive_out」；core main.py:83、91 注册序同 | 梳理可补「归档取发送后文本」的取舍说明；问题定性见复查件 Q-08 |
| Q-09 | 核心册 §一.core_const(57-62)、§五(290) | 一致 | 梳理:62「AB_* 与 tools_paths.py 同名同义」、:290「两套路径，可收敛的重复真源」；core_const.py:219-225 与 tools_paths.py:12-17 各算一套 | 保留 |
| Q-10 | 核心册 §三.6 tools_const(208-213)、§一.core_const(57-62) | 矛盾 | 梳理:210 写「正则存字符串由 gates 编译」，同节 :213 又写「STATE_NUM_PATTERN 现无消费(gates 自建 :73)」；代码 tools_gates.py:73 确自建 STATE_NUM_RE，213 对、210 错；另 core 4 个 AB_* 0 引用未在梳理落位 | 改梳理:210 为「STATE_NUM_PATTERN 无消费」；core_const 节补「AB_* 未被引用」 |
| Q-11 | 核心册 §三.main(180-185)、§四.4(283) | 一致 | 梳理:185「llm_tool 8 处(:42/57/102/123/143/172/181/196)」、:283「8 个 llm_tool」；astr-tools/main.py 同 8 处 | 保留 |

## 小结

- 一致 8 条(Q-01/02/05/06/07/08/09/11)，矛盾 1 条(Q-10，梳理册内 210 与 213 自相矛盾)，梳理未覆盖 2 条(Q-03 本册缺生命周期段；Q-04 属 pulse 册越界)。
- 矛盾的错在梳理:210(「由 gates 编译」)，不在问题清单；Q-10 的 STATE_NUM_PATTERN 结论与 :213 及代码一致。
- 未覆盖都不是「问题错」，是梳理侧缺段：memory 卸载(Q-03)与 pulse 惰性绑定(Q-04)该由各自册补。

## 核对-女仆组

> 原本：核对-女仆组.md（29 行，逐字收录）

# 核对-女仆组｜问题清单 × 梳理分册

> 对象：`问题-女仆组.md`（Q01–Q15，15 条）× `梳理-女仆组.md`（334 行）。逐条落位，不跳条。
> 只读；未改清单与分册。判定三种：一致／矛盾／梳理未覆盖。

| 问题id | 对应梳理位置(册:节) | 判定 | 依据(文件:行号) | 处置 |
| --- | --- | --- | --- | --- |
| Q01 | 五、实现 · lib/chain.js（梳理:145） | 一致 | `chain.js:36-38` 用 `Number(paneEnv)`，`Number('')===0` ⇒ 走 `p===0` 分支；梳理:145 已写「未挡，见 Q01」 | 无需改 |
| Q02 | 二、结构·热路径（梳理:64-69）＋三、作用（梳理:122） | 一致 | `call-gate.js:26`、`:137` 两处都在 `IS_TUI` 内；`index.js:108` `HOST==='tui'` | 梳理补一句「桌面档这两段整段不跑」（现只写「只保留一部分」） |
| Q03 | 五、实现 · lib/call-gate.js（梳理:124） | 一致 | `call-gate.js:58-59` 要求 `args.command|cmd|script` 且工具名命中 `/pwsh|bash|shell|exec|terminal/`；全 lib `evaluateCommand` 只有 `:60` 一个调用点 | 梳理补「`ops_run_background`／`run_code` 不命中正则」这半句 |
| Q04 | 五、实现 · lib/call-gate.js（梳理:124） | 一致（梳理未覆盖第二处读写） | 清单指 `call-gate.js:13/54/86`（那份全文件无读点）；真正被读的是 `index.js:78` 声明、`:121` 闭包读、`:152` 写 | 梳理补「真读点在 index 侧，call-gate 那份是死副本」 |
| Q05 | 五、实现 · modules/procedure-probe.js（梳理:222） | 矛盾（清单错） | `call-gate.js:80` 缩进 12，正处在 `:59` 的 `if (cmd && …)` 内 ⇒ 命令类工具确实抽锚并 `saveAnchored()`；梳理:222 也这么写 | 清单 Q05 改口径：「名字不命中正则的工具（`ops_*`/`run_code`）不落锚」 |
| Q06 | 一、内容（梳理:51）＋五、实现 · ledger-core.js、anchors.js（梳理:189-201） | 一致 | `ledger-core.js:23` 六列、`:135-143` 落 `回件台账-YYYYMMDD.md`；实测 `_logs/maid-agent-team-dsh/ledger/` 里 jsonl 只到 20261005，md 到 20261028 | 无需改 |
| Q07 | 五、实现 · lib/ledger-core.js（梳理:194） | 一致 | `ledger-core.js:42-45` 生成六格；`:180-188` 往末格插「实证=待核｜」；`:49-52` 按 `|` 切取 `cells[0..5]` | 梳理补「插入竖线后列数变 7，备注会被挤掉」 |
| Q08 | 五、实现 · lib/chain.js（梳理:142） | 梳理未覆盖 | `chain.js:45` 声明、`:124` setter，全 lib 递归 grep `EFFORT_PHASE` 只此两处，无读点 | 梳理:142 补「`EFFORT_PHASE` 是零读点死状态」 |
| Q09 | 五、实现 · lib/chain.js（梳理:145） | 一致 | `chain.js:106-109` `ROLE_LABELS` 只有长/助理/女仆1-4；直接 import 实测 `paneLabelOf(6)` 返回 `[女仆]` | 无需改 |
| Q10 | 五、实现 · lib/assemble.js（梳理:185） | 矛盾（分册与清单同错） | `index.js:191-193` 只是 `apply` 不跑；桌面分支 `:227` 与公共段 `:239`、`:308` 仍 `import('./assemble.js')` 并用 `registerMaidSkills`/`defineTool` | 梳理:185 与清单 Q10 同改：「`apply()` 不执行，模块仍被导入三次」 |
| Q11 | 五、实现 · lib/toolface.js（梳理:164） | 一致 | `toolface.js:130` `if (!IS_TUI)`；`assemble.js:308-311` 是 TUI 侧名单 | 无需改 |
| Q12 | 五、实现 · lib/toolface-collab.js（梳理:173） | 一致 | 实测 `toolface.js` 10 个 `maid_*`、`toolface-collab.js` 8 个、交集 0 | 无需改 |
| Q13 | 全册无对应节（仅 :3-4 有总行数） | 梳理未覆盖 | `m3/ratio.py` 实跑 `code=3167 comment=1550 comment_pct=32.9`；procedure-probe 54.7%、procedure-gates 48.7%、index.js 27.5% | 梳理补一行注释占比读数（含 `modules/` 口径） |
| Q14 | 五、实现 · lib/text-blocks.js（梳理:157） | 矛盾（分册措辞过头） | `text-blocks.js:14-16` 注释自认「同文同义双注入、有意保留」；`persona.js:35` 确有同句「禁子代理」 | 梳理:157「静态注入正文的唯一落点」改「机制段唯一落点；甲组两句双份」 |
| Q15 | 五、实现 · scripts（梳理:334） | 一致 | `persona.js:93-94` 定义 `TUI_ROLE_ASSIGNMENT`；`scripts/verify-sister-persona.mjs:34-43` 的 `WANT` 八段无它 | 无需改 |

## 统计与处置汇总

- 15/15 覆盖：一致 10（Q01/Q02/Q03/Q04/Q06/Q07/Q09/Q11/Q12/Q15）、矛盾 3（Q05/Q10/Q14）、梳理未覆盖 2（Q08/Q13）。
- 两处「两边同错」里最要紧的是 Q10：清单与分册都把 `assemble.js` 说成桌面档整件不执行，实际 `index.js:227/:239/:308` 三次 import 并仍在用其工厂函数。
- 两处「梳理未覆盖」都不影响清单结论，但会让读者以为组里没有死状态（Q08）与注释负载（Q13）。
- Q02/Q03/Q04/Q07 属「一致但可补半句」，建议在分册对应行补后果句，不改结论。

## 核对-dsh其余

> 原本：核对-dsh其余.md（31 行，逐字收录）

# 核对-dsh其余

> 2026-11-02 10:1x；只读核对；对象：问题-dsh其余.md × 梳理-dsh其余.md
> 口径：逐条落到梳理对应节；判定三档＝一致／矛盾／梳理未覆盖；矛盾写哪边错与依据行号

| 问题id | 对应梳理位置(册:节) | 判定 | 依据(文件:行号) | 处置 |
| --- | --- | --- | --- | --- |
| G1 | 梳理-dsh其余:§1 结构/实现 | 梳理未覆盖 | dsh-guards/lib/index.js:105-108（chain 空即 return {enabled:false}）在 :121 textGuard.mount 之前；问题说的「textGuard 单独开也不挂」成立 | 问题成立；梳理 §1 实现补「all-off 早退在 textGuard mount 之前」 |
| G2 | 梳理-dsh其余:§1 结构 | 一致 | dsh-guards/lib/index.js:109＋components/text-guard.js:111 两条 tools/execute；梳理已写「text-guard 单独 mount」 | 问题成立（头注措辞）；梳理不改 |
| G3 | 梳理-dsh其余:§1 装配关系/作用 | 一致 | maid-agent-team-dsh/lib/call-gate.js:20；dsh-guards/lib/index.js:109；cordis.yml 1228/1332/1339 | 问题成立；梳理已写四家同钩子与装载序 |
| G4 | 梳理-dsh其余:§2 作用 | 一致 | dsh-inbox/lib/inbox-store.js:23-25；maid-agent-team-dsh/lib/modules/peer.js:29-31；~/.dsh/mail 当前不存在；_logs/dsh-inbox 只有 replies.jsonl | 问题成立；peer 目录未启用，两套实现并存 |
| G5 | 梳理-dsh其余:§7 作用 | 一致 | ~/.dsh/flow/current.json=task-6；task-6.json=in_review（2026-11-01T16:17）；任务板 task-6=completed；cordis.yml 0 命中 maid-flow | 问题成立；flow 在盘未装，current.json 是旧件 |
| G6 | 梳理-dsh其余:§8 作用 | 一致 | cordis.yml 0 命中 liang-mode；liang-mode-dsh/lib/index.js 在盘 269 行 | 问题成立 |
| G7 | 梳理-dsh其余:§2 实现 | 一致 | dsh-inbox/lib/index.js:259-266 listen 失败只 warn；:58 默认 8799 | 问题成立 |
| G8 | 梳理-dsh其余:§5 实现 | 一致 | dsh-everything/lib/index.js:256-264 count=-1；:342-345 工具层映射 count=limit | 问题成立 |
| G9 | 梳理-dsh其余:§4 实现 | 一致 | dsh-obs/lib/index.js:34-37 compactionTune 默认关；宿主无 compaction 服务 | 问题成立 |
| G10 | 梳理-dsh其余:§5 实现/作用 | 矛盾 | 问题称「DSH 认 C:\Program Files(x86)、AB 认 D:\Everything」；实盘两边候选相同：dsh-everything/lib/index.js:41-45 与 astr-tools/tools_files.py:28-32 都是 D:\Everything、C:\Program Files、C:\Program Files (x86)。另梳理 §5 实现写「env → config」，代码是 config → env（:78-84） | 问题撤回或改写；梳理把优先级改成 config → env |
| 五问-1 | 梳理-dsh其余:§1 装配关系 | 一致 | cordis.yml 1228/1332；call-gate.js:20；text-guard.js:111 | 与 G3 同一条 |
| 五问-2 | 梳理-dsh其余:§2 作用 | 一致 | inbox-store.js:23-25；peer.js:8-17 | 与 G4 同一条 |
| 五问-3 | 梳理-dsh其余:§6 作用 | 一致 | maid-agent-team-dsh/lib/assemble.js:40；core-skills-dsh/lib/index.js:165-170 | 注册只一个入口，成立 |
| 五问-4 | 梳理-dsh其余:§7 作用 | 一致 | maid-flow-dsh/lib/store.mjs:2-6；current.json/task-6.json | 与 G5 同一条 |
| 五问-5 | 梳理-dsh其余:§8 作用 | 一致 | cordis.yml 0 命中；liang-mode-dsh 在盘 | 与 G6 同一条 |
| 五问-6 | 梳理-dsh其余:§2/§4/§5 实现 | 一致 | 同 G7/G9/G8 的行号 | 三条低危同源 |
| S-01 | 梳理-dsh其余:§一 装载现状 | 梳理自身缺口 | cordis.yml 1434 与 1440 两条同名 id: dsh-inbox；梳理只写 1434 | 梳理补一句，或确认是否重复装载 |

## 结论

- 10 条问题：1 条矛盾（G10，问题本身写错；梳理的优先级次序也写反）、1 条梳理未覆盖（G1，早退细节）、其余 8 条一致。
- 6 条必查五问：全部一致。
- 梳理自身 1 处缺口（S-01，inbox 在 cordis.yml 里出现两次）。
- G1 的高危定性不受影响；G5 的「两套状态」当前是旧件，flow 未装载。

## 核对-耦合

> 原本：核对-耦合.md（24 行，逐字收录）

# 核对-耦合（问题-耦合与人设 × 梳理-链路与人设）

> 2026-11-02 只读核对；对象：问题清单 C-01～C-12（共 12 条），逐条落到梳理册对应位置。
> 判定口径：一致＝梳理有对应且说法不冲突；矛盾＝两边说法相反；梳理未覆盖＝问题指出的点在梳理里找不到。
> 未改原清单、未改梳理册。

| 问题id | 对应梳理位置(册:节) | 判定 | 依据(文件:行号) | 处置 |
| --- | --- | --- | --- | --- |
| C-01 | 梳理-链路与人设.md:组成图/§重点 | 一致 | 梳理:13-18 明列 0/-10/-20/-30/-40；:98 写 core -10 之后还有 memory/-30、pulse/-40 | 保留问题；梳理可在 §重点 补一句「main.py:100-102 注释与现盘不符」 |
| C-02 | 梳理:§五 记忆注入 | 未覆盖 | 梳理:85 只写 memory purge MEM_MARK 后再 push_turn；pulse 的【此刻】无 purge 口未写 | 补进梳理 §五：pulse 块只有重复闸、无 purge 标记 |
| C-03 | 梳理:§重点 响应链 | 一致 | 梳理:100 明列 polish 之后才跑 pulse scene_shape；:21-23 同序 | 保留问题；梳理可加「顺序靠加载序、无 priority」的风险评注 |
| C-04 | 梳理:§重点 主动消息 | 一致 | 梳理:102 明写 pulse 直发归档不经 core 的 on_decorating_result；:25 同 | 保留问题 |
| C-05 | 梳理:§三 耦合 | 一致 | 梳理:74 写四副本同源、只有 mempack 走 sys.modules[abshared_mempack] | 保留问题 |
| C-06 | 梳理:§三/§五 耦合 | 未覆盖 | 梳理:74 只写共享面，:85 只写 seed/near/write；注册失败后 pulse 读取静默空未写 | 补进梳理 §五：注册失败只 warn、读侧无告警 |
| C-07 | 梳理:§三 耦合 | 一致 | 梳理:74 写 sister 的 persona.js:58 硬 import maid 的 text-blocks | 保留问题 |
| C-08 | 梳理:§重点 两条人设真源 | 一致 | 梳理:104-108 专节写 AB 的 DB personas 与 DSH 的 sisters-persona.md，各自更新无交叉校验 | 保留问题 |
| C-09 | 梳理:§一/§五 DSH 段 | 未覆盖 | 梳理:49 只写 text-blocks 产出 HINT/HEAD_CHECK，:90 只写 CHAIN_HEAD/CHAIN_RULES；HINT 与 sister 甲组同文未写 | 补进梳理 §五：maid HINT 与 sister persona 甲组同文同义 |
| C-10 | 梳理:§重点 DSH 回合 | 一致 | 梳理:114 明写两个插件都包 systemPrompt.assemble，段序 -8→0→1→2，solo 1 与 BMPT 1 同序 | 保留问题 |
| C-11 | 梳理:§五 DSH 段装配 | 未覆盖 | 梳理:89-90 写段装配与人设文本，未写 INJECT_TEXT 的 dispatch 判据＋常驻段两套注入 | 补进梳理 §五：同一纪律两处注入 |
| C-12 | 梳理:§组成图/§结构 | 一致 | 梳理:18 列 tools 0 gate_future_task，:61 写 tools 0 与 core 0 同序靠加载 | 保留问题 |

## 小结

12 条里 8 条一致、4 条梳理未覆盖（C-02、C-06、C-09、C-11）、0 条矛盾。四条未覆盖都属「梳理只写了正常路径，没写失败路径/无 purge 口/重复注入」；建议补进梳理-链路与人设的 §五 与 §重点，问题清单本身不用改。

## 系统层-pulse

> 原本：系统层-pulse.md（51 行，逐字收录）

# 系统层-pulse｜astr-pulse 21 件五问

> 对象：`C:/Users/LANE/.astrbot/data/plugins/astr-pulse` 21 件（9147 行）。只读；行号取自现盘，依赖图用 AST 实扫（脚本 `m1/sys-pulse.py`、`sys-cycle.py`、`state-owner.py`）。
> 五问固定：依赖拓扑／生命周期／状态所有权／失败模式／可替换性。

## 总图（一句话版）

模块级 import 图**无环**（AST 实扫 2 环/3 环均为空）；三条边靠函数内 import 破环：`pulse_beat→pulse_engine`（:221 用方法、不 import 类）、`pulse_store→pulse_arbiter`、`pulse_text_guards→pulse_arbiter`（`_tier_proxy:327`）。真正的环风险不在 import，而在 `st` 字典的共享写。

## 逐件五问

| 件 | ①依赖拓扑 | ②生命周期 | ③状态所有权 | ④失败模式 | ⑤可替换性 |
| --- | --- | --- | --- | --- | --- |
| main.py | 依赖全部 Mixin + astrbot.api；无件依赖它 | 插件加载即 __init__:93；_on_loaded:397 起心跳；_on_unload:404 取消 | 持有 AstrPulse 实例的全部字段（_last_over/_over_pending 等），是实例状态的根 | 11 处 except，3 处静默（:208/:253/:290）；_loop:375 捕获后继续下一拍 | 换掉＝换插件壳，宿主契约断；内部 Mixin 可单换 |
| pulse_store.py | 依赖 const/text/abshared/pluginlog；被 main 依赖 | _conn:128 首次建连并缓存 `_CN`；表迁移 _init_db_raw:148 只在启动跑一次 | **pulse.db 的唯一写者**；但内存 `st` 由 _load:300 造、_save:325 落，写字段的却是 engine/beat | 34 处 except/15 noqa；迁移失败会抛，读失败多降级为空 | 换库改 _conn 与 SQL 即可，schema 面即接口面；换存储层会断 engine/compose 的 _save 调用 |
| pulse_engine.py | 依赖 beat(Top，继承)/arbiter/tick/text/tables；被 main、beat(lazy) 依赖 | 随 main 实例化；无独立定时器 | 写 `st` 的 boost/boost_at/stage（9 处），并持实例缓存 `_last_over/_over_pending` | 17 处 except/13 noqa；dt 兜底 5 秒（:212）会静默改变演化步长 | 方法面＝契约，换它要同步 beat 的 21 处 `self._x(`；纯演化部分可单换（已在 tick） |
| pulse_beat.py | Top 依赖 arbiter/text/tick/tables/const；`pulse_engine` 走函数内 import | 无自有生命周期，随每拍调用 | 写 `st['over_n']`（:444）；持有 `_last_tier/_last_over` 供同拍下游读 | 8 处 except/6 noqa；_beat:191 超时 WARN 后**抛出**（:198-200），由 main._loop 兜 | 换掉＝换拍序，engine 继承关系同时断（EngineMixin(BeatMixin)） |
| pulse_compose.py | 依赖 text/pools/pools_scene/archive/memory/abshared/pluginlog；被 main | 随 main；无定时器 | 持 `_last_line/_last_gen_tier` 等发送侧缓存；不写 `st`（实测 0 处） | 29 处 except，21 处不落日志；生成失败回落池子句、发送失败留 mid 空 | 发送面窄（_send:850 唯一出口）可换通道；生成链与校验强耦合，抽换要连带 guards |
| pulse_tick.py | 依赖 const/rules/tables/abshared/pluginlog/astrbot.api；被 arbiter/beat/engine | 纯函数为主；`_NOISE_SALT/_TRACE_N` 是模块级可变量 | **演化数值不落库**，只在调用内算；`_NOISE_SALT`（:400 起）是进程级噪声状态 | 13 处 raise（全仓最多）；配置非法直接抛，绝不降级 | 换它＝换演化口径，判据（17,280 拍对拍）会全红；接口面 tick_table/balance_table |
| pulse_arbiter.py | 依赖 const/tables/tick/abshared/pluginlog；被 beat/engine/store | 纯函数；`_now:110` 运行期转发 text 的时钟 | 无自有状态；只读 drives 与 pending | 0 处 except、0 处 raise；靠输入合法 | 换它＝换决策口径；接口面五张表函数，sim 也直接调（sim:330/:342） |
| pulse_text.py | 依赖 const/pools/tables/guards/abshared；被 main/arbiter/beat/compose | 模块级 `_now:247` 是**全仓时钟真源**，sim 用打桩替换 | 模块级 `_DESC_LAST/_SWALLOW_STRESS/_at` 缓存（跨拍残留）；不写库 | 5 处 except；装配失败回落池子 | 换它＝换文案层；时钟接口被 4 件转发依赖（arbiter:110、tick:105、watch 未跟） |
| pulse_text_guards.py | Top 依赖 const/gates/abshared；`pulse_arbiter` 走函数内 import（:327） | 纯函数；无生命周期 | 无自有状态；判据输入全由参数给 | 1 处 except；**legacy `_over_hits:140`/`_resolve_overdrive:195` 一调即 NameError**（`_expr_rank` 只在 :172 内部定义） | 换它＝换文本判据；但 pulse_text:84/86 仍再导出这两个名字，删前要改再导出面 |
| pulse_tables.py | Top 依赖 drives；被 arbiter/beat/engine/text | 纯数据，import 即定 | 无状态；但 ACTION_TABLE 是**行为真源**（改表即改行为） | 4 处 raise（表结构自检） | 换它＝换动作集；接口是常量名，consumer 多（4 件） |
| pulse_drives.py | 无依赖；被 const/tables | 纯数据 | 无状态；DEFAULTS/THRESHOLDS 是全部阈值真源 | 0 raise；表错只会在下游炸 | 换它＝换数值口径；`__all__` 面广，const 再导出后牵动 5 件 |
| pulse_rules.py | 无依赖；被 const/tick | import 即校验（:30-32 整数倍不整除就抛） | 无状态；时间口径真源（5/300/60） | 1 处 raise，发生在 import 期 ⇒ 定拍错会让插件起不来 | 换它＝换全链时间口径；判据与 sim 全依赖它 |
| pulse_const.py | Top 依赖 drives/pools/rules；被几乎所有件 | 纯 re-export，无生命周期 | 无状态 | 0 raise；缺名会在 import 期炸 | 换它＝改名字面；兼容层，理论上可删，实际 5 件直接 from 它 |
| pulse_pools.py | 无依赖；被 const/text/compose | 纯数据 | 无状态 | 0 raise | 换它＝换文案素材；可整体迁 json，接口只有 motif_blacklist/desc_pick 两个函数 |
| pulse_pools_scene.py | Top 依赖 const；被 compose | 纯数据＋4 纯函数 | 无状态 | 4 处 raise（池结构自检） | 换它＝换场景句库；consumer 只有 compose 三处 |
| pulse_gates.py | 无依赖；被 text_guards 再导出 | 纯函数 | 无状态 | 0 raise / 0 except | 换它＝换档位与欠账口径；两函数即全部接口 |
| pulse_memory.py | 无依赖；被 compose/store | 惰性绑定：首次可用性检查才试注册表（:30，`_TRIED` 保证一次） | 模块级 `_PACK/_TRIED` 是**进程级单例**；与 abshared 的 pack 槽是两份指针 | 4 处 except 全静默降级；拿不到就当无记忆 | 换它＝换记忆后端；接口 available/seed_text/near_lines/write 四个 |
| pulse_archive.py | `pluginlog` 走函数内 import；被 compose | 首次写入建 `_READY_DBS` 缓存与 `_LOCK` 线程锁 | 写**另一个库**（ARCHIVE_DB）的 assistant 行；pulse.db 不归它 | 4 处 except/1 noqa；归档失败不影响发送 | 换它＝换归档口径；表结构与 astr-core 对齐，换要同步 core |
| pulse_watch.py | 无插件内依赖（只标准库）；被 main | 每次注入时现读日志尾与状态文件 | 自有 `data/offline.json`；时钟自带（:27），不进 sim 体系 | 4 处 except；找不到日志就静默跳过 | 换它＝换掉线提示；接口 offline_hint/scan_offline，与情绪链零耦合 |
| abshared.py | 无依赖；被 main/arbiter/beat/compose/store/tick/guards | 纯函数；`SWALLOWED` 计数与 `_pack_box` 全局槽是进程级 | `_pack_box` 是 MemoryPack 的第二份指针（与 pulse_memory._PACK 重复） | 4 处 raise；多数失败走「可吞」计数 | 换它＝换 NapCat 发送与共用纯函数；四份逐字节副本必须同步，替换面最大 |
| pluginlog.py | 依赖 datetime；被 6 件 | 每日轮转；`_last_cleanup_day` 控制清理频率 | 写 `_logs/` 日志文件；不写业务状态 | 0 raise；清理失败静默（:6 注释说明防递归） | 换它＝换日志落点；接口 log/info/warn/error/exc 五个 |

## 横向四问小结

**依赖拓扑**：21 件里 6 件是叶（无内部依赖：rules/drives/pools/gates/watch/memory），顶层收敛在 const 与 main 两处。模块级无环；三条 lazy 边是为破环而留（beat→engine 因 `EngineMixin(BeatMixin)` 反向继承、store/guards→arbiter 因 arbiter 反向依赖 text）。

**生命周期**：只有 main 有真正的加载/卸载（:397/:404）；store 的连接与表迁移一次性（:128/:148）；memory 惰性绑定、archive 惰性建表并由 `_READY_DBS` 缓存；其余全是纯函数或纯数据，import 即定。**卸载残留风险**：`_CN`（store 连接）、`_READY_DBS`（archive）、`_PACK/_TRIED`（memory）、`SWALLOWED`（abshared 计数）四处进程级状态在 `_on_unload:404` 里没有清理。

**状态所有权**：`pulse.db` 归 store；但同一份「状态」在内存里是 `st` 字典，由 store._load:300 造，engine 写 boost/stage（9 处）、beat 写 over_n（:444）、store._save:325 落库——**三方共同拥有、无锁、无版本号**，谁忘了 save 谁丢字段。另有四处第二写者：abshared `_pack_box` 与 pulse_memory `_PACK` 双指针、`_logs` 由 pluginlog 与 archive 各写一域、watch 的 `offline.json` 独享、text 的 `_DESC_LAST` 跨拍残留。

**失败模式**：全仓 125 处 except（31 处只留注释、38 处记日志、56 处分派）；抛点集中在 tick(13)/tables(4)/abshared(4)/pools_scene(4)。**降级后谁不知道**：compose 21 处静默、memory 4 处静默、watch 找不到日志静默、arbiter 0 处兜底（输入非法直接抛）。

**可替换性**：从易到难分四层——①`pools/pools_scene/drives/tables`（改数据即改行为，接口是常量名）；②`gates/arbiter/tick/text/guards`（纯函数，接口面清楚，但换口径会让 `spec/sim.py` 与 17,280 拍判据全红）；③`store/engine/beat/compose` 四个 Mixin（换它要同步 main 的继承与 beat 的 21 处 `self._x(`）；④`abshared/pluginlog`（四件共用副本，换一份要同步四份）。

## 与既有件的关系

- 依赖与状态的事实与 `梳理-pulse.md` 的组成图一致；本件只补「谁写同一份状态」「卸载残留」两列。
- 失败模式与 `问题-pulse.md` P-07（31 处静默）同源；可替换性一节对应 P-01/P-02/P-03 三条双实现。

## 系统层-core-memory-tools

> 原本：系统层-core-memory-tools.md（265 行，逐字收录）

# 系统层 · astr-core / astr-memory / astr-tools（34 件）

> 2026-11-02 只读深化；对象同 S2 分册：core 11＋memory 8＋tools 15。
> 每件固定五问：依赖拓扑／生命周期／状态所有权／失败模式／可替换性。行号以现盘为准。
> 未改插件、未重启、未动台账。

## 〇、总览

- **依赖拓扑**：三插件内部无环。core_const 零 import，abshared 只依赖标准库；memory 的 select/extract 不 import store，store 函数由 main 用 bind 注入；tools 的 gates/napcat_api/recall 单向依赖，napcat_api 不反向 import 判读层。跨插件唯一硬通道是 abshared 的 mempack 注册表（memory 写、pulse 读），代码层不互相 import。
- **生命周期**：插件加载即建实例；卸载侧只有 core 的 hygiene 有 _stop_sweeper（main.py:53-55）。memory 无卸载钩子，注册表与轮次缓存留在进程里；tools 无卸载钩子，scorecard 与任务域记录留盘。
- **状态所有权**：AB 侧的持久状态分四处：归档库（core_archive 写）、memory.md＋usage（memory_store 写）、data_v4 personas（只读）、pulse.db（不在本册）。tools 的持久状态只有 scene_probe 的 scorecard 与 napcat 的任务域记录。
- **失败模式**：core 的钩子普遍 try/except 后记日志、放行原文；memory 抽取失败返回并留 exc；tools 的闸拒绝用返回文案，网络/子进程错误降级成「失败明细」。静默点集中在 abshared.swallow、core_cache、pulse 侧读取。
- **可替换性**：core 七个职责块是独立 mixin，可单块摘；memory 的 MemoryPack 是三键接口，pulse 只认接口；tools 的可替换面是 8 个 llm_tool 名与四个闸函数。

## 一、astr-core（11 件）

### abshared.py
- 依赖拓扑：依赖 hashlib/json/logging/os/re/sys/time；被 core_inject、memory_select/store、pulse_memory、tools 侧 import；无环；硬依赖。
- 生命周期：导入即定义函数与全局格，无初始化/销毁；卸载不清理。
- 状态所有权：SWALLOWED 计数与 sys.modules["abshared_mempack"] 归它；第二处写是 memory_pack 的 set_memory_pack。
- 失败模式：swallow 捕获后计数（:139），不抛；pack 缺失返回 None，由调用方降级。
- 可替换性：接口面是 sha12/push_system/purge_marks/bigrams/swallow/reply_guard 与 pack 三函数；换掉会断 core_inject、memory_select、pulse_memory。

### core_archive.py
- 依赖拓扑：core_const、pluginlog、sqlite3/json/os/time；被 main 继承；无环；硬依赖。
- 生命周期：__init__ 准备路径，写库按需连接；无销毁；失败残留半写行与媒体文件。
- 状态所有权：归档库 messages 与 media 归它；第二处写是 pulse_archive 写同库同表（src 不同）。
- 失败模式：捕获后 warn，不挡回复（头注「失败不得挡回复」）。
- 可替换性：archive_in/archive_out 两个方法；换掉会断 main 的两条钩子与 tools_probe 的归档读。

### core_cache.py
- 依赖拓扑：pluginlog、hashlib/json；被 main 直接调用；无环；硬依赖。
- 生命周期：__init__ 设属性，probe 每请求跑；无销毁。
- 状态所有权：只读 req，写日志；不拥有业务状态。
- 失败模式：异常走 exc 记录后放弃本次插桩。
- 可替换性：CacheProbe.probe 单方法；换掉只丢观测，不影响对话。

### core_const.py
- 依赖拓扑：零 import 本包（:3）；被六个职责模块 import；无环；硬依赖。
- 生命周期：导入即常量，无销毁。
- 状态所有权：无运行时状态，纯常量与正则。
- 失败模式：导入期即错（语法/正则），整插件不载。
- 可替换性：常量名面；改名会断六个 import 方。

### core_guard.py
- 依赖拓扑：core_const、pluginlog、datetime/re/time、star；被 main 继承；无环；硬依赖。
- 生命周期：__init__ 建去重缓存，随实例存活；无销毁。
- 状态所有权：同回合去重窗口与 remember_send 的 message_id 归它；无第二处写。
- 失败模式：规范化异常捕获后放行原文，不挡发送。
- 可替换性：polish_response/guard/remember_send/empty_reply_fallback 四个方法；换掉断 main 四条钩子。

### core_hygiene.py
- 依赖拓扑：core_const、pluginlog、asyncio/sqlite3/json；被 main 继承；无环；硬依赖。
- 生命周期：__init__ 建字段；on_astrbot_loaded 起 sweeper（:487），on_plugin_unloaded 停；异常路径可能留下未取消任务。
- 状态所有权：扫库任务与预算计数归它；写 conversations 的回收在 sweeper。
- 失败模式：清洗异常捕获后 info 记录，请求继续。
- 可替换性：hygiene/_start_sweeper/_stop_sweeper；换掉断 main 三条钩子。

### core_inject.py
- 依赖拓扑：abshared、core_const、pluginlog、json/os/time；被 main 继承；无环；硬依赖。
- 生命周期：__init__ 载卡片缓存；无销毁。
- 状态所有权：_cards/_cards_mtime 缓存归它；读 persona_detail.json，不写。
- 失败模式：捕获后 info，注入失败即少一块，不报错。
- 可替换性：inject_rules_tail/inject_cond/inject_detail；换掉断 main 的注入链。

### core_merge.py
- 依赖拓扑：core_const、pluginlog、asyncio/time；被 main 继承；无环；硬依赖。
- 生命周期：__init__ 建缓冲；无销毁；崩溃时 pending 缓冲丢失。
- 状态所有权：pending 缓冲归它；set_extra("abmerge_pre") 写 event，inject 再读。
- 失败模式：flush 异常捕获后 exc，后续消息照常。
- 可替换性：on_msg/inject/_flush_into；换掉断 main 两条钩子。

### core_toolguard.py
- 依赖拓扑：core_const、pluginlog、json；被 main 继承；无环；硬依赖。
- 生命周期：无状态，静态扫描。
- 状态所有权：不拥有状态，只改本次 exec 参数。
- 失败模式：命中即改写为 SAFE_CMD（fail-closed），解析失败按未命中处理的风险在 _scan 内。
- 可替换性：guard_tool 单方法；换掉断 main 一条钩子，工具面裸奔。

### main.py
- 依赖拓扑：七个职责模块与 star；被框架按目录加载；无环；硬依赖。
- 生命周期：加载建唯一实例，__init__ 逐基类初始化；无卸载钩子。
- 状态所有权：组合对象的属性归它；CacheProbe 不在基类，靠直接调用（:38/:108）。
- 失败模式：任一 import 失败整插件不载，AB 侧静默少一段。
- 可替换性：文件与类名由框架约定；换掉等于换插件。

### pluginlog.py
- 依赖拓扑：os/sys/time/datetime；被四插件各一份；无环；硬依赖。
- 生命周期：模块级 _last_cleanup_day，随进程；无销毁。
- 状态所有权：清理日标记；四份副本各自独立，不共享。
- 失败模式：写日志失败只 stderr 一次，不抛、不挡业务。
- 可替换性：log/info/warn/error/exc；换掉断四件日志调用。

## 二、astr-memory（8 件）

### abshared.py
- 依赖拓扑：同 core 副本；本插件只用 push_turn/sha12/purge_marks/bigrams 与 pack 注册表；无环；硬依赖。
- 生命周期：导入即定义，无销毁。
- 状态所有权：mempack 全局格归它；memory_pack 写、pulse 读。
- 失败模式：swallow 吞后计数；pack 缺失返回 None。
- 可替换性：同 core 副本的接口面。

### main.py
- 依赖拓扑：memory_const/store/select/extract/pack、pluginlog；被框架加载；无环；硬依赖。
- 生命周期：__init__ bind 并注册 pack（:78）；无卸载清理，pack 残留。
- 状态所有权：_pairs 轮次缓存归它；memory.md 归 store。
- 失败模式：register 失败 warn 降级（:76-81）；extract 失败 exc，下轮再试。
- 可替换性：on_llm_request(:130)/on_llm_response/mem_cmd；换掉记忆注入与抽取停。

### memory_const.py
- 依赖拓扑：仅 re；被四件 import；无环；硬依赖。
- 生命周期：导入即常量，无销毁。
- 状态所有权：无。
- 失败模式：导入即错。
- 可替换性：常量名面；改名断四件。

### memory_extract.py
- 依赖拓扑：logger、pluginlog、memory_const；store 函数与 _chat 由 bind 注入；不 import store（无环）。
- 生命周期：每次 run_extract 临时；无残留（写盘归 store）。
- 状态所有权：不拥有持久状态，写盘经 store。
- 失败模式：模型失败返回并 exc；部分条目可能未写，下一轮补。
- 可替换性：run_extract/_gen_facts；换掉抽取停。

### memory_pack.py
- 依赖拓扑：memory_select/store/pluginlog；注册进 abshared；无环；软引用（缺失降级）。
- 生命周期：register 一次（main:78）；无注销钩子（C-06）。
- 状态所有权：三键函数注册到 abshared 全局格；第二处写是 pulse 的读取。
- 失败模式：缺 API 时 warn 返回 False（:74-79），不抛。
- 可替换性：seed/near/write 三键接口；换掉 pulse 主动消息少种子。

### memory_select.py
- 依赖拓扑：memory_const、abshared、pluginlog；store 函数 bind 注入；无环。
- 生命周期：每请求执行；_memo_cache 随进程。
- 状态所有权：_memo_cache 窗口块归它；push_turn 写 req。
- 失败模式：异常捕获后 exc，不注入。
- 可替换性：apply_inject/_pick_memo_block；换掉断 main 注入。

### memory_store.py
- 依赖拓扑：memory_const、pluginlog、标准库；被 select/extract 经 bind 调用；无环。
- 生命周期：模块函数；无初始化/销毁。
- 状态所有权：memory.md、usage.jsonl、counts 归它；pack.write 也走它。
- 失败模式：写失败 exc 并返回 False，调用方降级。
- 可替换性：_load/_put/_save/_render 面；换掉记忆全丢。

### pluginlog.py
- 依赖拓扑：同 core 副本；无环；硬依赖。
- 生命周期：同 core 副本。
- 状态所有权：清理日标记，副本独立。
- 失败模式：同 core 副本。
- 可替换性：同 core 副本。

## 三、astr-tools（15 件）

### abshared.py
- 依赖拓扑：同 core 副本；本插件只用 push_turn/sha12/reply_guard；无环；硬依赖。
- 生命周期：同 core 副本。
- 状态所有权：mempack 格，本插件只读。
- 失败模式：同 core 副本。
- 可替换性：同 core 副本。

### main.py
- 依赖拓扑：tools_const/gates/napcat/search/files/probe/scene_probe；被框架加载；无环；硬依赖。
- 生命周期：加载建五类实例；无卸载。
- 状态所有权：无持久状态，全部委托。
- 失败模式：任一 import 失败整插件不载，工具面消失。
- 可替换性：8 个 llm_tool 名是模型可见接口；改名/删名会断提示词与调用。

### napcat_api.py
- 依赖拓扑：tools_const、pluginlog、urllib/asyncio；被 napcat/recall 调用；无环；硬依赖。
- 生命周期：无状态；token 按调用从配置读。
- 状态所有权：无持久状态。
- 失败模式：HTTP/网络异常上抛，由调用方转文案。
- 可替换性：_token/_call/_ctx/_pull；换掉两条链路断。

### pluginlog.py
- 依赖拓扑：同 core 副本；无环；硬依赖。
- 生命周期：同 core 副本。
- 状态所有权：副本独立。
- 失败模式：同 core 副本。
- 可替换性：同 core 副本。

### scene_probe.py
- 依赖拓扑：真 provider、personas、归档；被 main 调用；无环；软引用（只读）。
- 生命周期：每调用跑 16 例；写 scorecard 留盘。
- 状态所有权：data/scene-probe/*.json 归它。
- 失败模式：单例失败记 verdict，不中断其余；库不可读降级。
- 可替换性：run(context,limit)；换掉找茬工具消失。

### tools_const.py
- 依赖拓扑：零 import；被 gates/napcat/search/main import；无环；硬依赖。
- 生命周期：导入即常量。
- 状态所有权：无。
- 失败模式：导入即错。
- 可替换性：常量名面；改名断四件。

### tools_files.py
- 依赖拓扑：tools_gates._int_arg、pluginlog、subprocess；被 main 调用；无环；硬依赖。
- 生命周期：每调用起 es 子进程，超时杀；无残留。
- 状态所有权：无持久状态。
- 失败模式：es 缺失返回 ok:false＋note（:338），不抛。
- 可替换性：find_files；换掉文件检索停。

### tools_gates.py
- 依赖拓扑：tools_const、pluginlog；被 main/napcat/search 调用；无环；硬依赖。
- 生命周期：无状态纯函数。
- 状态所有权：无。
- 失败模式：只 warn 留痕，不抛；判据返回布尔/文案。
- 可替换性：OB_ALLOW/STATE_NUM_RE/_gate_cfg/_texts_in/_bad_image_path/_int_arg；换掉四道闸失效。

### tools_imgprobe.py
- 依赖拓扑：sqlite3/os/argparse；不被插件 import，独立 CLI；无环；软。
- 生命周期：每次运行读库后退出。
- 状态所有权：无。
- 失败模式：库不可读时 in:0 并给原因，退出码 0。
- 可替换性：独立脚本，换掉只影响取证。

### tools_napcat.py
- 依赖拓扑：tools_const/gates/napcat_api/tools_recall；被 main 调用；无环；硬依赖。
- 生命周期：无实例状态；任务域记录写盘。
- 状态所有权：任务域记录归它；白名单与闸参数读 const/gates。
- 失败模式：闸命中返回拒绝文案；网络错误转失败明细。
- 可替换性：gate_future_task/recall_messages/onebot_action；换掉对外动作面断。

### tools_paths.py
- 依赖拓扑：仅 os；被 probe/napcat 使用；无环；硬依赖（常量）。
- 生命周期：导入即常量。
- 状态所有权：无。
- 失败模式：导入即错。
- 可替换性：AB_* 常量面；改名断使用方。

### tools_probe.py
- 依赖拓扑：tools_paths、sqlite3/os/time；被 main 调用；无环；硬依赖。
- 生命周期：每调用开只读连接，用完即关。
- 状态所有权：无。
- 失败模式：库不可读返回错误串，不抛。
- 可替换性：session_tail/event_probe；换掉读回工具消失。

### tools_props.py
- 依赖拓扑：os/re/json；跨插件只读 memory.md；不被插件 import；无环；软。
- 生命周期：每次运行读文件后退出。
- 状态所有权：无。
- 失败模式：文件缺失返回空清单。
- 可替换性：load_props；换掉只影响质量脚本输入。

### tools_recall.py
- 依赖拓扑：tools_const、napcat_api；被 tools_napcat 调用；无环；硬依赖。
- 生命周期：每调用临时；无持久状态。
- 状态所有权：无。
- 失败模式：模型失败降级规则兜底，回执带 level。
- 可替换性：judge_recall/execute_recheck/collect_recall_candidates；换掉撤回判读断。

### tools_search.py
- 依赖拓扑：tools_const、tools_gates._int_arg、urllib；被 main 调用；无环；硬依赖。
- 生命周期：每调用；_KEY_CACHE 60 秒缓存。
- 状态所有权：_KEY_CACHE 归它；无第二处写。
- 失败模式：HTTP 错误返回状态码与脱敏 detail，不抛。
- 可替换性：web_search/web_fetch；换掉联网工具消失。

## 四、五个问题的横向结论

1. **依赖拓扑**：包内无环；跨插件唯一代码级硬依赖是 sister→maid（不在本册），本册内 abshared 是模板复制而非 import 依赖；mempack 是进程级软通道。
2. **生命周期**：只有 core hygiene 有明确的 start/stop；memory 的 pack 注册与 _pairs、tools 的 key 缓存都没有卸载清理，热重载后可能拿到旧闭包。
3. **状态所有权**：归档库、memory.md、usage、scorecard 各有唯一写者；唯一双写面是 pulse_archive 与 core_archive 同库不同 src。
4. **失败模式**：core 偏「捕获后继续」，memory 偏「失败下轮再试」，tools 偏「拒绝文案」；静默点需要日志才能看见。
5. **可替换性**：core 的 mixin 与 memory 的 MemoryPack 最好换；tools 的工具名与闸函数是硬接口，改名即断模型调用。

## 系统层-女仆组

> 原本：系统层-女仆组.md（91 行，逐字收录）

# 系统层-女仆组（maid-agent-team + sister-mode）

> 对象：`maid-agent-team-dsh`（lib 38 件 / scripts 8 件）、`sister-mode-dsh`（lib 3 件 / scripts 3 件）
> 口径：五问固定（依赖拓扑／生命周期／状态所有权／失败模式／可替换性）；只读，未改任何件
> 证据行号取自现盘；跨件关系见文末速答表

## 一、依赖拓扑

```text
宿主 ctx ──┬─ ctx.on('tools/execute') ← session-wire:20 ← call-gate:20
           ├─ ctx.tools.register       ← index:372 → toolface:24/62/86/101/138 → collab:14
           ├─ ctx.systemPrompt.section ← index:196(SOLO) / assemble:113/120(TUI) / sister:499/502
           └─ ctx.effect(dispose)      ← call-gate:293
maid 内部（实线＝硬 import，虚线＝运行期读文件）
  index ──▶ session-wire ──▶ call-gate ──▶ anchors / gitx（无状态）
  index ──▶ toolface ──▶ toolface-collab（懒加载 assemble.defineTool）
  index ──▶ assemble（TUI 才跑；:191）
  chain ──▶ ledger-core（dataRoot，:20）──▶ node:fs/path（ledger-core:15-18，无环）
  chain ──▶ text-blocks（CHAIN_*）◀── sister/persona:58（单向）
  plan / peer / review / division ──▶ DATA_ROOT 下的 state/ 与 mail/（运行期文件，虚线）
sister ──▶ maid/lib/text-blocks（唯一硬依赖）；maid 侧无 import sister（9 处命中全是注释与文案，无一条 import）
```

- 硬依赖：core-skills-dsh（`assemble.js:40`）、node 内置、宿主四类钩子；sister→maid 的 `CHAIN_POINTER_LINE`。
- 软引用：`roster/latest.json`（`chain.js:69/:94`，缺件回 null 不抛）、`state/plan.json`、`mail/`、`ledger/*`。
- 环：无。旧「chain→legacy→chain」临时环已随 dataRoot 迁入 ledger-core 解除（`ledger-core.js:12`、`chain.js:12-13` 两处注释互证）。
- 反向依赖只有一处：sister 依赖 maid 的文本常量；删 maid 的信号只影响链路指针行，persona 其余段仍可用（降级不崩）。

## 二、生命周期

| 组件 | 初始化 | 销毁 | 失败残留 |
| --- | --- | --- | --- |
| 调用钩子 | `index:149` apply 内一次性挂 | `ctx.effect(() => dispose)`（`call-gate:293`） | dispose 非函数时只告警，钩子留到进程退出 |
| 工具面 | `index:372`；TUI 另由 `assemble:302` 注册 | 无（宿主管注册表） | 重名注册抛错，被 try/catch 吞（`toolface:130` 用 IS_TUI 守卫规避） |
| 叫格死闸 | `hatch-gate:33` 置 armed | `consumeForAssembly`（`:38-42`）一次性复位 | **armed 后若无 isHead 或无 scope，永不复位** ⇒ 之后所有调用被 block 到重启 |
| 计划状态 | `plan.init:45` 建文件 | 无（append/覆盖） | 串行闸抛错不改 phase（`:62-67`），失败可重试 |
| 台账 | 首次 append 时建文件（`ledger-core:176-179`） | 无 | 读失败改为抛（`:196-206`），不再静默空账 |
| sister 段 | 每次 assembly 时删旧插新（`index:493-502`） | 随 assembly 丢弃 | 形状异常时不改写并留 logLine（`:484-486`），人设段可能缺席 |
| 内存计数 | `P6_REPORTED/P12_REPORTED`（`index:72-73`） | 无（进程级） | 涨到进程结束，无上限 |

## 三、状态所有权

| 状态 | 落点 | 写者 | 读者 | 第二写者 |
| --- | --- | --- | --- | --- |
| `HATCH_GATE_ARMED` | 进程内存 | `hatch-gate:33/:40` | `:29` 判定 | 无（单例，文件头 `:12` 明令不许复制第二份） |
| `TOUCHED_PATH` | 进程内存（module 级） | `call-gate:54/:86` | 审计行取锚 | 无，但并发调用会互相覆盖 |
| 锚清单 `ANCHORED` | `anchored-store` JSON（留 200 条） | `anchored-store:29` | `call-gate:80` | 无 |
| 分工模式 | `state/mode.json` | `division.writeMode:65` | `division.readMode` | 无 |
| 计划 | `state/plan.json` | `plan:45/67/100/145` | `plan.audit` | 无 |
| 裁决 | `state/reviews-<task>.jsonl` | `review.record` | 人读 | 无 |
| 回件台账 | `ledger/回件台账-*.md` | `ledger-core.appendLedger` | `readLedger` | 无 |
| 锚台账 | `ledger/ledger-*.jsonl` | `anchors.makeLedger:85` | 仓内无读取方（只人工看） | 无 |
| 信箱 | `mail/<收件人>/inbox/` | `peer.send:44` | `peer.take/peek` | 无 |
| 职分表 | `roster/latest.json` | **hatch.ps1（插件外）** | `chain:69/:94` | 无——写者不在本插件，属跨件所有权 |
| 注入段数组 | 宿主 assembly.sections | maid（hint/head-check/solo 三段）＋ sister（sister-persona/bmpt-rules 两段） | 宿主 | **两插件同写一个数组**，靠段名与 order 不撞车 |

- 唯一「两处写同一语义」：台账分 `.md`（回件）与 `.jsonl`（锚）两套，落点同目录、字段不相通（见 P3 清单 Q06）。
- 唯一「写者不在本插件」：职分表由 hatch 写、maid 只读；roster 坏件时静默回退旧法，不会报错。

## 四、失败模式

- **抛（硬失败）**：死闸 block（`call-gate:35`）、工序闸 block（`:76`）、计划串行闸（`plan:62-67`）、git 闸 policy=block（`call-gate:103-106`）。
- **吞（静默）**：审计/台账写失败一律吞（`call-gate:8` 注释明示「不许反过来拦活」）；anchored-store 读失败退回空集（`:19-22`）；sister 形状异常只写本地 logLine（`index:486`）。
- **降级（无人知）**：非 TUI 档整段跳过死闸与收口门禁（`call-gate:26/:137` 的 `IS_TUI`），载入日志只写 `legacy=skipped(solo)`（`index:374`）；git 闸默认 policy=warn 只告警（`call-gate:95`）。
- **残留**：armed 死闸卡死（见二）；`TOUCHED_PATH` 并发覆盖会把锚记到错件；`P6/P12_REPORTED` 只增不减。
- 谁知道：拦类有异常与审计行；吞类只有审计行（且审计写失败也吞）；降级类只有载入日志一行，运行期无提示。

## 五、可替换性

| 换掉谁 | 接口面 | 谁断 |
| --- | --- | --- |
| toolface / toolface-collab | 17 个 `maid_*` 工具名与参数 schema | 全部调用方（模型、脚本、任务板）、`tests` 里按名断言 |
| text-blocks | 段名 `maid-agent-team:hint/head-check/solo`＋文本指纹 | `scripts/inject-snapshot.mjs --check`、sister 的 CHAIN_RULES 指针 |
| ledger-core | 六列表头、文件名 `回件台账-YYYYMMDD.md` | `ledger-golden.mjs`、历史台账、人工读账 |
| chain | `roster/latest.json` 的 `{panes:[{pane,role}]}` | hatch 写方、paneLabelOf 字头、投递目标 |
| plan / peer / review | state 与 mail 的文件布局 | 任务板工具、看板脚本 |
| sister persona | 段名 `sister-persona`/`bmpt-rules`、`PERSONA_ORDER=0`（`index:49`） | 宿主组装顺序、`verify-sister-persona` 八段校验 |

- 替换成本最低：`modules/` 里的纯函数件（division、deskassist、procedure-gates、host、inject），只被工具层调用。
- 替换成本最高：`call-gate`（钩子顺序与留痕格式被审计历史依赖）、`ledger-core`（账格式即外部契约）、`chain`（职分映射跨插件）。
- 单向依赖给了替换窗口：先换 sister 的 persona 段不影响 maid；反之换 maid 的 text-blocks 必须同步 sister 的指针行。

## 六、两件五问速答

| 问题 | maid-agent-team | sister-mode |
| --- | --- | --- |
| 依赖拓扑 | 硬依赖 core-skills-dsh＋宿主四钩子；被 sister 依赖一处；无环 | 硬依赖 maid/text-blocks 一行；不依赖宿主以外的件；无环 |
| 生命周期 | apply 起、ctx.effect 收；死闸 armed 有卡死残留 | 每次 assembly 重建段，无持久状态；形状异常时降级为不改写 |
| 状态所有权 | 内存 4 处＋state 4 种＋ledger 2 套＋mail；职分表写者在插件外 | 只写 assembly.sections 的两段，其余全读 |
| 失败模式 | 拦类抛、留痕类吞、非 TUI 整段降级且运行期无提示 | 出错只 logLine 并跳过改写，人设段可能缺席而用户不知道 |
| 可替换性 | 工具名/段名/账格式/roster schema 四个外部契约，替换成本高 | 段名与 order 两个契约；persona 文本可整体换，校验脚本兜底 |

## 系统层-dsh其余

> 原本：系统层-dsh其余.md（99 行，逐字收录）

# 系统层 · DSH 其余八插件

> 2026-11-02 只读；对象 dsh-guards、dsh-inbox、dsh-stream、dsh-obs、dsh-everything、core-skills、maid-flow、liang-mode。
> 五问固定：依赖拓扑／生命周期／状态所有权／失败模式／可替换性。行号取现盘，路径省略 E:/Dev/DSH-Plugins/。
> 边界：不重复梳理册的「五段」，只答系统层问题。

## 〇、依赖拓扑一眼图

```
宿主能力(硬/软)            共享层(相对 import)                插件
tools/execute ──┬─ dsh-guards ─────────────────────────────── 无共享依赖
                ├─ dsh-obs ──→ _shared/core/obs-writer.mjs
                └─ maid call-gate(不在本册)
llm/stream ─────── dsh-stream ─→ _shared/core/stream-hook.mjs
systemPrompt ──┬─ core-skills ─→ _shared/inject-sections.mjs
                │                 _shared/fold-fallback.mjs
                └─ liang-mode ──→ _shared/fold-fallback.mjs
skills(软) ─────── core-skills ─→ ctx.get("skills")；maid 反向 import 它
sessionController(软) dsh-inbox
webServer(软) ──── liang-mode
es.exe(进程) ───── dsh-everything
无宿主依赖 ─────── maid-flow(只落文件 + tools 注册)
```

- 无模块环：core-skills 与 maid 之间只有「maid import core-skills」和「core-skills 读 maid 的 skills 目录」两条单向边，后者是数据面不是 import 面。
- 硬依赖只有三处：dsh-stream→stream-hook、dsh-obs→obs-writer、core-skills/liang-mode→fold-fallback；其余全是软引用或零依赖。
- 同钩并列不构成依赖：guards 与 obs 都挂 tools/execute，彼此不调用；guards 与 maid 的 call-gate 也是并列。

## 一、dsh-guards

1. **依赖拓扑**：只依赖 node:fs/path(index.js:33-34)，七个组件都是同目录相对 import(:36-42)；无插件 import，无共享层。谁依赖它：无代码依赖，只有 profile 装载与「工具面被拦」的行为依赖。环：无。
2. **生命周期**：apply 时 buildChain 一次(index.js:101-107)，钩子常驻到进程结束；没有 dispose 返回，text-guard 挂上后不能单独卸(index.js:121)。失败残留：search-guard 的会话解锁表 `unlocked` 常驻(search-guard.js:68-79)，会话结束后不清理。
3. **状态所有权**：日志 `_logs/dsh-guards.log`(index.js:48) 独写；search-guard 的解锁 Map 私有；其余组件无状态；与 obs 各写各的日志，不共享。
4. **失败模式**：命中即 throw(index.js:114)；emit 写日志失败被吞(index.js:56-58)；链空时早退且 text-guard 静默不挂(index.js:106-108)——这是降级且调用方不知道；commit-lint 取不到 staged 文件就放行(commit-lint.js:131-134)。
5. **可替换性**：接口面＝`tools/execute` 中间件 + config/env 开关；换掉后六类拦截与写后回滚全断，maid call-gate 只补自己的规则，规范体系 v1 的 H1/H4 没人接。

## 二、dsh-inbox

1. **依赖拓扑**：node:http/crypto/path + 本地两件(index.js:27-31)；host `sessionController` 软取(index.js:74-81)，取不到工具回 null。谁依赖它：AB/QQ 侧的外部客户端(HTTP /mcp)；maid 的 peer 是同位替代不是依赖。环：无。
2. **生命周期**：apply 起 server(index.js:262)，返回 dispose 关 server(index.js:282-286)；listen 失败只 warn(index.js:259-266)，插件仍按「已就绪」活着；失败残留：jsonl 常驻，内存去重表随进程消失后由盘水合(index.js:63-66)。
3. **状态所有权**：`_logs/dsh-inbox/sends.jsonl` 与 `replies.jsonl` 独写(inbox-store.js:23-25)；内存去重表 `sentByKey`(index.js:62-64)、回执环 50 条(:60、:66)；与 peer 各写各的信箱，无共享文件。
4. **失败模式**：工具异常统一 catch 成 `{ok:false}`(index.js:188-196)；prompt 抛错原样回调用方(:127)；JSON 解析错回 400(:246-248)；listen 的 error 事件只 warn(:259)。降级后调用方不知道——HTTP 200 但 ok:false 与「没投」要自己看。
5. **可替换性**：接口面＝/mcp 的 JSON-RPC 与三工具名(inbox_send/list/read，index.js:156-186)；换掉后 AB→桌面投递断；peer 文件信箱能顶替「投递」，但回执/去重语义不同。

## 三、dsh-stream

1. **依赖拓扑**：硬依赖 `_shared/core/stream-hook.mjs`(dedupe.js:19、text-clean.js:35)；node:fs/os/path 只在 dedupe 的记录面(dedupe.js:20-22)。谁依赖它：无插件；宿主 `llm/stream` 是唯一入口。环：无。
2. **生命周期**：apply 挂两条钩子(index.js:35-47)；`registerStream` 返回 ctx.on 的 disposer(stream-hook.mjs:36-37)但没有存下来，卸载靠框架；统计 `stats` 闭包常驻(dedupe.js:137)，失败/重载后计数不清零。
3. **状态所有权**：stats 各组件私有；dedupe 另写可选记录文件(dedupe.js:20-22、:74)；text-clean 只有流内缓冲，无持久状态；与 obs 不共享。
4. **失败模式**：dedupe 的 wrap 全包 try/catch，异常吞掉继续 next(dedupe.js:141-170)——失败不可见；text-clean 的生成器没有 catch，异常抛给流消费方(text-clean.js:117 起)；开关关闭只打一行日志(index.js:42-45)。
5. **可替换性**：接口面＝`llm/stream` 中间件；换掉后历史去重与输出清洗失效；与 guards/obs 无耦合，可单件关。

## 四、dsh-obs

1. **依赖拓扑**：硬依赖 `_shared/core/obs-writer.mjs`(obs-log.js:30)；host `skills` 软轮询(obs-log.js:92-103)、`tools/execute` 钩子(:209-231)。谁依赖它：无；纯旁路。环：无。
2. **生命周期**：apply 挂两组件(index.js:32-38)，无 dispose；SELF 标志在快照期间置真、finally 复位(obs-log.js:98-102)；日志按日分片持续增长(LOG_DIR :43)，无上限清理。
3. **状态所有权**：`_logs/obs-*.jsonl` 独写；SELF 进程内标志；compaction-tune 读 `~/.lane-tui/compaction-tune.json`(compaction-tune.js:46) 但默认关(index.js:37)。
4. **失败模式**：所有写失败吞在 writer 内；钩子自身异常写一条 `hook-failed` 后不抛(obs-log.js:228-230)；技能服务缺失只留日志；compaction 服务不存在时组件照挂但永不生效(index.js:34-37)——降级彻底静默。
5. **可替换性**：接口面＝无对外接口，只有日志文件格式；换掉不影响任何功能，只断观测；与 guards 同钩但互不依赖。

## 五、dsh-everything

1. **依赖拓扑**：node:child_process/fs/os/path/url(index.js:27-31) + 外部 `es.exe` 进程；`defineTool` 是「包名→绝对路径→直传」三级软解析(index.js:53-69)，取不到用直传(:74)。谁依赖它：guards 的 search-guard 只在文案里指向 `dsh_find`，不是代码依赖。环：无。
2. **生命周期**：apply 注册工具(index.js:273-366)，无 dispose；es 每次 execFile 起、收、退(:90-115)，无常驻进程（除非触发自拉 Everything，:141-158，detached）。失败残留：无业务状态。
3. **状态所有权**：没有业务状态；只读文件系统；es 路径来自 env/config/候选(:77-87)，不写盘。
4. **失败模式**：超时 reject(:97-99)；stderr 非空一律判失败(:104-107)；工具层 catch 成 ok:false+reason(:355-360)；但非 JSON 输出被映射成 `count=limit` 的「满页」(:342-345)——错误原文会被当命中行返回。
5. **可替换性**：接口面＝`dsh_find` 的 name/schema 与 count/lines/note 三字段；换掉后模型失去检索，guards 搜索闸的示例文案与 AGENTS 的「找文件走 dsh_find」一起落空。

## 六、core-skills

1. **依赖拓扑**：硬依赖 `_shared/core/inject-sections.mjs`(index.js:25) 与动态 `_shared/fold-fallback.mjs`(:237)；host `systemPrompt` 声明在 inject(:62)，`skills` 走软取(:71)。谁依赖它：**maid 硬 import `registerSkillsFrom`**(maid assemble.js:40)——换掉 core-skills 会让 maid 装载失败；core-skills 反向只读 maid 的 skills 目录(:166-167)，是数据边。环：无。
2. **生命周期**：apply 一次做完四步(index.js:334-341)；无 dispose；失败残留：registry 里已注册条目在插件重载后可能重复注册(取决于宿主 registry 是否按名覆盖)，册内未见去重。
3. **状态所有权**：host 技能表由 core-skills 与 maid 共写，但都走同一个 `registerSkillsFrom`，没有第二份实现；systemPrompt 的 6 段纪律与路由段归它；SKILL_ROOTS 只读。
4. **失败模式**：技能表不可用 warn 后返回 0(index.js:72-74)；目录 ENOENT 跳过并 info(:183-187)，其它读错误照抛；解析失败计 failed 不注册(:114-116)；fold 兜底未挂只 warn(:247-249)——都是降级留痕，不抛。
5. **可替换性**：接口面＝`registerSkillsFrom` 导出 + `skill`/`skill_load` 工具 + 两个 section 名；换掉后 maid 的硬 import 直接断，技能表与路由一起消失。

## 七、maid-flow

1. **依赖拓扑**：node:fs/os/path + 本地 store/scopes/index.js:8、:14-20 软解析 defineTool；host `tools` 声明在 inject(:11)。谁依赖它：无插件；CLI(cli.mjs) 与 git hooks(scripts/install-hooks.mjs、precommit.mjs) 是外部消费。环：无。
2. **生命周期**：apply 只注册 `maid_flow`(index.js:78-80)，无 dispose；状态全落 `~/.dsh/flow`(store.mjs:14)。失败残留：`current.json` 永远指最后一条(store.mjs:31-38)，任务结束后不自动清。
3. **状态所有权**：`<task>.json` + `.reviews.jsonl` + `current.json` 独写(store.mjs:14-38)；team_task 板是另一份状态，不同文件、不同 id 空间——同一 `task-N` 两处各写。
4. **失败模式**：参数不合法抛错或返回 ok:false(index.js:53、57、62、71)；store 的 open/review 抛错不 catch，直接冒到工具层；save 失败抛(store.mjs:26-29)；CLI 失败退 2(cli.mjs:12)。
5. **可替换性**：接口面＝`maid_flow` 工具名/参数、CLI 子命令、flow 文件格式；换掉后工具与 CLI 断，已装 git hooks 找不到 precommit；任务板不受影响。

## 八、liang-mode

1. **依赖拓扑**：硬依赖 `_shared/fold-fallback.mjs` 动态 import(index.js:162)；host `systemPrompt`/`timer` 声明在 inject(:127)，`webServer` 软取(:179)；client 依赖 client runtime。谁依赖它：无插件。环：无。
2. **生命周期**：apply 注册段(index.js:152-156)、折叠兜底(:162-174)、HTTP 路由(:179-252)、每分钟 tick(:255-267)；ctx.setInterval 随插件卸载由框架清，无自建 dispose。失败残留：override 文件与 history jsonl 常驻(:56、:58)。
3. **状态所有权**：`~/.dsh/liang-mode.json` 独写(:56)、`liang-mode-sessions.jsonl`(:58)、内存 override(:129)；client 另在 sessionStorage 存「开始模式」(client.js:17-20)，是第二处只读派生。
4. **失败模式**：读状态 ENOENT 回 auto、其它错 warn(index.js:84-88)；写状态失败吞(:95-96)；HTTP 参数错 400(:199-202)、未知路径 404(:249-250)、头像读失败 warn+404(:239-245)；无 webServer 时跳过路由但系统段照挂(:179-180)。
5. **可替换性**：接口面＝section 名 `liang-mode:rules`、HTTP /liang-mode/*、client dock；换掉后模式段与提示框断；当前两个 profile 都没装，换掉无运行时影响。

## 九、横切结论

- 依赖拓扑是「宿主钩子 + 三份共享件」的星形，没有环形依赖；唯一的硬插件间边是 maid→core-skills，换 core-skills 会连带 maid 装载。
- 生命周期普遍「apply 一次、无 dispose」：只有 dsh-inbox 返回 dispose；其余靠框架回收。失败残留集中在三类：常驻 Map(guards 解锁表)、常驻闭包统计(stream stats)、常驻文件(flow/liang/inbox jsonl)。
- 状态所有权有两处双写要盯：技能表(core-skills 与 maid 同一函数，尚可)、流程状态(maid-flow 与 team_task 板，两套文件)。
- 失败模式分三档：guards「抛」、inbox「回 ok:false」、stream/obs「吞」；吞的那两件降级后调用方都不知道，排障只能看日志。
- 可替换性最高的是 obs(纯旁路)与 stream(单钩子)；最低的是 core-skills(maid 硬 import)与 inbox(AB 外部协议)。

## 系统层-跨侧

> 原本：系统层-跨侧.md（67 行，逐字收录）

# 系统层-跨侧

> 2026-11-02 10:1x；只读；范围＝跨侧四件：工具面四层挂载、两条人设、两套账、两套信箱
> 每件答五问：依赖拓扑／生命周期／状态所有权／失败模式／可替换性
> 行号以现盘为准；DSH 插件根 E:/Dev/DSH-Plugins，AB 插件根 C:/Users/LANE/.astrbot/data/plugins

## 一、工具面四层挂载

### 组成

1. 注册层：宿主 ctx.tools.register／defineTool。maid 的三级解析在 define-tool.js:19-39（包名→绝对路径→直传，永不抛）；dsh-everything 自己一份 defineTool（index.js:53-74）。
2. 插件工具层：maid 的 toolface.js:19 注册 maid_git/maid_target/maid_board/maid_assign/同僚信箱三件/批次制五件（TUI 19、DSH 17）；dsh-everything 注册 dsh_find（index.js:39 inject=['tools']）；dsh-inbox 三件（index.js:156-186）；core-skills 的 skill/skill_load（index.js:334-341）；maid-flow 的 maid_flow（lib/index.js:35-73）。AB 侧对应 astr-tools/main.py:53 的 llm_tool（web_search/web_fetch/recall_messages/onebot_action/find_files/session_tail/event_probe/scene_probe）与 astr-pulse/main.py:33 的 check_state。
3. 过滤层：maid 的 tool-strip.js:21/30 两把纯函数（摘 ask_user_question、摘子代理类），装配边界用 inject=['systemPrompt','tools']（assemble.js:102）；session-wire.js:19 把叫格死闸/零提问/禁子代理/tools/execute 四处 ctx.on 装上。
4. 执行钩子层：同一条 tools/execute 上四家——maid call-gate（call-gate.js:20）、guards 前置链（dsh-guards/lib/index.js:109）、guards 写后闸（text-guard.js:111）、obs 观测（obs-log.js:211）。desktop 装载序：maid 1228 → dsh-stream 1257 → dsh-guards 1332 → dsh-obs 1339 → dsh-everything 1346 → core-skills 1351 → dsh-inbox 1434/1440（cordis.yml）。

### 五问

1. 依赖拓扑：四层都硬依赖宿主的 ctx.tools.register／ctx.on；插件工具之间不互相 import；唯一软依赖是 maid 的 toolface 懒加载 assemble.js（toolface.js:6-7 明写不许改静态 import，否则把 assemble 拉进启动路径）。环：maid 的 call-gate→modules/anchors/gitx 是单向；chain.js/ledger-core/text-blocks 单向；无环。AB 的 llm_tool 走 AstrBot 自己的 filter.llm_tool，与 DSH 的 tools 面完全两套。
2. 生命周期：注册在插件 apply 时发生；过滤在每次请求装配时发生（tool-strip 是纯变换，未命中原样返回，tool-strip.js:9-11）；执行钩子在插件加载时挂上，插件卸载时随 ctx.on 撤。失败残留：session-wire.js:9-14 记过一次 anchors/gitx 没进 deps ⇒ tools/execute 里 ReferenceError 被空 catch 吞掉，台账一条不落、门禁永不跑——修法是把依赖显式传进来，不是靠 catch。
3. 状态所有权：宿主拥有工具表；各插件拥有自己注册的工具；maid 的 call-gate 拥有叫格/门禁/工序状态；guards 拥有搜索解锁计数；obs 拥有日志。第二处写同一份状态的有两处：maid 与 guards 各写各的 tools/execute 日志（call-gate.js 与 dsh-guards/lib/index.js:109，无共享裁决）；toolface 与 session-wire 都往 ctx 上挂东西，但一个注册工具一个挂钩子，边界清楚。
4. 失败模式：define-tool 三级兜底全吞、最后直传定义（define-tool.js:35-36）；tool-strip 未命中即原样返回；guards 命中即 throw（index.js:112-115）；text-guard 写后验语法失败逐字节回滚（text-guard.js:124-127）；obs 写失败只吞；AB 的 tools 用 exc 记日志后回错误串。降级后谁不知道：defineTool 直传时工具形状错由宿主校验，插件侧不知道；guards 的 enabled:false 早退让 text-guard 也不挂（G1），调用方只看到「没拦」。
5. 可替换性：接口面＝ctx.tools.register、ctx.on('tools/execute')、defineTool、assembly.tools。换掉某一层：注册层可换 defineTool 实现（三级兜底就是为换宿主版本）；过滤层是纯函数直接换；执行钩子按 profile 顺序换（四家谁先谁后由 cordis.yml 定）；AB 的 llm_tool 换的是 AstrBot 的工具注册。会断的：模型侧的工具名（改名等于改提示与调用）、maid 的 call-gate（它认工具名与参数）、guards 的规则表。

## 二、两条人设

### 组成

- AB：personas 表（烟青 3810B＋begin_dialogs 316B；烟青-群聊 3484B 无 begin_dialogs；default），system_prompt 是正文，begin_dialogs 是 few-shot；updated_at 2026-11-01 04:21:45。
- DSH：docs/sisters-persona.md（48.9KB，13 节）为文本真源；persona.js:25-109 是运行时副本（九段：PERSONA_RULES/MODE_SYNERGY/CHAIN_RULES/NAME_COLOR_RULES/MAID_PERSONA/SCENE_ENGINEERING/TUI_ROLE_ASSIGNMENT/VOICE_LAYER/MIN_PERSONA）；index.js:458-504 先删 persona 段名再 push sister-persona(order 0)，BMPT 时 push BMPT(order 1)。

### 五问

1. 依赖拓扑：AB 的 DB 只依赖 AstrBot 的 persona 读取；DSH 是 docs → persona.js → sister index → systemPrompt 的单向链，其中 persona.js:58 硬 import maid 的 text-blocks.js 取 CHAIN_POINTER_LINE（text-blocks.js:37），maid 的 text-blocks 不反向 import sister ⇒ 无环，但 sister 对人设链有硬依赖。软引用：docs 与 persona.js 的同步靠 verify-sister-persona 兜底。
2. 生命周期：AB 的 persona 在 AstrBot 加载配置时读，按会话 persona_id 选；DSH 的 persona.js 在插件加载时 import，段落每次 assemble 时注入。销毁：DSH 卸载时 index.js:533-534 把 systemPrompt.assemble 还原；AB 无卸载清理。失败残留：sister 的 syncSisterSections 形状异常只记日志（index.js:485-487），人设段会缺但不报错。
3. 状态所有权：AB 的 personas 表是 AB 侧唯一真源；DSH 的 docs/sisters-persona.md 是 DSH 侧文本真源，persona.js 是运行时副本；sister-persona 段归 sister index。第二处写同一份状态：AB 的 DB 与 DSH 的 persona.js 各存一份「女仆」人设（S5 已列），DSH 的 docs 与 persona.js 也是一份两处。
4. 失败模式：AB 侧 persona 读失败走框架默认，不炸；DSH 侧 persona.js 若 import 不到 maid 的 text-blocks，sister 插件直接起不来（硬依赖）；syncSisterSections 形状异常降级为「人设段缺失」并记日志；docs 与 persona.js 漂移是静默的，没有运行期校验。
5. 可替换性：AB 换的是 DB 行（接口＝persona 表）；DSH 换的是 persona.js 九段与 docs（接口＝sister-persona 段与 CHAIN_POINTER_LINE）。会断的：sister 的 persona.js:58 依赖 maid 的 CHAIN_POINTER_LINE；maid 的 CHAIN_HEAD 是链路纪律全文，sister 只留指针，换掉其一就断链。

## 三、两套账

### 组成

- AB：core_archive.py:51-82 打开副本库（WAL、messages 表、迁移失败降级 9 列）；archive_in(:216) 写入站、archive_out(:245) 写出站，图片按内容 sha256 落 media。
- DSH：ledger-core.js:23-50 台账行（6 列，STATE/ANCHOR 唯一真源）；maid-flow 的 store.mjs:14-38 一条任务一个 JSON＋reviews.jsonl＋current.json；任务板 team_task_* 另存一份任务状态。两套账＝AB 的对话归档 vs DSH 的工作台账；DSH 内部又分 flow 与 board 两套进度。

### 五问

1. 依赖拓扑：AB 的归档依赖 sqlite3 与 core 的钩子；DSH 的台账依赖 fs/crypto，maid 的 assemble 调 ledger-core，flow 调 store/scopes，board 走 team 工具。交叉：AB 归档与 DSH 台账互不依赖；flow 与 board 同记 task-N（store.mjs:2-6 明写不碰任务板），是两套并行真源。
2. 生命周期：AB 归档在插件加载时建表/迁移（_ARCH_READY），每条消息写一次；DSH 台账每次追加写，flow 在 open/review 时写，board 在 create/update 时写。失败残留：归档迁移失败降级 9 列并 warn（core_archive.py:71-75）；flow 的 current.json 会留旧指针（现指 task-6，任务板已 completed，G5）。
3. 状态所有权：AB 的 messages 表归 core_archive；DSH 的台账行归 ledger-core；flow 的 task JSON 归 maid-flow；board 的任务状态归 team 工具。第二处写同一份状态：flow 与 board 都写 task-N 的状态（G5）；AB 的归档是「副本库」，AstrBot 自己的 conversations 是主库，两处都存同一段对话。
4. 失败模式：AB 归档的 _arch_migrate 失败返回 False，调用方降级 9 列，不抛；archive_in/out 整体 try 后 exc 记日志；DSH 台账 append 失败会抛（ledger-core 用 appendFileSync），flow 的 store 也抛，board 的工具层回错误。降级后谁不知道：归档降级只 warn 一次（_ARCH_WARNED）；flow 的旧 current.json 无人对账。
5. 可替换性：AB 换的是归档库（接口＝messages 表与 9/11 列 schema）；DSH 换的是台账文件格式（接口＝LEDGER_HEADER/STATE/ANCHOR）、flow 的 JSON 与 CLI、board 的 team 工具。会断的：读台账的审计脚本、flow 的 precommit/commitmsg 钩子、B 阶段的取证件。

## 四、两套信箱

### 组成

- dsh-inbox：MCP over HTTP（默认 8799，index.js:58），inbox-store.js:23-25 落 _logs/dsh-inbox/sends.jsonl|replies.jsonl，去重键 sha256(session+mode+text) 前 24 位（:28-30）。
- maid peer：文件信箱 peer.js:29-31，<DATA_ROOT>/../mail/<收件人>/inbox|read/*.json＋_log.jsonl，hop>3 不再自动回（:19-20）。两套并存的原因写在 peer.js:8-12：dsh-inbox 在 rc.2 拿不到会话，文件不依赖 DSH 内部结构。

### 五问

1. 依赖拓扑：inbox 依赖 node http/crypto/fs 与 sessionController；peer 只依赖 fs，被 maid 的 modules/peer 与 maid_peer_* 三件调用。两套互不 import；交叉只在「都往桌面会话投递」这一层。无环。
2. 生命周期：inbox 在插件 apply 时起 HTTP server、水合 jsonl、订阅 session/event 收回复（index.js:51-280）；peer 无初始化，发送时建目录。销毁：inbox 的 server 随插件卸载关；peer 无。失败残留：inbox 的 listen 失败只 warn（index.js:259-266，G7），插件仍自报就绪。
3. 状态所有权：inbox 的 sends/replies 两份 jsonl 是唯一跨重启事实（inbox-store.js:8）；peer 的 mail 目录归 peer。第二处写同一份状态：peer 的 _log.jsonl 与 inbox 的 sends.jsonl 各记各的投递；~/.dsh/mail 当前不存在（peer 未启用），inbox 的 _logs/dsh-inbox 只有 replies.jsonl。
4. 失败模式：inbox 的 listen 失败只 warn、不置 enabled:false（G7）；JSON-RPC 错误回错误对象；去重靠 sendKey，重启后从 jsonl 水合（:63-66）。peer 的 send 失败会抛，take 用 rename 原子移动。降级后谁不知道：inbox 端口被占时调用方以为通道就绪；peer 目录缺失时发送会现建，无告警。
5. 可替换性：inbox 的接口＝POST /mcp（JSON-RPC）＋三工具；peer 的接口＝文件目录＋maid_peer_* 三件。换掉 inbox：外部 QQ/AB 的投递口断；换掉 peer：跨会话同僚消息断。两套可以合并，但需要 inbox 先能稳定拿到会话（rc.2 的限制）。

## 核对与系统层-总表（含勘误与 S-01）

> 原本：核对与系统层-总表.md（74 行，逐字收录）

# 核对与系统层 · 总表

> 2026-11-02｜五组核对（问题清单 × 梳理册）＋ 四域系统层分析｜只读

## 一、先更正我自己报错的一条

我先前用正则扫 import 得出「AB 侧 4 个依赖环」，作废。V1 实扫后确认：**模块级无环**，`pulse_beat.py:352` 那行 `from .pulse_engine import load_force_daily_cfg` 是函数内延迟导入，注释就写着「延迟导入：避免与本件成环」。三条 lazy 边（beat→engine、store→arbiter、guards→arbiter）是有意破环之举。

教训：静态扫描算出的结构结论必须落到具体行去核实，不能直接当结论用。

## 二、核对矩阵

| 问题清单 | 对位梳理册 | 条数 | 一致 | 矛盾 | 梳理未覆盖 |
| --- | --- | --- | --- | --- | --- |
| 问题-女仆组 | 梳理-女仆组 | 15 | 10 | 3 | 2 |
| 问题-耦合与人设 | 梳理-链路与人设 | 12 | 8 | 0 | 4 |
| 问题-pulse | 梳理-pulse | 14 | 12 | 1 | 1 |
| 问题-core-memory-tools | 梳理-core-memory-tools | 11 | 8 | 1 | 2 |
| 问题-dsh其余 | 梳理-dsh其余 | 10 | 8 | 1 | 1 |
| **合计** | | **62** | **46** | **6** | **10** |

## 三、六条矛盾（清单或梳理有一边错）

| # | 条目 | 谁错 | 事实 | 依据 |
| --- | --- | --- | --- | --- |
| 1 | Q05 | 清单错 | 命令类工具确实抽锚落痕，真缺口只在 ops_*/run_code | call-gate.js:80 在 :59 的 if 内 |
| 2 | Q10 | 清单与分册同错 | assemble 不是整件不执行 | index.js:227/:239/:308 三次 import 且在用其工厂 |
| 3 | Q14 | 分册过头 | 「静态注入正文唯一落点」不成立，存在双注入 | text-blocks.js:14-16、persona.js:35 |
| 4 | P-06 | 清单错 | 「27 方法」应为类内 25 个 def | 梳理:67 口径正确 |
| 5 | Q-10 | 梳理自相矛盾 | 册内 210 行与 213 行打架，代码站 213 | 梳理:210 vs :213 |
| 6 | G10 | 清单错 | everything 已含同一组 ES 候选 | dsh-everything/lib/index.js:42 |

另有四处计数订正（清单侧）：P-01 30/22、P-07 131 处、P-08 35、P-09 304 行。

## 四、十条「梳理未覆盖」（要补进分册）

- C-02 pulse 块没有 purge 口；C-06 注册失败后读取静默；C-09 HINT 与 sister 甲组同文；C-11 INJECT_TEXT 双注入
- P-07 全插件 131 处 except 与 31/38/56 分布，分册只记了 main 三处静默
- Q03 memory 卸载（分册缺生命周期段）；Q04 pulse 惰性绑定（不在该册范围）
- Q08 EFFORT_PHASE 零读点；Q13 注释占比 32.9%（分册无此读数）
- G1 guards 空链跳过 text-guard（分册未记这条装配例外）

## 五、系统层五问 · 四域横向结论

| 域 | 依赖拓扑 | 生命周期 | 状态所有权 | 失败模式 | 可替换性 |
| --- | --- | --- | --- | --- | --- |
| AB core/memory/tools | 包内无环 | 只有 hygiene 有 start/stop | 归档库双写（同表不同 src） | 三档，注册失败读取静默 | 中 |
| AB pulse | 模块级无环，三条 lazy 边破环 | 只有 main 有卸载，且只 cancel 任务；_CN/_READY_DBS/_PACK/SWALLOWED 四处进程级状态不清 | **st 字典三方共写**（store 造、engine 9 处、beat 1 处、store 落库），无锁无版本 | 125 处 except，31 处只留注释 | 低（compose/engine 耦合） |
| DSH 女仆组 | 无环，sister→maid 单向 | 死闸 armed 后无 consume 会卡到重启 | roster 写者在 hatch；assembly.sections 两插件同写；台账两套 | 桌面档整段降级且运行期无提示 | 中（四个外部契约） |
| DSH 其余 | 星形无环，硬边只有 maid→core-skills | 只有 inbox 返 dispose | 技能表双写（尚可）、flow 与任务板两套 | stream/obs 吞失败，调用方不知道 | 最低是 core-skills |
| 跨侧 | 工具面四层由 bundle 定序 | — | 两条人设、两套账、两套信箱 | — | — |

## 六、据此修正的问题判定

**降级或撤回**：Q05（收窄）、Q10（部分成立）、G10（撤回）、C-09/C-11（D 未覆盖，需再核）。

**加强**：G1（装配例外，非配置问题）、Q02/Q03（桌面档闸整段不跑）、P-02/P-03（改错文件不生效）、链规 Q01。

**新提出**：st 字典三方共写是本轮系统层最重的一条——现状无锁、无版本号、无单一写入口，任何一处改它都可能被另一处覆盖。

## 七、下一步（要动手时按此序）

1. 先补十条梳理未覆盖，让分册与清单口径一致
2. 再动「必改六条」，每条都已有行号与判据
3. st 字典单独设计：定写入口与版本号，再谈动它

本轮只读，未改插件、未重启、未动台账。
## 八、新发现（本轮核对中冒出，已复核）

**S-01 · dsh-inbox 在 profile 里注册了两次**：`C:/Users/LANE/.dsh/profiles/desktop/cordis.yml` 第 1434 行与第 1440 行各一条 `id: dsh-inbox`，配置逐字相同（enabled/port 8799/sessionId 空）。已复核确为重复，非误读。

后果：同一插件被装载两次，端口 8799 会二次绑定，工具面可能重复注册同名工具。

处置：删掉第二条即可，但要重启宿主才生效；重启前须确认没有别的件按行号引用这段配置。


---

# 卷五 · 精简与合并（三份）

## 精简-总表（跨侧口径）

> 原本：事项总账/方案/精简-总表.md（64 行，逐字收录）

# 精简与合并总表（跨侧口径）

> 2026-11-02｜女仆长｜只读评估，未改任何插件
> 分册：精简-AB.md（女仆·AB）、精简-DSH.md（女仆·DSH）

## 一、先立判定标准

能合的三个前提：同一条宿主事件上的相邻职责、同一个 owner、合完仍有独立开关。
不能合的三种：加载隔离造成的必要重复、分属两套框架契约、合了会扩大失败域。

## 二、装载面事实（desktop 档，2026-11-02 实测）

package.json 依赖 11 件；cordis.yml 注册 12 条（dsh-inbox 在 :1434 与 :1440 各一条，配置逐字相同）。
node_modules 里另有 8 条链接不在这 11 件依赖里：

- 死链 7 条——目标目录已不存在：ctx-dedupe-dsh、dsh-obs-log、fuck-long-timeouts、lane-rules-dsh、repo-guard-dsh、skill-router-dsh、text-clean-dsh
- 活链未注册 1 条：maid-flow-dsh（源在 E:/Dev/DSH-Plugins/maid-flow-dsh，profile 没启用）

## 三、已经合过一轮（有源码为证）

- text-clean-dsh → dsh-stream/lib/components/text-clean.js 与 text-clean-rules.js
- ctx-dedupe-dsh → dsh-stream/lib/components/dedupe.js
- repo-guard-dsh → dsh-guards/components/repo-guard.js

dsh-guards 现有 7 个 component：commit-lint、delete-guard、foreground、repo-guard、search-guard、text-guard、wait-agent-guard。dsh-stream 3 个：dedupe、text-clean、text-clean-rules。

结论一：合并方向早已确立——碎插件收进 components/，不是再拆新包。后续候选都按这个形状走。
结论二：AGENTS.md 里「text-clean-dsh 三档兜底」已过期，实际由 dsh-stream 承担；那条口径要改。

## 四、AB 侧不可动的一条

abshared.py 与 pluginlog.py 在四件里各一份副本，sha256 全等（abshared 3c629644cfcb，pluginlog 99bf4c6adab7）。
仓内有生成器 astr-core/tools/gen-shared-copies.py 与判据 check-shared-copies.py，注释写明「四份逐份 sha 相同即 OK，分叉退出 1」。
原因是 AstrBot 逐插件目录加载，插件之间没有共享包路径。合并这四份等于改框架契约，不做；要防的是分叉，判据已经有了。

## 五、两册结论

AB（精简 4／合并 4／不可动 4）：J1 pulse_text_guards.py:123-283 共 161 行坏死码，一调即 NameError；J2 tools_imgprobe 144 行＋tools_props 63 行运行时零引用；H1 engine/beat 22 个方法被 beat 引用、方法体 427 行；H2 pulse_archive 与 core_archive 同库同表，但 pulse 侧 archive_db:43-48 不认 AB_ARCHIVE_DIR。
DSH（精简 6／合并 3／不可动 8）：J-01 cordis.yml:1440 重复的 dsh-inbox；J-02 liang-mode 497 行 JS＋398KB 图片，desktop 档 0 命中（本机 profiles 下只有 desktop 一个档，lane-tui／web 不存在，归档前仍需确认别的根没有装载）；J-03 dsh-obs 的 compaction-tune 154 行、默认关、全仓无 provide('compaction')；H-01 flow 两套账（current.json 指 task-6，task-6.json verdict=in_review，板上 task-6 已 completed）。

两侧线索判定：AB 四条里真的一条是 engine/beat，另三条是假或半真；DSH 六条里真三条（flow 两账、inbox 两邮路、inbox 注册两次），假三条。共同点——看着像重复的，多半是两套不同语义（改写放行 vs 零 IO 判定、写日志 vs 改输出流、文件检索 vs 技能表）。

## 六、跨侧排序

**第一批（低风险，可直接做）**
1. DSH 清 profile 的 7 条死链（本文第二节），顺手删 cordis.yml:1440 那条重复
2. AB 删 pulse_text_guards.py:123-283 与两处被覆盖的 import，同 commit
3. AB 两个零引用 CLI 挪出运行时目录
4. DSH 删 dsh-obs 的 compaction-tune（默认关，装上也不改参数）

**第二批（要先修口径）**
5. AB 归档先统一 AB_ARCHIVE_DIR，再把 pulse_archive.write_direct 缩成转调
6. DSH flow 两套账收编（要先摘 git hook 块与两处 check 引用）
7. DSH persona 由 md 生成（先建生成器）

**第三批（高风险，别急）**
8. AB engine/beat 合并 427 行，牵动 04-088 的 dt 锚与 05-159
9. AB 四份 abshared／pluginlog 合一：AstrBot 用 `data.plugins.<目录>.main` 导入（star_manager.py:1131），若 `data` 在 sys.path 上，兄弟包同样可导入——这一点还差一次探针，验过再谈

## 七、留个判断

AB 侧的合并空间比 DSH 小得多：四件插件职责互斥，真正的重复是 pulse 把 core 的归档、守卫、记忆又做了一遍，而 AstrBot 的逐目录加载让跨插件复用只能靠复制。
DSH 侧的合并空间大，但方向不是再拆包，而是往 components/ 里收——text-clean、dedupe、repo-guard 已经这么干过。
所以两侧的答案不一样：AB 该减件内冗余，DSH 该清装载面并继续收组件。

## 精简-AB

> 原本：事项总账/方案/精简-AB.md（142 行，逐字收录）

# 精简-AB｜AB 侧四插件精简与合并评估

> 范围：`astr-core`(11)＋`astr-memory`(8)＋`astr-tools`(15)＋`astr-pulse`(21，`spec/` 17 件不进运行时)＝55 件／17147 行。
> 只读评估：未改任何源码、未重启。行号取自现盘；重复件用 sha256 实测。

## 〇、先给三条实测底数

1. 四份 `abshared.py` **逐字节相同**：sha16 `3c629644cfcbd3ca`，各 19717 B。四份 `pluginlog.py` 同样相同：`99bf4c6adab7bfba`，各 4097 B。
2. `astr-tools` 里 `tools_imgprobe.py`(144 行) 与 `tools_props.py`(63 行) 在本插件**零引用**（全件名扫描，无 import、无调用），是 argparse 命令行脚本。
3. `pulse_engine` 类内 30 个方法（含 `async def _boot_notice:802`、`async def _send_boot_with_retry:857`）／876 行，`pulse_beat` 引用其中 **22 个、方法体合计 427 行**；beat 自身 10 方法／602 行。全件共 32 个 def，另两个不算类方法：模块级 `load_force_daily_cfg:183`、嵌套在 `_pick_reason` 里的 `ok:400`。

## 一、四条线索判定

### 线索1 `core_toolguard.py` 与 `tools_gates.py` 是不是同一道工具闸 —— **假（不是同一道）**
- `core_toolguard.py:1` 自述「命中危险模式就把可执行字段**改写成**无害命令（fail-closed）」，主体是 `ToolGuard:68`，依赖 `core_const` 的 `RULES/RULE_GUARDS/CMD_FIELDS/SAFE_CMD`；消费方只有 `astr-core/main.py`。
- `tools_gates.py:1` 自述「S8/S10/S11/S12 闸的**纯函数**（零 self、零 IO）」，9 个判定函数（`_env_gate:100`、`_gate_cfg:118`、`_texts_in:139`、`_image_paths_in:168`、`_private_hits:195`、`_bad_image_path:214`、`_is_private:232` 等），消费方是 `astr-tools/main.py` 的 `_gate` 委托、`tools_napcat.py`、`tools_search.py`。
- 词表也不重：`core_const.py` 有 `rm -rf`／`del /`／`Remove-Item`；`tools_const.py` 这三条全无。
- 结论：一个在**改写参数**（astr-core，前置护栏），一个在**返回许可**（astr-tools，工具自检），分属两插件、两语义。唯一可共享的是「危险词表」一层，不是同一道闸。

### 线索2 `pulse_archive.py` 与 `core_archive.py` 是不是同一套归档 —— **半真：同一张表，两套写入口**
- 同：目标库同为 `~/Documents/AB存档/聊天记录.db`、表 `messages`、行口径 `role=assistant`（`core_const.py:432-436` 与 `pulse_archive.py:48` 一致）。
- 不同：core 侧是 `ChatArchive:210`＋`_arch_write:165`，路径走 `AB_ARCHIVE_DIR`（`core_const.py:435`）可覆盖；pulse 侧 `archive_db:43-48` **只认 `PULSE_ARCHIVE_DB`，否则硬编码同一路径**，不认 `AB_ARCHIVE_DIR` ⇒ 换库目录时两边会各写一个库。
- 重复面：`pulse_archive.py:55-100`（`_prepare` 的 WAL/DDL、`_has_col`、`_insert`、`_mid_for`）约 100 行与 core 侧等价。
- 判定：不是「同一套」，是 core 没覆盖直发路径（`core/main.py:94` 只挂 `on_decorating_result`）留下的补丁。可合并，不是重复实现。

### 线索3 `pulse_memory.py` 与 `astr-memory` 是不是两套记忆 —— **假（一套数据，两端代码）**
- 数据真源只有一份 `memory.md`，写入在 `memory_store.py`(555 行)；`memory_pack.py:17/30/47/65` 把「种子／近况／写入」注册进共享件 `abshared`；`pulse_memory.py`(88 行) 只是**客户端适配层**（`bind:23`、`_try_lazy:30`、`seed_text:61`），拿不到就降级。
- 真重叠只有一处指针：`abshared._pack_box:366` 与 `pulse_memory._PACK` 同时持 MemoryPack 引用（同一对象的两个句柄）。
- 结论：不是两套记忆，不宜合并；要动的是那句双指针。

### 线索4 `pulse_engine` 与 `pulse_beat` 职责重叠 —— **真**
- 数字：engine 类内 30 个方法（含 2 个 async）／876 行，beat 引用 22 个（含 `_boot_notice:802`），方法体 **427 行**；beat 602 行 10 方法全在拍内。
- 形态：`EngineMixin(BeatMixin)` 反向继承（`pulse_engine.py:204`），beat 又用函数内 import 回取 engine（`pulse_beat.py` lazy 边）破环；dt 计算留在 engine（`_beat_dt_hours:205`，判据锚在 `:212-213`），拍序留在 beat。
- 结论：真重叠，合并方向是「拍内方法归 beat，engine 只留演化辅助」。

## 二、单子一 · 精简（4 条）

| # | 件与行号范围 | 性质 | 预计减行 | 收益 | 风险 |
| --- | --- | --- | --- | --- | --- |
| J1 | `pulse_text_guards.py:123-283`（`_rank_score`＋`_over_hits`＋`_resolve_overdrive`） | 死码（一调即 NameError） | 161 | 高 | 低 |
| J2 | `astr-tools/tools_imgprobe.py`(全文 144)＋`tools_props.py`(全文 63) | 运行时零引用的 CLI 脚本 | 207 | 中 | 低 |
| J3 | `pulse_beat.py:106/108/110` 与 `pulse_engine.py:106/108/110`（同名 3 行被 `:121-125` 覆盖） | 纯转发/重复 import | 6 | 低 | 低 |
| J4 | `pulse_const.py`（全文 233，纯 re-export） | 壳 | 0（少一层间接） | 低 | 中 |

### J1 删 legacy 死码（161 行）
- 件名+行号：`pulse_text_guards.py:123-283`（`_rank_score:123-136`、`_over_hits:140-190`、`_resolve_overdrive:195-283`）。
- 重叠对象：职责上与 `pulse_arbiter.py:139-311` 的表版同一件事（打分与超限解析）。
- 重叠量：161 行 vs 表版约 170 行，**两套实现只有一套能跑**。
- 谁吸收谁：arbiter 表版吸收此处；删后 `pulse_text:84/86` 的再导出与 `pulse_beat/engine:106/108/110` 的第一次 import 一并改指 arbiter。
- 影响链路：文本判据与拍内仲裁；不改数值口径（表版已在用）。
- 回退一步：单文件 revert 即可（三处 import 改动同 commit）。
- 依据：实跑 `compare.py` 四例全抛 `NameError: name '_expr_rank' is not defined`（`_rank_score:134` 引用的名字只在 `_over_hits` 内部 `:172` 定义）。

### J2 两个 CLI 脚本移出运行时（207 行）
- 件名+行号：`astr-tools/tools_imgprobe.py` 全文 144 行、`tools_props.py` 全文 63 行。
- 重叠对象：无（本插件无 import 者；证据：全件名扫描 `(无)`）。
- 重叠量：207 行不与任何件重叠，属运行时目录里的开发脚本。
- 谁吸收谁：无；建议移到插件外 `scripts/` 或 tools 子目录并加 `__main__` 说明。
- 影响链路：无运行时链路（argparse CLI，不进 llm_tool 面）。
- 回退一步：文件挪回原位即可（无 import 面）。

### J3 删被覆盖的重复 import（6 行）
- 件名+行号：`pulse_beat.py:106/108/110`、`pulse_engine.py:106/108/110`（`from .pulse_text import … _over_hits/_resolve_overdrive/_tier_by_state`），随后 `:121-125` 又从 `pulse_arbiter` 导同名。
- 重叠对象：符号面（3 个名字）重复。
- 重叠量：每件 3 行同名、两件共 6 行是纯冗余；同块里其余 15 行（`ACT_TEXT`/`_parse`/`boost_*` 等）仍活，不能整段删。
- 谁吸收谁：arbiter 组吸收（Python 后写覆盖，现网已是 arbiter 版在跑）。
- 影响链路：无行为变化（覆盖关系不变）；但删后不再依赖 `pulse_text` 的再导出面，可连带 J1。
- 回退一步：恢复两段 import。

### J4 去掉 `pulse_const` shim（233 行，收益低）
- 件名+行号：`pulse_const.py` 全文 233 行，零 def、纯 re-export，`__all__:223`。
- 重叠对象：与 `pulse_drives/pools/rules` 三个真源同名面完全重叠。
- 重叠量：233 行壳；13 个文件引用它（实扫）。
- 谁吸收谁：三个真源吸收；调用方改 `from .pulse_const import X` 为对应真源。
- 影响链路：几乎全部 pulse 件（13 处 import），diff 大但机械。
- 回退一步：保留文件即可（删除属可逆改动，但一处漏改即 import 崩）。

## 三、单子二 · 合并（4 条）

| # | 两件 | 同一件事的证据 | 重叠量 | 吸收方 | 风险 |
| --- | --- | --- | --- | --- | --- |
| H1 | `pulse_engine.py` ↔ `pulse_beat.py` | 拍内编排分住两件，22 方法被调 | 427 行 | beat 吸收 engine 的拍内方法 | 高 |
| H2 | `pulse_archive.py` ↔ `core_archive.py` | 同库同表两处写入口 | ~100 行 | core_archive 吸收 | 中 |
| H3 | 四份 `abshared.py` | sha16 相同、逐字节一致 | 冗余 1263 行 | 抽成共享件 | 高（插件隔离） |
| H4 | 四份 `pluginlog.py` | sha16 相同、逐字节一致 | 冗余 300 行 | 抽成共享件 | 高（同上） |

### H1 engine 与 beat 合成一件
- 件名+行号：`pulse_engine.py:204-876`（EngineMixin）↔ `pulse_beat.py:183-602`（BeatMixin）。
- 重叠对象：职责（拍序与拍内计算）、状态（`st` 字段与 `_last_*`）。
- 重叠量：22 个方法／427 行方法体被 beat 引用（`_umo:218` 按属性访问也算引用）。**行数口径**：AST 的 `def` 行到末语句行，含首尾、不含装饰器与尾随空行；同口径下 21 个非 async 方法为 373 行。若改按「def 行到下一个 def 行」并把空行/注释算进去，则为 451／397 行。
- engine 余下 8 个方法不在 beat 面：`_touch:335`、`_pick_topic:380`、`_scene_phase:507`、`_ask_hist:521`、`_intimacy_line:535`、`_on_rejected:630`、`_quota_limits:740`、`_send_boot_with_retry:857`。`_umo:218` 已被 beat 用（`self._umo`），不属余列。
- 谁吸收谁：`pulse_beat` 吸收拍内 21 方法；engine 保留演化辅助与对 sim 的再导出（`spec/sim.py:330/:342` 直接调表函数）。
- 影响链路：整条拍循环＋`04-088` 判据（SELF sha16 `0c5483bd0e3642bc` 锚在 dt 口径 `engine:212-213`）＋`05-159`。
- 回退一步：两文件同 commit 对调，含继承链 `EngineMixin(BeatMixin)`；回退＝revert 整个提交，不拆半。

### H2 pulse_archive 收进 core_archive
- 件名+行号：`pulse_archive.py:43-125`（`archive_db`/`_prepare`/`_has_col`/`_insert`/`write_direct`）↔ `core_archive.py:29-208`（`_arch_migrate:33`、`_arch_connect:51`、`_arch_write:165`、`ChatArchive:210`）。
- 重叠对象：数据表（`messages` 同库）、职责（写归档行）。
- 重叠量：约 100 行（DDL/WAL/插入/回执四段）。
- 谁吸收谁：`core_archive` 吸收；`pulse_archive` 只留 ≤20 行转调（并统一 `AB_ARCHIVE_DIR` 口径，修掉 `archive_db:43-48` 不认环境变量的分叉）。
- 影响链路：pulse 直发归档、`tools_imgprobe`/`tools_probe` 的读回（同库）。
- 回退一步：保留 `pulse_archive.write_direct` 作为薄壳，回退只需恢复旧文件（调用面不变）。

### H3/H4 四份 abshared／pluginlog 合一（同一理由）
- 件名+行号：`astr-core|astr-memory|astr-tools|astr-pulse` 下各一份 `abshared.py`(421 行)、`pluginlog.py`(100 行)。
- 重叠对象：代码面 100% 重叠（sha16 实测同值）。
- 重叠量：abshared 冗余 3×421＝1263 行；pluginlog 冗余 3×100＝300 行。
- 谁吸收谁：抽成共享包（如 `_shared/abshared.py`）由四插件 import；需 AstrBot 插件目录能被 `sys.path` 覆盖。
- 影响链路：四插件全部（abshared 被 4 件×N 处 import；pluginlog 被 6-8 件用）。
- 回退一步：共享件保留旧副本作 fallback（`try: from _shared import abshared except: from . import abshared`），回退＝删 fallback。
- 前置判断：**今日不可直接合并**（插件独立加载、无共享包机制），只能先用生成器保证四份同步。

## 四、单子三 · 不可动（4 条）

| # | 看着像能合，为什么不能 | 依据 |
| --- | --- | --- |
| N1 | `pulse_memory.py`(88) 与 `memory_pack.py`(84) 不能合成一件 | 一个是客户端、一个是 provider，跨插件；合并会把「取不到就降级」的松耦合变成硬依赖（`pulse_memory.py:30` `_try_lazy`） |
| N2 | `core_toolguard.py`(112) 与 `tools_gates.py`(238) 不能合并 | 语义相反：前者改写参数后放行（fail-closed），后者只判不写；合并会把改写副作用塞进纯函数库，破坏 `tools_gates.py:1` 的零 IO 契约 |
| N3 | `pulse_tables/drives/rules/pools` 四件数据不能并 | 它们是 `spec/sim.py` 与 17,280 拍对拍判据的真源；合并＝重编数值面，`04-088` SELF sha16 `0c5483bd0e3642bc` 会整体变 |
| N4 | `pulse/main.py:557-565` 的 `_MainModule` 看着像兼容壳，实为假时钟注入点 | `__setattr__` 把 `_now` 转发给 4 个子模块（`:560-561`），删了 sim 打桩全失效（`spec/sim.py:101-102` 依赖它） |

## 五、按收益与风险排序

1. **J1 删 legacy 死码**（高收益／低风险，161 行，一调即崩的坏码）
2. **J2 两个 CLI 脚本外移**（中／低，207 行，零引用）
3. **J3 删被覆盖的 import**（低／低，6 行，且为 J1 清路）
4. **H2 pulse_archive 收进 core**（中／中，~100 行，顺带修 `AB_ARCHIVE_DIR` 分叉）
5. **J4 去 pulse_const shim**（低／中，233 行壳但 13 处 import）
6. **H1 engine/beat 合并**（高／高，427 行，牵动 04-088 与 05-159）
7. **H3/H4 副本合一**（高／高，1563 行冗余，需共享包机制）

## 六、先做这个（三条）

1. **J1＋J3 一起做**：删 `pulse_text_guards.py:123-283`，同步 `pulse_text:84/86` 与 `pulse_beat/engine:99-116` 的 import——两处改动同 commit，删的是坏码，回退只需 revert。
2. **J2**：把 `tools_imgprobe.py`、`tools_props.py` 挪出运行时目录（零引用，无链路影响）。
3. **H2**：先统一归档口径（`pulse_archive.archive_db` 认 `AB_ARCHIVE_DIR`），再把 `write_direct` 缩成对 `core_archive` 的转调——顺序不能反，否则改库目录时两边分叉。

## 七、判不准的悬空项

- H1 之后 engine 是否还该留 `_pick_topic/_scene_phase/_intimacy_line` 等 9 个非 beat 方法：它们只被 compose/main 调用，归 engine 还是归 text/compose 需要一次设计裁决。
- H3/H4 取决于 AstrBot 能否给插件一条稳定的共享导入路径（`_shared/` 是否在 sys.path），这一点在 AB 侧无法自证。
- J4 的收益是「少一层间接」，是否值得动 13 个文件，取决于后续还改不改常量面。

## 精简-DSH

> 原本：事项总账/方案/精简-DSH.md（101 行，逐字收录）

# 精简-DSH（2026-11-02 · 只读评估）

> 范围：E:/Dev/DSH-Plugins 下 11 个插件；_shared 与 node_modules 不计。
> 口径：收益＝可删行数/体积；风险＝改动面与回退难度；每条带文件:行号、重叠对象、重叠量、谁吸收谁、影响链路、回退一步。
> 未改任何插件源码、未重启宿主、未写仓内文件。

## 〇、体量读数（find 排除 node_modules）

| 插件 | 文件 | KB | 计行(js/mjs/json/md) | profile 装载 |
| --- | ---: | ---: | ---: | --- |
| maid-agent-team-dsh | 151 | 1951 | 22130 | 是（cordis.yml:1228） |
| sister-mode-dsh | 12 | 217 | 2279 | 是（:1254） |
| dsh-guards | 19 | 110 | 1355 | 是（:1332） |
| dsh-inbox | 8 | 41 | 607 | 是（:1434 与 :1440 各一次） |
| dsh-stream | 8 | 65 | 749 | 是（:1257） |
| dsh-obs | 6 | 40 | 505 | 是（:1339） |
| dsh-everything | 4 | 33 | 419 | 是（:1346） |
| core-skills-dsh | 24 | 189 | 1726 | 是（:1351） |
| maid-flow-dsh | 12 | 65 | 668 | 否（CLI 件，bin 指 lib/cli.mjs） |
| liang-mode-dsh | 7 | 425 | 552 | 否（profile 0 命中） |
| bmpt-preset | 2 | 9 | 12(yml 另计) | 预设定义（profile:1353） |

**liang-mode 的 425KB 拆解**：lib/assets/feng.jpg 199,785B ＋ gu.jpg 198,102B ＝ 397,887B（≈398KB，占 94%）；lib/index.js 11,828B、lib/client.js 7,791B，JS 合计 19,619B（497 行）。⇒ 精简收益是「497 行 JS ＋ 398KB 图片」，不是「410KB 代码」。

## 一、三条先做（收益/风险排序）

1. **J-01 dsh-inbox 重复注册删一条**：收益＝消除二次绑定告警与配置噪声，风险＝极低，5 分钟。
2. **J-02 liang-mode-dsh 整件归档**：收益＝497 行 JS＋398KB 图片，风险＝中（动插件根，需大人点头；sister 文本有一处引用）。
3. **J-03 dsh-obs 的 compaction-tune 组件删除**：收益＝154 行＋1 处挂载，风险＝低（默认关、宿主无 compaction 服务）。

## 二、精简单（壳／死码／纯转发）

| id | 位置（文件:行号） | 重叠对象 | 重叠量 | 谁吸收谁 | 影响链路 | 回退一步 |
| --- | --- | --- | --- | --- | --- | --- |
| J-01 | `~/.dsh/profiles/desktop/cordis.yml:1440-1444`（第二条 id: dsh-inbox） | 同文件 :1434-1438 第一条，配置逐字相同（enabled/port 8799/sessionId 空） | 1 个 profile 条目，100% 重复 | 第一条吸收第二条；删 :1440 段 | 若两条都装载则第二次 `server.listen(8799)` 必失败（代码如此），error 只 warn（dsh-inbox/lib/index.js:259）；但现盘日志无 EADDRINUSE 告警，可能按 id 去重，需重启验 | 把 :1440-1444 四行贴回，重启即复原 |
| J-02 | `liang-mode-dsh/lib/index.js:1-269`、`lib/client.js:1-228`、`lib/assets/*.jpg` | sister-mode 的 persona.js:52 只留一句「模式切换由 liang-mode 每轮给」，无实现重叠 | 497 行 JS ＋ 398KB 图片；profile 0 命中，registry 有 2 条元数据 | 无插件吸收；其「梁神峰/正常」提示面当前无人提供，归档后需把 persona.js:52 改成「本机未装，不生效」 | 三档 profile 均未装载 ⇒ 现在就是死码；client 注入面永不执行；删后唯一影响是那句 persona 文本失指 | 目录移回 + 恢复 registry 两条即回 |
| J-03 | `dsh-obs/lib/index.js:21、:37`；`lib/components/compaction-tune.js:15-30` | 预设里的静态 compaction 配置（bmpt-preset/cordis.patch.yml 的 compaction 块；profile 同） | 154 行组件 ＋ 1 处 mount ＋ 配置键 compactionTune | 静态 preset 配置吸收；运行时调参通路删除 | 组件默认 enabled:false，且全仓无 `provide('compaction')`，装上也不改参数（注释自证三证）；删后行为零变化，只是少一个永不生效的开关 | 还原 component 文件与 :21/:37 两行 |
| J-04 | `maid-agent-team-dsh/lib/chain.js:44-45`（EFFORT_PHASE 与 setEffortPhase） | effort.js 的档位面；effortTargetOf 已改「全档 max」 | 2 行状态＋1 个 setter；全仓零读点（注释自认） | effortTargetOf 吸收；但导出面 16 名有它，删会破 check-entry-uniqueness 的导出断言 | 无行为影响；删或留都不改档位 | 留变量不动，等下一轮改导出面再删；回退＝补两行 |
| J-05 | `sister-mode-dsh/lib/index.js:14-21、:159、:235、:309` | E/F 两张停用卡与 `s=e` 兼容分支 | 约 10 行注释＋1 个 deprecated 分支 | 现行 s 档吸收；e 档只留弃用日志 | 仅影响旧 env 值 DSH_TUI_SISTER=e 的兼容；现役无人用 | 恢复该分支即回 |
| J-06 | `dsh-stream/lib/index.js:1-49`、`dsh-obs/lib/index.js:1-40` | 两件都是「单入口挂两组件」的壳 | 89 行壳；不同业务 | 不合并（见 N-01）；壳可复用模板，不值得动 | 合并包只省一个 profile 条目，失败隔离会变差 | 不动 |

## 三、合并单（同一件事两处实现）

| id | 两侧入口（文件:行号） | 重叠对象与口径差异 | 重叠量 | 谁吸收谁 | 影响链路 | 回退一步 |
| --- | --- | --- | --- | --- | --- | --- |
| H-01 | `maid-flow-dsh/lib/store.mjs:2-8`（flow/*.json）↔ 任务板 `team_task_*` | 都是任务进度账；flow 状态机 pending→in_review→approved/changes_requested，板上是 pending/in_progress/completed；现盘 current.json=task-6、task-6.json=in_review，而板上 task-6=completed | flow 97 行 store＋18 个 json＋CLI 81 行；两套字段 | 任务板吸收 flow：flow 降为「板外本地视图」或直接归档；hook 侧保留 precommit 判据 | 断点：`_shared/core/check-entry-uniqueness.mjs:22` 把 maid-flow 列入口；`check-hooks-sync.mjs:48` 要摘 `# >>> maid-flow` 块；各仓已装的 git hook 块还在 | 恢复 store/CLI 与 hook 块；板上不动 |
| H-02 | `dsh-inbox/lib/inbox-store.js:23-25`（sends/replies.jsonl）↔ `maid-agent-team-dsh/lib/modules/peer.js:11-17`（~/.dsh/mail 文件信箱） | 都是「投递消息→收件人读」；inbox 走 MCP over HTTP 对外，peer 走文件对内；去重/回执字段不同 | inbox 287 行＋store 65 行；peer 约 100 行 | 短期 peer 自吸收（保留）；inbox 修好 rc.2 取会话后再让 inbox 吸收 peer | peer 头注自述「桌面端进程内投递在 rc.2 拿不到会话」（peer.js:11-12）⇒ 现在合了就没投递；影响 maid_peer_* 三件与跨会话协作 | 保留两侧；回退＝恢复 peer 目录读写 |
| H-03 | `sister-mode-dsh/lib/persona.js:1-109`（运行时副本）↔ `docs/sisters-persona.md`（414 行真源） | 九段注入文本 vs 13 节文档；现为人工同步 | 109 行 vs 414 行，同源文本 | md 真源吸收：加生成器产 persona.js（或至少 CI 比对） | verify-sister-persona.mjs 已挂固定件；生成后 WANT 段要对齐（当前缺 TUI_ROLE_ASSIGNMENT，见问题 Q15） | 保留现件；生成器失败即回人工副本 |

## 四、不可动单（看似能合，实际不能）

| id | 对象 | 为什么不能合 | 依据（文件:行号） |
| --- | --- | --- | --- |
| N-01 | dsh-obs ↔ dsh-stream | 不是同一层：obs 写观测/压实日志，stream 改输出流与 messages；合成包会共享失败域，违反两件各自「互不拖垮」的设计 | dsh-obs/lib/index.js:10-18；dsh-stream/lib/index.js:9-25 |
| N-02 | dsh-guards ↔ dsh-stream 的 text-clean | 一个挂 tools/execute 管写盘（语法/范围/回滚），一个挂 llm/stream 管输出文字；对象与钩子都不同 | dsh-guards/lib/index.js:109、components/text-guard.js:111；dsh-stream/lib/components/text-clean.js:19 |
| N-03 | dsh-inbox ↔ maid peer | 方向相反：inbox 是外部→会话入站，peer 是会话↔会话；且 inbox 在 rc.2 拿不到会话，peer 是补偿 | dsh-inbox/lib/index.js:13；peer.js:11-12 |
| N-04 | dsh-everything ↔ core-skills | everything 是 es.exe 文件检索工具（dsh_find），core-skills 是技能注册表（findSkill 查 SKILL.md）；名字里都有 find，对象不同 | dsh-everything/lib/index.js:18、:288；core-skills-dsh/lib/index.js:263 |
| N-05 | maid 的 assemble.js ↔ sister 的 index.js（两个 systemPrompt 包装） | 两插件各包一次 assemble，段 order 互相咬合（-8→0→1→2）；合并要重排注入序，缓存前缀全变 | maid/lib/assemble.js:132-157；sister/lib/index.js:499-535；梳理论证见 梳理-链路与人设.md:114 |
| N-06 | dsh-guards ↔ maid call-gate | 同挂 tools/execute 但语义不同：guards 命中即 throw 且链内顺序固定，call-gate 先叫格死闸再记台账；合并等于改拦截顺序与留痕 | guards/lib/index.js:109；maid/lib/call-gate.js:20；装载序 cordis.yml:1228 < :1332 |
| N-07 | bmpt-preset ↔ sister 的 BMPT 段 | preset 是「插件清单＋压缩配置」的 bundle 定义，sister 是「人设文本段」；一个管装什么、一个管写什么，不能互换 | bmpt-preset/cordis.patch.yml:1-40；sister/lib/index.js:501-502 |
| N-08 | maid-flow ↔ 任务板（作为「删除」而非合并） | 上面 H-01 是合并方向；但「直接删」不可：hook 块、check-hooks-sync、check-entry-uniqueness 三处引用，删了先红 | check-hooks-sync.mjs:48；check-entry-uniqueness.mjs:22 |

## 五、六条线索逐条判真假

| # | 线索 | 判定 | 证据 |
| --- | --- | --- | --- |
| 1 | dsh-obs 与 dsh-stream 是同一层观测 | **假** | obs 管日志/压实（index.js:10-18），stream 管输出文字与 system 去重（index.js:9-25）；钩子分别是 obs-writer 与 llm/stream |
| 2 | dsh-everything 与 core-skills 是两套检索 | **假** | everything 是 es.exe 文件检索（index.js:18、:288），core-skills 是技能注册/查找（index.js:263 findSkill）；无重叠对象 |
| 3 | maid-flow 的 flow/*.json 与 team_task 是两套进度账 | **真** | store.mjs:2-8 自述「不动任务板」；current.json=task-6、task-6.json=in_review（2026-11-01T16:17），板上 task-6=completed |
| 4 | dsh-inbox 的 MCP 邮路与 maid 文件信箱是两条邮路 | **真** | inbox-store.js:23-25 双 jsonl；peer.js:11-17 文件信箱；peer 头注自述 rc.2 补偿 |
| 5 | dsh-guards 与 text-clean／sister 的输出归一是两处实现 | **假** | guards 的 text-guard 管写盘（components/text-guard.js:111），text-clean 管 llm/stream 输出（components/text-clean.js:19）；sister 只管人设文本，不做输出归一 |
| 6 | profile 里 dsh-inbox 注册两次 | **真** | cordis.yml:1434-1438 与 :1440-1444，id/配置逐字相同；总表 S-01 已复核 |

## 六、收益/风险总排序

| 序 | 项 | 收益 | 风险 | 是否需大人点头 |
| --- | --- | --- | --- | --- |
| 1 | J-01 删 inbox 重复条目 | 低（消噪） | 极低 | 否（只改 profile） |
| 2 | J-02 归档 liang-mode | 高（497 行＋398KB） | 中（动插件根＋persona 文本） | 是 |
| 3 | J-03 删 obs compaction-tune | 中（154 行） | 低（默认关） | 否 |
| 4 | J-04 清 EFFORT_PHASE | 低（2 行） | 低（导出面） | 否 |
| 5 | J-05 清 sister e 档 | 低（10 行） | 低 | 否 |
| 6 | H-03 persona 生成化 | 中（防漂移） | 中（要生成器） | 否 |
| 7 | H-01 flow 并入任务板 | 中（两账合一） | 高（hook/检查引用） | 是 |
| 8 | H-02 inbox 吸收 peer | 中（一条邮路） | 高（rc.2 缺陷未修） | 是 |

## 七、悬空项（本轮判不了，需运行期或大人）

1. **inbox 删一条后是否真只剩一个监听**：要重启宿主才能验 8799 的 Listen 数；本轮只读，未验。
2. **liang-mode 归档后 persona.js:52 那句怎么改**：需大人定「保留占位」还是「删句」；本轮只标出。
3. **flow 并入任务板的 hook 迁移**：各仓已装 `# >>> maid-flow` 块，迁移脚本与 reinstall 窗口未做。
4. **persona.js 生成器**：md→js 的生成器未建，先做会手写第二份，不能算合并完成。
5. **bmpt-preset 与 profile 的 compaction 配置重复度**：preset 与 profile 各有一份 compaction 块，是否真重复取决于 preset 切换时的合并规则，需一次运行期对照。

## 八、复跑命令

- 体量：`find <plugin> -type f -not -path '*/node_modules/*' | wc -l`；`du -sk <plugin>`
- liang 体积：`find liang-mode-dsh -type f -printf '%s %p\n' | sort -rn | head`
- inbox 重复：`grep -n "id: dsh-inbox" ~/.dsh/profiles/desktop/cordis.yml`
- flow 两账：`cat ~/.dsh/flow/current.json`；`cat ~/.dsh/flow/task-6.json`
- 死点：`grep -rn "EFFORT_PHASE" maid-agent-team-dsh/lib`；`grep -rn "provide('compaction')" E:/Dev/DSH-Plugins`


---

# 卷六 · 汇总与建议

## 汇总与建议

> 原本：汇总与建议.md（71 行，逐字收录）

# AB/DSH 梳理结论与优化建议

> 2026-11-02 02:0x｜五份清单共 62 条｜四份交叉复查：43 成立／7 质疑｜本文已按质疑修正

## 一、总账

| 来源 | 条数 | 复查后 |
| --- | --- | --- |
| 问题-pulse（女仆1） | 14 | 12 成立＋2 处计数订正 |
| 问题-core-memory-tools（女仆2） | 11 | 9 成立＋2 条质疑 |
| 问题-女仆组（女仆3） | 15 | 13 成立＋2 条质疑（1 条收窄、1 条部分成立） |
| 问题-dsh其余（女仆4） | 10 | 9 成立＋1 条不成立（G10） |
| 问题-耦合与人设（女仆5） | 12 | 本轮未经复查（单列） |

## 二、必改六条（会让守卫静默失效或判据失真）

| # | 位置 | 问题 | 后果 | 修法 | 代价 | 回退 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | dsh-guards/lib/index.js:105-108 | 拦截链为空时提前 return，跳过 :121 的 text-guard 写后闸 | 特定配置下语法校验根本不挂，字面「装了没挂」 | 空链分支也把 textGuard 挂上 | 分钟级 | git checkout 单件 |
| 2 | maid-agent-team-dsh/lib/call-gate.js:26、:137 | 叫格死闸与收口门禁整段包在 if (IS_TUI) | 桌面／BMPT 档整段不跑，闸等于没有 | 把与宿主无关的判定提出 IS_TUI | 小时级 | 同文件 diff 回滚 |
| 3 | call-gate.js:58-59 | 工序闸只认 args.command 且工具名命中 bash/exec | ops_*／run_code 绕过 P1/P2 闸 | 增加 run_code／ops_* 识别，按参数取命令串 | 小时级 | 同上 |
| 4 | pulse_text_guards.py:140、:195；pulse_beat.py:99-116 与 119-131 | legacy _over_hits＿resolve_overdrive 一调即 NameError；同文件两次 import 同名符号后者覆盖前者 | 改 guards 里的实现完全不生效，维护者改错地方 | 删 legacy 两份，pulse_text 再导出改指 arbiter | 分钟级 | 单件 diff |
| 5 | pulse_engine.py:793-800 vs pulse_arbiter.py:256 | _overdrive 调 _over_hits 不传 stage/group，另一处传 | 生档下 9 个键同一拍两把尺（attachment=64.96 时 need 64.86→74.589） | 补传 stage/hour/group，或直接调 resolve_table | 小时级 | 单件 diff |
| 6 | maid-agent-team-dsh/lib/chain.js:35-38 | Number('')===0 使空 pane 归成女仆长链规 | 探针 empty→head 为真；判不出时按最严要求这句被绕过 | 先判空串再判数值 | 分钟级 | 单行回滚 |

## 三、口径偏差（不改会持续误判）

| # | 位置 | 问题 | 修法 |
| --- | --- | --- | --- |
| 7 | pulse_engine.py:212-213 vs pulse_tick.py:551 | 兜底 dt＝5 秒与默认 5 分钟差 60 倍（后者是默认形参非首拍分支，口径订正） | 统一到 BASE_DT_HOURS 常量 |
| 8 | astr-tools/tools_napcat.py:344-373 | 发消息三支路无会话归属比对（_ctx 只出现在 93/415 撤回支路） | 发送前补 _ctx(event) 比对 |
| 9 | astr-core/main.py:79-81 等 | on_llm_response 多插件无 priority，执行序不定 | 加 priority，或把 scene 合到一处 |
| 10 | sister-mode persona.js:2,15 与 DB personas | 人设两条真源（烟青 3810／群聊 3484） | 定同步口径或共用段抽一份 |

## 四、结构与维护（不必急，但会持续长债）

- P-01 engine/beat 职责重叠：engine 30 个方法里 22 个是拍内逻辑（计数按实测订正）
- P-06 compose 过载：25 方法／30 处 except，_gen_sync 与 _send 各 200／171 行
- P-07 吞没面：全插件 131 处 except，其中 31 处只留注释（计数按实测订正）
- P-08 建库与迁移同函数，35 处 try 挤在 676 行
- P-09 main.py 三方法 304 行占 55%（实测订正）
- P-10 pools 964 行只有 2 个函数，纯数据住代码
- Q04 call-gate 有一份死副本（准确位置 index.js:78 声明／:121 读／:152 写，原清单行号需改）
- G5 flow/current.json 的 task-6 停在 in_review，任务板已 completed：两套进度源

## 五、被复查驳回或收窄的（不再作为问题）

- G10「everything 缺 ES 路径」不成立：dsh-everything/lib/index.js:42 已含同一组候选
- G6「两个 profile」现盘只有 desktop 一处可核
- G9「未注明」不成立：dsh-obs/lib/index.js:34-36 已写明默认关是有意的
- Q-02「scene_probe 偷偷写盘」不成立：docstring 已写 scorecard 落 data/scene-probe/
- Q-08 判据不足：归档取最终 chain 文本是明示行为，缺「须存守卫前原文」的验收前提
- Q05「bash 写盘不落痕」收窄：call-gate.js:80 在 :59 的 if 内确有落痕，真缺口只在 ops_*/run_code
- Q10 部分成立：assemble 的 apply 不跑，但桌面分支仍 import 并用 registerMaidSkills／defineTool

## 六、优化建议（按性价比排）

| 档 | 建议 | 代价 | 回退 |
| --- | --- | --- | --- |
| 立做 | 必改六条中的 1／4／5／6 四处（都是单件小改） | 各分钟～小时级 | 单件 diff |
| 立做 | 删 pulse 两份 legacy 与双 import，spec 加「同名符号只许一处来源」断言 | 分钟级 | 单件 diff |
| 次做 | call-gate 两处闸脱 IS_TUI、补 run_code／ops_* 识别 | 小时级 | 单件 diff |
| 次做 | dt 口径统一出 BASE_DT_HOURS | 小时级 | 单件 diff |
| 次做 | 补 guards 空链挂载的单测（现无覆盖） | 小时级 | 删用例 |
| 排队 | compose 拆 generate／guard／deliver 三件 | 天级 | 分支保留 |
| 排队 | pools 964 行迁 json，加载期验 schema | 天级 | 保留旧件一版 |
| 排队 | engine/beat 职责搬家（22 个拍内方法） | 天级 | 分支保留 |

## 七、边界

本轮只出清单与建议，未改任何插件代码、未重启、未动台账原文。要动手另开施工阶段。

---

# 附录 A · 按插件链路的议题索引（表决用）

> 分组口径：一条链路一组，组内问题一起议、一起表决。全票通过为上，过不了记反对理由与备选。

| 组 | 链路 | 范围 | 议题数 | 状态 |
| --- | --- | --- | ---: | --- |
| A | AB 入站链 | core：清洗 → 会话拆分 → 条件段注入 → 输出规范化 | 待填 | 待开局 |
| B | AB 记忆链 | astr-memory 全件 ＋ pulse_memory 客户端面 | 待填 | 待开局 |
| C | AB 表达链 | pulse：tick → arbiter → compose → 发送 | 待填 | 待开局 |
| D | AB 工具链 | astr-tools 八工具 ＋ S8/S10/S11/S12 闸 | 待填 | 待开局 |
| E | AB 存档链 | core_archive ＋ pulse_archive（同库同表两写入口） | 待填 | 待开局 |
| F | DSH 回合链 | call-gate → assemble → guards → stream → obs | 待填 | 待开局 |
| G | DSH 团队链 | maid：链规／分工／任务板／复审／台账 | 待填 | 待开局 |
| H | DSH 人设链 | sister-mode ＋ persona 真源 ＋ liang-mode | 待填 | 待开局 |
| I | DSH 装载面 | profile／bundle 顺序／node_modules 死链／启动成本 | 待填 | 待开局 |
| J | 跨侧 | 人设两真源、两套账、两条邮路、AB↔DSH 投递 | 待填 | 待开局 |
