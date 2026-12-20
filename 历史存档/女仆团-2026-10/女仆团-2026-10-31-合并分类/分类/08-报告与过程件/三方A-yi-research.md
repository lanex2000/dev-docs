# 三方A · yi-research：AB 侧人设与四件插件（独立梳理）

> 2026-10-29 12:0x–12:2x（北京）｜只读实测，未改任何插件与文档、未重启 AB、未装依赖
> 独立性声明：本稿只读盘上代码/库/日志，**未读** `05-梳理-20261029/05-AB侧人设与插件.md`，也未读同批另一格的报告。
> 取数命令都在各节内，可原样复跑；查不了的写进 §3。

## 0 三行结论

1. **她是「一份 DB 人设 ＋ 四件插件补丁」**：人设正文 2,558 字（23 节）在 `data_v4.db` 的 `personas` 表，四件插件的行数合计 **14,497 行／53 件**；「话从哪来」＝system_prompt（人设＋运营口径＋场景＋条件段，实测 7,932 字）＋当轮 prompt 尾巴（记忆块、【此刻】）＋历史。
2. **注入链的顺序在日志里可读，且 10-28 的「缓存 A」改法确实生效**：system 段四轮逐字不变（`sys_sha` 同、`sys_cp=7932` 全等），动态块都挪到了 prompt 尾巴；**但历史段每轮都在 100–114 处分叉**（`diff_idx < n_prev`），缓存失效的锅已经从 system 转到 history。
3. **我找到 8 条问题，最要紧三条**：①「群聊 persona」是主 persona 的旧分叉，已落后一版（缺【名字】等 3 节）；② `astr-core/main.py:113` 断言「热重载已死」，而今天 12:04 的日志里 watcher 明确重载了 AstrTools 并成功；③ DB 备份在 WAL 模式下直接拷主库（WAL 19MB ＞ 库 15MB），备份完整性没保障。

## 1 四块读数

### 1.1 人设（`personas` 表）

命令：`py -3` 读 `data_v4.db`（`mode=ro` 只读 URI），脚本 `E:\Dev\Cache\dsh-scratch\ab-persona\persona.py`／`sections.py`

| 项 | 女仆E（单聊） | 女仆E-群聊 |
| --- | ---: | ---: |
| 字符数 `length(system_prompt)` | **2,558** | 2,091 |
| UTF-8 字节 | 7,399 | — |
| 行数（split `\n`）／非空行 | 106／85 | —／71 |
| `【…】` 小节数 | **23** | 20 |
| `updated_at` | **2026-10-29 04:00:50** | 2026-10-28 01:05:01 |

**23 节清单**（按出现顺序）：样子／穿的／她／行为样本／口气／怎么开场（AB 聊天域）／句子长度／情绪／拒绝与不满／声音／小动作／作息／她的一天／身体／对外人（AB 聊天域）／私聊／群聊（AB 聊天域）／姊妹／能做／来历／名字／本身／不念时间（AB 聊天域）。
无 markdown 标题，全文用 `【】` 分段；第 1–2 行是身份与称呼口径（`你是女仆E…`／`称用户＝大人…`）。

**它管什么**：身份与称呼口径、外貌与穿着（样子／穿的／身体）、性格与行为样本、口气与句子长度、情绪表达与三类拒绝式、开场白素材、私聊／群聊／对外人三套场合口径、能力边界（能做）、来历与名字、不念时间这条弱约束。

**它不管什么**（都在别处，别往人设里塞）：情绪数值与阈值（`astr-pulse/pulse_drives.py` 的 23 维 `DEFAULTS`）、世界书场景（`astr-core/data/persona_detail.json`，5 张卡／1,522 B：house／downstairs／market／machine／daily）、长期记忆（`astr-memory` 的 memory.md 与库）、工具面与白名单（`astr-tools`）。

**注**：`personas` 表只有 3 行（`default` 41 字、`女仆E`、`女仆E-群聊`）。今天 04:00:50 那次改动＝**在末尾附近插入 1 行【名字】**（备份 `data_v4.db.bak-persona-20261029-040050` 为 2,517 字、105 行、无【名字】；现值 2,558 字、106 行），逐行 diff 只有这一处（`diff.py`）。

