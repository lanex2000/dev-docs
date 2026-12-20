# jia-plan 报告 · 计划层与执行记录核对（甲块）

> 范围：大更新计划 v1–v4、三盘全量更新-链路、盘点-三盘、占用表、根 README、本轮/ 全部 6 件，共 15 件逐件读完。
> 纪律：只读核对；未改、未移、未删、未重命名任何原文档；未 git commit／push；只写本文件。
> 时间：2026-10-29 01:05–01:45（北京时间）。

## 0 三行结论

1. **做了什么**：15 件全部逐行读完；35 组命令／读数独立复跑（源码行数 9 条、commit 22 个、git status 15 仓、fixed-checks --list、镜像 19 仓与 6 组 HEAD、文档件数/体积/行数全量）。
2. **读数**：文档树实测 **58 件／457,731 字节／4,754 行**（根 README 自称 37 件／1000KB，件数少算 21、体积多报一倍多）；v4 那 39 行表里点名的 9 个源码行数 **9/9 全对**；本轮 14 个 commit 号 **14/14 真实存在**且落点仓正确；「15 仓 status 0 行」「8/9 PASS（唯一红 freshness）」「镜像 19 仓」**三项全部复现**。
3. **还剩什么**：坏的全在文档层，不在执行层——v3 的 52 条提案在 v4 里**零编号可追溯**（v4 全文 0 处 S- 号）、v3 §8 五条待裁被 v4 §6 四条整体替换且**一句交代都没有**、v4 两条 P0（D01／D02 镜像）**前提已被本轮自己推翻却没回写**、根 README 索引整体过期（另含 附件/ 不存在、T14 报告不存在）。共 24 条问题（高 4／中 11／低 9）。

## 1 核对范围与命令

行数一律 `wc -l`（v3 契约写死的口径），件数与体积用 find／du。逐件：

| # | 件（路径相对 大更新-20261028/） | 行数 | 声称 vs 实测 |
| --- | --- | ---: | --- |
| 1 | `../../01-计划/大更新计划-v4-全量扫描版.md` | 119 | 自称「八面 39 行」→ 实测 8 面 **39 行** ✓；正文另有 6 处读数不符（P-07／08／09／10／11／12／24） |
| 2 | `../../01-计划/大更新计划-v3.md` | 213 | 自称「九面 54 条」→ 实测 **8 面 52 条** ✗（P-05） |
| 3 | `../../01-计划/历史/大更新计划-v1.md` | 97 | 称 assemble.js「786 行」→ 实测 678；称镜像 16/16 → 本轮 19 |
| 4 | `../../01-计划/历史/大更新计划-v2.md` | 122 | §9 补充行数 8 条中 4 条不符（P-18）；line 3 指向已删的 计划.md（P-17） |
| 5 | `../../01-计划/三盘全量更新-链路.md` | 52 | §4 盘面事实与 v4 §1 逐项同数、都标「实测」（P-20） |
| 6 | `../../05-记录/盘点-三盘-20261028.md` | 91 | E: 仓 4 个 → 实测 18（P-19）；E:/Mirror 1,735 → 1,793（P-21） |
| 7 | `../../04-执行/占用表.md` | 37 | T01–T16 齐（我方 9 ＋ 他组 7）；T03「待提交」无处提交（P-15）、T04 已提交未回写（P-16）、T14 报告不存在（P-02） |
| 8 | `README.md`（根） | 45 | 37 件／1000KB → 实测 58 件／457,731B（P-01）；「七份报告」实 6（P-02）；附件/ 不存在（P-03）；v3「205 行」实 213（P-04） |
| 9 | `../../04-执行/本轮/README.md` | 11 | 「15 仓 status 全 0 行」「8/9 PASS」「镜像 19/19」**三项均复现** ✓ |
| 10 | `../../04-执行/本轮/长-报告.md` | 75 | 「27 笔提交」→ 实测 30（P-14）；其余仓 HEAD 9/9 与实测一致 ✓ |
| 11 | `../../04-执行/本轮/甲-报告.md` | 165 | pre-p0 行数 4 处（363→298／311→19／345→161／394→37）**逐条复现** ✓；6 个 commit 全真 ✓；--ignored 20 行 → 44（P-23） |
| 12 | `../../04-执行/本轮/乙-报告.md` | 243 | 3 个 commit（5aeadce／f8a93f4／6024fbd）全真、两仓 tag pre-p0/post-p0 都在 ✓；65 件 sha256 未全算（见 §7） |
| 13 | `../../04-执行/本轮/丙-报告.md` | 335 | 「8/9 PASS（RC=0）」与事实不符（P-13）；Tools 6 笔／女仆团 5 笔 commit 全真 ✓ |
| 14 | `../../04-执行/本轮/乙-AB问题清单复核.md` | 80 | commit 86612fc 真、tag pre-p0-2／post-p0-2 在 ✓；第 7 项结论两半（P-22） |
| 15 | `../../04-执行/本轮/dsh-everything-用法.md` | 38 | 与盘上一致（BOM/GBK 兜底、dirs 布尔）；无问题条目 |

