# 三方B：AB 侧人设与四件插件（独立梳理）

> 独立性：本格未读 `05-梳理-20261029/05-AB侧人设与插件.md`，也未读另一格的三方报告；下文每个数字都是本格自己跑出来的，命令随行。
> 时点：2026-10-29 12:10–12:45（北京时间）。插件目录今日 12:04–12:10 仍在被另一块改动（见 1.2 末），行数按本格读数那一刻记。
> 只读声明：全程只读 + 只写本文件；没有重启 AB、没有改任何插件与文档、没有装依赖；库一律读复本（`E:/Dev/Cache/dsh-scratch/abdocs/`）。

## 0 三行结论

1. **她是谁**：`personas` 表里 `persona_id='女仆E'` 是一条 2558 字符 / 105 行 / 23 个【小节】的文本，只写外形、穿着、脾气、口气、开场、拒绝方式、作息、私聊与群聊的口气差别；**一条工具规则、一条记忆规则都没有**——能力与记忆全在插件侧。
2. **话从哪来**：四件插件 53 个 `.py` / 14,497 行（逐件 wc -l）；每轮 10 个 `OnLLMRequestEvent` 钩子按实测顺序跑，三块进 `system_prompt`（运营口径／场景设定／条件口径，astr-core）、两块挂当轮消息尾（【此刻】astr-pulse、【你还记得】astr-memory）、一块改历史（astr-core/hygiene）、一块改工具集（astr-tools）。
3. **问题不在 system 段**：实测 117 轮里 110 轮 `system_prompt` 与上一轮逐字节相同（前缀已稳）；真正在动的是历史侧——52 轮历史从第 20 条起整段与上一轮不同、15 轮从第 n−6 条起不同；再叠上「注入块落进历史」（269/279 条历史 user 消息各挂一份旧【此刻】，合计约 5.9 万字符）与「私聊历史在库里是空数组」，缓存与连续性都栽在这三处。

## 1 四块读数

### 1.1 人设：它是什么、管什么、不管什么

命令（把库连同 `-wal` 复制到 scratch 后只读查询，不碰线上库）：

```bash
cp data_v4.db{-,-wal,-shm} E:/Dev/Cache/dsh-scratch/abdocs/
python -c "import sqlite3; ... select persona_id, length(system_prompt) from personas"
```

读数（2026-10-29 12:12 复本）：

| 项 | 值 |
|---|---|
| persona_id | `女仆E` |
| 字符数 | **2558**（UTF-8 7399 字节、105 行） |
| 小节数 | **23**（以行首【计；无 Markdown 标题） |
| begin_dialogs | 20 条（10 组问答） |
| tools / skills 字段 | 均 null |
| created / updated | 2026-10-03 03:03:02 / **2026-10-29 04:00:50** |

23 节名称（按出现顺序）：样子、穿的、她、行为样本、口气、怎么开场（AB 聊天域）、句子长度、情绪、拒绝与不满、声音、小动作、作息、她的一天、身体、对外人（AB 聊天域）、私聊、群聊（AB 聊天域）、姊妹、能做、来历、名字、本身、不念时间（AB 聊天域）。

她管什么：
- 称呼与自称（称大人、公开场称您、自称我）、句子长度与口气（短句口语、被叫到先应「在」）；
- 外形与身体、穿着、小动作、作息与她的一天（给「用动作代替形容词」取材）；
- 情绪表达与三式拒绝（式一默认、式二拖、式三岔开）、「要什么当轮就说」；
- 开场样本 8 条、私聊／群聊／对外人三种口气、「不准编身世」、名字（烟青／屿）、「被问是不是程序就直说」。

她不管什么（都在别处）：
- **情绪数值与场景档位**在 astr-pulse（当轮注入【此刻】，含「凌晨清晨·有人陪·手上有事·精神·贴着」＋关系／身体／心情四组条）；
- **长期记忆**在 astr-memory（当轮注入【你还记得】）；
- **边界与写法硬约束**在 astr-core 的运营口径（1305 字符）与条件口径（181 字符），人设里一条「三样只拒」这类条文都没有；
- **工具清单与输出四闸**（词表／本地图路径／撤回 dry-run／群聊裁 future_task）在 astr-tools，pulse 另有自己的词表闸；
- **上下文清洗、连发合并、归档**在 astr-core 的 hygiene／merge／archive。

