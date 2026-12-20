# 乙-AB问题清单复核（八项逐条 · 2026-10-28）

时间：2026-10-28 23:1x 北京时间 · 执行：女仆乙 · 共享任务 task-4 · 只写 `C:\Users\LANE\.astrbot\data\plugins\**`

## 一、三行结论

1. 八项逐条复核完：**已修 3**（`_int_arg`／python 路径／主动消息可见性改口径）、**部分修 2**（PS5.1 护栏／缓存命中可量）、**未修 3**（单数撤回规则、判读超时空回、9600 两路径），其中「单数只撤最新一条」已按大人令落地并提交 `86612fc`。
2. 有一处与 23:02 清单口径不同：**「PS5.1 静默」的护栏是运行期护栏，PS 5.1 根本走不到它**——脚本无 BOM 的 UTF-8，5.1 按 ANSI 解，在**解析期**就死（实测 `powershell 5.1 -Status` 报 `Unexpected token 'restart:'` 于 273 行）；且计划任务 `AstrBotBackendGuard` 现盘不存在（`schtasks /Query` rc=1）。
3. 仓已收口：plugins `git status --porcelain` = 0 行；`--only=ab:namecheck` PASS rc=0；tag `pre-p0-2`／`post-p0-2`。

## 二、八项逐条（结论 + 证据）

