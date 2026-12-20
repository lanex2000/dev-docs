# 修 pulse 两条硬风险：R1 连发绕 120s ／ R4 群聊压制

> 时点：2026-10-29 14:47–15:35（北京时间）。范围：只改 `~/.astrbot/data/plugins/astr-pulse`。
> 边界自查：**没有重启 AB**（按派单）、没动 `data/pulse.db`（全部只读复本）、没改 DSH 侧、没生成 .bak（`find . -name '*.bak*'` → 0）。
> 提交：`97e4a03`（R1）＋ `2302faa`（R4），两条都带「判据：」行；`git status --porcelain` 为空。

## 0 三行结论

1. **R1 已收口**：120 秒闸挪到唯一发送出口 `_send`，burst／reminder／boot／force 四条绕闸出口全覆盖；拿 pulse_log 里 57 条真实发送重放，改前 5 对 <120 秒（76／8／6／6／2 秒）→ 改后 **0 对**（放行序列最小间隔 120–122 秒）。
2. **R4 的病因与派单口径相反**：不是「压制恒不生效」，是**压制恒生效且压错会话**——旧判定 `bool(umo_group) and not bool(umo_private)` 读的 `umo_private` 列**从来没人写**（现盘为 NULL），于是私聊也被当成群压（over_taste 恒不命中、亲近类阈值抬 3.3 倍）。已改成按「当前发送目标」判定，并把 GROUP_K 从 4 键补到 8 键。
3. **既有判据没变红**：`sim.py --seeds 7,11,23 --days 20` 与 `spec/baseline-20261028n.values.json` **逐字节相同**（sha256 `e0e3c230…`），`compare-baseline` ⇒ L1 OK／L2 OK（最大差 0）／**VERDICT PASS**。⚠ 未重启 ⇒ 线上此刻仍是旧行为，重启后才生效。

## 1 改了什么（逐文件）

### 1.1 `pulse_text.py`（＋22 行）

- 新增 `MIN_INTERVAL_S = FLOOR_MIN_GAP_SEC`：**不写第二个 120**。原来 `_allowed` 那道保底硬间隔用的就是 `pulse_rules.FLOOR_MIN_GAP_SEC = 120`（`pulse_rules.py:60`），两处各写一个数必然悄悄分叉；这里只做别名（`FLOOR_MIN_GAP_SEC` 经 `pulse_const` 已能被 `pulse_text` 导入）。
- 新增纯函数 `min_interval_ok(last_send_iso, now=None, need=MIN_INTERVAL_S) -> (ok, gap)`：判据脚本与发送闸共用一处口径；**解析不出来一律按可以发**（失效方向偏安全——宁可少拦一条，也不要因为一个状态字段坏了把主动消息全停）。

### 1.2 `pulse_compose.py`（＋19／−2）

- `_send` 在「剥开头括号动作」之后、配额预检之前，统一过 `min_interval_ok((self._load()).get("last_send"))`；不通过就记一行结构化 skip 并 `return False`：
  `info("skip", reason="min_interval", skip_reason="min_interval", gate="send_interval", gap=…, need=120, reason_src=<由头>, umo=…)`
  ——**不吞消息**：返回 False 之后调用方不会记配额、不会写 `last_send`、提醒不会置已完成（见 1.3）。
- 头注释补了「为什么这次敢无条件放」：2026-10-27 那次反证的成因是「正常 band 发送被连坐」；而 band 的 <120 秒相邻对实测只来自 `force`（`if not ok and not force` 绕过 `_allowed`），常规 band 由 `next_allowed`（`COOLDOWN_RANGE` 1–3 小时）与 `FLOOR_MIN_GAP_SEC` 管着（`pulse_engine.py:730-740`）。

### 1.3 `pulse_engine.py`（＋18／−4）

| 位置 | 改动 |
|---|---|
| 连发（原 `sleep(uniform(20,90))` 直发） | 先算「距上一条还差几秒」，`sleep(max(uniform(20,90), 差额) + uniform(0,5))` 再发；被闸就 `break` 并记一行「连发第 N 条被闸」 |
| 到点提醒 | 不再需要传参：`_send` 统一拦；被拦 ⇒ `_done_reminder` 不调 ⇒ 下一拍重试 |
| 报平安 | 同上；被拦不写 `last_boot_notice_at`/run id ⇒ 下一拍还能再试 |
| 普通发送 | 走同一道闸；`/pulse now` 的 `force` 因此也被管住（以前它既绕 `_allowed` 又绕任何间隔） |
| 两处 `_resolve_overdrive(...)` | 补 `umo=self._umo`（R4 用，见 1.4） |

