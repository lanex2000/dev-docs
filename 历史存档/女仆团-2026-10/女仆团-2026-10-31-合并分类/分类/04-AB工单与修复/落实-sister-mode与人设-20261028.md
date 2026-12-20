# 落实核对③：sister-mode 与人设口径（2026-10-28）

核对者：检查女仆（check-a-index）｜口径：不采信文档数字，一律现盘核；代码与文档冲突以代码为准。
范围：`E:/Dev/DSH-Plugins/sister-mode-dsh` 全件；人设＝AB 侧 `data_v4.db` 的 `personas` 表（私聊 `女仆E`、群聊 `女仆E-群聊`）。只读，未改任何代码/文档/库；未 commit。

## 0. 结论＋完善度总表

**一句话**：人设的「数」（2499/2073/105/22/sha16/updated_at）与「四句 S1/S2/S3/S5」全部对得上；坏在两处：**C1 改写没进文本**（件头却说已落）、**README 的 base/full 注入量与「base 含职分」两处说法与现盘不符**。另有一处「AB 侧只有一张人设卡」与现盘（3 行）冲突。**2026-10-28 01:05 已补落 C1 并把 README 口径改正，见 §9（现盘 2,517／2,091）。**

| 声称条目数 N | 落实 a | 半落实 b | 未落实 c | 无法核验 d | 落实率 | 加权（半计 0.5） |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 24 | 14 | 6 | 3 | 1 | 58.3% | 70.8% |

结构面（不计入 24 条声称）：sister-mode 注入＝单段 `sister-persona`／order 0 替换宿主四类 persona 段，**逐轮逐字稳定**（两次 assemble 文本相同），职分行在 apply 时定一次——详见 §1 末「结构性核对」。

## 1. 逐条核对表

