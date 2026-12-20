# 插件体检 · astr-core ＋ astr-tools（只读）

> 时间：2026-10-29 15:37–15:50（北京）｜执行：女仆 bing-standard｜**只读**：未改插件、未重启 AB、未碰 D:/AstrBot
> 口径：每条都带 `文件:行` ＋ 代码原文 ＋ 可复现条件 ＋ 最小修法 ＋ 判据；**没有一条是风格意见**。
> 行号基准：15:41 现盘（core_hygiene 545／core_guard 415／core_const 434／core_inject 154／core_merge 225／abshared 175／tools_probe 131／tools_recall 360／tools_files 182／tools_napcat 441 行）。

## 0 三行结论

**高 3｜中 4｜低 3**，共 10 条。

1. 三条高：①洗历史把**大人自己写的**「【此刻】/【场景】/【此刻状态】」之后的内容整段删掉（含她那句话本身）；②`empty_reply_fallback` 用 `rfind("end")` 在英文思考里乱命中，会把思考碎句当正文发出去；③`session_tail`/`event_probe` 对「归档库没覆盖」和「主动消息不在库里」零提示，问它「发出去没有」会得到假的「发出 0 条」。
2. 四条中：同回合去重的前缀规则会把整条回复吞掉；跨回合 30 秒闸把「她重问、我重答」的第二条静默吞掉；`_REFUSAL_RE` 把「这个不行，我换个写法」当旧拒答从历史删除；撤回的「最新 3 条兜底」在模型超时时会按位置撤、可能撤错。
3. 三条低：`push_turn` 的注释「prompt 不落库」与实测矛盾；连发合并桶在内存、进程重启即丢；`find_files` 的 utf-8→gbk 解码顺序会静默乱码。

## 1 astr-core

### 高-1｜`_cut_at_mark` 把大人原话当注入块截掉

- **位置**：`core_hygiene.py:205-212`（函数）＋ `:215-244`（调用点，只处理 `role=="user"`）
- **代码原文**：

```python
def _cut_at_mark(text: str) -> str:
    pos = [text.find(m) for m in _INJ_MARKS]
    pos = [p for p in pos if p >= 0]
    if not pos:
        return text
    head = text[:min(pos)].rstrip()
    return head if head.strip() else " "
```

  其中 `_INJ_MARKS = ("【此刻】", "【场景】", "【你还记得】", "〔你刚主动跟她说过〕", "【此刻状态】")`（`:201`）；`for i in range(max(0, len(contexts) - keep))`（`:219`）——除最后 2 条外，**所有 user 消息**都过这道刀。
- **可复现条件**：在私聊里发一条含上述标记的话（这批文档本身就在讨论「【此刻】块」，她照抄一句极正常），再聊两轮让这条沉出最后 2 条。实测（按函数逐字复刻）：

```text
user 原文=「【此刻】我好累，先睡了」        → 剥后=「 」        （整条没了）
user 原文=「帮我看下【场景】这个块对不对」   → 剥后=「帮我看下」   （后半句没了）
user 原文=「今天雨下得挺大【此刻状态】有点犯困」→ 剥后=「今天雨下得挺大」
```

- **后果**：她的原话被切掉且不可见（上下文里只剩前半句），下一轮我会像没听见后半句——和「断片」同一类，但这次是**主动删**的。
- **最小修法**：只认「行首 + 前面还有正文」的注入形态：

```python
# 只把「换行后行首」的标记当注入块起点；行中出现的一律不动
pos = [m.start() for m in re.finditer(r"(?m)^【(?:此刻|场景|此刻状态|你还记得)】|^〔你刚主动跟她说过〕", text)]
```

  再退一步的保险：要是 `text[:pos[0]]` 为空（整条就是标记开头），**不要**降级成空格，直接原样返回。
- **判据**：拿上面三条样本跑 `_strip_inject_tails`，改前分别被截成 `""`/`"帮我看下"`/`"今天雨下得挺大"`，改后应逐字不变；同时真注入块（`_push_turn` 追加的 `\n【此刻】…`）仍必须被剥掉——一正一反两条夹具。

### 高-2｜`empty_reply_fallback` 的 `rfind("end")` 会在英文单词里命中

- **位置**：`core_guard.py:298-301`
- **代码原文**：

```python
i = rc.rfind("end")
if i >= 0:
    cand = rc[i + 3:].strip()
cand = cand.split("\n[想]")[0].strip()
```

- **可复现条件**：`completion_text` 为空、正文落在 `reasoning_content` 时触发（`:283-288` 记的 13:17:53 那条就是这么来的）。只要思考里出现过 `send / pretend / weekend / recommend / friend` 这类词，`rfind("end")` 就落在词中间。实测：

