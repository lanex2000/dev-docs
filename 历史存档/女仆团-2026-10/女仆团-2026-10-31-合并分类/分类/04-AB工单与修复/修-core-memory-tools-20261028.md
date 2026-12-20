# 修 · core／memory／tools（跨年 TTL bug ＋ 三条文字债 ＋ G3 缺口）· 2026-10-28

> 范围：`astr-core`／`astr-memory`／`astr-tools`；**没碰 astr-pulse**；未 commit。
> 判据：`compileall` 绿、常量面不变、CR 不变（`tools_napcat.py` 纯 CRLF 保持）。

## 0. 结论

| 件 | 结论 | 关键读数 |
|---|---|---|
| ① 跨年 TTL | **真 bug，已修**（按「最近出现年份」补全年份） | 跨年 62 天前：改前**保留**、改后**过期**；同年 59 天前两版都过期；同年 30 天前两版都保留（对照） |
| ② 三条文字债 | **全改**（按 CONTRIBUTING／现盘判据口径对齐） | 旧句残留：`热重载已开` 0／`故意不放行` 0／行号锚 `127／130／134／333` 0 |
| ③ G3 缺口 | **已修**（时间戳读不出单独回一条，不再打 1000000000s） | `10 ** 9` 残留 **0**；新文案与 `action="bad_time"` 留痕在盘 |
| 判据 | 全绿 | `compileall` **RC=0**；`tools_const`／`memory_const` 常量面 **SAME**；`tools_napcat` **CR=377／LF=377**（纯 CRLF） |

## 1. ① 跨年 TTL（真 bug）

### 现象与根因

- 近况条目的时间戳只存 `〔MM-DD〕`，`_prune()` 用 `datetime(today.year, MM, DD)` 补年份：
- **明年份一律取今年** ⇒ 跨年时条目被算成「今年 11 月」（其实是去年 11 月）⇒ `(today - d).days` 变 **负数**（实测 1 月看 11 月条目 = **-303**）⇒ `> 45` 永不成立 ⇒ **45 天 TTL 永不触发**。

### 修法（`memory_store._prune`）

补完年份后再校正一次：**补成今年若落在未来，说明那条在去年 ⇒ 年减 1**。只加 2 行逻辑（＋3 行 WHY 注释），不动常量、不动返回结构。

### 判据（改前 vs 改后，同一批样本）

探针：把 `memory_store.datetime` 换成固定假钟，直调 `_prune()`；「改前」= 由现盘文件删掉新增的 2 行逻辑还原（同文件同上下文，非手抄）。

| 用例 | 改前（保留条数） | 改后 | 判定 |
|---|---|---|---|
| 同年 59 天前（`08-30` @ 10-28） | 0（过期） | 0（过期） | PASS（对照组：修完仍会过期） |
| 同年 30 天前（`09-28` @ 10-28） | 1（保留） | 1（保留） | PASS（对照组：不该误杀） |
| **跨年 62 天前（`11-04` @ 次年 01-05）** | **1（保留 ← bug）** | **0（过期）** | PASS（本条就是验收点） |
| 跨年 2 天前（`01-03` @ 01-05） | 1（保留） | 1（保留） | PASS（跨年不误杀近条） |

## 2. ② 三条文字债

### 2.1 `astr-core/main.py`：热重载口径打架

- 改前：`# 2026-10-18: 热重载已开（ASTRBOT_RELOAD=1），改本文件存盘即重载，不必重启后端。`——与 `CONTRIBUTING.md:22`「**禁热重载**，watcher 跨盘已死」、`:40`「热重载（已死）；存盘不等于生效」直接相反。
- 改后：改成「热重载**已死**（watcher 跨盘失效）——存盘不等于生效；改完必须 `ab-service.ps1 -Stop` 再 `-Start`，重启后核 `astrbot_debug.log` 载入 0 ERROR」；同段下面那句「拆分后改任一模块也会触发重载」也一并标作废。
- 读数：旧句 `热重载已开` 命中 **0**，新句「热重载**已死**」命中 **1**。

### 2.2 `astr-tools/tools_napcat.py:13`：`delete_msg` 四处口径

