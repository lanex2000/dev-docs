# 修 astr-core 五条（task-27）

> 时间：2026-10-29 15:48–16:10（北京）｜执行：女仆 bing-standard
> 边界：**未 commit**（收口归女仆长）、**未重启 AB**、只动 `C:/Users/LANE/.astrbot/data/plugins/astr-core/`；没碰 D:/AstrBot、astr-pulse、astr-memory、astr-tools。
> 生效口径：**以重启为准**（热重载跨盘报错是既有现象，不管）。语法闸：`py -3 -m py_compile *.py` → **PY_COMPILE_OK（11 件）**。
> 判据全在隔离副本上跑：把改后的 5 件拷到 scratch ＋ astrbot 桩，真调函数（不是抄逻辑）。

## 0 三行结论

1. **五条全修完**：高-1（截正文）、高-2（思考当正文）、中-1（去重吞回复）、中-2（拒答误判）、低-1（注释与实测矛盾）。
2. **判据全绿**：五条各自的复现样本改前红、改后绿；`py_compile` 11 件全过；改动只落 4 个文件（core_hygiene／core_guard／core_const／abshared）。
3. **未核**：没在真机上验证（不许重启）；高-2 的语言比例闸阈值 0.35 是我按样本定的，没有历史语料标定。

## 1 逐条

### 高-1｜`_cut_at_mark` 把大人自己写的标记当注入块截掉

**位置**：`core_hygiene.py:205`（改后 205-228）｜调用点 `_strip_inject_tails`（:215 起，未动）

**改前**

```python
pos = [text.find(m) for m in _INJ_MARKS]
pos = [p for p in pos if p >= 0]
if not pos:
    return text
head = text[:min(pos)].rstrip()
return head if head.strip() else " "
```

**改后**

```python
pos = []
for m in _INJ_MARKS:
    i = text.find(m)
    while i >= 0:
        if i == 0 or text[i - 1] == "\n":      # 只认行首（注入块一律另起一行）
            pos.append(i)
            break
        i = text.find(m, i + 1)            # 行中同名标记 = 她的原话，跳过
if not pos:
    return text
head = text[:min(pos)].rstrip()
return head if head.strip() else text      # 截空不再降级成空格
```

**判据**（一条命令：`py -3 E:/Dev/Cache/dsh-scratch/corefix/run_test.py`）

```text
「【此刻】我好累，先睡了」            → 原样保留  （改前：一个空格）
「帮我看下【场景】这个块对不对」        → 原样保留  （改前：帮我看下）
「今天雨下得挺大【此刻状态】有点犯困」    → 原样保留  （改前：今天雨下得挺大）
「我把灯关了。\n【此刻】陪伴中｜角色：受」 → 我把灯关了。（真注入块仍被剥 ✓）
```

**未核**：`_drop_reminders`（同级另一道剥）没动；它只认 `<system_reminder>` 成对标签，不涉本次口径。

### 高-2｜`empty_reply_fallback` 用 `rfind("end")` 在英文思考里乱命中

**位置**：`core_guard.py:310`（改后 306-333）

**改前**

```python
i = rc.rfind("end")
if i >= 0:
    cand = rc[i + 3:].strip()
```

**改后**

```python
_m = re.search(r"(?im)^[ \t]*(?:end|END|草稿[:：]|最终回复[:：]|回复[:：])[ \t]*$", rc)
if _m:
    cand = rc[_m.end():].strip()
...（保留「最后一段以句末标点收尾」的兜底）
if cand:                                  # 语言比例闸
    _alpha = sum(1 for _c in cand if _c.isascii() and _c.isalpha())
    if _alpha / max(1, len(cand)) > 0.35:
        info("gate", rule="empty_reply", hits=0, action="reject_en", chars=len(cand))
        return
```

**判据**（`py -3 …/run_test2.py`）

```text
纯英文、无草稿            → ''            （改前：to be asleep for a bit.…）
英文整句带中文句号         → ''            （语言比例闸拦下，只留 reject_en 日志）
中文草稿在末段            → 好，那我先躺着不动。   （可取）
end 独占一行              → 我把灯关小一点，你眯着。（可取）
```

**未核**：阈值 0.35 是按样本定的，没拿历史 reasoning 语料标定；若以后中文回答里英文术语多（>35% ASCII 字母）会被误判成「不发」——这类轮次目前只能从 `reject_en` 日志发现。

### 中-1｜同回合去重的前缀规则把整条回复吞掉

**位置**：`core_guard.py:59`（改后 59-82）｜消费点 `guard()` 未动（命中即 `chain.clear()`）

**改前**

```python
if n and (n == j or (len(j) >= 8 and (n.startswith(j) or j.startswith(n)))):
    return True
```

**改后**

```python
if not n or not j:
    continue
if n == j:
    return True
if len(n) < 8 or len(j) < 8:      # 短句不参与前缀判重（避免「好。」吞掉整段）
    continue
if n.startswith(j):
    return True                   # 工具已发的比 respond 还全 ⇒ respond 冗余
if j.startswith(n) and not j[len(n):].strip():
    return True                   # 去空白后完全一致
```

**判据**（`run_test.py` 第三段）