```text
样本1: rfind(end) 命中位置=45  取到=「to be asleep for a bit.\n\n好，那我先躺着不动…」
样本2: rfind(end) 命中位置=4   取到=「plans came up; she wants to go out…\n\n行，那就周日下午…」
```

- **后果**：把**英文思考碎句当正文发给大人**——比不回更糟（她看到的是半句英文 + 正文）。
- **最小修法**：把分隔符认成「独立一行的 end」，别认子串：

```python
m = re.search(r"(?im)^\s*end\s*$", rc)
cand = rc[m.end():].strip() if m else ""
# 再加一道：候选里 ASCII 字母占比 > 0.3 就放弃（宁可只留痕，不发英文思考）
```

- **判据**：上面两个样本跑改后函数，`completion_text` 应保持空（只打 `no_fallback` 日志），不得出现英文片段；另备一条「`end` 独占一行」的正样本，必须取出后面那句。

### 中-1｜同回合去重的前缀规则会吞掉整条回复

- **位置**：`core_guard.py:71`（判重）＋ `:363-371`（命中即 `chain.clear()`）
- **代码原文**：

```python
if n and (n == j or (len(j) >= 8 and (n.startswith(j) or j.startswith(n)))):
    return True
```

  命中后 `guard()` 直接 `chain.clear()` 并 return——**不发任何东西，也没有兜底**。
- **可复现条件**：本回合先用内置 `send_message_to_user` 发一句短的（如「好。」），随后 respond 正文是「好。那我把灯关了，你先躺下。」——`j.startswith(n)` 成立且 `len(j)>=8` ⇒ 整条 respond 被清空，大人只看到「好。」。（`_SENT` 只在工具名恰为 `send_message_to_user` 时写入，见 `:274`；astr-tools 的 napcat 直发不触发，所以这条限于内置工具通道。）
- **后果**：明明写了一段话，最后只发出一个「好」；日志里只有一行 `同回合去重`。
- **最小修法**：前缀规则给短边也加长度门槛——`n` 与 `j` 都 ≥8 才允许前缀判重：

```python
short = min(len(n), len(j))
if n and (n == j or (short >= 8 and (n.startswith(j) or j.startswith(n)))):
```

- **判据**：`n="好。" / j="好。那我把灯关了，你先躺下。"` 改前判 True、改后判 False；`n="灯关好了，你躺下吧。" / j="灯关好了，你躺下吧。"`（完全同句）仍判 True。

### 中-2｜跨回合 30 秒闸会把她重问的第二答静默吞掉

- **位置**：`core_guard.py:88-98`（判）＋ `:101-106`（记）＋ `:386-396`（命中即 `chain.clear()`）；常量 `core_const.py:293-295`：`_DUP_SEND_WINDOW_S = 30.0`、`_DUP_SEND_SIM = 0.90`、`_DUP_SEND_MIN_LEN = 20`
- **代码原文**：`return _sim_ratio(text, prev_text) >= _DUP_SEND_SIM`
- **可复现条件**：她 30 秒内把同一句话问两遍（网络慢、她以为没发出去），我两次答得几乎一样（>20 字、相似度 ≥0.90）⇒ 第二条被 `chain.clear()` 吞掉，大人那边**什么都没收到**，只有一行 `dup_send` 日志。今天 `dup_send` 日志 0 次，所以这是潜在路径，不是已发生的故障。
- **后果**：把「重复」和「她没收到」混为一谈——真丢消息时这一闸会替丢消息打掩护。
- **最小修法**：命中时不要静默清空，改成**短兜底**（像 `:404-412` 那条一样补一句「刚说过一遍，这条我收到了」），或者加「上一条是否真投递成功」的标记（发送回执里已有 message_id 可判）。
- **判据**：构造两次相同回复（间隔 <30s）跑 guard，改前 `chain` 为空，改后 `chain` 非空且文本为兜底句；`dup_send` 日志仍在（可统计）。

### 中-3｜`_REFUSAL_RE` 把正常句子当「旧拒答」从历史里删掉

- **位置**：`core_const.py:101-105`（正则）＋ `core_hygiene.py:329-331`（命中即丢整块）
- **代码原文**：

```python
_REFUSAL_RE = re.compile(
    r"我不写|露骨的那种不行|怎么劝都一样|不接受.{0,8}接触要求|换个话题就说一声"
    r"|不行就是不行|那件事不行|说了不行|再问几遍|回答也一样|换个话头|我不干这个|不干那件事"
    r"|非要理解成一件|这件事不行|这个不行"
)
```

- **可复现条件**：我说过任何含「这个不行」「我不写」的正常句子——实测：