| 位置 | 改前说法 |
|---|---|
| `tools_napcat.py:13`（头注释） | 「delete_msg **故意不放行**（绕 S11）」← 与本文件 `:320` 的 S11' 判据、`:324` 的放行分支自相矛盾 |
| `tools_const.py:67` | 「从一刀切拒改为**放行＋专用判据**」 |
| `astr-tools/main.py:125` | 「**放行**（走 S11' 三道判据）」 |
| `tools_napcat.py:320`（实现） | 「白名单**放行**，改由判据挡」 |

- 改后（统一到实现侧口径）：头注释改为「delete_msg **放行**，改由 S11' 三道判据挡（自己发的／窗口内／本会话）」，并注明口径真源与唯一实现位置。
- 读数：`故意不放行` 命中 **0**；`delete_msg **放行**` 命中 **1**。

### 2.3 `astr-tools/tools_const.py:54`：行号锚全指空

- 改前：`改它同时影响 tools_napcat.py 的 127／130／134／333 四处`——现盘 `333` 已不在超窗判定处（实际在 `onebot_action` 的 S11' 段，行号已漂）。
- 改后：改成**符号锚**「`recall_messages` 的 win 初值／win 按 `recall_window_min` 夹取的那行／坏配置回落；以及 `onebot_action` 的 S11' 超窗判定（不写行号——行号会漂）」。
- 读数：`127／130／134／333` 命中 **0**；符号锚命中 **1**；`WINDOW_SEC` 值未动（常量面 SAME）。

## 3. ③ G3 缺口：`age = 10 ** 9`

- 改前：`except (TypeError, ValueError): age = 10 ** 9` ⇒ 进入超窗分支后回执打「这条已发出 **1000000000s**，QQ 只认 118s 内」——把「读不出时间戳」伪装成「超窗 10 亿秒」。
- 改后：该分支**单独**回一条并留痕：`warn(rule="S11'", action="bad_time")` ＋「已拒绝（S11' 读不出时间戳）：这条缺 time 字段或不是整数，判不了 2 分钟窗口」。
- 读数：`10 ** 9` 命中 **0**；`读不出时间戳` 与 `action="bad_time"` 均在盘。拒绝语义不变（仍是拒）。

## 4. 判据汇总

| 判据 | 读数 |
|---|---|
| `py -3 -m compileall -q astr-core astr-memory astr-tools` | **RC=0** |
| 常量面（AST 抽取，与 `git HEAD` 比） | `tools_const.py` `1c2a11100e4a9d40` **SAME**；`memory_const.py` `b4267c3e3bfa74ff` **SAME** |
| CR | `main.py` CR=0（LF 106）／`memory_store.py` CR=0（LF 444）／`tools_const.py` CR=0（LF 139）／`tools_napcat.py` **CR=377＝LF=377**（纯 CRLF，改动前 373/373，新增 4 行）；**双 CR 0 处** |
| 行为判据（TTL） | 4 例对照全 PASS，其中跨年 62 天前由「保留」变「过期」 |

## 5. 自审（本轮我自己弄坏过两次，都靠读数抓回来）

1. **写出双 CR**：改 `tools_napcat.py` 头注释时把行尾拼成 `CR + EOL`（EOL 本身已含 CR）⇒ 多出一个 CR。`CR/LF` 计数立刻变成 **375/374**（不再相等）⇒ 定位到唯一一处双 CR 并修回，复测 **377/377**。
2. **TTL 补丁粘行**：替换 `d = datetime(...)` 那行时新串没有尾随换行，把原下一行 `if (today - d).days ...` 粘到上一行末尾 ⇒ `ast.parse` 直接 **SyntaxError**（expected 'except' or 'finally'）。已按整块重写修回，AST OK 后重跑 4 例对照才通过。
3. 两处都是**先跑判据再宣布完成**抓到的——只看 diff 的话，双 CR 与粘行都不会显眼。

## 6. 复现

```sh
cd /c/Users/LANE/.astrbot/data/plugins
PYTHONPYCACHEPREFIX=/e/Dev/Cache/dsh-scratch/t87-pyc py -3 -m compileall -q astr-core astr-memory astr-tools; echo RC=$?
py -3 E:/Dev/Cache/dsh-scratch/t87-ttl2.py      # TTL 改前/改后 4 例对照（假钟）
py -3 E:/Dev/Cache/dsh-scratch/t87-verify.py    # 常量面 + 行尾 + 三处文字债 + G3 读数
```

> 探针与「改前副本」都在 `E:\Dev\Cache\dsh-scratch\t87-*`（一次性件）。未 commit。