**独立复跑的关键读数（命令原文＋输出）**

（a）文档树总量

```
$ find . -type f -not -path "*/_梳理-20261029/*" | wc -l
58
$ find . -type f -not -path "*/_梳理-20261029/*" -print0 | xargs -0 du -cb | tail -1
457731  total
$ find . -type f -not -path "*/_梳理-20261029/*" | xargs wc -l | tail -1
  4754 total
```

（b）v4 §3 表里的源码行数（9 条，全对）

```
$ wc -l maid-agent-team-dsh/lib/assemble.js maid-agent-team-dsh/lib/index.js sister-mode-dsh/lib/index.js
    678 maid-agent-team-dsh/lib/assemble.js
    298 maid-agent-team-dsh/lib/index.js
    497 sister-mode-dsh/lib/index.js
$ find .astr-pulse -name "*.py" -not -path "*/__pycache__/*" | xargs wc -l | sort -k1 -n | tail -7
    540 main.py
    645 pulse_tick.py            ← A04 称「拆出 tick 645」
    667 pulse_text.py
    870 pulse_pools.py
   1021 pulse_compose.py
   1134 pulse_engine.py
    292 pulse_arbiter.py         ← A04 称「arbiter 292」
    498 pulse_text_guards.py     ← A05 称「拆出 guards 498」
$ sed -n "196,229p" pulse_const.py | grep -o "'[A-Za-z_][A-Za-z0-9_]*'" | wc -l
158                             ← A08 称「__all__ 158 名」
```

（c）判据条数（只跑 --list）

```
$ node E:/Dev/DSH-Plugins/_shared/core/fixed-checks.mjs --list
[默认] maid:inject / maid:ledger / sister:persona / sister:chain / stream:selfcheck /
       shared:freshness / shared:hooks-sync / dsh:namecheck / ab:namecheck   → 9 条
[手动] shared:postrestart / ab:shared-copies / ab:acceptance                 → 3 条
合计 12 条 ✓（v4 B01「12 条（默认 9／手动 3）」成立；但 --list 里 postrestart 的说明写「七条观测点」，v3/v4 写 postrestart 8/8，两处口径待定，见 §7）
```

（d）15 仓 status（本轮 README 的核心断言）

```
$ for r in <15 仓>; do printf "%-45s status=%s head=%s\n" ... ; done
E:/Dev/DSH-Plugins              status=0 head=3af2c3d
E:/Dev/Projects/Lane-DSH-Cost   status=0 head=54c6133
E:/Dev/Projects/Lane-DSH-TUI    status=0 head=d53746d
E:/Dev/Projects/PSE             status=0 head=19f07cf
E:/Dev/Projects/dev-standards   status=0 head=4f12776
E:/Dev/Projects/pc-registry     status=0 head=c64325a
E:/Dev/Projects/stop-that-shit  status=0 head=8bc1ac5
E:/Dev/REA  E:/Dev/Tools  E:/Dev/_attic  E:/Dev/女仆团  E:/Dev/软件工作   status=0
E:/Dev/Projects/Lane-DSH-TUI/dsh-ecosystem-spec  status=0 head=(空)
C:/Users/LANE/.dsh/profiles            status=0 head=a7de4b5
C:/Users/LANE/.astrbot/data/plugins    status=0 head=86612fc
TOTAL_DIRTY_LINES=0                    ← 复现 ✓
```

（e）提交数（长-报告称 27 笔）

```
$ git -C <仓> rev-list --count pre-p0..HEAD
DSH-Plugins 11  Tools 6  女仆团 5  软件工作 1  dev-standards 1  pc-registry 1
AB侧文档 1      plugins 3  profiles 1        → 合计 30
```

（f）镜像（本轮称 19 仓 19 PASS）