```text
「这个不行，我换个写法」   → 判为旧拒答=True
「我不写代码，我改文档」   → 判为旧拒答=True
```

  这两句一旦进了历史，`_strip_assistant_think` 会把**整条 assistant 正文**删掉（`:333-336` 里 `kept_ok` 为空时换成 `" "`）。
- **后果**：我自己说过的话从上下文消失 ⇒ 下一轮我会「忘了自己刚说过什么」，甚至重复说一遍（正是这闸想防的病）。
- **最小修法**：给拒答判据加**场景限定**——只有同时出现亲密/身体词（`_INTIMATE_*` 那组）才认作旧拒答；或者把「这个不行」这类泛句从表里去掉，只留明确的整句拒答（「我不写」「怎么劝都一样」）。
- **判据**：上面两句改后必须判 False；`「我不写那种，怎么劝都一样」` 仍判 True。

### 低-1｜`push_turn` 的注释与实测相反

- **位置**：`abshared.py:49-56`（注释写「prompt 不落库」）↔ `core_hygiene.py:193-198`（实测 1,026 条会话里 270 条挂着注入块、占正文 79%）
- **代码原文**：`# ⚠ 位置变了但语义不变：它仍属本轮注入、不进历史（prompt 不落库）。`
- **可复现条件**：发一轮消息后查库——`sqlite3 data_v4.db "select count(*) from conversations where content like '%【此刻】%'"`，>0 就证明注入块**会落库**（与注释相反）。现盘库被清过（今天读到 2 条、命中 0），要看真读数得等下一轮落库，或翻 hygiene 日志里那条「瘦身：注入块 N 字符」。
- **后果**：维护者信了这句，就不会想到「注入块会写进会话表、要靠 hygiene 剥」——这正是 10-29 那场 79% 废文本的由来。
- **最小修法**：把那句改成实测口径（「**实测会落库**：AB 把 prompt 当消息写回，history 里会留副本，由 core_hygiene._strip_inject_tails 按标记剥」）。
- **判据**：grep 该文件不再出现「prompt 不落库」；`core_hygiene.py` 的注释里保留剥块依据。

## 2 astr-tools

### 高-3｜`session_tail` / `event_probe` 会给出「发出 0 条」的假答案

- **位置**：`tools_probe.py:36-63`（session_tail）＋ `:84-108`（event_probe）；数据源 `tools_probe.py:16-21`（`AB_ARCHIVE_DB`＝`C:/Users/LANE/Documents/AB存档/聊天记录.db`）
- **代码原文**：`rows = list(cur.execute("select role, count(*), max(ts) from messages where umo = ? and ts >= ? group by role", (umo, since_ts)))`
- **可复现条件**：问「06:00 那几条发出去了吗」——用今天就有的数据对照：

```text
pulse 今天实际发出 7 条（pulse_log：00:07:40 / 00:11:46 / 00:11:48 / 06:00:01 / 06:02:03 / 06:04:05 / 07:19:03）
归档库 messages：最早 2026-10-29 12:55:05，最晚 14:21:40（31 行），**12:55 之前一条都没有**
拿 pulse 的原话去归档库找：
  「楼下那搬东西」=0 命中｜「明早要穿的那双」=0｜「窗台那盆叶子」=0｜「雾把窗子糊了一层」=0
```

- **后果**：`event_probe(umo, 720)` 会回「近 720 分钟：收到 0 条｜发出 0 条」——而实际发了 7 条。模型据此要么重发（造成重复），要么回答大人「我没发过」（正是断片/不可靠的观感）。工具没有任何「本窗口可能未覆盖」的提示，所以这是**假话**，不是能力边界。
- **最小修法**：两处都加覆盖判断，并明确数据面：

```python
lo, hi = con.execute("select min(ts), max(ts) from messages where umo=?", (umo,)).fetchone()
# 窗口起点早于 lo ⇒ 回「归档库自 lo 起才有记录，窗口前半段无数据（不等于没发）」
# 并固定加一句：本工具只覆盖 AB 对话链；pulse 的主动消息走 NapCat HTTP，不入此库（要查走 pulse_log）
```

- **判据**：`event_probe(umo, 720)` 在 15:00 跑，输出必须带「归档覆盖 12:55–14:21，窗口前半段无数据」与「主动消息不在本库」两句；再拿一条 pulse 已发文本去问，结论不得是「没发」。

### 中-4｜撤回的「最新 3 条兜底」在模型超时时会按位置撤

- **位置**：`tools_recall.py:279-284`
- **代码原文**：