### 1.4 `pulse_arbiter.py`（＋33／−10）

- 新增 `_umo_is_group(umo)`：判 umo 的**第二段**（`<adapter>:<Kind>:<id>`）含 group／temp 即群——与 `pulse_compose._send_via_napcat` 的判法同口径（不按子串，免得数字 QQ 号里带 2956xxx 之类误判）。
- `chat_is_group(st, umo=None)` 重写：先看调用方给的**当前发送目标**；没给就按 engine 的同一优先序从库里还原（`umo_private → 旧列 umo（私聊）→ umo_group`）。
- `resolve_table`／`_resolve_overdrive` 增加 `umo=None` 并透传；engine 两处调用带上 `self._umo`。

### 1.5 `pulse_drives.py`（＋9）

- `GROUP_K` 从 4 键补到 8 键：新增 `over_tired`／`over_bored`／`over_sulk`／`over_stress`，各 **0.30**（与亲近类同档＝有效阈抬 3.3 倍）。理由写在表内注释：群里不是不能有情绪，只是要**难得**；`over_taste` 仍 0.0（方向就错，恒不命中）。import 期守卫（`_OVER_NEED_KEYS` 校验）照样过。

## 2 判据读数（命令＋输出）

### 2.1 R1：拿 pulse_log 的 57 条真实发送重放

```bash
# 只读复本（cp pulse.db + -wal 到 scratch 再查）
py -3 -B q43.py
```

```text
sent* 行数: 57
① 改前：<120s 的相邻对 = 5 最小 2s
② 纯闸口径（burst 也拦掉）：放行 52 条 / 拦下 5 条 / 延后 0 条｜放行序列最小间隔 122s｜<120s 对数 0
③ 连发口径（burst 等到满 120s 再发）：放行 55 条 / 拦下 2 条 / 延后 3 条｜放行序列最小间隔 120s｜<120s 对数 0
④ 改前那 5 对：
   gap=  76s  sent:overdrive(over_joy)  -> sent:overdrive(over_joy)
   gap=   8s  sent:overdrive(over_miss) -> sent:overdrive(over_miss)
   gap=   6s  sent:band(joy)            -> sent:band(curious)
   gap=   6s  sent:band(curious)        -> sent:band(joy)
   gap=   2s  sent:boot_notice          -> sent:overdrive(over_proud)
```

两种口径都满足「放行序列相邻 ≥120 秒」；差别只在 burst 的处理方式（拦掉 vs 延后）。

### 2.2 R4：stub 掉 astrbot 后直接调真代码

```text
=== chat_is_group 用例（旧判定 / 新判定）===
现盘真实 state（umo=私聊、umo_group=群、umo_private=NULL）  旧=True  新=False
同一 state，显式传当前发送目标 _umo=私聊                     旧=True  新=False
只有群地址                                                 旧=True  新=True
只有私聊地址                                               旧=False 新=False

=== 同一组 drives（tired90／boredom80／sulk70／stress60／desire90／joy99／closeness95）===
group=False 命中: ['over_joy','over_close','over_taste','over_bored','over_sulk','over_stress','over_miss']
group=True  命中: （无）

=== 逐键（私聊命中 / 群聊压制）===
over_miss 0.3／over_sulk 0.3／over_tired 0.3／over_bored 0.3／over_joy 0.3／over_close 0.3／over_taste 0.0
```

即：旧判定把现盘**私聊**判成群（进而 over_taste 恒不命中）；新判定私聊=False、只有群地址=True；GROUP_K 八个键在群聊里逐个生效。

### 2.3 sim 既有判据不变红

```bash
cd ~/.astrbot/data/plugins/astr-pulse
py -3 -B spec/sim.py --seeds 7,11,23 --days 20 --out-prefix <scratch>/sim-post
sha256sum <scratch>/sim-post.values.json spec/baseline-20261028n.values.json
py -3 spec/compare-baseline.py --old spec/baseline-20261028n --new <scratch>/sim-post
```

