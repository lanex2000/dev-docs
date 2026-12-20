# 验收自检器（只读）· check-acceptance.py

> 把《验收方案-20261028》的 G1–G8 / V1–V10 落成一个能跑的脚本：一条命令出总表，PASS／FAIL／SKIP 三态，每行带读数。**只读**——不写任何插件文件。

## 〇、本仓之外还有一道闸（2026-10-28 加）

| 闸 | 在哪 | 查什么 | 怎么跑 |
| --- | --- | --- | --- |
| **未定义名** | 插件仓根 `.flake8`（规则 F821） | 「用了没导入的符号」——会抛 `NameError` 且常被 `except` 吞 | `cd ~/.astrbot/data/plugins && py -3 -m flake8 astr-pulse astr-tools astr-core astr-memory` |
| **提交时自动** | 插件仓 `pre-commit` 第 4 步 | 同上，但只查**暂存**的 `.py`／`.js` | 提交时自动；工具缺失只 WARN |
| 固定件入口 | DSH 仓 `_shared/core/fixed-checks.mjs` | `--only=ab:namecheck`／`ab:acceptance`／`ab:shared-copies` | `node _shared/core/fixed-checks.mjs --only=ab:namecheck` |

> 立这道闸当天就抓到 `pulse_store.py:384` 调 `warn()` 却从未导入——历史行 JSON 坏掉时必炸且被吞。

## 一、怎么跑

```bash
cd "C:/Users/LANE/Desktop/文档合订-20261029/原件/02-AB侧文档/06-落实核对/验收"

py -3 check-acceptance.py                 # 快跑（十几秒）：G1-G6 + V5/V7/V8/V9 + 两处 SKIP 的 V1/V6
py -3 check-acceptance.py --slow          # 加跑 V1/V2（跑一次夹具比对）与 V6（同 seed 两趟）
py -3 check-acceptance.py --extra-root X  # 额外扫一个目录（反证用：把坏件放 X 里，看它红）
```

退出码：**有 FAIL 即 1**，全绿 0；SKIP 不影响退出码但必须给理由。

## 二、三态口径

| 态 | 含义 | 纪律 |
|---|---|---|
| PASS | 有读数且合判据 | 读数必须能复跑 |
| FAIL | 有读数且不合判据 | 按《验收方案》§4 打回对应步骤，不许带红收口 |
| SKIP | 本脚本替人判不了，或条件不足 | **必须写清理由**；不许把 SKIP 当通过，也不许为了好看改成 PASS |

## 三、判据对照（方案 ID ↔ 脚本行）