```
$ ls E:/Mirror  → 7 个裸仓，源在 C:/D:（astrbot plugins／.dsh profiles／Desktop AB侧文档／Documents×4）
$ ls C:/Mirror  → 12 个裸仓，源在 E:（DSH-Plugins／Cost／TUI／PSE／dev-standards／pc-registry／
                  stop-that-shit／REA／Tools／_attic／女仆团／软件工作）
合计 19 ✓。抽 6 组 src vs mirror HEAD：
DSH-Plugins 3af2c3d=3af2c3d   Tools f690249=f690249   女仆团 63ec946=63ec946
profiles a7de4b5=a7de4b5      plugins 86612fc=86612fc  Lane-DSH-Cost 54c6133=54c6133
```

（g）commit 真伪（任务书列的 14 个 ＋ 报告里另出现的 8 个）

```
$ for h in a7de4b5 201e7f0 cf3a9a8 f65a549 c81900d d947d57 93fe511 54c6133
            eae6123 d38e91c 2459ab4 73e2d60 90b5839 7009056; do git -C <15 仓> cat-file -t $h; done
14/14 = commit，落点仓与报告一致：
a7de4b5→.dsh/profiles；201e7f0／cf3a9a8／eae6123／d38e91c／2459ab4→DSH-Plugins；
f65a549／c81900d→dev-standards；d947d57→pc-registry；93fe511／90b5839→Lane-DSH-TUI；
54c6133→Lane-DSH-Cost；73e2d60／7009056→.astrbot/data/plugins
另核：甲 6 笔（63a8821／4a9c590／3c6ed1c／62b3fac／329f168／bd01de2）、
丙 Tools 6 笔＋女仆团 5 笔、乙 3 笔（5aeadce／f8a93f4／6024fbd）＋86612fc、
长 5 笔（9d88849／201e7f0／cf3a9a8／bb80234／3af2c3d）——全部存在。
**没有一条 commit 号是编的。**
```

## 2 问题条目

