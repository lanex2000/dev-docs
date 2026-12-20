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
