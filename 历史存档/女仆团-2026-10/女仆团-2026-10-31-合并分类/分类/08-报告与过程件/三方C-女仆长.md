# 三方梳理·C（女仆长）：AB 侧人设与插件

> 独立性声明：这份是我自己现盘查的，**没读** 三方A／三方B 的报告；写完后才发现与我 10-29 早先那份 `05-AB侧人设与插件.md` 有一处冲突（见 §四-1），已如实记下并改前者。

## 〇、三行结论

1. 人设是**纯人格件**（2,558 字符／23 节），不含任何操作规矩；四件插件 13,203 行，规矩全在注入块里。
1-b. **自纠①（10-29 12:2x）**：我最初数的是「各件根目录下的 .py」（44 件／13,203 行），**漏了子目录**；把 `modules/` 等子目录算进来是 **53 件／14,503 行**。三方 A 报 14,497 行，差 6 行属快照时点（它量的时候 jia-plan 的改动还没落）。今后四件行数一律用「递归含子目录」的口径。

2. 注入链的实际顺序与「谁写哪儿」能查死：system 侧由 core 与 memory 写，当轮末尾由 pulse／memory 写，历史由 core.hygiene 清。
3. 硬问题四条：日志级别 DEBUG 导致日志爆炸（今天 12.7MB）／12 件超 400 行阈值／「你·您」无口径／pulse 与 tools 的 metadata 描述与实测行为有差。

## 一、人设（现盘读数）

- 位置 `data_v4.db` → `personas.persona_id='女仆E'`；**2,558 字符／23 节**。
- 小节：样子·穿的·她·行为样本·口气·怎么开场（AB 聊天域）·句子长度·情绪·拒绝与不满·声音·小动作·作息·她的一天·身体·对外人（AB 聊天域）·私聊·群聊（AB 聊天域）·姊妹·能做·来历·名字·本身·不念时间（AB 聊天域）。
- 管什么：外形／习惯／口气／句子长度／开场样式／拒绝三式／情绪四档。
- 不管什么：引用回查、歧义、撤回、连发、缓存——这些**一条都没有**，全在插件（`pulse_text._scene_block` 与 `core` 口径段）。

## 二、四件插件（`wc -l` 现盘）

| 件 | 行数 | 件数 | 最大三件 |
| --- | ---: | ---: | --- |
| astr-core 2.1.2 | 2,660（自纠①） | 14（自纠①） | core_hygiene 544／core_const 433／core_guard 334 |
| astr-pulse 2.1.2 | 8,366（自纠①） | 20（自纠①） | pulse_engine 1,134／pulse_compose 1,028／pulse_pools 870 |
| astr-tools 2.1.2 | 2,279（自纠①） | 12（自纠①） | tools_napcat 440／tools_recall 359／tools_search 255 |
| astr-memory 1.1.2 | 1,198 | 7 | memory_store 445／memory_select 168／memory_extract 126 |
| **合计** | **14,503（自纠①）** | **53（自纠①）** | — |

## 三、注入链（证据＝日志原文顺序）

```
inject_rules_tail → hygiene → inject_detail → inject → AstrMemory.inject
→ AstrPulse.inject_mood → gate_future_task → decorate_llm_req → inject_cond → cache_probe
```

| 落点 | 谁 | 证据 |
| --- | --- | --- |
| `system_prompt` | core 的运营口径／条件口径／世界书 | `core_inject.py` 三处 `push_system` |
| 当轮 prompt 末尾 | **pulse** 的【此刻】＋场景块 | `main.inject_mood` → `push_turn(req, _mood_block)` |
| 当轮 prompt 末尾 | **memory** 的记忆块（≤2 条／≤600 字） | `memory_select.py:163` `_push_turn(req, block)`；descr 明写「不进 system」 |
| 历史 `req.contexts` | core.hygiene 剥前缀／时间戳／思考／旧工具输出／**注入块与图片** | `_strip_history` + 10-29 新增 `_strip_inject_tails`／`_drop_history_images` |

## 四、问题清单（我这份的判断）

1. **我早先那份文档错了一格**（自纠）：我把 memory 的落点写成「system_prompt／push_system」，实测是 **当轮末尾**（`memory_select.py:163`）。已在 `05-AB侧人设与插件.md` 改过来。
2. **日志级别 DEBUG 是噪音源头**：`Plugin AstrTools log level: DEBUG`；今天 `astrbot_debug.log` 一天涨到 12.7MB，去重后只剩 473KB（−96%）。建议把 tools／core 的 DEBUG 关掉，只留 INFO。
3. **12 件超 400 行**（域件阈值 400 是自己定的规矩）：core_const 433、core_hygiene 544、pulse/main 556、compose 1028、engine 1134、pools 870、store 518、text 681、guards 498、tick 645、tools_napcat 440、memory_store 445。要么拆、要么把阈值与理由写进契约（现在是两头不靠）。
4. **称呼口径缺失**：「公开场称您」在人设，私聊该用「你」没写；场景块也没约束 ⇒ 会话里漂移（已派 P7）。
5. **两处 metadata 描述与实测有差**：tools 的 desc 说「撤回顺序为最新 N 条」，实测还有判读链与 dry-run；pulse 的 desc 写「v2.1.2」，而 `metadata.yaml` 里没写版本号（只有 desc 文字里提）。描述件与代码同源问题，改代码时容易忘。

## 五、没核

- 人设在 DSH 侧（`sister-persona`）与这边的一致性没逐句比（只知「同源不同步」）。
- `pulse_pools.py` 870 行是纯数据还是逻辑，没逐段读。
- 四件的 `abshared.py`（四份 174 行）是否逐字相同，没做 sha 比对。