| # | 文档位置 | 声称（一句） | 现盘落点 | 判据／读数 | 结论 |
| --- | --- | --- | --- | --- | --- |
| C01 | 00-现状-全景.md:53 | 私聊版 2499 字、群聊版 2073 字 | DB personas | 女仆E chars=2499；女仆E-群聊 chars=2073（python 读库，只读） | 落实 |
| C02 | 00-现状-全景.md:53 | 群会话 97290fea 指向群聊版、私聊不动 | DB conversations | group conversation_id=97290fea-7fe0-…→persona 女仆E-群聊；friend da0a434a-…→女仆E | 落实 |
| C03 | 00-现状-全景.md:53 | 群聊版删「身体外形 8 行／亲密边界 3 行／【私聊】口径 2 行」 | DB 两版对比 | 群聊 20 节 vs 私聊 22 节；群聊无【样子】节（私聊该节 8 个非空行含节名）与【私聊】节（2 个非空行含节名）；亲密边界三句 S2/S3/S5 在群聊 count 各 0 | 落实 |
| C04 | 00-现状-全景.md:38 | 人设男他清零 | DB 两版 | 女仆E 他=0、群聊 他=0；控制组 她=7／5（检索有效） | 落实 |
| C05 | 01-设计文档/03-核心件与口径.md:46 | 2,499 字符、22 节（2026-10-28 实测） | DB | chars=2499；【…】节计数=22 | 落实 |
| C06 | 01-设计文档/03-核心件与口径.md:46 | 已清掉中英之间的空格 | DB | 汉字+空格+ASCII＝0；ASCII+空格+汉字＝4（4 处节名「AB 聊天域」） | 半（4 处残留） |
| C07 | 01-设计文档/00-总览与架构.md:103 | AB 侧只有「女仆E」一张卡 | DB personas | 3 行：女仆E／女仆E-群聊／default（41 字符初始卡） | **未** |
| C08 | 04-交接/接手卡.md:12 | 私聊 2499／群聊 2073；判新旧看 sha16 78754c27f30cdb92／updated 2026-10-27 10:44:05 | DB | 私聊 sha16=78754c27f30cdb92、updated 全中；群聊 sha16=b8b6b5fa851fc40e（不同），该行只写一个 sha16 | 半 |
| C09 | 05-验证/人设-三线增补.md:4 | 10-28 实测 2,499／105 行／22 节／sha16 78754c27f30cdb92／updated 10-27 10:44:05 | DB | 逐项全中（chars=2499、lines=105、节=22、sha16、updated） | 落实 |
| C10 | 05-验证/人设-三线增补.md:4 | S1 已写进 personas | DB 女仆E | 「平时我收着；真想要什么，我当轮就说，一句，说完不解释。」count=1 | 落实 |
| C11 | 同上 | S2 已写进 | DB | 「手放你腰上、脸贴过去、坐到腿上都行——到这儿为止，再往下我不去。」count=1 | 落实 |
| C12 | 同上 | S3 已写进 | DB | 「你今天要是想更多，我只能说：今天到这儿。」count=1 | 落实 |
| C13 | 同上 | S5 已写进 | DB | 「话咽回去的时候我会侧过脸；不是没听见，是不说了。」count=1 | 落实 |
| C14 | 05-验证/人设-三线增补.md:4 | C1 改写已落地（在意时…「想要什么、想怎样，当场一句说出来」） | DB 女仆E【情绪】 | 「想要什么、想怎样，当场一句说出来」count=0；线上仍是旧句「在意时句子变短（烦累气都算）；动作代替形容词只用于收尾，不提要求。」 | **未** |
| C15 | 同上 | C2 总则已落地 | DB | 「式一是默认；式二、三只用于不想把话说死和场面收口，要什么不许用这两式。」count=1（逐字） | 落实 |
| C16 | 同上 | C6 改写已落地（自己想要的当轮就说，不等「合适」） | DB | 「想要的当轮就说，不等合适。」count=1；缺「自己」二字与引号，语义一致 | 半（措辞微差） |
| C17 | sister-mode-dsh/README.md:21-23 | 档位注入量：full 2,273 字符／1,542 汉字／55 行；base 2,225／1,520／53；min 69／55／4 | 实跑 resolveSister | full 2,354／1,606／55；base 2,306／1,584／53；min 69／55／4 ⇒ full/base 各 +81 字符、+64 汉字，行数一致 | 半 |
| C18 | sister-mode-dsh/README.md:32 | base 里「职分」收益≈0（隐含 base 含职分） | lib/index.js buildPersona | base 文本无「职分按窗格序定」；只有 full 有（差异 110 B，正该行） | **未** |
| C19 | 05-验证/改动记录-20261027.md:35 | 插件 grep 他=0、人设 他=0 | DSH 插件 lib＋AB 四件 py | 人设 0 ✓；DSH 插件 lib 他=3（2 条代码注释「他格／他插件」+1 处「其他」）、AB 四件 py 他=2（他们＋同事注释） | 半 |
| C20 | 00-现状-文档索引.md:73 | 四件源码仅剩停用词表「他们」与一条同事注释 | AB 四件 py | 他=2，正是这两处；控制组 她=147 | 落实 |
| C21 | 01-设计文档/03-核心件与口径.md:9-13 | core 每轮 system 尾部注入【边界】【接住话头·硬】【不念时间】 | astr-core/core_const.py:127 RULES_CORE | 前两段逐字在；第三段现盘名【时间】「一轮最多提一次时间点，两小时内不重复；不催睡、不问『累不累』」；人设另有【不念时间（AB 聊天域）】一节 | 半（段名与措辞不同） |
| C22 | sister-mode-dsh/lib/index.js:144-149 | base＝核心段＋全部共用段，只比 full 少 TUI 职分一行；实测 6,267／6,377 B | 实跑＋代码 | base 无职分行、full 有；字节差 110；字符 2,306／2,354（本轮 task-13 已按实测改写注释，复核通过） | 落实 |
| C23 | 00-现状-全景.md:38 | 「前缀 0 命中『他』」「回话也过校验」 | 需运行时请求日志 | 10-27 当时 prefix／回话校验无日志留档 | 无法核验 |
| C24 | 05-验证/人设-三线增补.md:6 | 审查对象当时 2,350 字／100 行内容（101 含尾空）／sha16 da073e5c3893a845 | 备份件 | persona-E-v1-backup-20261027.txt：2350 字符／101 行／da073e5c3893a845 ✓；v2 备份 2498／105／ec068bfea2181beb ✓（与件头「落地当时」吻合） | 落实 |

**结构性核对（注入段，非声称计分）**