| 方案 | 脚本做什么 | 关键读数 |
|---|---|---|
| G1 编译 | 逐件 `py_compile`，字节码经 `PYTHONPYCACHEPREFIX` 落临时目录 | 失败件数／总件数 |
| G2 空体 except | 抓每个 except 的体；只有 `pass`/`...`/`continue` 且无可吞注释 ⇒ 违规 | 违规处数＋首例位置 |
| G3 静默失败 | 体内要出现 log／logger／warn／swallow(／raise／print 之一，或有「可吞」理由；豁免控制流异常 | 违规处数＋首例 |
| G4 死代码 | 模块级公开 `def` 名字在全仓**NAME 记号**里计数（注释/字符串/docstring 不算引用），`<=1` 即零引用；**控制组 `_clamp`** 必须命中 | 零引用个数＋控制组命中数 |
| G5 行尾形态 | 按**字节**推形态（纯 LF／纯 CRLF／混合／空），**比形态不比行数**；快照里没有的件报「新增，未比」（不用 grep，grep 会把 `\r` 当字母 r） | 形态相同的件数／形态变了的件数／新增未比件数 |
| G6 常量面/导出面 | `pulse_const` 键集合 sha16；DSH 侧起 node 探针取导出名数 | 键数＋sha16＋探针件数 |
| G7 文档一致 | 不判（人工） | — |
| G8 判据可跑 | 自检「有没有哪行没读数」 | 行数 |
| V7 拍长无关性 | `--slow` 时双跑（5 分钟／5 秒）比各维 p95，容差**按方案 0.6** | 最大偏差＋维名＋两值 |
| V8 覆盖率声明 | `sim.py` 里 `_beat` 出现次数，须为 0 且报告写明 | 次数 |
| V9 判据脚本对盘 | 从验收方案里抽**路径型** `.py`，逐个查盘上是否存在 | 提到几个／缺几个 |
| V5 自比拒跑 | `compare-baseline --old X --new X`，**只有 exit=2 且出 REFUSED 才算 PASS**；exit=0／1 一律 FAIL | exit 码＋末行 |
| V1/V2 基线 | `--slow`：跑 1 seed×3 天再与基线前缀比对 | exit 码＋末行 |
| V6 夹具确定性 | `--slow`：同 seed 跑两趟，比字节 | 两趟字节数 |
| V3/V10 | 不判（人工读输出／抽读数复跑） | — |

## 四、现盘读数（2026-10-28 02:4x 实测）

```
总表：16 行  PASS 7 / FAIL 3 / SKIP 6
G1 PASS 38 件全部 exit 0（字节码落临时目录）
G2 FAIL 1 处无理由（astr-pulse/pulse_text.py:204 continue 无理由）
G3 FAIL 13 处只 return/赋值不报（首例 astr-pulse/main.py:180）
G4 FAIL 1 个公开函数零引用（控制组 _clamp=50；pulse_engine.py:556 deep_ok_table）
G5 PASS 38 件：CRLF 360 行 / LF 11279 行 / 混行 0 件
G6 PASS pulse_const 键 128 个 sha16=53cb8eaa34c04b15；DSH 导出探针 5 件
V8 PASS sim.py 里 _beat 0 次（决策链零覆盖，报告须写明）
V9 PASS 方案提到 2 个 .py，全部在盘上
V5 PASS 自比 exit=2：VERDICT REFUSED（拒绝通过即正确）
```

三条 FAIL 都是**真实读数**，不是脚本坏：G2/G3 是吞异常没写理由，G4 是 `deep_ok_table` 全仓没人调。要不要修由验收决议定，脚本只负责如实报。

> ⚠ 这一段是 **02:4x 的旧口径读数**，别拿去当现在的期望：G4／G5／V5／V7 四条已按 §11 收紧或改口径（G5 改比形态、G4 只数 NAME 记号、V5 只有 rc=2 才 PASS、V7 容差 1.5→0.6）。现行读数看 §11.6。

## 五、改坏能红的证据（反证，已跑过）

把一个临时件放进 `--extra-root` 指的目录（内含语法错＋`except: pass`＋零引用函数），跑出来：

```
G1 FAIL 1/39 件编译失败，首例 bad.py :: SyntaxError: invalid syntax
G2 FAIL 2 处无理由（多出来的那处就是坏件的 except: pass）
G4 FAIL 3 个公开函数零引用（多出来 2 个是坏件里的）
```

⇒ 三条判据都能被坏件打红；坏件目录跑完已走回收站删除。

## 六、不写盘的验证方法（可复跑）

```bash
cd /c/Users/LANE/.astrbot/data/plugins
B=$(find . -name "*.pyc" -newermt "-40 minutes" -printf "%T@ %p\n" | md5sum)
py -3 ".../验收/check-acceptance.py" > /dev/null
S=$(find . -name "*.pyc" -newermt "-40 minutes" -printf "%T@ %p\n" | md5sum)
[ "$B" = "$S" ] && echo 未写盘
```

实测：跑前跑后都是 35 个 `.pyc`、指纹相同 ⇒ **脚本没往插件目录写字节码**。
> ⚠ 注意：`py_compile` 默认会在源码旁写 `__pycache__`。本脚本靠 `PYTHONPYCACHEPREFIX` 把字节码挪到临时目录，**别把那行删了**（删了就违反「只读」）。

## 七、我自己的四个错（都修了，记下来防再犯）

| # | 现象 | 真因 | 修法 |
|---|---|---|---|
| 1 | G2 报 127 处「无语句」 | `except X:  # noqa` 的**行内注释**被我当成语句体 | 注释不是体：`tail` 以 `#` 开头就清空、继续往下扫块 |
| 2 | G1 崩 TypeError：WindowsPath is not subscriptable | 写成 `(f, X)[0]`，Python 解析成「取元组第 0 项」⇒ 塞进 `bad` 的是 Path | 把 X 整体再括一层 |
| 3 | 子进程读中文输出抛 UnicodeDecodeError（还发生在 reader 线程里，主流程照跑） | 本机默认 gbk 解码 | 所有 `subprocess.run` 加 `encoding="utf-8", errors="replace"` |
| 4 | V9 假红 `astr-pulse/*.py`、`diff-harness.py` | 把命令里的通配与正文举例当成脚本名 | 只认**含 `/` 且不含 `*`** 的 token |

## 八、局限（如实写）

- **G3 是启发式**：只看「体内有没有留痕关键字」，判断不了「该不该吞」。13 处 FAIL 里可能有个别属合理论，交由验收决议逐条定。
- **G4 的零引用判定**只按名字计数，反射／动态注册（`getattr`、字符串表）会被误判为零引用；所以它给的是「候选清单」，不是判决。
- **G5 只报读数不判红**：没有「改前分布」就没法判「有没有被规范化」，需要与 git 里上一版对比才有结论（本脚本不做，属人工）。
- **V5 只证明「自比不通过」**，不能代替 V1/V2；正式验收必须 `--slow` 跑基线。
- V3／V10 永远 SKIP：一个是「锚点不许当判据」，一个是「报告要人抽读数复跑」，都不该由脚本代劳。
## §9 三处加固（2026-10-28 二轮）

### 9.1 `--slow` 真跑 V1／V2／V6

```bash
py -3 check-acceptance.py --slow
```

| 判据 | 现在做什么 | 读数（2026-10-28 实测） |
|---|---|---|
| V1 基线 L1 | 照**基线自己的** seeds／days／dt_min 跑一趟夹具，逐字段比 `params`／`seeds` 集／`days`／`dt_min` | **FAIL**：params 差 2 键，首例 `MIN_QUIET_HOURS` 0.5→1.0（基线是旧的，常量已被改） |
| V2 基线 L2 | L1 相等才调 `compare-baseline` 比数值面 | SKIP：L1 已不等，L2 无意义 |
| V6 夹具确定性 | 同 seed 跑两趟，比 `values` 段字节 | **PASS**：两趟逐字节相同（12,228 字节） |

两个坑写进注释了：①sim 的真实参数是 `--out-prefix`（写成 `--out` 永远「跑不出」）；②必须照基线自己的批次跑，否则 L1 天生不等，报出来的红是假的。

### 9.2 G5 能判红了（快照机制）

- `py -3 check-acceptance.py --bless` ⇒ 写 `astr-pulse/spec/line-endings.snapshot.json`（**唯一会写盘的模式**，默认跑仍然只读）。
- 平时跑：逐件比 `CRLF/LF` 计数，变了就 **FAIL 并指出哪件、从什么变到什么**。
- 反证（已跑）：把 `astr-tools/tools_const.py` 由 LF 全改 CRLF ⇒ `G5 FAIL 2 件行尾变了，首例 astr-tools/tools_const.py：CRLF/LF [0,138]→[138,0]`；`git checkout --` 还原后该件从清单里消失。
- ⚠ 还原后仍有一件红（`astr-tools/tools_napcat.py` 360→362 CRLF），那是**别人同时在改**的文件——判据照实报，不因为是别人的改动就放行。

### 9.3 G3 白名单（只在名单内放行）

- 名单：`./g3-allowlist.json`，形状 `{"allow":[{"file":"x.py","line":12,"reason":"…"}]}`；缺文件＝空表。
- 命中名单的只跳过**那一条**，其余照旧红；读数里写明「白名单放行 N 条」。
- 反证（已跑，用一个含两处 return-only except 的临时件）：

```
放行 1 条 → G3 FAIL 1 处（白名单放行 1 条），首例 probe2.py:12   ← 名单外仍红
撤掉名单 → G3 FAIL 2 处（白名单放行 0 条），首例 probe2.py:5
```

- 纪律：加白名单必须写 `reason`；**不许为了变绿改判据**。名单当前为空（`{"allow": []}`）。
> **seeds 喂序按基线 `meta.seeds` 的列表顺序，不按 `seeds` dict 的键序**（2026-10-28，B 定位）：
> sim 用 sort_keys 落盘把 dict 键排成 11,23,7，而 compare-baseline 的 L1 把 seeds 当列表精确比 ⇒ 照 dict 键序喂会假红。
> 反证：`--v1-seeds` 可覆盖喂序（打乱顺序时 V2 仍会红——那是 compare-baseline 的 L1 顺序敏感，不是本脚本的问题）；正常跑别传。

### 9.4 这轮我自己又踩的三个

| # | 现象 | 真因 | 修法 |
|---|---|---|---|
| 5 | V1/V6 永远 SKIP「跑不出」 | 用了 `--out`，sim 的真实参数是 `--out-prefix` | 改成 `--out-prefix` 并同时检查 `.values.json` 落地 |
| 6 | `--bless` 崩 NameError: json | 我只在别处 import 过、忘了顶层 `import json` | 补 import（这类「局部 import 忘了抬」只能靠跑一遍抓） |
| 7 | G3 白名单不生效、报「放行 0 条」 | 名单里写的是 `line: 6`，实际违规行是 `except` 那一行（5） | 行号按 `except` 行记；README 里写明「填 except 所在行」 |

## 十一、判据修正记录（task-86，2026-10-28）

> 起因：验收打回，判据资产归女仆长。本轮只改 验收/ 与 spec/README.md；**插件一个字节没动、未 commit**。
> check-acceptance.py 改后：**600 行／sha16 1dd02cada4717d47**（行数与 sha 由本机重算，别背）。

### 11.1 G5 假红：把「LF 行数」当行尾分布（丙-05）

**现象**：往任意文件里正常加 47 行纯 LF 代码，G5 就红——旧口径存的是 [CRLF 行数, LF 行数]，比的是行数。
**根因**：行尾判据要防的是「被顺手规范化」（纯 LF ⇄ 纯 CRLF ⇄ 混合），不是「文件长了几行」；拿行数当判据，等于把每次正常编辑判成事故。
**次要缺陷**：快照里没有的件走 if was is None: continue —— 新增件的行尾**从来没被判过**，报告却照样写「N 件与快照逐个相同」，拿没验过的件凑数。

**改法**：新增 eol_shape(crlf, lf) → lf／crlf／mixed／empty，只比形态；新增件进 fresh 列表并显式报「新增 N 件未比」。老快照存的两数不用重 bless（形态可推）。

**反证（临时目录造件，不碰插件）**

| 场景 | 旧口径 | 新口径 |
| --- | --- | --- |
| 纯 LF 件加 47 行纯 LF | **FAIL（假红）** | PASS「2 件形态与快照相同」 |
| 纯 LF 件被规范化成 CRLF | FAIL | **FAIL**「首例 astr-pulse/a_lf.py：lf→crlf」（真红保住） |
| 多喂一个新增件 | 静默跳过，报告仍写「全部相同」 | PASS「2 件相同；**新增 1 件未比**（首例 astr-pulse/c_new.py）」 |
| 只喂新增件 | 静默 PASS | **SKIP**「全是新增、无对照（未比）」 |

### 11.2 V5 恒真：两个分支都 PASS（丙-08）

**现象**：rc!=0 与 rc==0 两个分支都 PASS ⇒ 这条控制组永远绿，等于没有。
**改法**：只有 **rc==2 且输出含 REFUSED** 才算通过（compare-baseline 认出自比并拒跑的唯一合法结果）；rc==0 与其余一律 FAIL。

**反证（stub 脚本造三种退出码）**

| stub 退出码 | 结果 |
| --- | --- |
| 2 ＋ VERDICT REFUSED | **PASS**「自比 exit=2 且 VERDICT REFUSED」 |
| 0 | **FAIL**「自比竟然 exit=0（恒真保护失效）」 |
| 1 | **FAIL**「自比 exit=1 但不是 REFUSED（应 rc=2）」 |

真仓读数（compare-baseline --old g --new g）：自比 exit=2 且 VERDICT REFUSED → PASS。

### 11.3 G4 误判：文件头注释被当成引用（丙-06）

**现象**：判据拿整份源码做子串计数，注释里出现过的名字也算「有人用」。实测 main.py 文件头注释写「入口：…」时，真正的扩展位空实现被判活。
**根因**：text.count(name) 数的是**文本**，不是**代码里的名字**。
**改法**：新增 _name_tokens(path)，用 tokenize 只取 NAME 记号（注释、字符串、docstring 全丢）；解析失败退化成「按行去 # 后再切」（语法错的件 G1 已先判红，这里只要不崩）。

**反证（临时件）**：dead.py 里 def dead_only_fn() 只定义一次、文件头注释写「入口：pulse_engine.dead_only_fn()」——旧口径 count=2 判「有人用」，新口径 count=1 ⇒ **FAIL 且点名 dead_only_fn**；控制组 _clamp 命中 1（临时件）／**48（真仓）**。

**真仓新读数**：**3 个公开函数零引用** —— main.py 的 on_tick／on_select／on_send（注释写着「扩展位；本轮空实现，不参与计算」）。
这是**改对之后暴露出来的真死代码**，不是假红：三个钩子没有任何调用点。处置（删掉 or 真接线）属决议，判据只负责如实报。

### 11.4 V7 容差：脚本 1.5 / 方案 0.6 / 实测两个数（丙-11 附条）

**三个数**：脚本原 tol=1.5、方案写 ≤0.6、我上一轮实测 0.921、**本轮复跑 1.667**（sulk：5 分钟 24.2097 vs 5 秒 25.8763）。两边都留着，等于**脚本偷偷放宽判据**：按方案该红的东西，脚本放绿了。

**收口决定：按方案 0.6**，脚本改 tol=0.6。依据三条：

1. **判据以方案为准**。脚本单方面比方案宽 2.5 倍，正是验收明令禁止的「为了绿改判据」。
2. **0.6 不是不可达**：此前 18 维实测最大偏差 ≤0.54 能过，说明 0.6 是同量级门槛，不是拍脑袋。
3. **留 1.5 等于删掉这条判据**：拍长相关源一旦真出错，偏差动辄 10 分以上，1.5 拦不住真错却给它一个绿的外衣。

**后果（如实记）**：此刻 **V7 是红**（1.667 > 0.6），**红得对**。出路两条，都得写依据：① 修拍长相关的那条源（读数指向 sulk）；② 拿实测重新定标并把新阈值与依据写进**方案**，不许只改脚本。

### 11.5 spec/README.md 文档假红（丙-04／丙-11）

| 项 | 原写 | 改为 |
| --- | --- | --- |
| 默认档 sha16（两处） | c2121db78e78a141（**基线 f** 的值） | **57bd6e8260e13df9（现盘＝基线 g）**，并留一行「原写 f 值」的历史注 |
| sim 直调点 | sim.py:185-186（行号已漂） | 「run_seed 里直调 tick_table／balance_table（按符号找）」 |
| T2 叠加段 | main.py:391-394（行号已漂） | 「main.py 的 _on_msg 里 T2 叠加段（按符号找：closeness 那行 + 2.0）」 |

复核：spec/README.md 里形如 xxx.py:行号 的引用命中 **0**；c2121db78e78a141 只剩那行历史注。

### 11.6 此刻总表（--slow，2026-10-28 03:5x）

```
总表：17 行  PASS 11 / FAIL 3 / SKIP 3
G1 PASS 40 件   G2 PASS 197 块   G3 PASS 197 块
G4 FAIL 3 个零引用（on_tick/on_select/on_send；控制组 _clamp=48）
G5 PASS 38 件形态与快照相同    G6 PASS 151 键 sha16=99dbedf9d3a2b121
V1 PASS（params 13 键＋seeds 3＋days=20／dt_min=5）  V2 FAIL（见 11.7）
V5 PASS（exit=2 REFUSED）  V6 PASS 同 seed 两趟逐字节相同（14946 B）
V7 FAIL 1.667（sulk 24.2097 vs 25.8763）> 0.6   V8/V9 PASS
基线：自动取最新 = baseline-20261028h
```

⚠ 同一天我先跑过一次，那次 **G1 FAIL 1/40：memory_store.py SyntaxError** —— 原因是插件正被另一路改到一半（半改状态），不是判据问题；改完同命令 G1 PASS。**判据类读数必须在「插件不在改」的窗口取**，否则红灯归属会算错账。

### 11.7 遗留（不在本轮三项内，如实挂账）

1. **V2 仍红，且是假红**：task-75 已定位——自检器按 JSON 键序喂 seed（11,23,7），compare-baseline 的 L1 比 meta.seeds **列表顺序** ⇒ 数值面 0 差也判红。修法一行（v1v2_baseline 改用 base meta.seeds 的顺序），**本轮没动**，等指令。
2. **基线每代一份（现在到 h）**：latest_baseline 自动跟最新 ⇒ README 里写死的 sha16 会继续漂。判据的正确姿势是「比 values 逐字节」而不是「背 sha」；本轮把两处 sha 更新到 g 只是止损。

### 11.8 本轮未验

- G5 的 bless **新格式**只在临时目录验过；插件目录里那份快照仍是旧 [crlf,lf] 格式（兼容分支跑过：38 件 PASS）。切新格式要显式 --bless，那会写插件目录，按铁律不在默认跑里做。
- V7 只跑过一次双跑（3 天 × 3 seed）；同配置两遍是否同值未验（噪声走全局 random，理论上确定）。
- G4 只按「NAME 记号出现次数」判；**字符串派发**（getattr(obj, 名字)）仍会漏判。本轮三个真死代码都不走派发（字符串出现 0 次），但这是已知盲区。

## 十二、G4 白名单与真死代码清单（task-94，2026-10-28）

> 本轮只改 验收/（新增 g4-allowlist.json ＋ check-acceptance.py 的 G4）；**插件一个字节没动、未 commit**。
> check-acceptance.py 改后 sha16 606c43679307631c（629 行）；g4-allowlist.json 937 B sha16 8c1d90f7c963dc61。

### 12.1 G4 扩展位白名单：放行 3 个，读数写清

新增 g4-allowlist.json（结构 {allow:[{file,name,why}]}，与 g3 那份同风格）。三条都是 astr-pulse/main.py 的扩展位空实现：

| file | name | why（必须写） |
| --- | --- | --- |
| astr-pulse/main.py | on_tick | 文件头写明的扩展位空实现（「本轮空实现，不参与计算」），接点注释指向 pulse_engine._beat 的 drives 那行；删掉会改宿主事件面 |
| astr-pulse/main.py | on_select | 同上：仲裁前的扩展位，接点指向 _resolve_overdrive 之后、_fatigue_override 之前 |
| astr-pulse/main.py | on_send | 同上：发送前的扩展位，接点指向 pulse_compose._send 开头（_strip_lead_action 之后） |

判据改动（三条纪律）：

1. **file + name 两条都对上才放行**——只对 name 不对 file 一律不放行，防「同名件被顺手放走」；
2. **放行数进读数**：PASS 行必须写「白名单放行 N 个（名字…）」，不许只写「0 零引用」把放行藏在背后；
3. **只放行「宿主/框架按名字回调的空实现」**这一类；白名单条目缺 why 时空表即空表——宁可红，不许默认放过。

读数（有／无对照）：

| 场景 | G4 行 |
| --- | --- |
| 有白名单 | PASS「96 个公开函数，0 零引用（控制组 _clamp=48）；**白名单放行 3 个**（on_tick、on_select、on_send）」 |
| **把 g4-allowlist.json 移开（反证）** | **FAIL「3 个公开函数零引用…白名单放行 0 个，首例 main.py:478 on_tick」** |
| 移回 | PASS（与第一行逐字相同） |

⇒ 反证成立：白名单不是「写了就绿」，抽掉它立刻 3 个 FAIL。移开—跑—移回 在同一条脚本里做，跑完已还原（sha16 未变）。

### 12.2 真死代码清单（逐条给读数，交给 A 执行）

| 符号 | 定义处 | 非定义引用 | grep 读数 | 结论 |
| --- | --- | --- | --- | --- |
| pluginlog.**exc_tb** | 四份共享件 pluginlog.py 各一处 L96（astr-core／astr-memory／astr-pulse／astr-tools） | **0**（NAME 记号计数 4 ＝ 全在 def 上） | grep exc_tb = **8 命中**：4 处 def ＋ 4 处文件头注释（L3「入口：…／exc／exc_tb」） | **真死代码 ⇒ 四份一起删（A 执行）** |
| abshared.**push_system** | 四份 abshared.py L28 | **4 处真调用**：core_inject.py L88／L106／L150（别名 _push_system）、memory_select.py L161 | grep push_system in abshared.py = 16（4 def ＋ 4 import ＋ 4 调用 ＋ 注释） | **不是死代码 ⇒ 不删** |
| abshared.**purge_marks** | 四份 abshared.py L45 | **1 处直调 ＋ 4 处别名调用**：memory_select.py L132；_purge_ctx 在 core_hygiene.py L348、core_inject.py L89／L102／L151 | grep purge_marks in abshared.py = 16 | **不是死代码 ⇒ 不删** |

**为什么 grep 会骗人（这条要记住）**：exc_tb 的 grep 8 命中看着像「用了 4 次」，其实 4 次全是 L3 文件头注释里的「入口：…exc_tb」——这正是丙-06 那个误判的同型。判引用要看**代码里的名字**（NAME 记号），不看文本。

⇒ 给 A 的执行单只剩一条：**删 pluginlog.exc_tb（四份同删，同名同体）**；另两条经复核**有真实调用点**，不动。

> ⚠ 交接状态（03:4x 记）：四份 pluginlog.py 随后都出现 `M`（A 在改），但 `def exc_tb` **仍在**（行号从 L96 挪到 L95）。执行时**按符号名找，别按行号**——这条本轮已经踩过一次。

### 12.3 此刻总表（快跑，2026-10-28 03:4x）

```
总表：17 行  PASS 10 / FAIL 1 / SKIP 6
G4 PASS 96 个公开函数，0 零引用；白名单放行 3 个（on_tick、on_select、on_send）
唯一 FAIL = V7 拍长无关性（1.667 > 0.6，sulk）——见 §11.4，这条红是改对之后该红
```

### 12.4 本轮未验／风险

- **白名单会不会变永久假绿**：本轮用三条约束挡（file+name 双对、why 必填、放行数进读数）。但「why 必填」目前是**约定**不是**断言**——缺 why 仍会放行。要变成硬判据得加一条「why 为空即 FAIL」，本轮没做（怕一次加太多口径，先看这版读数）。
- G4 仍按「NAME 记号出现次数 ≤1 即死」判；**字符串派发**（getattr(obj, 名字)）照旧漏判。本轮三条候选都不走派发（exc_tb 在四份里只有 def），但这是已知盲区。
- 四份共享件同名同体：判据数的是「全仓计数」，所以四份里的同名 def 会互相撑出「≥2 次出现」。**单份内的死代码只有在四份都死时才判得出来**——本轮 exc_tb 正是这种情况（4 def、0 调用，靠数值差才看出来）。要在单份层面判，得把「同名 def 出现次数」先从计数里扣掉，属下一轮改口径。

## 十三、第二轮复验四条判据修正（task-100，2026-10-28）

> 只改 验收/check-acceptance.py 与 astr-pulse/spec/README.md（文档口径）；**插件代码没动、未 commit**。
> check-acceptance.py 改后 sha16 7867f77b62558655（690 行）。

### 13.1 G1 件数：roots 与 rglob 重复枚举 spec（40 → 38）

**根因**：roots 同时给了 astr-pulse 与 astr-pulse/spec，后者是前者子目录 ⇒ 两遍 rglob 都把 spec/*.py 数进去。
**改法**：py_files 按 resolve 后路径（小写）去重，并把重叠件记进读数，不许悄悄少算。

| | 读数 |
| --- | --- |
| 改前 | 件数：**40** |
| 改后 | 件数：**38（去重后；重叠 2 件：compare-baseline.py,sim.py）** |
| 反证（临时树：astr-pulse/main.py ＋ astr-pulse/spec/sim.py） | 旧口径 **3 件**；新口径 **2 件**（重叠 1 件 sim.py） |

### 13.2 G4 四份共享件同名 def 互撑（exc_tb 两轮漏判的根子）

**根因**：判据数 flat.count(name) <= 1；abshared／pluginlog 四份副本各有一个同名 def，自己撑出 4 次出现 ⇒ 真死代码判活。
**改法**：**引用数 ＝ NAME 记号数 − 同名 def 数**；>0 才算有人用。

| 场景 | 读数 |
| --- | --- |
| 反证：两份副本各 def twin_dead()、无调用 | 旧口径 NAME 计数 **2** ⇒ 判活（漏判）；新口径 **FAIL「2 个公开函数零引用…首例 shared.py:1 twin_dead」**，控制组 _clamp=1 |
| 真仓改后 | PASS「**85** 个公开函数，0 零引用（控制组 _clamp=48）；白名单放行 3 个（on_tick、on_select、on_send）（引用数＝NAME 记号 − 同名 def 数）」 |

⚠ 真仓此刻没红，是因为 A 已经把 exc_tb 从四份 pluginlog.py 删掉了（公开函数从 92 掉到 85）。这条判据的正确性由上面那个双副本反证证明，不由真仓绿证明。

### 13.3 V9 只认 2 条路径型 .py → 改成双向逐个对盘

**根因**：只从方案正文抽「带 / 的 .py」，抽到几条判几条；盘上真正的脚本一个没对。
**改法**：①以盘为准：spec/*.py 逐个点名；②以方案为准：方案里写成 spec/xxx.py 的必须在 spec/ 里存在；③scratch 探针（正文裸名、实体在 E:/Dev/Cache）只登记个数，不算缺口。

| | 读数 |
| --- | --- |
| 改前 | PASS「方案提到 **2** 个 .py，全部在盘上」 |
| 改后 | PASS「spec/ 下 **2** 个脚本逐个对盘（compare-baseline.py、sim.py）；方案提到 2 条 spec 路径全部落地；scratch 探针 3 条不算缺口」 |
| 反证（方案里加 spec/ghost.py） | **FAIL「方案提到但 spec/ 里没有：spec/ghost.py（盘上现有 2 个…）」** |

### 13.4 V2 逐维清单被 [-1:] 截成一行

**根因**：读数只留 splitlines()[-1:] ⇒ V2 红的时候逐维差异全丢，只剩「VERDICT FAIL」，等于让人自己重跑。
**改法**：新增 _l2_detail()：结论行 ＋ 最多 12 条差异行，超出写「另有 N 条」。

| | 读数 |
| --- | --- |
| 改前 | 「L2 比对 exit=1：**VERDICT FAIL**」（1 行，无维度） |
| 改后（反证喂 12 条差异行） | 「VERDICT FAIL；差异 **12** 条：dim00 12.0000 vs 12.5000 delta 0.5000 ｜ dim01 …」（12 条全在） |

### 13.5 spec/README 的 sha16 不手写

两处写死 sha（更早基线 f 的值、之后 g 的值）全改成「与 **spec 下最新 baseline-*.values.json** 逐字节比」，并留一行说明「写死就等着过期假红」。
复核：spec/README.md 里 16 位十六进制 sha **0 处**。

### 13.6 V7 保持 0.6（不放回 1.5）

**V7 现在的红 1.667 > 0.6 是真问题，不许把 tol 改回去。** 待 A 修拍长相关源（读数指向 sulk：5 分钟 24.2097 vs 5 秒 25.8763）。这条记在 §11.4 与本处，两处同口径：修源 or 走方案重新定标，不许只改脚本。

### 13.7 此刻总表（--slow，2026-10-28 04:0x）

```
件数：38（去重后；重叠 2 件：compare-baseline.py,sim.py）
总表：17 行  PASS 11 / FAIL 2 / SKIP 4
G4 PASS 85 个公开函数 0 零引用；白名单放行 3 个
G5 PASS 38 件形态与快照相同
V7 FAIL 1.667（sulk）> 0.6 —— 待 A 修拍长相关源
V9 PASS spec/ 下 2 个脚本逐个对盘
V1 FAIL 元信息不等：params 差 1 键（首例 THRESHOLDS）
V2 SKIP L1 已不等，L2 比对无意义
V6 PASS 同 seed 两趟逐字节相同（14949 B）
```

**V1 这条红不归判据**：A 正在改 pulse_const 的 THRESHOLDS，而基线还是 h（旧参数）。基线重生成后 V1/V2 才谈得上判。判据侧任务已完成，V1 的读数只说明「盘上参数与基线不是一批」。

### 13.8 本轮未验

- V2 的逐维明细只在**反证夹具**上验过（12 条）；真数据这次因 L1 先不等而 SKIP，没有真读数。等基线换代后再看一次。
- V9 的「scratch 探针」判据靠命名/路径经验（裸名或非 spec/ 路径一律不算缺口）⇒ 若哪天方案里真写了别处的路径型 .py，会被当成探针放过。这是口径选择的代价，已写明。