| # | 项 | 结论 | 证据（文件:行号 / 日志原文） |
| --- | --- | --- | --- |
| 1 | 撤回工具 `_int_arg` 未定义（NameError） | **已修** | 定义：`astr-tools/tools_gates.py:79` `def _int_arg(value, default, lo, hi)`；导入点四处：`tools_recall.py:24`、`tools_search.py:29`、`tools_napcat.py:40`、`tools_files.py:25`。判据：`py -3 -m flake8 --select=F821 astr-tools/` **RC=0**（全件无未定义名） |
| 2 | `ab-service.ps1` 用 PS 5.1 静默不执行 | **部分修** | 护栏在：`D:\AstrBot\ab-service.ps1:68-70`（`if ($PSVersionTable.PSVersion.Major -lt 7) { Write-Error … }`），事故也记在 `:18-19`。**但**：文件无 BOM（首字节 `23 20 61 62`＝`# ab`）、含 91 行非 ASCII 中文 ⇒ PS5.1 按 ANSI 解，**解析期**即失败：`powershell -NoProfile -File … -Status` → `At D:\AstrBot\ab-service.ps1:273 char:10 … Unexpected token 'restart:'`；护栏那行根本执行不到。另：计划任务 `AstrBotBackendGuard` 查无（`schtasks /Query /TN …` rc=1） |
| 3 | 重启自报 python 路径写成不存在的 venv | **已修（口径已不存在）** | `ab-service.ps1:52` `$Py = 'D:\AstrBot\backend\python\python.exe'` 真实存在（`-rwxr-xr-x 91648 字节`，同目录 `python312.dll`）；重启通知正文只报耗时与 pid（`:270` `"回来了。重启用了 … 秒，pid …，6185 和 6199 都通。"`）不含解释器路径；全盘 `grep -ril venv` 命中的全是 AstrBot 框架/第三方（`app/astrbot/**`、`site-packages/**`），我方脚本 0 命中 |
| 4 | 缓存命中 33% | **部分修（可量、已定论；命中率未复量）** | 插桩在位：`astr-core/core_cache.py:35-87` + `astr-core/main.py:104-106`（`@filter.on_llm_request(priority=-20)`，落在 `inject_cond` 之后）。今日读数：`astr-core-2026-10-28.log` **146 行 `cache` 事件**；33% 是「合计数」而非单轮命中（旧诊断 `90-归档/修-缓存分叉-20261028.md:6-20`：2,580,992/7,879,737＝32.8%，单轮 19 次落在 5.9–7.1%，少数长跑轮 61.9%/73.5% 把均值抬起来）。**命中率本身在 provider 侧，本轮未复量** |
| 5 | 撤回判断连错四次（规则定死：单数只撤最新一条） | **未修 → 本轮已修（落地）** | 改前：`astr-tools/tools_napcat.py:200-215`（旧）单数分支只认判读结果——判读空⇒回问、判读指错⇒撤错，正是「连错」的两个来源。改后（`tools_napcat.py:194-208`）：`if _scope == "single": _newest = cands[-1]` → 只撤最新一条，判读只留痕（`reason="rule:single_newest"`）；复数/未知仍走 `judge_recall` 批量路（`:209-221`）。候选排序依据：`tools_recall.py:181` `cands.reverse()`（旧→新，最新在尾） |
| 6 | 撤回判读按条数走时报「判读结果为空 (timeout>1.5s)」 | **未修** | 硬超时 1.5 秒：`tools_recall.py:259` `async def judge_recall(…, timeout=1.5)`、`:272-275` `asyncio.wait_for(...)` → `TimeoutError` ⇒ `{"ids": [], "reason": "timeout>1.5s"}`；调用点 `tools_napcat.py:210-211`（本轮改后位置，改前是 :194）。实证日志（`astr-tools-2026-10-28.log`，原文）：`17:39:54 WARN tool name=recall.judge ok=0 err=timeout ms=1500` ⇒ `17:39:54 INFO … reason=timeout>1.5s conf=0.0`；`17:40:00` 同型再一次；`17:39:50` 还有一次 `reason=model ids=[] conf=0.0`（模型回空） |
| 7 | 主动消息不留底（发出去的话下一轮读不到） | **已修（口径已换）／严格意义上仍未修** | 口径：`astr-pulse/pulse_compose.py:931-943`——**不再写 `conversations` 表**（实测整表写回会被 AB 自己的回话路径覆盖，05:00:44 的 hist op=append 十分钟后没了），可见性改由两处保证：①注入块 `proactive_recall_note`（`pulse_compose.py:99-114`）②当轮注入点 `astr-pulse/main.py:296-305`（`_rcl = _proactive_recall_note(st)` → `push_turn`）；另 `_send` 末尾 `await self._remember(text)`（`:930`）把它写进记忆库。**会话历史里仍然没有这条**（明确决定，见 `:940-943`） |
| 8 | 缓存 9600 回声两条路径一条命中一条完全没命中 | **未修（已量出形态）** | 读数（146 行 `cache`）：`sys_len` **四态**——`7891`×119、`7966`×4、`8081`×22、`7953`×1（对应 `sys_sha` 四值）；`sys_cp==sys_len`（system 前缀全中）118 次、部分 19 次；`diff_idx` 纯追加 49 次、中段打断（`diff_idx < n_prev`）**88 次**。典型行：`22:31:50 sys_len=8081 sys_cp=7891 n=1033`、`22:42:24 sys_len=7891 … diff_idx=20`、`22:44:47 sys_len=8081 sys_cp=8081 diff_idx=1033`。⇒「一条命中」＝system 恒定态 7891（≈9600 token，与 `90-归档/修-缓存分叉-20261028.md:98-101` 的算术吻合）；「一条完全没命中」＝加长态（+75／+190 字）与中段改写轮 |

## 三、落地项改动与判据读数

### 改动文件（绝对路径）

- `C:\Users\LANE\.astrbot\data\plugins\astr-tools\tools_napcat.py`（`:194-221` 单数分支改「只撤最新一条、判读只留痕」；复数路保持原样）
- `C:\Users\LANE\.astrbot\data\plugins\astr-tools\tools_recall.py`（`:86-92` `classify_recall_scope` docstring 补新规则口径，行为未改）

提交：`86612fc fix(tools): 撤回单数只撤最新一条——判读不再参与单数决策`（2 files changed, 21+/20−）
tag：`pre-p0-2` → `6024fbd`，`post-p0-2` → `86612fc`

### 判据读数（原文＋RC）

```
$ py -3 -c "import ast; [ast.parse(open(f,encoding='utf-8').read(), f) for f in ('astr-tools/tools_napcat.py','astr-tools/tools_recall.py')]"
AST OK                                     RC_AST=0

$ py -3 -m flake8 --select=F821 astr-tools/
                                           RC_F821=0

$ node E:\Dev\DSH-Plugins\_shared\core\fixed-checks.mjs --only=ab:namecheck
[fixed:ab:namecheck] PASS rc=0 1.4s

[fixed] 1/1 PASS
RC_NAME=0

$ cd C:\Users\LANE\.astrbot\data\plugins && git status --porcelain | wc -l
0
```