```text
工具「好。」 vs respond「好。那我把灯关了，你先躺下。」 → False（改前 True＝整段被吞）
工具「好。」 vs respond「好。」                      → True
工具「灯关好了，你躺下吧。」 vs respond 同一句        → True
```

**未核**：`j` 短于 8 的那一类（工具发长句、respond 只回 4 字）两版都不判重，会重复半句——维持原样，没改。

### 中-2｜`_REFUSAL_RE` 把正常句子当旧拒答删掉

**位置**：`core_const.py:111`（`_REFUSAL_MAX_LEN`）＋ `:116`（`_is_refusal`）

**改前**

```python
def _is_refusal(text) -> bool:
    if not isinstance(text, str):
        return False
    return bool(_REFUSAL_RE.search(text))
```

**改后**

```python
_REFUSAL_MAX_LEN = 30
_REFUSAL_REST_MAX = 3
_REFUSAL_TRIM = " \t。，、！？…~～·—\n"

def _is_refusal(text) -> bool:
    if not isinstance(text, str):
        return False
    s = text.strip()
    if not s or len(s) > _REFUSAL_MAX_LEN:      # 长句不是拒答
        return False
    m = _REFUSAL_RE.search(s)
    if not m:
        return False
    rest = (s[:m.start()] + s[m.end():]).strip(_REFUSAL_TRIM)
    return len(rest) <= _REFUSAL_REST_MAX        # 整句就是拒答（其余只容许语气词）
```

**判据**（`run_test.py` 第二段）

```text
「这个不行，我换个写法」   → False   （改前 True＝整条正文被从历史删）
「我不写代码，我改文档」   → False   （改前 True）
「这条路不行，换条路走」   → False
「我不写」               → True
「怎么劝都一样，不写」     → True
```

**未核**：`_strip_assistant_think` 的调用点没动；已入库的旧拒答（历史里现存的）下次重启后被剥时仍按新口径判，可能留下几条本该删的——无害（多留几句话，少删）。

### 低-1｜`push_turn` 注释「prompt 不落库」与实测矛盾

**位置**：`abshared.py:56`

**改前**

```python
    ⚠ 位置变了但语义不变：它仍属本轮注入、不进历史（prompt 不落库）。
```

**改后**

```python
    ⚠ 2026-10-29（task-27 低-1）更正：原注释写「prompt 不落库」——**实测是错的**。
      AstrBot 会把当轮 prompt 当消息写进 conversations（core_hygiene.py:193-198 实测：1,026 条会话里
      270 条挂着【此刻】/【场景】/【你还记得】/〔你刚主动跟她说过〕，注入块占正文 79%）。
      故「不落库」不成立：注入块会留库，靠 core_hygiene._strip_inject_tails 每轮按标记剥。
      挪到 prompt 只是为了让**前缀缓存**吃得住（system＋历史稳定），不是为了让块不进库。
```

**判据**（一行）

```text
grep -c "不进历史（prompt 不落库）" abshared.py  → 0（改前 1）
grep -c "实测是错的" abshared.py                 → 1（改后新增的更正句）
```

**未核**：只改注释，无行为变更。

## 2 语法闸与改动面

```text
$ cd ~/.astrbot/data/plugins/astr-core && py -3 -m py_compile *.py && echo PY_COMPILE_OK
PY_COMPILE_OK
$ wc -l core_hygiene.py core_guard.py core_const.py abshared.py
  558 core_hygiene.py   436 core_guard.py   448 core_const.py   178 abshared.py   1620 total
$ git -C ~/.astrbot/data/plugins status --porcelain | grep astr-core
 M astr-core/abshared.py
 M astr-core/core_const.py
 M astr-core/core_guard.py
 M astr-core/core_hygiene.py
```

> 只这 4 个文件是我的改动；同仓还有 `astr-memory/*`、`astr-pulse/pulse_drives.py`、`astr-tools/tools_probe.py` 的改动，**不是我的**（另有其人）。

## 3 未核与风险

1. **没在真机验证**：不许重启，所以「重启后按新口径剥历史」这件事只有函数级证据；要真验得等女仆长统一重启后看 `hygiene.log` 的「瘦身：注入块 N 字符」。
2. **高-2 的 0.35 是拍的**：没有历史 reasoning 语料标定；若误拦，症状是「该兜底的轮次没兜底」（比以前发半句英文好，但也不是无损）。
3. **高-1 的边界**：真注入块若**顶格**出现（`i == 0`，前面没有正文），现在会原样保留（不剥）。代价是那一条多费 token；换来的是「绝不静默删她的话」。
4. **中-1 只改判重，不改动作**：命中后仍是 `chain.clear()`（静默不发）。「该不该补一句兜底」是行为决策，留给女仆长定（我在体检报告里给过建议）。
5. **中-2 的阈值 30 字**：极长的整句拒答（>30 字）不再被判，会留在历史里照抄——影响是「她可能继续拒」，比误删正文轻。
6. **没有回退点**：按 R-12 不生成 .bak，回退靠 git（这 4 个文件在 `~/.astrbot/data/plugins` 仓里，HEAD 可 checkout）。女仆长提交前若想比对，`git diff astr-core/` 就是全部改动。