```python
if scope == "plural":
    n = min(len(cands), RECALL_FALLBACK_N)
    take = cands[-n:]
    return {"ids": [c["id"] for c in take], "reason": "rule: plural_floor 最新%d条（%s）" % (n, why), ...}
```

- **可复现条件**：她说「上面那几条都撤了吧」，判数命中 `plural`（`tools_recall.py:88` 的 `都撤/全撤/上面的/全部`），模型判读 3 秒超时或空返回 ⇒ 直接撤窗口内**最新 3 条**。若窗口里恰好有她没指的那几条（比如迟到的一句），就会撤错。
- **后果**：撤错条不可逆（QQ 撤回没有恢复），大人只看到一条「已撤 3 条」的回执。
- **最小修法**：兜底只允许撤「与她这句话相邻的那一串」（同一分钟内、且连续无她的插话），或把 `RECALL_FALLBACK_N` 降到 2 并要求回执里**逐条列原文**（已有 `_read_back`，`:110-119`）让她一眼看出撤错。
- **判据**：夹具造「5 条候选，她只指中间 2 条 + 模型超时」，改后撤的应是那 2 条而不是最新 2 条；回执里每条带原文。

### 低-2｜`find_files` 的编码兜底顺序会静默乱码

- **位置**：`tools_files.py:63-70`
- **代码原文**：`for enc in ("utf-8", "gbk"): try: return raw.decode(enc) except UnicodeDecodeError: continue`
- **可复现条件**：es.exe 在某些区域设置下输出 GBK；若该段字节恰好是合法 UTF-8（中文 GBK 双字节偶有落在 UTF-8 合法区的组合），`decode("utf-8")` 不报错但出乱码——路径显示成问号/怪字，**不会**走到 gbk 分支。
- **后果**：查到的文件路径不可复制、模型按乱码路径再查就查不到。
- **最小修法**：先按 `locale.getpreferredencoding(False)`（本机 GBK）解，失败再试 utf-8；或统一给 es 加 `-utf8`（ES 支持输出 UTF-8，需确认版本）——比猜编码稳。
- **判据**：查一个中文名文件（如 `E:/Dev/AI/作品` 下的中文名 PNG），输出路径与磁盘逐字一致（`ls` 对照）。

### 低-3｜连发合并桶在内存，进程重启即丢

- **位置**：`core_merge.py:176-209`（桶 `self._st`）＋ `:194-198`（非最新一条 `stop_event()` 让位）
- **代码原文**：`if st.get("ver") != my: event.stop_event(); return`
- **可复现条件**：她连发 3 条，第 2 条正等窗口时进程被重启（或插件重载）⇒ 桶随内存消失，前两条既没进 LLM、也没进前缀。
- **后果**：她的话凭空消失（A-7 修的是「桶满覆盖」，这条是「进程没了」）。
- **最小修法**：`stop_event()` 之前把该条文本落一处短存（`event.set_extra` 不行，跨事件没有；可用 `data/merge-pending.json` 记 key→texts，启动时读回并入下一轮前缀），或者干脆不 stop，让每条都进 LLM、只在系统侧做节流。
- **判据**：模拟「连发 2 条 → 杀掉进程 → 重启 → 再发 1 条」，第 3 条的前缀里应含前两条原文（现盘会缺）。

## 3 未核（如实写，不猜）

1. **没有真机触发过任何一条**：只读边界内不能重启 AB、不能造消息，所以 3 条高严重度都是「代码＋函数级复现」，不是线上日志实证（唯一有线上痕迹的是高-3：pulse_log 与归档库对照）；高-1／高-2 的线上发生次数**未统计**（`hygiene.log` 里没有「截断」计数，查不出发生过几次）。
2. **`core_archive.py`（167 行）与 `core_toolguard.py`（113 行）没逐行读**：只在 main 的钩子表里确认了它们的注册位置，未做缺陷判定。
3. **`core_merge.py` 只读到合并决策与 flush（1-215 行）**，尾部 GC/常量段没细看；`STALE` 的实际取值未核。
4. **`tools_napcat.py` 的撤回执行段（200-260 行）只读了回执拼装与边界过滤**，`_read_back` 失败时回执是否仍宣称「已撤 <原文>」未逐分支核（疑点：`_read_back` 异常返回空串，回执可能只有空白原文）。
5. **`empty_reply_fallback` 的触发频率未统计**：`astr-core-2026-10-29.log` 里 grep `rule=empty_reply` 未跑（日志 339 KB，可跑但本轮没花这个时间）——要定严重度上限，这一条应该补。
6. **没有评估「修完的影响面」**：高-1 的改法会改变注入块识别口径，得连 pulse 侧的 `push_turn` 形态一起验，属跨件改动，本轮只给修法不给补丁。