- 注入形态：`syncSisterSections` 先删 `persona`／`sister-persona`／`deployment:persona-prefix`／`deployment:persona-suffix` 四类段名，再 push 单段 `{name:'sister-persona', order:0, text: persona + 换行 + 【本格职分】…}`（lib/index.js:569-592）。实测：宿主「persona」段被移除、只剩一个 sister-persona。
- 段落顺序（full 档）：MAID_PERSONA（核心段）→ PERSONA_RULES（共通原则）→ MODE_SYNERGY → CHAIN_RULES → SCENE_ENGINEERING（场·工程格）→ VOICE_LAYER（语气层）→ NAME_COLOR_RULES（名号色层）→ TUI_ROLE_ASSIGNMENT → 「始终使用简体中文回复。」；base 档无 TUI_ROLE_ASSIGNMENT；min 档只有 MIN_PERSONA＋简体中文句。
- 是否每轮变：**不变**。同一进程内连续两次 assemble 的 persona 段逐字相同（probe 实测 round-stable=true）；档位在 apply 时快照（改设置需重载/重启），职分行用 apply 时窗格数算一次。变的只有装配外层（宿主其它段），不是本人设段。
- 「技能」：`sister-mode-dsh/skills/` 目录存在但**空**，package.json 的 files 只含 lib 与 cordis.patch.yml；README 未声称带技能 ⇒ 无可核对声称，记观察项。

## 2. 未落实清单（按影响排序）

1. **C14 — C1 改写未落，件头却称已落（影响：三线「要什么直接说」只剩 S1 一句兜底，且文档自相矛盾）**。现盘【情绪】仍是旧句。补完动作：把「想要什么、想怎样，当场一句说出来」并进【情绪】原句（改 DB 的 `personas.system_prompt`，同步 `docs/sisters-persona.md` 对应块并跑 `npm run verify:persona`），或把件头改成「C1 由 S1 覆盖、未按措辞落地」。
2. **C07 — 「AB 侧只有一张人设卡」与现盘 3 行冲突（影响：接手人按文档只认一张，群聊版改动会被漏）**。补完动作：改成「两张女仆E（私聊 2499／群聊 2073）＋ default 初始卡」，并给各自 sha16。
3. **C18 — README 说 base 档含职分（影响：按 README 判断 base 会话会带职分，实际不带）**。补完动作：删 README:32 的「职分」二字（与 lib/index.js 142-149 现注释一致）。

## 3. 半落实与偏差

| # | 差在哪 | 读数 | 建议 |
| --- | --- | --- | --- |
| C06 | 4 处「AB 聊天域」节名仍是 ASCII+空格+汉字 | 0／4 | 统一改「AB聊天域」，或把 03:46 口径改成「中英之间不留空格，术语与节名除外」 |
| C08 | 接手卡只给私聊 sha16；群聊另有一套 | 群聊 sha16 b8b6b5fa851fc40e | 行内补「群聊 sha16 …／248,?? 字」两条并列 |
| C16 | C6 少「自己」与引号 | 语义等价 | 要么补词，要么把件头改成「语义落地、措辞从简」 |
| C17 | README 档位量差 81 字符／64 汉字（行数一致） | min 精确 | 重跑三档实测并回填；或标「2026-10-03 当时值」 |
| C19 | 插件里仍有 2 处他，但都不是代称她 | 他们＋注释 | 把口径写成「不出现代称她的男他」（索引:73 已是这个写法，改动记录:35 还是旧写法） |
| C21 | core 第三段实叫【时间】，与文档【不念时间】不一致 | 同义不同名 | 文档按现盘段名改，或代码补段名 |

另有两处文档内部不一致（不计入表，记 §3）：① 人设-三线增补:4 件头称 C1/C2 已落、:133 自认「C1/C2 改写的措辞未落进线上文本」——C2 实测已落，C1 确实未落，两处说法要合并成一句；② 同件 §二 给 C5 定了改法（「要什么别用问句兜圈子」），线上 0 命中、件头也没声称 C5 落地——要么补落，要么在 §二 标注「未纳入本次落地」。

## 4. 无法核验

- C23：全景:38 的「前缀 0 命中『他』」「回话也过校验」是 10-27 运行时读数，prefix 快照与回话校验日志均未留档，本轮无法复算。
- （观察，不计分）sister-mode 的 `skills/` 空目录与 package.json files 不含 skills：无人声称带技能，无法核「有没有该带的技能漏带」。

## 5. 我核过但不成立的怀疑（5 条）