同表另一条：`女仆E-群聊`，2091 字符 / **20 节**，比私聊版少「样子」「穿的」「私聊」三节（personas 共 3 行：女仆E、default 41 字符、女仆E-群聊）。

### 1.2 四件插件：行数、最大件、职责

命令：

```bash
cd C:/Users/LANE/.astrbot/data/plugins
find <件> -name '*.py' -not -path '*__pycache__*' | xargs wc -l | sort -rn
grep -H '^version:' */metadata.yaml
```

| 件 | 版本 | .py 文件 | 行数（wc -l） | 最大件 | 职责一句话 |
|---|---|---|---|---|---|
| astr-core | 2.1.2 | 14 | **2660** | core_hygiene.py 544 | 机制层：洗上下文＋注入运营／条件／场景口径＋连发合并＋输出规范＋工具护栏＋归档 |
| astr-pulse | 2.1.2 | 20 | **8360** | pulse_engine.py 1134 | 23 维情绪驱动条＋主动消息＋五档场景，按拍算状态、把【此刻】挂当轮消息尾 |
| astr-tools | 2.1.2 | 12 | **2279** | tools_napcat.py 440 | 对外动作：搜索／抓取＋QQ 撤回＋文件与会话读回，输出侧四道硬闸 |
| astr-memory | 1.1.2 | 7 | **1198** | memory_store.py 445 | 轻量长期记忆：Markdown 存事实、关键词挑 ≤2 条挂当轮消息尾 |
| **合计** | — | **53** | **14,497** | — | — |

两处口径说明：①合计为各件 wc -l total 相加；把 53 个文件一次 cat 串起来数是 14,503，差 6 行来自文件末尾换行边界，按文件边界口径取 **14,497**。②元数据里四件自称「2026-10-28 更新」，但 find -printf 显示 12:04–12:10 还在被改（pulse_watch.py 12:10、tools_const.py 12:08、core_hygiene.py 09:56…），行数只代表本格读数那一刻。

四件注册的对外面（grep filter.llm_tool / filter.command）：8 个 LLM 工具——check_state（pulse）、web_search、web_fetch、recall_messages、onebot_action、find_files、session_tail、event_probe（tools）；2 条命令——/mem、/pulse。钩子注册数：core 12、memory 2、pulse 2、tools 1。

### 1.3 注入链：实际顺序、各块写哪里、对前缀缓存的影响

顺序的取法：不看注释，直接读 astrbot 主日志里框架自己打的 hook(OnLLMRequestEvent) -> 行。

```bash
grep -n 'hook(OnLLM' C:/Users/LANE/.astrbot/data/logs/astrbot_debug.2026-10-29_02-35-36_094435.log | tail -30
```

实测一轮（2026-10-29 09:05:09.404–.420，同一毫秒段内连打 10 行）：

1. AstrCore – inject_rules_tail
2. AstrCore – hygiene
3. AstrCore – inject_detail
4. AstrCore – inject
5. AstrMemory – inject
6. AstrPulse – inject_mood
7. AstrTools – gate_future_task
8. astrbot – decorate_llm_req（框架自己）
9. AstrCore – inject_cond
10. AstrCore – cache_probe

（2026-10-28 18:17:39 的一轮同序，可作二次印证；AstrMemory - inject 与 AstrPulse - inject_mood 之间夹的是 memory 自己的 [cache] 记忆 日志行，不是钩子。）

各块写进哪里（按代码，不看描述）：

| 钩子 | 写哪儿 | 干什么 | 对前缀缓存 |
|---|---|---|---|
| core.inject_rules_tail | req.system_prompt 末尾（abshared.push_system） | 追加【运营口径】1305 字符 | system 段尾，逐轮逐字相同 ⇒ 不破前缀 |
| core.hygiene | req.contexts（历史，且会被框架整表写回库） | 剥 think／system_reminder／旧注入块、历史图片换占位、超长工具输出只留正文；保留最近 6 条原文 | **直接改写历史** ⇒ 改写点之后全部不算命中 |
| core.inject_detail | req.system_prompt | 世界书卡按关键词注入，≤2 条、≤600 字符，300 秒窗口内复用同段 | 命中集合不变则逐字相同；换话题变一次 |
| core.inject（MsgMerge） | req.prompt 头部 | 连发合并：把窗口内前几条正文并进当轮前缀 | 只动当轮消息，不动历史 |
| memory.inject | req.prompt 末尾（push_turn） | 【你还记得】≤2 条、≤600 字符 | 只动当轮消息；但见 P1（它会留在历史里） |
| pulse.inject_mood | req.prompt 末尾（push_turn） | 【此刻】＋四组状态条＋场景块，只私聊 | 同上 |
| tools.gate_future_task | req.func_tool（工具集） | 非私聊移除 future_task | 不进上下文 |
| core.inject_cond | req.system_prompt 末尾（priority=−10，框架按 -priority 排序） | 命中 19 个触发词才追加【条件口径】181 字符 | 已设计成末段 ⇒ 只影响尾部 |
| core.cache_probe | 不改，只进日志（priority=−20） | 量 sys_len／sys_sha／sys_cp／diff_idx | 无 |