```text
e0e3c230cfbb4d64a34f6e8a6656dc4a413fdf4fb9ad4555ae9dd363d6c08811  sim-post.values.json
e0e3c230cfbb4d64a34f6e8a6656dc4a413fdf4fb9ad4555ae9dd363d6c08811  spec/baseline-20261028n.values.json
L1 params/seeds/days/dt_min : OK
L2 数值面（tol=0.0001）: OK   最大差 0
L3 锚点（不判）: 变了的文件 6 个
VERDICT PASS
```

另外做了一次 A/B：把 HEAD 代码导到 scratch 重跑同一命令，`sim-before` 与改后 `sim-after` **sha 相同**（`e0e3c230…`），所以「没变」不是自我比较的假绿。

### 2.4 语法与边界

```text
py -3 -B -c "compile(...)" 五件 → compile OK x5（用 compile()/-B，不落 .pyc）
git show --stat 97e4a03 → pulse_compose(+19/−2) pulse_engine(+18/−4) pulse_text(+22)
git show --stat 2302faa → pulse_arbiter(+33/−10) pulse_drives(+9) pulse_engine(4 行)
git status --porcelain → 空；改动全在 astr-pulse 内
```

## 3 与派单口径不一致的地方（必读）

1. **R4 不是「恒不生效」，是「恒生效且压错会话」。** 派单与 09 报告的判断都是「两个地址都在 ⇒ chat_is_group 恒 False」；实测反过来：那个函数读的是 `umo_private`（**NULL**），不是私聊地址所在的旧列 `umo`。证据：
   - 写侧：`main.py:82-94` 只在内存里维护 `_umo_private`／`_umo_group`（482 行里 5 处都是内存赋值），**`_save(...)` 里一次都没有 `umo_private=`**（`grep -rn '_save(' --include='*.py' | grep -c umo_private` → 0）；落盘的私聊地址在旧列 `umo`。
   - 读侧：`pulse_state` 现盘 `umo='…FriendMessage:771126903'`、`umo_group='…GroupMessage:158162652'`、`umo_private=NULL`。
   - 后果：`bool(umo_group) and not bool(umo_private)` ＝ True ⇒ 私聊每一拍都按群聊阈值仲裁，`over_taste` 恒不命中（0.0），亲近类阈值抬 3.3 倍。
2. **R1 的 6 秒那两对不是保底**：`_allowed` 里有 `FLOOR_MIN_GAP_SEC=120` 的硬下限（`pulse_engine.py:730-740`，注释写明「保底也要过最小间隔」），保底只绕过冷却不绕过它。所以 band 的 6 秒对只能来自 `force`（`if not ok and not force: return`）。这条也解释了为什么「无条件闸」现在不会误伤普通 band。

## 4 没核与风险

1. **没重启 ⇒ 线上还是旧行为。** 重启后怎么复核：①插件日志里应出现 `skip reason=min_interval`（今天一条都没有）；②`pulse_log` 里 `sent*` 相邻差全部 ≥120（拿本次的 `q43.py` 再跑一遍即可，只读）；③群聊方向：私聊会话 `over_taste` 应恢复可命中（看 `sent*` 的 meta.reason）。
2. **burst 变慢**：三条一串现在最慢要 2×120 秒≈4 分钟才发完。若大人觉得慢，可改成「同 reason 的白名单」（同 reason 且间隔 ≥20 秒放行），但那等于给 R1 开口子，本轮没做。
3. **无条件闸的副作用**：`force`（/pulse now）与保底在 120 秒内会被拦一次，后续拍自动重试；被拦那次不记配额、不写 `last_send`——所以「@/pulse now 没反应」的最短表现是 120 秒内那句没出去，日志有 skip 行可查。
4. **`chat_is_group` 只看一个目标**：现在每拍只往一个 umo 发（私聊优先、群兜底），所以成立；若将来同一拍既要发私聊又要发群，这个函数要改成按目标逐个判。
5. **sim 覆盖不到 `_send`**：sim 只跑驱动与仲裁，R1 的「闸真的拦住了」只有重放与真机日志能证；本轮真机读数要等重启后才拿得到。
6. **我先前用了两次 py_compile**（落过 `__pycache__`，gitignored）；后续统一 `compile()`／`-B`。没清理那批 .pyc（AB 自己加载也会生成同目录 pyc，清了也会再长）。