| 编号 | 位置 | 问题 | 证据 | 判据读数 | 严重度 |
| --- | --- | --- | --- | --- | --- |
| P-jia-plan-01 | `README.md:31-32`（根） | 目录索引的件数与体积整体过期 | `find . -type f -not -path "*_梳理*" | wc -l` → 58；`du -cb` → 457731 | 声称 37 件／1000KB；实测 58 件／457,731B（≈447KB）。件数少算 21 件，体积多报 553KB | **高** |
| P-jia-plan-02 | `README.md:11`、`../../04-执行/他组/README.md:21` | 登记了不存在的报告：T14-报告.md；同一行还写「七份」却只列六个编号 | `ls 他组/` → README、T08／T10／T11／T12／T15／T16、派单；无 T14 | 应 7 份实 6 份 | 中 |
| P-jia-plan-03 | `README.md:23` | 索引里的 附件/ 目录不存在 | `ls 附件` → No such file or directory | 结构描述与实际差一个目录（两张任务表截图下落不明） | 中 |
| P-jia-plan-04 | `README.md:9` | 当前计划 v3 行数写 205 | `wc -l ../../01-计划/大更新计划-v3.md` → 213 | 差 8 行 | 低 |
| P-jia-plan-05 | `../../01-计划/大更新计划-v3.md:69` | 「九面 54 条」与实际不符 | 分节 `grep -c "^### 4\."` → 8；`grep -c "^| S-"` → 52（4.1–4.8 各 7／6／7／5／7／7／8／5） | 面 9→8、条 54→52 | 中 |
| P-jia-plan-06 | `v4` 全篇（无落点可指） | v3 的 52 条提案在 v4 里不可追溯 | `grep -cE "S-(结构|cost|文档|配置|jd|fixed|MAP|AB)-" v4` → **0** | v4 39 行用 A01–H03 重编，无一字说明哪条 S-x 被吸收／放弃；任务问的「有无丢件」在文档层**无法回答** | **高** |
| P-jia-plan-07 | `v3:207-213` ↔ `v4:115-120` | 待裁清单被整体替换，且两处结论打架 | v3 §8 五条：①cordis.yml 定性「只能 P1 重启实机核，不能靠读码断言」②预算停机语义 ③入口件白名单（S-结构-04）④镜像目标盘 ⑤4d 债处置。v4 §6 四件全换（sop 并入／Cost link／pools json／七章程成批） | ①被 v4 E02 直接改判「desktop 视为第二真源」（与 v3 打架）②③**消失**④被 v4 D02 直接定「分到 C: 侧」⑤改判「按 S11' 修正判据」（＝实质退役） | **高** |
| P-jia-plan-08 | `v4:38` | 「桌面已有 43 件」与根 README「37 件」打架，两者都小于实测 | `find` → 58 件（不含 梳理-20261029） | 同一棵树三个数：37／43／58 | 中 |
| P-jia-plan-09 | `v4:100` | 标题「含本轮两个真教训」表里 3 行 | `sed -n "109,114p"` → 教训 1／2／3 | 标题 2 ≠ 表 3 | 低 |
| P-jia-plan-10 | `v4:53`（A06） | 称 pulse_compose.py 1,021 行是「现 AB 最大件」 | `wc -l`：pulse_engine.py **1,134** ＞ pulse_compose.py 1,021 | 同仓同批读数自撞；该读数正是 P3 拆件排序依据 | 中 |
| P-jia-plan-11 | `v4:69-70`（D01／D02，都是 P0） | 两条 P0 的前提已被本轮实测推翻，v4 未回写 | `ls E:/Mirror` → 7 个**C: 源**镜像；`ls C:/Mirror` → 12 个**E: 源**镜像；6 组 HEAD 逐一相同 | v4 写「只覆盖 E: 侧 7 仓；E:/Dev 下 11 仓零镜像」「7 个镜像全在 E:，源也在 E:」——两处都不成立；异盘口径**已成立** | **高** |
| P-jia-plan-12 | `v4:20-21` | §1 四列读数两种合理口径都复现不了 | DSH-Plugins：件 425／实测 356（excl node_modules，含则 1,552）；代码件 73／74；md 113／114；代码行 9,329／9,567。plugins：代码件 49／47（excl spec）或 50（incl）；行 13,684／13,189 或 13,893 | 件数差 69，行数差 238–495；SCAN-v2 写了根与排除表，没写 spec/、.mjs、「件」的深度口径 | 中 |
| P-jia-plan-13 | `../../04-执行/本轮/丙-报告.md:8` | 「8/9 PASS（RC=0）」——8/9 PASS 必然 RC≠0 | 甲-报告 §三 同读数原文「[fixed] 8/9 PASS／RC=1」；丙 自己 §四-4 也承认 freshness FAIL | PASS 数 8/9 与 RC=0 不能并存 | 中 |
| P-jia-plan-14 | `../../04-执行/本轮/长-报告.md:8,30` | 「本轮共 27 笔提交」与实测 30 不符 | `rev-list --count pre-p0..HEAD` 逐仓求和 = 30（DSH-Plugins 实 11 而非表内 9） | §六第二轮 +3 笔后总数未回改；§三 表「9（甲 6＋长 3）」实为长 5 | 低 |
| P-jia-plan-15 | `../../04-执行/占用表.md:12`（T03） | 「已改待提交，文件别动」——`/.dsh 不是 git 仓，无处提交 | `git -C `/.dsh rev-parse --is-inside-work-tree` → fatal: not a git repository | 该行状态永久悬空（AGENTS.md 2688B／mtime 10-28 12:23） | 中 |
| P-jia-plan-16 | `../../04-执行/占用表.md:13`（T04） | 「已完成，待提交」实际已提交 | `git cat-file -t 201e7f0` → commit，subject「chore(registry): 重生成注册表…」 | 表未回写，状态与盘面差一拍 | 低 |
| P-jia-plan-17 | `../../01-计划/历史/大更新计划-v2.md:3` | 指向已进回收站的 计划.md | `ls 计划.md` → No such file（根 README:39 自述已进回收站） | 历史版本里的活引用变死链 | 低 |
| P-jia-plan-18 | `v2:122` | §9 补充行数 8 条里 4 条不符 | `wc -l 补充/*.md`：01=50✓ 02=**77**（报 96）03=57✓ 04=60✓ 05=62✓ 06=**79**（报 80）07=**77**（报 78）08=**71**（报 72） | 02 差 19 行（尾换行解释不了）；其余 3 条差 1 行属行尾口径 | 中 |
| P-jia-plan-19 | `盘点-三盘:38,64,90` | 「仓库（.git）：0／0／4」与实测差一个量级 | `find E:/Dev -maxdepth 4 -name .git` → 18；`find E: -maxdepth 3 -name .git` → 6；C: 侧 `/.dsh/profiles、`/.astrbot/data/plugins 两个活仓记 0 | 「仓库」口径未写死；按 .git 目录数口径 C:≥2、E:≥18 | 中 |
| P-jia-plan-20 | `../../01-计划/三盘全量更新-链路.md:43-45` ↔ `v4:20-28` | 两份文档盘面读数逐项相同、都标「实测」、都无时点 | 链路：`/.dsh 266 件／2,685 行、`/.astrbot 955 件／13,684 行、E:/Dev 7,134 件／492,676 行、Cache 3,487 件；v4 表内同数 | 一次实测两次引用；Cache 现测 3,260（depth≤3）／31,518（全量），`/.dsh 全量 10,076 件——数已变 | 中 |
| P-jia-plan-21 | `盘点-三盘:78` | E:/Mirror 1,735 件 → 实测 1,793 | `find /e/Mirror -type f | wc -l` → 1793 | 镜像 23:17 重推后自然增长；文档未标时点 | 低 |
| P-jia-plan-22 | `../../04-执行/本轮/乙-AB问题清单复核.md:21` | 第 7 项结论两半自撞：「已修（口径已换）／严格意义上仍未修」 | 同行后文自述「会话历史里仍然没有这条（明确决定）」；长-报告 §六2 采信为「有意决定」 | 结论列应单值（已修／改口径／未修），现两种并存 | 低 |
| P-jia-plan-23 | `../../04-执行/本轮/甲-报告.md:164` | 「`_logs/` 下 --ignored 约 20 行」现为 44 行 | `git status --porcelain --ignored | wc -l` → 44 | 增长属正常（运行期垃圾），但报告里的数会当场过期 | 低 |
| P-jia-plan-24 | `v4:64`（C01） | ghp 真源「2,104 行」 | `wc -l docs/ghp/src/ghp-真源.md` → **2103**（甲-报告 §二 也写 2103） | 差 1 行 | 低 |

## 3 待办条目

| 编号 | 动作（对象路径） | 验收判据 | 建议归属 | 依赖 |
| --- | --- | --- | --- | --- |
| T-jia-plan-01 | 重写 `大更新-20261028/README.md`：件数／体积改实测并附命令与时点；补 `本轮/`、`全面更新标准/`、`../../05-记录/问题.md`、`../../05-记录/盘点-三盘-20261028.md`、`../../05-记录/甲戊庚辛-总则配置盘点纪律.md` 五条；附件/ 行要么重建要么删 | README 里的件数与 `find … | wc -l` 一致（58）；目录结构里每个路径 ls 都存在 | 本组 | 无 |
| T-jia-plan-02 | 修 `../../04-执行/他组/README.md:21` 与根 README:11：T14-报告.md 补写或从登记表移除；「七份」改「六份」 | 登记表每个路径 ls 存在；份数＝实际文件数 | 本组／他组 | v3 待裁①（cordis.yml 定性） |
| T-jia-plan-03 | 建 v3→v4 提案映射表：52 条 S-x 逐条落 A–H 或标「未吸收／已裁／已作废」，落 `_梳理-20261029/` | 52 行一条不少；每条有两个编号或明确处置词 | 本组 | 无 |
| T-jia-plan-04 | 回写 v4 的 D01／D02／E02／C01／A06：镜像改「19 仓、E 源→C:/Mirror、C/D 源→E:/Mirror、6 组 HEAD 全同」；cordis.yml 改回「待 P1 重启实机核」；A06 删「最大件」 | v4 里每处数字都能被 §1(f) 的命令复现 | 本组 | 一次重启窗口 |
| T-jia-plan-05 | 定 `/.dsh/AGENTS.md 的归属（T03）：入仓，或改口径为「已落盘、无仓、备份于 X」 | 占用表该行不再出现「待提交」；有命令能证明落点 | 本组 | 大人裁定 |
| T-jia-plan-06 | 给 `v4 §1`、`链路 §4`、`盘点` 三处件数类读数统一口径（深度／排除表／是否含 spec、.mjs）并重跑一次，结果写进附表 | 两次跑同数；删一件必减一 | 本组 | 无 |
| T-jia-plan-07 | 改 `../../04-执行/本轮/丙-报告.md:8` 的 RC 值（8/9 PASS ⇒ RC=1） | 与 `node fixed-checks.mjs` 回显的 RC 一致 | 丙 | 无 |
| T-jia-plan-08 | 改 `../../04-执行/本轮/长-报告.md:8`：27 → 30，或注明「27=第一轮，+3=第二轮」 | `rev-list --count pre-p0..HEAD` 逐仓求和＝文档数 | 女仆长 | 无 |
| T-jia-plan-09 | 重取 `v2:122` 的补充行数（尤其 02：报 96 实 77） | 8 条与 `wc -l 补充/*.md` 逐条相同 | 本组 | 无 |
| T-jia-plan-10 | `盘点-三盘` 的「仓库（.git）」口径写死并重数（4 → 18 或注明只数某层） | 与 `find … -name .git` 同数，且口径一句话可读 | 本组 | 无 |