为什么「写哪里」要紧：provider 装配时 system 被插在 index 0（core_const.py:148-154 记了源码位置），DeepSeek 的前缀缓存按流比对 ⇒ **system 段每变一个字符，其后整段历史都不算命中**；反过来，挂在 req.prompt 末尾的块理论上只在尾巴，前缀＝system＋历史，都稳定。实测确实是这个方向：sys_sha 全天只有 5 个取值、pre2k（system＋历史前 2000 字符）**全天只有 1 个取值**。

## 2 问题清单（五条，各带证据）

### P1 挂在「当轮末尾」的两块其实落进了历史：269/279 条历史 user 消息各带一份旧【此刻】

证据取自 09:05:09 那一轮真实请求（astrbot_debug 里 openai._base_client:524 Request options: 那一行，3,902,663 字符），用 python 逐条数标记：

```python
line.count("【此刻】")   # 269
line.count("【你还记得】")  # 35
# 消息块 1021 条，其中 role=user 279 条
```

- 该请求 1021 条消息块、**279 条 user**，其中 **269 条**带【此刻】（96%）、**35 条**带【你还记得】；这些【此刻】块合计约 **58,594 字符**（占该行 1.5%）。
- 它们不是本轮的：第 5／7／9／11／13／19／21 条历史消息里都还写着同一天更早的「凌晨清晨·有人陪·手上有事·精神·贴着」，一条一轮，全留在上下文里。
- 根因能对上代码：push_turn 只改 req.prompt（abshared.py:49-67，注释写「prompt 不落库」），但当轮 prompt 会成为历史里的 user 消息、下一轮当 contexts 带回；而清块函数 purge_marks **只删 role='system' 的条目**（abshared.py:90-96），对 user 消息里的注入块一律无效。
- 后果三条：①每轮重发近 6 万字符废文本；②人设第 105 行「两小时内不重复提时间点」与运营口径【时间】都被这份「每轮一条时段」顶回去（模型每轮都看见「凌晨清晨」）；③她自己在会话里已经点过这个病——同一轮 user 消息原文有「新转一个，不要反复塞重复内容，听不懂新转吗？」。
- 现状注记：astr-core/core_hygiene.py:191-244（今天 09:56 改）新增 _strip_inject_tails 按标记剥历史尾块，注释里记的旧读数（1,026 条会话 270 条挂块、注入块占正文 79%）与本格独立测得的方向一致；**但我没有重启 AB，修后是否生效未核**（见 3）。

### P2 长期记忆召回率 14%，中文「长词」通道恒假

- 今日 122 轮 LLM 请求（astr-core 插件日志一行 cache／轮），memory 的 usage.jsonl 今日只有 **17 条 inject**（00:59–11:13），**17/122＝14%**；105 轮什么都没注入。
- 同向证据：debug 日志里 [cache] 记忆 重算 … 条=0 字符=0 今日 51 行。
- 代码原因（astr-memory/memory_select.py）：选条谓词是「命中 ≥2 个关键词，或命中 1 个 ≥3 字的词」（:58-61），而关键词生成 _keys 里中文只产 **2 字滑动二元组**（:114-116），ASCII 词才 ≥3 字（:113）⇒ **long_hit 对中文恒假**，中文消息必须同时命中两个二元组才进得来。
- 记忆本体不是空的：astr-memory/data/memory.md 9,382 字节 / 102 行、9 个分组（大人 19 条、她自己 17 条、我们 4 条、偏好 12 条…），所以这是「写得多、取不出」，不是没记忆。

### P3 私聊会话历史在库里是空数组，重启后从 1044 条掉到 20 条

- 复本库（连 -wal 一起复制；另用不带 -shm 的副本再核一次，两次一致）：

