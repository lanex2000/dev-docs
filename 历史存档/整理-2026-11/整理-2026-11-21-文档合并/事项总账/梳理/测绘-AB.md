# 架构测绘 · AB 侧（AstrBot 四插件）

> 2026-11-02 01:2x 生成；行数＝文件行数；依赖兄弟＝按文件中 import 的本地模块；钩子＝@filter 注册点

| 插件 | 件 | 行数 | 职责 | 依赖 | 钩子 | llm_tool |
| --- | --- | --- | --- | --- | --- | --- |
| astr-core | core_hygiene.py | 627 | core_hygiene.py —— 洗历史（前缀 时间戳 思考块 旧拒答 旧工具输出 注入副本）+ 后台扫库 + 人设 | contextlib, astrbot | - | - |
| astr-core | core_guard.py | 494 | core_guard.py —— 输出侧规范器：半角标点 全角斜杠 Markdown 尾巴问句 密文打码 + 同回合去重 | astrbot | - | - |
| astr-core | core_const.py | 457 | core_const.py —— 机制层共享常量：规则文本、正则、阈值、块标记 + 三个无状态注入原语   依赖：仅标准 | - | - | - |
| astr-core | abshared.py | 421 | 四件共用纯函数——sha12／push_system／purge_marks／bigrams／swallow（无 IO，除 SWALLOWE | types | - | - |
| astr-core | core_archive.py | 266 | core_archive.py —— 出站入站另存一份（SQLite 归档，永不裁剪），图片按内容哈希落 media   | contextlib, astrbot | - | - |
| astr-core | core_merge.py | 224 | core_merge.py —— 同会话连发防抖合并（窗口内只放行最后一条，前几条正文并入 prompt 前缀）   依 | astrbot | - | - |
| astr-core | core_inject.py | 153 | core_inject.py —— 注入通道：运营口径（RULES_CORE COND）+ 世界书卡 + 强制载入（已停 | astrbot | - | - |
| astr-core | core_cache.py | 126 | core_cache.py —— 请求装配处插桩（只读、只进日志）：定位每轮前缀从哪一分叉   依赖：pluginlog | - | - | - |
| astr-core | main.py | 122 | main.py —— astr-core 插件入口：只放合成类与钩子注册，业务、文案、正则、阈值全在七个职责模块   依 | astrbot | on_llm_request, on_astrbot_loaded, on_plugin_unloaded, on_llm_response, event_message_type, on_using_llm_tool, on_decorating_result | - |
| astr-core | core_toolguard.py | 112 | core_toolguard.py —— 工具调用前护栏：命中危险模式就把可执行字段改写成无害命令（fail-close | astrbot | - | - |
| astr-core | pluginlog.py | 100 | 四件统一的插件日志——时间／件名／级别／事件＋k=v，只 append；失败不挡业务 | - | - | - |
| astr-memory | memory_store.py | 555 | - - coding: utf-8 - -   memory_store —— memory.md 读写、条目分区、计数 | io, astrbot | - | - |
| astr-memory | abshared.py | 421 | 四件共用纯函数——sha12／push_system／purge_marks／bigrams／swallow（无 IO，除 SWALLOWE | types | - | - |
| astr-memory | memory_select.py | 241 | - - coding: utf-8 - -   memory_select —— 选条与拼块：关键词、相似度、窗口内固定 | astrbot | - | - |
| astr-memory | memory_extract.py | 151 | - - coding: utf-8 - -   memory_extract —— 抽取通道：一次抽取的完整流水（拼 b | astrbot | - | - |
| astr-memory | main.py | 139 | - - coding: utf-8 - -   main —— astr-memory 插件壳：只放类、钩子、命令与 i | astrbot | on_llm_response, on_llm_request, command | - |
| astr-memory | pluginlog.py | 100 | 四件统一的插件日志——时间／件名／级别／事件＋k=v，只 append；失败不挡业务 | - | - | - |
| astr-memory | memory_pack.py | 84 | 把 memory 的「种子／近况／写入」三件能力注册进共享件 abshared，供 pulse 主动消息取用。 | - | - | - |
| astr-memory | memory_const.py | 82 | - - coding: utf-8 - -   memory_const —— astr-memory 的常量、上限、提 | - | - | - |
| astr-pulse | pulse_compose.py | 1097 | 生成与发送——prompt 拼装、模型调用、发前校验、多样性、唯一发送出口 | io, astrbot | - | - |
| astr-pulse | pulse_pools.py | 964 | pulse_pools.py —— 文本池与容器常量（P6 拆件·纯搬运，字面量一字符未改）   判据：本件顶层名 8 | - | - | - |
| astr-pulse | pulse_engine.py | 876 | EngineMixin 的每拍/心跳/动作/发送编排；演化在 pulse_tick、仲裁在 pulse_arbiter，此处按需再导出供 m | astrbot | - | - |
| astr-pulse | pulse_text.py | 821 | 装配——boost_*、_pick_slot_variants、部件与修饰选取、_dedupe_line/_diversify、_scene | - | - | - |
| astr-pulse | pulse_tick.py | 688 | 表驱动演化——_WHEN/_SCALE/DRIVE_TABLE、噪声流、_src_delta、tick_table、balance_tabl | astrbot | - | - |
| astr-pulse | pulse_store.py | 676 | 存储——建表迁移、状态读写、日志/快照/提醒/记忆写盘 | io, astrbot | - | - |
| astr-pulse | pulse_beat.py | 602 | EngineMixin 的每拍/心跳/动作/发送编排；演化在 pulse_tick、仲裁在 pulse_arbiter，此处按需再导出供 m | astrbot | - | - |
| astr-pulse | main.py | 565 | 插件壳——注册钩子/命令/后台心跳，把 store／engine／compose 三个 mixin 拼成 AstrPulse | astrbot, types | llm_tool, on_llm_request, on_llm_response, on_plugin_loaded, on_astrbot_loaded, on_plugin_unloaded, event_message_type, command | check_state |
| astr-pulse | pulse_text_guards.py | 490 | 只判不改——prior_* 前情核验、_is_warm、_check_mix/_mix_fix、_strip_*、_variant_hits | - | - | - |
| astr-pulse | pulse_drives.py | 428 | pulse_drives.py —— P6 拆件（纯搬运，字面量一字符未改）   判据：本件顶层名 57 个；三件并集  | - | - | - |
| astr-pulse | abshared.py | 421 | 四件共用纯函数——sha12／push_system／purge_marks／bigrams／swallow（无 IO，除 SWALLOWE | types | - | - |
| astr-pulse | pulse_arbiter.py | 334 | 看状态定动作——over_hits_table／over_level_table／tier_table／deep_ok_table／reso | astrbot | - | - |
| astr-pulse | pulse_const.py | 233 | - - coding: utf-8 - -   pulse_const —— P6 拆分后的汇总 shim（2026-1 | - | - | - |
| astr-pulse | pulse_pools_scene.py | 166 | W10 扩充 48 条与跨套开场 20 条的池子＋选句纯函数 | - | - | - |
| astr-pulse | pulse_tables.py | 158 | 执行顺序 STAGES／段归属 STAGE_OF／深档门 DEEP_GATE／超限动作表 ACTION_TABLE。 | - | - | - |
| astr-pulse | pulse_watch.py | 157 | pulse_watch.py —— 掉线看护：读 NapCat 日志尾，记「刚才掉线过」，下一轮注入提示（P6）    | - | - | - |
| astr-pulse | pulse_archive.py | 125 | pulse 直发（NapCat）绕过了 astr-core 的 ChatArchive 钩子（core/main.py:94 只挂 on_d | contextlib, threading | - | - |
| astr-pulse | pulse_rules.py | 121 | pulse_rules.py —— P6 拆件（纯搬运，字面量一字符未改）   判据：本件顶层名 41 个（2026-1 | - | - | - |
| astr-pulse | pluginlog.py | 100 | 四件统一的插件日志——时间／件名／级别／事件＋k=v，只 append；失败不挡业务 | - | - | - |
| astr-pulse | pulse_memory.py | 88 | pulse 原来直接读 astr-memory/data/memory.md。改成只通过 MemoryPack 接口取数： | - | - | - |
| astr-pulse | pulse_gates.py | 37 | 只判不改——_over_level 把强度折成 over／peak，_debt_step 维护「连续命中却没出手」的欠账 | - | - | - |
| astr-tools | tools_napcat.py | 452 | tools_napcat.py —— NapCat OneBot 通道：取 token、调接口、拉历史、撤回、透传动作 | astrbot | - | - |
| astr-tools | tools_recall.py | 432 | tools_recall.py —— 撤回判读与执行（两段式：收集候选 → 判读 → 复核执行）   依赖：tools | astrbot | - | - |
| astr-tools | abshared.py | 421 | 四件共用纯函数——sha12／push_system／purge_marks／bigrams／swallow（无 IO，除 SWALLOWE | types | - | - |
| astr-tools | tools_search.py | 252 | tools_search.py —— 网页搜索与抓取（DeepSeek  v1 tools {search,fetch} | contextlib, astrbot | - | - |
| astr-tools | tools_gates.py | 238 | tools_gates.py —— S8 S10 S11 S12 闸的纯函数（零 self、零 IO）   依赖：too | - | - | - |
| astr-tools | scene_probe.py | 227 | 用真链路（context.get_using_provider().text_chat）逐条跑 16 个刁钻用例， | ast | - | - |
| astr-tools | main.py | 216 | main.py —— 插件壳：三个类（AstrWebSearch／NapCatRecall／AstrToolsPlugi | astrbot | llm_tool, on_llm_request | web_search,web_fetch,recall_messages,onebot_action,find_files,session_tail,event_probe,scene_probe |
| astr-tools | tools_files.py | 185 | tools_files.py —— 本机文件检索（Everything ES 命令行，只读）   依赖：tools_g | astrbot | - | - |
| astr-tools | tools_probe.py | 182 | tools_probe.py —— 本会话读回：session_tail（最近 n 条收发）／event_probe（窗 | - | - | - |
| astr-tools | tools_imgprobe.py | 144 | 读归档库（只读）+ NapCat 日志，回答三问：有没有图片入站／有没有进模型／有没有产出回复。 | argparse | - | - |
| astr-tools | tools_const.py | 133 | tools_const.py —— 常量 阈值 词表 白名单（纯数据，零 import）   依赖：无（本文件不许 im | - | - | - |
| astr-tools | pluginlog.py | 100 | 四件统一的插件日志——时间／件名／级别／事件＋k=v，只 append；失败不挡业务 | - | - | - |
| astr-tools | tools_props.py | 63 | 从 astr-memory 的 memory.md 里抽「世界书／日常／近况」名词，给质量脚本一份可比的清单。 | argparse | - | - |
| astr-tools | napcat_api.py | 52 | napcat_api.py —— NapCat OneBot 底层通道：取 token、调接口、取消息对象、拉历史   | astrbot | - | - |
| astr-tools | tools_paths.py | 28 | tools_paths.py —— 环境口径：数据根／会话库／日志根／归档库（只读路径，单一真源）   依赖：仅标准库 | - | - | - |

合计 55 件 / 17147 行