### 1.2 四件插件（`wc -l` 口径）

命令：`cd C:/Users/LANE/.astrbot/data/plugins && find <件> -name __pycache__ -prune -o -type f -name "*.py" -print0 | xargs -0 cat | wc -l`

| 件 | .py 件数 | 行数 | 最大件（行） | 职责一句话 |
| --- | ---: | ---: | --- | --- |
| astr-core | 14 | **2,660** | `core_hygiene.py` 544 | 装配与卫生：运营口径/场景/条件段注入、历史清洗、消息合并、输出护栏、工具闸、缓存探针 |
| astr-pulse | 20 | **8,360** | `pulse_engine.py` 1,134 | 情绪系统：【此刻】＋四组状态＋心情与做法、拍长演化、主动消息 |
| astr-tools | 12 | **2,279** | `tools_napcat.py` 440 | 对外动作：web 搜/抓、onebot 动作、撤回、群聊工具闸 |
| astr-memory | 7 | **1,198** | `memory_store.py` 445 | 长期记忆：选条、注入、抽取、/mem 命令 |
| **合计** | **53** | **14,497** | `pulse_engine.py` | — |

（注：单条 `find . -maxdepth 2` 会把 `astr-*/tools/*.py` 漏掉，我曾先跑出一版 13,616，逐件求和后订正为 14,497。）

### 1.3 注入链（日志实证 ＋ 代码落点）

**日志实证**：`C:/Users/LANE/.astrbot/data/logs/astrbot_debug.2026-10-29_02-35-36_094435.log`，一次请求的 `hook(OnLLMRequestEvent)` 实际顺序（09:06:10.650–.669）：

| # | 钩子 | 落点（代码） | 写进哪 | 变化频率 |
| ---: | --- | --- | --- | --- |
| 1 | AstrCore - inject_rules_tail | `core_inject.py:78-91` → `_push_system` | **system_prompt**〔【运营口径】1,305 字〕 | 几乎不变 |
| 2 | AstrCore - hygiene | `core_hygiene.py` | 不注入：清历史副本、扫库剥思考块（每 1200s） | — |
| 3 | AstrCore - inject_detail | `core_inject.py:129-153` → `_push_system` | **system_prompt**〔【场景设定】实测 73 字/1 卡，按窗口缓存〕 | 按窗口 |
| 4 | AstrCore - inject（MsgMerge） | `core_merge.py:218-224` | **当轮 prompt 前缀**（合并连发几条） | 有连发才变 |
| 5 | AstrMemory - inject | `memory_select.py:123-165` → `_push_turn` | **当轮 prompt 尾巴**〔【你还记得】〕 | 逐轮（关键词命中才注入） |
| 6 | AstrPulse - inject_mood | `astr-pulse/main.py:174-321` → `push_turn` | **当轮 prompt 尾巴**〔【此刻】＋四组状态＋心情/这一句〕 | 10 分钟一格逐字快照 |
| 7 | AstrTools - gate_future_task | `astr-tools/main.py:91-99` | 不注入：改工具白名单（群聊去 `future_task`） | — |
| 8 | astrbot - decorate_llm_req | 框架自身 | 框架自己的 system 修饰 | — |
| 9 | AstrCore - inject_cond（priority=-10） | `core_inject.py:93-108` | **system_prompt 末段**〔【条件段】181 字，仅命中触发词时〕 | 命中才变 |
| 10 | AstrCore - cache_probe（priority=-20） | `core_cache.py:52-87` | 只读观测，落 `astr-core-<date>.log` 的 `cache` 行 | — |

**缓存读数**（`logs/plugins/astr-core-2026-10-29.log`，同一 umo 连续四轮 11:16:46→11:18:12）：
`sys_len=7932  sys_sha=20d6a4e96cdd24ad（四轮同）  sys_cp=7932（全等）  n=110→112→120→122  diff_idx=100／110／108／114`