```sql
select conversation_id, persona_id, length(content), updated_at from conversations;
-- da0a434a-4ec7-42df-8357-7e67377e9943 | 女仆E        | 2     | 2026-10-29 03:18:19
-- 97290fea-7fe0-495c-a614-86f75d6c8845 | 女仆E-群聊   | 10172 | 2026-10-27 09:36:59
```

  私聊那条 content 就是 []（2 字符），**03:18 之后没再更新**；而同一 conversation_id 在 09:05 的请求里带着 1,045 条历史（日志头 x-astrbot-conversation-id 对得上）。那 1,045 条只活在进程内存里，没落库。
- 后果实测：缓存探针的 n（本轮上下文条数）09:06:10 是 **1044**，09:42:54 变成 **20**——中间没有请求，是同一条会话重新起量，说明进程一重启历史就基本清零。
- 未核：是哪条写路径在丢（_save_to_history 静默失败／被别处整表覆盖／写到了别的表），本格只读复本，没在线探。

### P4 前缀的断裂点在历史里，不在 system 里

按 astr-core 的 cache 插桩行统计今日 122 轮（117 轮有上一轮可比）：

- sys_cp == sys_len：**110 轮**（94%）——system 段逐字节没动；sys_cp < sys_len 只有 7 轮。sys_len 全天 5 个取值：7891×88、7932×27、8081×5、7966×1、8122×1（差≈190 就是【条件口径】181 字符＋标记的进出）。
- 历史侧 diff_idx（本轮相对上一轮第几条开始不同）的分布，按 n_prev − diff_idx 记：0→34 轮、6→15 轮、2→7 轮、5→4 轮、4→2 轮、7→1、17→1、56→1、≥1000→**52 轮**。
  - 0＝纯追加，29%；
  - **6＝正好是 _KEEP_TAIL_MSGS（core_const.py:191，保留最近 6 条原文）**——那条刚滑出窗口的旧消息被改写，前缀从它断开，13%；
  - **≥1000 的 52 轮 diff_idx 恒为 20**，且这些轮 n 都在 1011–1045——历史顶到上限后中段在重排，44%。
- 一句话：把动态块从 system 挪到当轮末尾之后，system 这头确实稳了；剩下的损失全在「历史被改写」（窗口滑落＋压缩重排＋P1 的注入块）。

### P5 人设双份维护，同一条约束两处各写一遍

- personas 里有 女仆E（2558 字符 / 23 节）与 女仆E-群聊（2091 字符 / 20 节）两份，conversations 两条会话分别挂这两份 ⇒ 改一句话要改两处，群聊版少「样子」「穿的」「私聊」三节，漂移无人核。
- 「不念时间」同时写在人设第 105 行（【不念时间（AB 聊天域）】「同一会话最多一次，两小时内不重复提时间点」）与 astr-core 运营口径【时间】（core_const.py:131「一轮最多提一次时间点，两小时内不重复」）——两处措辞不同、判据不同（「同一会话最多一次」vs「一轮最多一次」），实际以哪条为准没有单一真源。

## 3 没核

1. **修后效果没验**：core_hygiene.py 今天 09:56 加了 _strip_inject_tails，但我的运行样本（09:05:09 的请求、00:12–11:18 的探针行）都取自它之前的进程；12:01 重启后的新进程我没抓请求，也没重启、没触发——P1 到底修没修好，**未核**。
2. **09:06–12:01 的 astrbot 主日志在这台机上找不到**（logs/ 里只有 18-16、22-38、02-35 三份轮转加一份 12:01 起的新文件），所以 11:xx 那批请求的钩子顺序与消息体读不到，只能拿 09:05 与 10-28 18:17 两轮同序外推。
3. **私聊历史丢在哪条写路径（P3）未核**：只确认「库里是 []、进程里有 1045 条、重启后从 20 条起」，没定位写失败的调用点；data_v4.db-wal 现为 19.3 MB 且还在长（40 分钟涨 19 MB），谁在写也没查。
4. **群聊会话为什么停在 10-27 09:36 未核**（content 10172 字符、两天没更新，而 platform_message_history 里 10-28 还有群消息入站），只列现象。
5. **人设【能做】里的「语音」未核**：四件插件里没有任何 TTS／语音工具（8 个 LLM 工具清单见 1.2），是否由框架侧 TTS 服务提供没查。
6. **begin_dialogs 在装配里的位置未核**：人设那 20 条开场白在 AB 4.29.3 里到底进 system 还是进历史，我没读框架源码。
