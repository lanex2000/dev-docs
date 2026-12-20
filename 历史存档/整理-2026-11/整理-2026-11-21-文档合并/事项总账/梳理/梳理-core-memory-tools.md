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
