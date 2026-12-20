# 查 provider_stats 自 06:21 停摆 · 报告

- 女仆：loose-docs（受女仆长 铮·铁灰 调派，task-24）
- 时点：2026-10-29 15:0x（北京时间）
- 口径：只读（库走 `mode=ro`、日志、代码全文）；**线上零改动、AB 未重启**

## 0 三行结论

1. **停的不是数据库，也不是对话链路**：同一个库的 `platform_stats` 写到 `2026-10-29 14:00:00`，消息照常收发；而 `provider_stats` 与私聊 `conversations.updated_at` **一起停在 `2026-10-29 06:21:43`（两者相差 4 毫秒）**——断的是"回复发出之后那段收尾代码"，不是某一列某一表。
2. **写入点＝`internal.py:449` 的 fire-and-forget `asyncio.create_task(_record_internal_agent_stats(...))` → `sqlite.py:290 insert_provider_stat`**。该函数把异常全吞、只记一条 `Persist provider stats failed` warning（`internal.py:639-640`），而三段覆盖 `02:35 → 现在` 的落盘日志里这条 warning **计数 0** ⇒ 不是插入失败，而是这段**根本没执行到**（或任务建了没被调度）。
3. **没有改动任何线上文件**：`D:/AstrBot` 不是 git 仓、任务也不许重启 AB ⇒ 改了既无回退点也无法验证（"一件一 commit"没有落点）。下面给可复现读数、最小修法与**现在就能用的替代读数**。

## 1 改动清单

| 类 | 路径 | 说明 |
| --- | --- | --- |
| 产出 | `C:/Users/LANE/Desktop/文档合订-20261029/原件/05-梳理-20261029/报告/查provider_stats-loose-docs.md` | 本报告 |
| 临时脚本（可删） | `E:/Dev/Cache/dsh-scratch/office/stats_probe.py`、`tables.py`、`pmh.py`、`window.py`、`w2.py`、`cur.py`、`scan_log.py`、`dbcheck.py`、`mtimes.py`、`pyc.py`、`insert_probe.py` | 探库／扫日志／比对 |
| 临时产物（已自删） | `E:/Dev/Cache/dsh-scratch/office/probe_copy.db` | 插库试验用的库副本，跑完即删（见 §2 判据 8） |
| 线上改动 | **无** | `D:/AstrBot`、`C:/Users/LANE/.astrbot` 下没有任何文件被我写入 |

## 2 判据读数（命令＋输出）

### 判据 1 · 一条只读命令复现「末行 1900 @06:21:43」

```bash
C:/Users/LANE/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/python/python.exe -c "import sqlite3;c=sqlite3.connect('file:C:/Users/LANE/.astrbot/data/data_v4.db?mode=ro',uri=True);print(c.execute('select count(*),max(id),max(created_at) from provider_stats').fetchone())"
```
输出：
```
(1900, 1900, '2026-10-29 06:21:43.739081')
```

### 判据 2 · 同一个库别的表还在写（排除"库卡死/库换文件"）

```bash
... -c "print(c.execute('select id,timestamp,platform_id,count from platform_stats order by id desc limit 1').fetchone())"
```
输出：
```
(213, '2026-10-29 14:00:00', 'aiocqhttp', 2)
```
另：全盘只有一个 `data_v4.db`（`C:/Users/LANE/.astrbot/data/`，15,159,296 字节）；`D:/AstrBot/backend/data/data_v4.db` **不存在**，无第二库可写。

### 判据 3 · 历史保存与统计**同一轮**停住

```bash
... -c "print(c.execute('select inner_conversation_id,platform_id,updated_at,length(content) from conversations order by inner_conversation_id').fetchall())"
```
输出：
```
[(2, 'Lane的大Bot', '2026-10-27 09:36:59.771125', 10172), (3, 'Lane的大Bot', '2026-10-29 06:21:43.735572', 2)]
```
`provider_stats` 末行 `06:21:43.739081` 与私聊会话行 `06:21:43.735572` **同一秒、差 4 毫秒** ⇒ 那一轮 `_save_to_history`（`internal.py:460`）与统计落库同时完成过，**之后再没执行过**。注意群聊那条会话更早就停在 `10-27 09:36`，两条时间点不同，别混成一条。

### 判据 4 · 失败分支从未触发（warning 计数 0，三段日志覆盖 02:35→现在）

```bash
grep -c "Persist provider stats failed" \
  /c/Users/LANE/.astrbot/data/logs/astrbot_debug.2026-10-29_02-35-36_094435.log \
  /c/Users/LANE/.astrbot/data/logs/astrbot_debug.log \
  /d/AstrBot/backend-stdout.log
```
输出：
```
.../astrbot_debug.2026-10-29_02-35-36_094435.log:0
.../astrbot_debug.log:0
/d/AstrBot/backend-stdout.log:0
```
配套反证（同一模块的 DBUG 在这两段日志里是**在收**的，所以 warning 若发生必被记下）：
```
[2026-10-29 12:55:05.304] [Core] [DBUG] [agent_sub_stages.internal:202]: ready to request llm provider
[2026-10-29 12:55:05.304] [Core] [DBUG] [agent_sub_stages.internal:240]: acquired session lock for llm request
```