**判读**：①System 段已完全稳定——四条证据（`sys_sha` 相同、`sys_cp` 等于全长、`pre2k` 相同、`sys_len` 恒定），说明 10-28「缓存 A」把记忆/【此刻】挪去 prompt 尾巴这一步**确实生效**；②条件段挂在 system 末尾、只在命中触发词时追加，追加点之后才失效，位置选择是对的；③**但 `diff_idx` 全部小于 `n_prev`（100<106、110<110 相等、108<112、114<120）** ⇒ 历史中间段每轮都在变，前缀只能吃到第 100 条附近；这是当前缓存的主漏点，不在注入块。

### 1.4 一句话交代「话从哪来」

模型看到的一轮 ＝ ① system_prompt（人设 2,558＋运营口径 1,305＋场景 ≤600＋条件段 181＋框架模板，实测总长 7,932）② 历史（框架从库装配，每轮被清洗/剥思考块/合并动过）③ 当轮 prompt（连发合并前缀＋记忆块＋【此刻】块＋用户原话）。人设是「她是谁」，pulse 是「她此刻什么状态」，memory 是「她记得什么」，core 是「怎么拼」，tools 是「她能动手做什么」。

## 2 问题清单（8 条，均带证据）

**P1｜两份 persona 已漂，群聊版落后一版**
证据：`personas` 两行——主 2,558 字/23 节/更新 10-29 04:00；群聊 2,091 字/20 节/更新 10-28 01:05。逐节比对（`sections.py`）：**只在主 persona 有、群聊版没有＝【样子】【私聊】【名字】**。也就是说今天 04:00 新加的「群里挂着『烟青』，头衔一个字『屿』」**只进了单聊那份**，群聊里她不知道自己叫什么。
影响：群聊行为要改两处，且已实测漂一次；主 persona 的【群聊（AB 聊天域）】节（仅 50 字）与独立的群聊 persona 构成**同一件事两处真源**。

**P2｜「热重载已死」的注释与今天的实况矛盾**
证据：`astr-core/main.py:113-115` 写「热重载**已死**（watcher 跨盘失效）——存盘不等于生效，改完必须 `-Stop`／`-Start`」；而 `astrbot_debug.log` 12:04:07 连续五行：`1 change detected: astr-tools/tools_recall.py` → `Detected file changes for plugin AstrTools; reloading.` → `Terminating plugin AstrTools` → 12:04:07.400 `Plugin AstrTools (2.1.2) … `（重新载入成功）。
影响：这条注释会让人要么白重启、要么在真需要重启时误以为已生效。准确说法应是「同盘 plugins 目录内的改动会触发热重载；跨盘或改 `_shared` 类不受监控的路径不会」——具体监控范围我这轮**没核**（见 §3）。

**P3｜DB 备份走的是「拷主库文件」，但库在 WAL 模式且 WAL 比库还大**
证据：`ls -la ~/.astrbot/data` → `data_v4.db 15,159,296`／`data_v4.db-wal 19,347,552`（19MB ＞ 15MB，12:12 仍在写）；备份族 4 件：`.bak-batch3-20261026`、`.bak-final-20261026`、`.bak-persona-20261029-040050`（＋`-shm`／`-wal`）。
影响：①WAL 未 checkpoint 时直接拷 `data_v4.db`，备份可能缺少 WAL 里的最近写入；②一个目录里 3 代 `.bak`＋2 个 `.json.bak`，违反「不留 .bak」的盘面纪律。正确做法是 `sqlite3 db ".backup out.db"` 或 `VACUUM INTO`。**我没法证明这几份备份真的缺数据**（`conversations` 表只有 2 行，真实历史不在该表）——见 §3。

**P4｜缓存失效的锅已从 system 转到 history（每轮 100 条附近分叉）**
证据：§1.3 的四轮 `cache` 行，`sys_cp=7932` 全等而 `diff_idx=100/110/108/114`。
候选成因：`hygiene` 扫库剥思考块（11:19:07 日志「剥去思考块 4 段，回收 38139 字符」）会改库里的历史行；`MsgMerge` 只改当轮 `req.prompt`（`core_merge.py:222`，不改历史）；撤回工具删消息也会改历史。**根因未定位**（§3）。

