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