回退锚：`git reset --hard pre-p0-2`（`6024fbd`）即回到改动前。

## 四、未修三项的方案（只给方案，未动手）与风险

### 6）判读 1.5 秒硬超时 → 空回

- 差什么：模型 `text_chat` 常规 2–5 秒，1.5 秒硬顶等于「大概率空回」；`astr-tools` 日志里 17:39–17:40 三次都是 1500ms。
- 改哪几行：`tools_recall.py:259` 的 `timeout=1.5` 改 4.0（或取 provider 自己的超时减 0.5s）；`tools_recall.py:272-275` 的 `TimeoutError` 分支改成**先回一句话再后台重判**（先答「我先看是哪几条」，判完第二条消息落 delete_msg），别让用户干等。
- 风险：等待变长（4s）与「撤回窗口 2 分钟」赛跑——窗口是 QQ 侧限制，判读慢会吃掉可撤时间；更稳的是「规则优先」那条路（`_rule_dup_block`，`:217-256`）再加一条「规则全 miss 就按复数兜底撤最近 1 条并说明」。

### 7）主动消息「留底」

- 差什么：会话表不写是有意决定（`pulse_compose.py:940-943`），所以「历史里有这条」永远不成立；现在靠注入块可见。
- 真要「留底」的改法（二选一）：①在 `astr-core/core_archive.py` 的归档库（`_arch_write`）里加一类 `src='pulse'` 的记录，只供检索、不参与 provider 上下文；②把 `proactive_recall_note` 的可见窗口从 `hours=6.0`（`pulse_compose.py:99`）延长到 24h 并带时刻。
- 风险：①只是换地方存（归档库是 core 自己的表，不会被 AB 整表写回覆盖），但要确认 schema 迁移；②注入块越长越吃 token，还会挤占「此刻块」的位置（见第 8 项）。

### 8）9600 两路径

- 差什么：①`sys_len` 四态（7891／7953／7966／8081）说明 system 里有 1–3 个**长度可变**的注入块；②`diff_idx < n_prev` 88/146 说明历史中段每两轮就被改写一次。
- 改哪几行：①定位那 75／190 字——在 `astr-core/core_cache.py:63-66` 的 `kv` 里加「按注入块记长度」（`core_merge`／`Inject`／pulse 的 `push_system` 各打一条 `block=<名> len=<n>`），重启一次即可定论（候选：`proactive_recall_note` ≈130 字、记忆条目、此刻块）；②中段改写来源＝`astr-core/core_hygiene.py` 的旧工具输出收口（`KEEP_TAIL_MSGS=6`，见 `90-归档/修-缓存分叉-20261028.md:52-55`）＋`trim_turns=1`（`D:\AstrBot\backend\data\cmd_config.json:146`）；改法：`dequeue_context_length` 由 None(1) 调 4 或 8（一次挪多轮，之后几轮全稳），或 `KEEP_TAIL_MSGS` 6→20。
- 风险：挪 system 块位置＝改块序（`astr-core/main.py:97-100` 明写「改动它等于改块序」），必须连带复跑 sim 八维；`trim` 加大＝丢更多上下文；`KEEP_TAIL_MSGS` 加大＝多付旧工具输出的 token。

## 五、未核与边界

1. 本轮**没有重启后端**，改动只到盘上——`tools_napcat.py` 的新分支要重启后才生效（热重载已死，见 `astr-core/main.py:113-114`）。真机撞测（说一句「这条撤了」看是不是只撤最新一条）未做。
2. 第 4 项的命中率、第 8 项的两路径定性，都基于**今晚 21:49–23:07 的 146 行**读数；10-27 的日志里没有 `cache` 行（插桩是 10-28 新建）。
3. PS5.1 那条只跑到「解析期报错」这一步，没在计划任务上下文复现「静默」（任务本身现盘不存在）。
4. 边界：只读 `D:\AstrBot\ab-service.ps1`、日志、`90-归档` 文档；只写 plugins 仓两个 `.py`；不碰 DSH 侧、不碰归档件。