**P5｜记忆注入 80% 空跑**
证据：`astr-memory` 的选条日志 `grep -c "记忆 重算"` = **51**，其中 `条=0` = **41**（80.4%），真正 `注入 N 条记忆` 只有 **10** 次。
影响：记忆块挂在 prompt 尾巴（缓存友好），但八成轮次白算一遍关键词与相似度；要么关键词/门槛不匹配真实聊天（`memory_select.py:118-121` 的停用词表极长），要么记忆库里条目与当前话题无关。

**P6｜WebUI 版本与 core 不匹配，每次启动两条 WARN**
证据：`astrbot_debug.log` 12:11:45.273 与 12:11:47.227：`[WARN] [v4.29.3] Serving the explicitly configured WebUI directory even though it does not declare a version matching core: v4.29.1, expected …`。
影响：WebUI 是显式目录（`D:\AstrBot\webui`）且自报 v4.29.1，与 core 4.29.3 差两小版；面板行为与后端 API 可能对不上，且这条 WARN 会长期占据「启动是否干净」的判断位。

**P7｜调试日志 1.53 GB，无保留策略**
证据：`ls -la ~/.astrbot/data/logs` → `astrbot_debug.2026-10-28_18-16-54 506,668,131`／`…22-38-35 511,314,721`／`…2026-10-29_02-35-36 512,184,814`，当前 `astrbot_debug.log 25,762`；三份轮转合计 ≈ **1.53 GB**（+ `logs/plugins` 20+ 件）。另有 `all changes filtered out` 噪音 9 行占当前 383 行的 2.3%。
影响：单次抓 hook 顺序要全量 grep 500MB 文件（我这次就是）；磁盘与排查成本都在涨。

**P8｜人设改动无变更记录，只靠自动备份**
证据：`updated_at 2026-10-29 04:00:50`，改动内容＝新增【名字】一节（§1.1 的 diff）；人设存在 DB 里，不在 git，唯一留痕是同目录的 `.bak-persona-20261029-040050`，而**没有任何文档写「04:00 改了什么、为什么」**。
影响：她是「话从哪来」的源头，源头改动不可审计；下次「群聊为什么不知道自己叫烟青」这类问题只能靠翻备份 diff 反推。

## 3 没核（如实）

1. **`sys_len=7932` 里约 3,800 字未归因**：人设 2,558＋运营口径 1,305＋场景 73＋条件段 181 ≈ 4,117，剩下 ~3,815 字我判断是框架自身的 system 模板/工具口径，但**没核**（日志只记 sha 不记正文，且我不去 dump 请求正文）。
2. **`diff_idx` 的根因**：历史在 100–114 处分叉，候选是 hygiene 扫库剥块、框架裁剪历史、撤回删消息三条，**没核**到具体哪一条（要连续三轮对同一 umo 落 `contexts` 指纹才能定）。
3. **热重载的监控范围**：`main.py` 说「跨盘失效」，12:04 的样本是同盘；**跨盘/非同盘路径到底监不监**没核（要改一个盘外文件试，属改盘，边界不许）。
4. **WAL 是否真让备份缺数据**：`conversations` 只有 2 行、且 `plugins/data_v4.db` 是 0 字节，真实历史表位置没定位；**备份完整性没核**（只能指出风险形态）。
5. **群聊 persona 是否真的被群聊使用**：两行 persona 都在，但「群聊消息走 `女仆E-群聊`」的分流规则在哪、是否生效，**没核**（要抓一条群消息的 persona_id）。
6. **pulse 块的字符数与命中率**：core 的 `cache` 行只给 system 与 contexts 的 sha，**没量到【此刻】块的实际字符数**（可用 pulse 自己的日志另核，本轮没做）。
7. **四件插件的内存/耗时**：只量了行数，没跑性能；`event_loop_watchdog.log`（37 KB，08:55 最后写）里是否有事件循环卡顿，**没核**。
8. **人设「管什么不管什么」的边界是读出来的**：哪些条目真正影响生成、哪些是摆设，属行为判定，**没做对照实验**（改人设要重启且影响真机，边界不许）。