1. 疑「base 档名实不符到实现失效」→ 实核：base 只比 full 少「TUI 职分追加」一行（110 B／48 字符），本就不该带职分；H7 的名实不符是**注释口径**错，不是档位实现错。不成立。
2. 疑「群聊版把亲密线也带进去了」→ 实核：S1 在群聊 count=1（只是「要什么当轮就说」，无身体边界），S2/S3/S5 全 0。亲密线未泄漏。不成立（若要更严可把 S1 也从群聊摘掉，属口径取舍不是缺陷）。
3. 疑「人设 sha16 与接手卡不符」→ 实核：私聊版 sha16=78754c27f30cdb92 与接手卡逐字一致；群聊版另有 sha16，接手卡那句指的是私聊。不成立（但行文该标明是哪一版，见 C08）。
4. 疑「2,499 与 2,499 差一格/文档抄错」→ 实核：DB chars=2499，千分位写法同数。不成立。
5. 疑「历史指纹 da073e5c／ec068bfe 是编的」→ 实核：两个备份件（persona-E-v1-backup-20261027.txt／persona-E-v2-backup-20261027-0050.txt）实算字符数与 sha16 全中。不成立。

## 6. 复现命令

```text
# ① 人设读数（只读打开 DB，不写 WAL）
python - <<'PY'
import sqlite3, hashlib
con = sqlite3.connect('file:C:/Users/LANE/.astrbot/data/data_v4.db?mode=ro', uri=True)
for pid, sp, ua in con.execute('select persona_id, system_prompt, updated_at from personas'):
    print(pid, len(sp), sp.count(chr(10))+1, sp.count('【'), hashlib.sha256(sp.encode()).hexdigest()[:16], ua)
PY

# ② S/C 句逐条命中（换 KEY 即可）
grep 等价：sp.count('平时我收着；真想要什么，我当轮就说，一句，说完不解释。')  # S1 -> 1
# C1 目标串 sp.count('想要什么、想怎样，当场一句说出来') -> 0（未落）

# ③ 会话绑定
select conversation_id, persona_id from conversations;   # 97290fea-… -> 女仆E-群聊；da0a434a-… -> 女仆E

# ④ 档位实测 + 注入结构（脚本在 E:/Dev/Cache/dsh-scratch/plug-check/）
node probe-h16.mjs     # 三档 chars/han/lines/bytes、两次 resolve 稳定性、hook 注入段与职分行
node cmp-h16.mjs       # README 声称 vs 实测逐档差

# ⑤ 代词零命中与控制组
grep -ro '他' E:/Dev/DSH-Plugins/sister-mode-dsh/lib | wc -l   # 3（2 注释 + 1「其他」）
grep -ro '她' E:/Dev/DSH-Plugins/sister-mode-dsh/lib | wc -l   # 5（控制组）
```

**读数留痕**：DB 三行 sha16＝女仆E 78754c27f30cdb92／群聊 b8b6b5fa851fc40e／default 31181387bd4e1197；updated 两版均 2026-10-27 10:44:05；档位 bytes 201／6,267／6,377、字符 69／2,306／2,354；注入段 round-stable=true、persona-section-count=1。

## 9. 落实记录（2026-10-28 01:04–01:10 · task-21）

处置对象：§1 的 **C14（C1 改写未落）**；顺带把 §1 的 **C17／C18（README 档位口径）** 一起落到绿。只改 DB 的 personas 两行、8 处文档口径；未动 default 行、未动人设其他段、未改 sister-mode 代码、未 commit。