### 判据 5 · 管线确实跑到过"回复发出"，但行没落

```
[2026-10-29 14:21:38.549] [Core] [DBUG] [agent_sub_stages.internal:202]: ready to request llm provider
[2026-10-29 14:21:40.779] [Core] [DBUG] [runners.base:70]: Agent state transition: AgentState.RUNNING -> AgentState.DONE
[2026-10-29 14:21:40.799] [Core] [INFO] [respond.stage:237]: Prepare to send - 白/771126903: 手松开了，垂回膝上，开衫还拢着…
[2026-10-29 14:21:43.753] [Core] [DBUG] [pipeline.scheduler:102]: pipeline execution completed.
```
即：14:21 这一轮**完整回了一句话**，同库却没有任何新行。

### 判据 6 · 不是代码被改（源码 pyc 同源，10-26 之后未动）

```bash
ls -la --time-style=full-iso "D:/AstrBot/backend/app/astrbot/core/pipeline/process_stage/method/agent_sub_stages/internal.py"
```
输出（mtime＋大小）：
```
2026-10-26 09:55:41.622364400  26972  internal.py
```
`__pycache__/internal.cpython-312.pyc` 头部记录的 mtime/size 与源文件**完全一致**（`match True`）⇒ 跑的确实是这份源码，不是陈旧字节码。
另：`~/.astrbot/data/plugins` 下 04:00–09:00 之间**没有任何文件被改动**（窗口统计 total 0）。

### 判据 7 · 06:21 之后重启过多次，统计没恢复（排除"一次性进程内偶发"）

```bash
grep "start: done" /d/AstrBot/ab-service.log | awk -F'[][]' '$2 > "2026-10-29 06:21"' | wc -l
```
输出：
```
10
```
（09:31、09:34、09:39、09:57、12:11、14:21、14:29、14:46 等；进程全换过，行数仍是 1900）

### 判据 8 · 表结构/锁/只读都排除（副本上插一条就进）

在库副本上按 `po.py` 的 14 个业务列（不含 id）插一行：
```
insert ok, count now: 1901
schema check: indexes: ['ix_provider_stats_agent_type', 'ix_provider_stats_conversation_id', 'ix_provider_stats_umo', 'ix_provider_stats_status', 'ix_provider_stats_provider_id', 'ix_provider_stats_provider_model']
copy removed: True
```
⇒ 表不缺列、不缺索引、不是只读、不是锁死。

## 2.5 女仆长复核补记（15:1x，只补读数，不改上文；故编号插在 §3 之前）

上面 §2 判据 3 里那个 `length(content)=2` **不是"存了一小段历史"，就是空表 `[]`**（`json_array_length=0`、2 字节）。补四条读数：

| # | 读数 | 命令／依据 | 含义 |
| --- | --- | --- | --- |
| 1 | 私聊行 `content` 字面值 `[]`，`json_array_length(content)=0`，`token_usage=12465` 冻住 | `select json_array_length(content) from conversations where conversation_id like 'da0a434a%'` | 那一轮写进去的是**空表**，不是历史 |
| 2 | 群聊行 `content` 48 条／10,172 字节，末写 10-27 09:36 | 同上，cid `97290fea…` | 两条会话各停各的，别并成一条 |
| 3 | `updated_at` 带 ORM `onupdate`（`po.py:17-21`） | `TimestampMixin` | **06:21:43 之后没有任何一次 ORM 写碰过这行**；内容里的 `[]` 是我 12:03／14:3x 两次「先备份后清空」用裸 SQL 写的（B-09／B-14，备份 `私聊-inner3-20261029-1203.raw.json` 99KB、33 条），不会顶 `updated_at` |
| 4 | 库 3,398／3,701 页是空闲页（≈13.9MB 可回收），残留页里还能搜到 14:21 那句「开衫还拢着」 | `pragma freelist_count`；`grep -ac` | 历史确实写过大段 JSON、后来被清空；没有 VACUUM |

**由此得出的一条硬结论（上文没有）**：06:21:43 之后私聊的上下文**只活在进程内存里**——13:07 起同进程内 `[BefCompact]` 是 32→34→…→52→53 连续 +2 增长，而库里同一条会话一直是 0 条。**每重启一次，私聊记忆就回到库里的 0 条**（09:31／09:57／12:11／14:29／14:56 五次）；又因为我 12:03 之后清空过库里的历史，这一条**再也补不回来**，只能重新攒。