## 4 规范候选

| 编号 | 规则一句话 | 可机械核的判据 | 本机反例 |
| --- | --- | --- | --- |
| R-jia-plan-01 | 索引／盘点类数字必须与「命令＋时点」同格出现，禁裸数 | 每个数字格含命令或指针；缺即红 | `README.md:31-32`（37／1000KB 无命令无时点，实 58／457,731） |
| R-jia-plan-02 | 版本接力保留上游编号，vN 必须附 vN-1→vN 映射表 | 上游编号前缀在 vN 的命中数 ≥ 上游条数；为 0 即红 | v3 52 条 S-x → v4 命中 **0**（P-06） |
| R-jia-plan-03 | 待裁清单只许追加；删除必须写「已裁／结论／依据」三字段 | 比对两版待裁集合，差集非空且无处置说明即红 | v3 §8 五条 → v4 §6 四条，其中②③静默消失（P-07） |
| R-jia-plan-04 | 极值断言（最大件／最多／唯一）必须与同批全表读数同时给出 | 断言对象＝同批读数列的最大值，否则红 | v4 A06「compose 1,021＝AB 最大件」，engine 1,134（P-10） |
| R-jia-plan-05 | PASS 数与 RC 必须成对写，且 RC 从命令回显抄 | 同段内「x/y PASS」与「RC=」矛盾即红 | 丙:8「8/9 PASS（RC=0）」 vs 甲:113「RC=1」（P-13） |
| R-jia-plan-06 | 计划表现状列必须带时点或 commit 锚；被后续提交推翻的行必须回写或标「已过时」 | 每行现状列含时间或 hash；否则红 | v4 D01／D02／G02／E05 本轮全被推翻，计划未动（长-报告 §五5 已改口） |
| R-jia-plan-07 | 「本轮共 N 笔提交」由 `rev-list --count pre-pN..HEAD` 逐仓求和，命令贴进报告 | 求和＝文档数 | 长-报告 27 vs 实测 30（P-14） |
| R-jia-plan-08 | 文档引用的路径必须在索引里存在；删件时同步改引用 | 抽路径型引用 → 逐个 ls 判存在 | v2:3 的 计划.md（已删）、他组 README 的 T14-报告.md（不存在） |
| R-jia-plan-09 | 脚本无参数校验时禁传猜测参数：未知参数＝默认全跑 | 先 --list 或读源码；未确认参数前不跑 | `fixed-checks.mjs --help` 直接跑了默认 9 条（本次误触；丙:334 记过同型） |