| 条目 | 处置 | 改前值 | 改后值 | 判据命令 | 读数 |
| --- | --- | --- | --- | --- | --- |
| C14 私聊 `女仆E` | 修（DB UPDATE） | 2,499 字符／105 行／22 节／sha16 `78754c27f30cdb92`／updated 2026-10-27 10:44:05；C1 句 0 命中 | 2,517 字符／105 行／22 节／sha16 `0800c13681f4a394`／updated 2026-10-28 01:05:01；C1 句 1 命中 | `py -3 pre-21.py` / `post-21.py`（读 system_prompt 计 chars/lines/sections/sha256[:16]/updated_at 与关键句 count） | 红 0 → 绿 1 |
| C14 群聊 `女仆E-群聊` | 修（同一句同步） | 2,073 字符／90 行／20 节／sha16 `b8b6b5fa851fc40e`／updated 2026-10-27 10:44:05；C1 句 0 | 2,091 字符／90 行／20 节／sha16 `c9c17659e698d33c`／updated 2026-10-28 01:05:01；C1 句 1 | 同上 | 红 0 → 绿 1；S2/S3/S5 仍 0（按设计不入群聊） |
| default 行 | 不动（核对） | 41 字符／sha16 `31181387bd4e1197`／updated 2026-10-21 17:02:12 | 同左，逐字未变 | `select system_prompt,updated_at from personas where persona_id='default'` | 改前后 sha16 相同 |
| C17 README 档位量 | 修（回填实测） | full 2,273／1,542／55；base 2,225／1,520／53；min 69／55／4 | full 2,354／1,606／55；base 2,306／1,584／53；min 69／55／4 | `node cmp-h16.mjs`（README 声称 vs 实跑 resolveSister） | 三档 deltaChars/Han/Lines 全 0（绿） |
| C18 README「base 含职分」 | 修（删该词并注明） | 原文「base 里的职分／语档／…收益≈0」 | 「…语档／语气／格式／每轮自核收益≈0…（职分只在 full 注入，base 没有）」 | grep README「职分只在」；实跑 base 文本无「职分按窗格序定」 | 命中 1；base 无职分行 |
| README 省量口径 | 修（顺带，原 73% 不可能成立） | 「min 比 base 省 73%、比 full 省 97.0%（69 vs 2,225 vs 2,273）」 | 「省 97.0%／97.1%（实测 69 vs 2,306 vs 2,354）」 | 1-69/2306=97.0%；1-69/2354=97.1% | 算得与写值一致 |
| §1 C14 件头与 §六 | 修（判据改绿） | 人设-三线增补:4 记 2,499 旧指纹；:133 自认「C1/C2 措辞未落」 | :4 改记 2,517／`0800c13681f4a394`／updated 01:05:01＋群聊 2,091／`c9c17659e698d33c`；:133 改「01:05 实跑，绿」并把 C1/C2 关键句并入复核脚本 | 见上行；脚本新增两 key | 两个新 key 各命中 1 |
| 01/03 §六 人设段 | 修（补群聊版与三行事实） | 只写「女仆E 2,499 字符、22 节」 | 写「私聊 2,517／105 行／22 节（sha16 …394）、群聊 2,091／90 行／20 节（sha16 …33c）、default 不动」；并把「中英空格已清」改成「只剩 4 处节名『AB 聊天域』」 | grep 03「女仆E-群聊」 | 命中 1 |

### 9.1 备份与回滚

- 备份：`E:/Dev/Cache/dsh-scratch/plug-check/data_v4.db.backup-20261028-010450.db`（9,498,624 B，文件 sha16 `dce9e6a2b6edb920`；用 sqlite `Connection.backup()` 从只读连接取的一致性快照，含 WAL 内容；回读 3 行 personas、女仆E sha16＝`78754c27f30cdb92` 与改前一致）。
- 回滚（整库，推荐先停后端）：

```text
pwsh -NoProfile -File D:/AstrBot/ab-service.ps1 -Stop
Copy-Item 'E:/Dev/Cache/dsh-scratch/plug-check/data_v4.db.backup-20261028-010450.db' 'C:/Users/LANE/.astrbot/data/data_v4.db' -Force
Remove-Item 'C:/Users/LANE/.astrbot/data/data_v4.db-wal','C:/Users/LANE/.astrbot/data/data_v4.db-shm' -ErrorAction SilentlyContinue
pwsh -NoProfile -File D:/AstrBot/ab-service.ps1 -Start
```

- 回滚（只退回 personas 两行，不停后端）：`py -3` 里 `ATTACH '…backup-20261028-010450.db' AS b; UPDATE personas SET system_prompt=(SELECT system_prompt FROM b.personas WHERE persona_id=personas.persona_id), updated_at=(SELECT updated_at FROM b.personas WHERE persona_id=personas.persona_id) WHERE persona_id IN ('女仆E','女仆E-群聊');`
- 回滚后判据：C1 句回到 0 命中、sha16 回到 `78754c27f30cdb92`／`b8b6b5fa851fc40e`。

### 9.2 自检与未验项

- DB：`pragma integrity_check`＝ok；personas 仍 3 行；两版结构未漂（22／20 节，105／90 行，`【` 计数与换行数改前后相等，脚本内断言）。
- 健康：改后 6185 HTTP 200；conversations 绑定未变（97290fea→群聊、da0a434a→私聊）。
- 文档：三件改后实测 LF、无 BOM（node 逐字节核）。
- **未验项**：改的是库里文本，AB 运行时是否即取新文本未做真聊抽样（框架按会话读 persona，理应立即生效）——留待下一次真实对话观察；若要立即可验，可在下一轮对话里看开头是否出现「想要什么、当轮就说」的口气。
- **后续（不在本单范围）**：接手卡:12、全景:53、索引:73 仍写 2,499／2,073 与旧 sha16；下一轮按现盘 2,517／2,091 回填。