**还没分开的**仍是 §3.1 那两条静默路径（`yield` 后没恢复 / `create_task` 丢引用）。而判据 4 的反证再补一条：14:21 那轮 `_save_to_history` 的早退分支 `internal.py:563`（"empty; not saving a record."）在两份日志里只有 **2 次**命中（13:11、13:17），都不在 06:21 之后每一轮里 ⇒ **早退分支也不是元凶**，断点在更前面的"整段没跑"。

**修法与回退点**：`D:/AstrBot` 不是 git 仓 ⇒ 要让改动有回退点，先 `git init` ＋ 基线提交，再落 `_STATS_TASKS` 强引用、`_save_to_history` 加一行落库日志（`umo=… cid=… msgs=N bytes=M`），重启一次看新行——这三件都要大人点头。

## 3 未核与风险

### 3.1 未核（卡在哪，写清）

1. **进程内两条静默路径没分离**。判据 4 只证明了"没抛异常"，剩下两条都**不会留痕**：
   - (a) 流式分支 `internal.py:410`/`:439` 的 `yield` 之后，生成器**没再被恢复** ⇒ 441–475 整段（含统计与历史）不执行；
   - (b) `asyncio.create_task` **没保留强引用**（Python 文档明写的隐患：任务可能在中途被回收）⇒ 协程一次都没跑；或 `_record_internal_agent_stats` 在 `internal.py:612`（`provider is None or stats is None`）**静默早退**。
   要分开只能二选一：重启后看一条新加的日志，或挂调试器——**任务边界不许重启 AB**，所以没做。
2. **官方单测没跑**：`D:/AstrBot/backend/python/python.exe -m pytest` → `No module named pytest`，不装依赖 ⇒ 没做"代码层自证"。
3. **图片计费口径**（前一件复核件里 `11 图≈12 万 token` 的唯一软点）没核，属另一件，仅记。
4. **为什么是 06:21 这个点**没坐实：那一刻日志里**只有 astr-pulse 的 5 秒心跳**（`触发curious但拦住：还在冷却里`），没有重启、没有改文件、没有报错。所以只能说"从这一轮之后收尾代码不再执行"，说不出"谁按了开关"。

### 3.2 风险

1. **改代码必须重启才生效**，且插件在 `C:`、后端在 `D:`，热重载跨盘会挂（`ValueError: Paths don't have the same drive`，复核件已记）⇒ 任何修法都要一次受控重启。
2. **`D:/AstrBot` 不是 git 仓**（`git log` → `not a git repository`）⇒ 任务要求的"一件一 commit"没有落点。要动代码，先 `git init` 或先做件级备份，否则没有回退点。
3. **读数目前是旧数**：仪表盘的命中率/成本读的就是 `provider_stats`（`stat_service.py:338`），断档期间不能引用。

### 3.3 最小修法（**未落盘**，等点头）

```python
# internal.py 顶部
_STATS_TASKS: set[asyncio.Task] = set()

# internal.py:449 处，替换 asyncio.create_task(...)
_t = asyncio.create_task(_record_internal_agent_stats(event, req, agent_runner, final_resp))
_STATS_TASKS.add(_t)
_t.add_done_callback(_STATS_TASKS.discard)     # 保住强引用，任务不会被回收
```
并在 `_record_internal_agent_stats` 首行与两个早退分支各加一行日志：
```python
async def _record_internal_agent_stats(event, req, agent_runner, final_resp) -> None:
    logger.info("[stats] start umo=%s has_runner=%s", event.unified_msg_origin, agent_runner is not None)
    if agent_runner is None:
        logger.warning("[stats] skip: no runner"); return
    ...
    if provider is None or stats is None:
        logger.warning("[stats] skip: provider=%s stats=%s", provider, stats); return
```
**判据行**（重启后）：下一条真实回复出现后，`astrbot_debug.log` 里应同时有 `[stats] start` 与
`select count(*) from provider_stats` 比 1900 **＋1**；若只有 `[stats] skip` ⇒ 是 (b) 早退，若连 `[stats] start` 都没有 ⇒ 是 (a) 收尾没执行。

兜底方案（更稳、改动更大）：统计不挂在收尾段，改挂事件钩子 `OnAfterMessageSentEvent`（14:21 日志证明这条钩子一直在跑：`hook(OnAfterMessageSentEvent) -> astrbot - after_message_sent`）。

### 3.4 现在就能用的替代读数（不依赖 provider_stats）

每轮的真实 usage 在日志原文里，可直接算命中率与成本：
```bash
grep -o "completion: ChatCompletion(.*" /c/Users/LANE/.astrbot/data/logs/astrbot_debug.log | grep -o "cached_tokens=[0-9]*"
```
当前日志里这类行 **21 条**，样例 `cached_tokens=11648`／`11520`／`11264`。配合 `prompt_tokens` 即可算 `cached/prompt`，与复核件里 `cached/prompt ≥0.8` 的合格线同一口径。