## 5 原文核对表（逐件一行）

| 件 | 结论 | 一处硬证 |
| --- | --- | --- |
| `README.md`（根，45 行） | **过期**：件数、体积、报告份数、v3 行数、附件/ 五处不符 | 37 件 vs find 58 件 |
| `../../04-执行/占用表.md`（37 行） | 基本可用；T03 悬空、T04 迟一拍、T14 报告缺 | git -C `/.dsh → not a git repository |
| `../../01-计划/三盘全量更新-链路.md`（52 行） | 方法论（十段＋三处优化）站得住；§4 盘面事实是复用数、无时点 | 与 v4 §1 逐项同数 |
| `../../05-记录/盘点-三盘-20261028.md`（91 行） | 总量级可信但口径未写死；仓数与镜像件数已漂 | E: 仓 4 → 18 |
| `../../01-计划/历史/大更新计划-v1.md`（97 行） | 历史件，保留即可；数字是当日值（assemble 786、镜像 16/16） | wc -l assemble.js → 678 |
| `../../01-计划/历史/大更新计划-v2.md`（122 行） | 六处自相矛盾已自裁（§7）可信；§9 行数 4 条不符；line 3 死链 | 补充 02：报 96 实 77 |
| `../../01-计划/大更新计划-v3.md`（213 行） | 8 处推翻＋52 条提案是这批文档里信息密度最高的一件；「九面 54 条」写错 | grep -c "^| S-" → 52 |
| `../../01-计划/大更新计划-v4-全量扫描版.md`（119 行） | 39 行表成色好（9 条源码读数全对），但**与上游断链**、与实测脱节 4 处 | S- 号命中 0 |
| `../../04-执行/本轮/README.md`（11 行） | 三条核心断言全复现 | 15 仓 0 行／8-9 PASS／19 仓 |
| `../../04-执行/本轮/长-报告.md`（75 行） | 仓 HEAD 与提交数可核；总数未回改；三处「已过时」自查诚实 | 27 vs 30 |
| `../../04-执行/本轮/甲-报告.md`（165 行） | **本轮最经得起核**的一件：pre-p0→now 四组行数、6 笔 commit、tag、逐字节比对口径全对得上 | 363→298／311→19／345→161／394→37 |
| `../../04-执行/本轮/乙-报告.md`（243 行） | 仓／commit／tag 可核；65 件 sha256 只抽验未全算 | 5aeadce／f8a93f4／6024fbd 皆 commit |
| `../../04-执行/本轮/丙-报告.md`（335 行） | 清单最细（35 件变动逐件列）；RC 那格写错 | RC=0 与 8/9 PASS 矛盾 |
| `../../04-执行/本轮/乙-AB问题清单复核.md`（80 行） | 八项逐条带文件行号，可追；第 7 项结论两半 | 标题「已修／仍未修」 |
| `../../04-执行/本轮/dsh-everything-用法.md`（38 行） | 与盘上一致（BOM/GBK 兜底、dirs 布尔） | 无问题条目 |

## 6 复核段（女仆乙 yi-research 报告）

复核对象：`C:/Users/LANE/Desktop/文档合订-20261029/原件/01-大更新/_梳理-20261029/报告/yi-research-报告.md`（258 行，01:0x 落盘；我在 01:0x–01:1x 三步轮询等到）。
**一行总结**：抽查 7 条读数（覆盖它 §1.2 的 C3／C8／C10／C14／C20／C25／C27／C29 与 §0 的行数合计），**6 条一致、1 条不符**（baseline 套数：它写 9 套、实测 14 套）；报告整体**可信**，问题条目都有命令与文件行号，未发现编数或方向性误判。

| 条目 | 复跑结果 | 判定 |
| --- | --- | --- |
| §0-2／§1.1（22 件 1,778 行） | `wc -l 研究稿/*.md` → **738**；`补充/*.md` → **1,040**；合计 **1,778** | 一致（1,778）· **可信** |
| C25／P-yi-07（七档 bundles ＋ cordis.yml） | `node -e` 读七个 `package.json` 的 `dsh.profile.bundles.length` → acp 2／default 3／desktop **18**／headless 6／lane-tui **11**／rea 3／web 9；`wc -lc desktop/cordis.yml` → **1358 行 47,068 B** | 一致 · **可信**（顺带证到 v4 E01 与 补充/13 的 17／10／1,354 行／46,981B 已过期） |
| C8（固定件 12 条） | `fixed-checks.mjs --list` → 默认 9 行 ＋ 手动 3 行 ＝ **12** | 一致 · **可信** |
| C10（六仓钩子 sha16） | 逐仓 `git config core.hooksPath` → 设了的正好 **6 个**（DSH-Plugins／Lane-DSH-TUI／dev-standards／pc-registry／.astrbot plugins／Desktop AB侧文档）；六处 pre-commit 全 **d765803cf0eaadf9**、commit-msg 全 **5881031667b84860** | 一致（6 仓／2×6 文件）· **可信** |
| C14（镜像 19／19 ok） | `E:/Dev/Cache/dsh-scratch/ghp/mirror-result.json` 解析 → **rows 19、ok:true 19**、mtime **2026-10-28 23:17:19** | 一致 · **可信**（与我 §1(f) 的 19 裸仓＋6 组 HEAD 相同互证） |
| C27（AB侧文档件数） | `find AB侧文档 -type f -not -path "*/.git/*"` → **161**；`-name "*.md"` → **152** | 一致 · **可信** |
| C3（assemble／procedure／dispatch） | `wc -l` → assemble **678**、maid index **298**、sister index **497**、procedure **37**、toolface **161**、dispatch **200** | 一致 · **可信** |
| C29／P-yi-15／T-yi-08（sim 基线套数） | `ls astr-pulse/spec | grep baseline` → baseline-20261028 及 **b 到 n 共 13 个后缀**，合计 **14 套 × 2 件 ＝ 28 个文件**（它写「9 套（20261028、b…i）」） | **不符（14 ≠ 9）** · 该条**存疑**：P-yi-15「已覆写 8 次」应为 13 次，T-yi-08「多余 8 套」应为 13 套——方向对、量级少一半 |

**它漏掉或没成条的**
1. `补充/13` 与 v4 E02 的 `cordis.yml` 读数（1354 行／46,981B）对比实测 **1358 行／47,068B** 不符——它 §5 表里已经复到 1358／47,068，但只把它挂在 P-yi-07 的 bundle 漂移底下，没有单列一条「行数/字节也不符」。我这边按 §2 P-jia-plan 未收，留作它的补条建议。
2. 它 §6 复核段当时为空（表里写「轮询到 bing-standard 后补写」）——不是错，只是复核链尚未闭环，提醒它收工前必须填。
3. 其余我抽查的条目（K-01 镜像 19、K-02 12 条、P-yi-01 镜像方向判反）与我在 §2 P-jia-plan-11／§1(f) 的结论**互相独立地一致**，可作双证。

## 7 未核与风险

1. **误跑一次默认判据集**：本意跑 `fixed-checks.mjs --help`，该脚本没有 --help 分支，未知参数被当成「跑默认集」，于是 `shared:freshness` 被跑了一次（只读，输出 FAIL）。事后核 `git -C DSH-Plugins status --porcelain` 仍 0 行、`--ignored` 44 行，未改盘。此事本身成了 R-jia-plan-09 的反例来源，但按纪律本应避免，记账在此。
2. **8/9 PASS 的 RC**：没有第二次跑默认集（避免重复触 freshness），故「RC=1」是引 `甲-报告:113` 的原文＋逻辑推断（1 条 FAIL ⇒ rc≠0），不是我这次命令的回显。
3. **乙-报告 65 件 sha256 逐件比对没有全算**：只核了 commit／tag 存在与仓干净（status=0），未重算 65 个 sha256（要跑对方脚本 `ab-sha.mjs`，属对方证据链）。标「未核」。
4. **镜像 19/19 PASS 未跑现网脚本**：`ghp-mirror.py` 会写盘，禁跑；只做「19 个裸仓计数 ＋ 6 组 src/mirror HEAD 相同」的只读核对。另查得脚本已在 `docs/ghp/tools/`（v4 D03 说在 Cache，已过时）。fsck 未跑全量。
5. **盘点的 C:／D: 件数与字节没核**：那批数来自 Everything 索引口径，`find` 复现代价过高（C: 708,506 件／D: 109,295 件），只复了 E: 侧若干。**E:/Dev 全量 7,134 件／492,676 行没核**（385k 件／86.9GB，跑一次要数分钟，本轮不值当），卡在「代价」。
6. **v4 §3 表其余非行数读数没核**：sim 624ms、死链 791／13／74、`_check/_review/_work` 20 件／508KB、cordis.yml 1,354 行／46,981B、rules 11,418B 等，只读文未复跑（多数要跑脚本或解析）。cordis.yml 的 1,354 行也未单独核（属 T14 范围）。
7. **ghp 真源「13 段」没核**：`grep -c "^# "` → 21、`"^## "` → 117，「段」在 `gen-ghp.mjs` 里是另一套分组口径，未读脚本定义，故只核到行数 2,103。
8. **fixed-checks 里 postrestart 的「七条观测点」（--list 原文）与 v3／v4 写的「postrestart 8/8」口径不一致**：没核，卡在「要跑 postrestart 才知道，而这需要重启宿主」。
9. **附件/ 两张截图的下落没核**：目录不存在；回收站未查（要走 Shell API，本轮不动）。
10. **T14 为什么没报告没核**：只确认文件不存在 ＋ 占用表与 `../../04-执行/他组/README.md` 都登记了它；是「没派／没做／丢了」三者哪一种，要有他组当事人口径。
11. **任务书给的 4,812 行复现不了**：实测 58 件合计 4,754 行（`wc -l` 求和）。差 58 行未定位（可能含已删件或统计时点不同）；字节数 457,731 与任务书完全一致，故认定件数与体积口径相同、行数口径有微差。
