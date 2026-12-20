# 落实核对④ · AB 次要件 astr-memory ＋ astr-tools（20261028）

> 核对人：女仆（检查B）｜只读核对，未改任何代码与别人的文档｜未 commit
> 现盘：C:\Users\LANE\.astrbot\data\plugins\astr-memory（1.1.1，7 个 py）／astr-tools（2.1.1，7 个 py）
> 文档依据：01-设计文档/02-记忆系统.md、05-验证/改动记录-20261027.md §十二、待办-已记未做.md（C/D 组与已办表）、04-交接/接手卡.md、00-现状-全景.md

## 0. 结论与完善度总表

一句话：**这两件的「机制类」声称基本都真落地了（30 条），问题全在「文档口径落后于代码」和「当时读数被当成现盘」——没有一条判成「代码里找不到」。**

| 项 | 数 | 占比 |
| --- | --- | --- |
| 被核对声称条目 N | **41** | 100% |
| 落实 a | **30** | 73.2% |
| 半落实 b（有实现，口径/范围/数字与文档不符） | **6** | 14.6% |
| 未落实 c（代码里找不到） | **0** | 0% |
| 无法核验 d（缺原始数据／需运行时／判据脚本失效） | **5** | 12.2% |

> 计数口径：§1 两张表共 35 行声称（M 24＋T 11），再加 §3 的 B5（三处「注入 2–5 条」口径，不在表里单列）与 §4 的 D1–D5，合计 41。

三条最该补的（详见 §2）：
1. **判据脚本对现盘失效**：K-gate-check.py 直接 load astr-tools/main.py，拆模块后报 ImportError ⇒ 那 17 条「PASS」现在**无法复跑**（不是我这次改坏的，是 10-27 拆模块后没跟着改）。
2. **文档把「注入 2–5 条、无按组配额」当现状**（改动记录:124／待办:67／全景:96），实测代码已是 2 条且有组配额 —— 三处口径要一起改。
3. **memory.md 存量内容没按新规范重写**：KNOW_PROMPT 要求一条 40–80 字，存量 69 条里只有 16 条落在区间（52 条不足 40 字）；近况组还有 1 条没〔日期〕前缀（改动记录:119 说「只留带日期实况」）。

## 1. 逐条核对表

判据列给「命令／读数」，全表命令见 §6。

### 1.1 astr-memory

| # | 文档位置 | 声称（一句） | 现盘落点 | 判据与读数 | 判定 |
| --- | --- | --- | --- | --- | --- |
| M1 | 02-记忆系统:21-31 | 九个分类，上限 512（合并计）／她自己 256／我们 计入 512／总 768 | memory_const.py:42-45 | AST 读 SECTIONS 长度＝9；CAP_ADULT 512／CAP_SELF 256／MAX_ENTRIES 768 | 落实 |
| M2 | 02-记忆系统:33 | 总上限 768，满了不写新的 | memory_store.py:196-197、memory_extract.py:82-84 | grep MAX_ENTRIES：两处早退都在写前 | 落实 |
| M3 | 02-记忆系统:39 | 本轮对话不足 200 字不抽 | memory_const.py:49、memory_store.py:185 | MIN_BLOB = 200；闸在抽取入口第一行 | 落实 |
| M4 | 02-记忆系统:40 | 命中亲密场景词一律不进 | memory_const.py:52、memory_store.py:187 | _SCENE_RE 11 个词；早退文案「亲密场景不入长期记忆」 | 落实 |
| M5 | 02-记忆系统:42 | 单次最多 3 条 | memory_const.py:48、memory_extract.py:85 | MAX_NEW_PER_RUN = 3；facts[:3] | 落实 |
| M6 | 02-记忆系统:43 | 每日最多 20 条 | memory_const.py:47、memory_store.py:192-195 | DAILY_CAP = 20，超了打 info 日志 | 落实 |
| M7 | 02-记忆系统:44 | 判重：同条／互相包含／相似度 ≥0.85 不写；已知 40 条喂模型 | memory_select.py:35-43、memory_extract.py:47 | _similar 三条路＋ratio ≥0.85；known[-40:] | 落实 |
| M8 | 02-记忆系统:45 | 同主题新条覆盖旧条；否定改口顶掉旧的 | memory_store.py:327-352 | _put：否定词＋二字词交集 → 覆盖；_topic_key 相同 → 覆盖 | 落实 |
| M9 | 02-记忆系统:49 | 每轮注入最多 2 条 | memory_const.py:13 | MAX_INJECT = 2（与文档一致，与「2–5 条」那三处不一致，见 B5） | 落实 |
| M10 | 02-记忆系统:57 | 注入有分组配额（同组最多 1 条）；没命中给「大人」「偏好」各 1 条兜底 | memory_select.py:68-71、84-90 | used_groups 去重；兜底 prof＝大人[:1]+偏好[:1] | 落实 |
| M11 | 02-记忆系统:13-15 | 三通道标记 [大人]／[她]／[我们] | memory_const.py:19-40（KNOW_PROMPT 九组）、memory_extract.py:94-107 | 现盘按九组打标；她／她自己 归「她自己」，旧标签兼容 | **半落实**（文档未跟改，见 B1） |
| M12 | 02-记忆系统:23-31 | 她自己 256／我们 计入 512（分通道） | memory_extract.py:114-118 | self_cap 分支按 CAP_SELF／CAP_ADULT 判 | 落实 |
| M13 | 改动记录:118 | memory.md 69 条／6,905 B | astr-memory/data/memory.md | 实测 69 条（9 组：大人19／她自己17／我们4／偏好12／近况3／事务3／世界书4／日常4／事实3）、6,905 B、99 CR（CRLF） | 落实 |
| M14 | 改动记录:118 | astr-memory 现盘 e210c39b153e3d4f／754 行／33,649 B | astr-memory/*.py | 现盘 7 文件共 1,103 行（main 127／const 62／store 439／select 167／extract 126／abshared 86／pluginlog 96），sha16 各不相同 | **半落实**（B2：当时读数写成「现盘」） |
| M15 | 改动记录:119 | 日常组砍到 7 条；近况组只留带〔日期〕实况 | memory.md:88-93、69-73 | 日常实测 4 条；近况 3 条，其中「状态调两回都回『平常』…」无〔日期〕 | **半落实**（B3） |
| M16 | 改动记录:120 | KNOW_PROMPT 九组＋一条 40–80 字＋新增【合并】【人称】 | memory_const.py:19-40 | 九组逐条在；【写法】40 到 80 字；【合并】【人称】各一段 | 落实 |
| M17 | 改动记录:121 | 写库截断 [:60]→[:120] | memory_extract.py:86 | f[:120] | 落实 |
| M18 | 改动记录:121 | 回包 max_tokens 300→500 | —— | 现盘 _gen_facts 不再传 max_tokens（memory_extract.py:39-49 注释：改走 provider 配置，task-23） | **半落实**（B4） |
| M19 | 改动记录:121 | SEED 与新文件表头补九组、人称、写法说明 | memory_store.py:59-83 | SEED 含九组空标题＋写法/人称/例句三行 | 落实（存量 memory.md 表头仍是旧 1 行，SEED 只对新建生效） |
| M20 | 改动记录:119 | 人称统一，全文「他」=0 | memory.md | 他（非其他）＝0，控制组「她」＝13 | 落实 |
| M21 | 改动记录:121 | 认不出的标签先剥再交 _route() 兜底 | memory_extract.py:95-111 | 不认标签 → f = body_txt，再 group = _route(f) | 落实 |
| M22 | 接手卡:14 | 线上 69 条／6,905 B、上限 768、九分类、敏感字段过滤 | memory.md＋memory_const:42-45、54-55 | 69/6905/768/9 类 全对；_SENSITIVE_RE 覆盖手机/证件/门牌/密钥 | 落实 |
| M23 | 全景:24 | astr-memory 1.1.1；main 127；62／439／167／126；1017；含外发遮蔽 | metadata.yaml:5；各 py；memory_extract.py:24-37 | 版本 1.1.1 ✓；127 ✓；四模块行数全对；127+62+439+167+126+96=1017 ✓（不含 abshared 86）；_scrub_upstream 上行脱敏 ✓ | 落实 |
| M24 | 02-记忆系统:59-66 | /mem 四条命令（总数/各分类、列组、add、del） | memory_store.py:383-438 | 总数＋逐组计数＋add/del 全在 | 落实 |

### 1.2 astr-tools

| # | 文档位置 | 声称（一句） | 现盘落点 | 判据与读数 | 判定 |
| --- | --- | --- | --- | --- | --- |
| T1 | 全景:44、接手卡:113 | S8 发群前过私域词表（称呼/身体/数值） | tools_napcat.py:286-296、tools_const.py:112/120-128/130-133 | 只在群目标时判；_private_hits 三类词表齐；拒发＋warn(rule=S8) | 落实 |
| T2 | 全景:44、待办:59 | S10 发图限目录（E:\Dev\AI\作品） | tools_napcat.py:297-305、tools_gates.py:176-192、tools_const.py:100 | 非本地/含 ..／abspath 不在作品目录下 → 拒；目录本身也拒 | 落实 |
| T3 | 全景:44、接手卡:113 | S11 撤回：同会话＋2 分钟窗口＋默认 dry-run | tools_napcat.py:115-133、164-181、218-223 | 跨群直接拒；win=min(118s, 配置分钟)；confirm 前只回清单 | 落实 |
| T4 | 待办:89、全景:50 | delete_msg 放行但走 S11' 三判据（自己发的／窗口内／本会话） | tools_const.py:82、tools_napcat.py:310-339 | 白名单含 delete_msg；get_msg→sender==BOT_ID→age≤118→会话匹配，三条全过才落手 | 落实 |
| T5 | 全景:44、待办:60 | S12 非私聊裁掉 future_task | tools_napcat.py:79-93 | _is_private 为假时 tools.remove_tool("future_task")；私聊则记 umo | 落实（执行侧二次校验＝自认未做，见 D5） |
| T6 | 全景:50 | S8 去「您」 | tools_const.py:112 | PRIVATE_ADDR = ("大人",)；全文件「您」仅注释里 1 处 | 落实（控制组：K 件仍写「您」＝历史件） |
| T7 | 全景:50 | 转发体递归取值（_texts_in 递归扫字符串值） | tools_gates.py:101-130 | 递归 str/list/dict，按值筛不按键名 | 落实 |
| T8 | 全景:50 | onebot 白名单默认拒，25 条通过 | tools_const.py:68-83 | AST 数 OB_ALLOW 元素＝**25** | 落实 |
| T9 | 全景:25 | astr-tools 2.1.1；main 142；135／200／357／255；1185 | metadata.yaml:5；各 py | 版本 2.1.1 ✓；行数 142/135/200/357/255 全对；+pluginlog 96＝1185 ✓ | 落实 |
| T10 | 全景:44 | 四道闸 17 条判据全 PASS，含 3 条关闸对照组 | scratch K-输出硬闸-20261027.md:45-65 | 存档 17 行 [PASS]（S8 5／S10 4／S11 5／S12 3），对照组 S8-d／S11-e／S12-c ＝3 | 落实（但**脚本对现盘失效**，见 D1） |
| T11 | 全景:54 | tools 四工具说明 1924→469 字/轮 | astr-tools/main.py 四个工具 docstring | 实测 120（web_search）＋109（web_fetch）＋287（recall_messages）＋120（onebot_action）＝**636 字** | **半落实**（B6：与 469 差 167） |

## 2. 未落实清单

**本轮判成「未落实」的：0 条。** 每一条声称的机制都在现盘找到对应实现（落点见 §1），没有一条是「文档说改了、代码里没有」。

但有三条「最该补」的坑（不属未落实，属可复现性与口径）：

1. **判据脚本失效，17 条 PASS 不可复跑**（影响最大：等于这四道闸现在没有可跑的回归）
   - 证据：py K-gate-check.py → ImportError: attempted relative import with no known parent package（K-gate-check.py:66 直接 exec astr-tools/main.py，而 main.py 拆模块后 import 全是相对导入）。
   - 补完动作：脚本改成按包加载（把插件目录当 atools 包，spec 里给 submodule_search_locations），或在断言里只 stub 后被 import 的两个模块；改完重跑，读数贴回 K 件。
2. **「注入 2–5 条、无按组配额」三处口径**（改动记录:124、待办:67、全景:96）与现盘相反：MAX_INJECT=2 且 memory_select.py:68-71 有组配额。
   - 补完动作：三处一起改成「注入 ≤2 条、同组 ≤1 条，600 秒窗口内复用」，并注明 V4 已部分解决。
3. **memory.md 存量不合新规范**：40–80 字只占 16／69（52 条 <40 字，1 条 82 字）；近况组 1 条缺〔日期〕。
   - 补完动作：一次性重写存量（不改代码），用 KNOW_PROMPT 的写法每题一句 40–80 字；近况那条补〔MM-DD〕或移「事实」。

## 3. 半落实与偏差（6 条，逐条写差在哪）

| 编号 | 文档 | 文档说 | 现盘实际 | 差在哪 | 是代码有意改的吗 |
| --- | --- | --- | --- | --- | --- |
| B1 | 02-记忆系统:13-15＋接手卡:14 | 三通道（大人/她/我们）／「三通道抽取」 | KNOW_PROMPT 九组，写库按九组落、她 与 她自己 归「她自己」 | 文档停在 10-26 的三通道；代码 10-27 改成九组 | 是：改动记录:120 明确「三组 → 九组」，是文档没跟 |
| B2 | 改动记录:118 | 「现盘」e210c39b／754 行／33,649 B | 7 文件 1,103 行，各 sha16 均不同 | 把「16:41 当时读数」冠以「现盘」；拆模块后必然不符 | 是：拆模块（10-27）在后，文档未刷新 |
| B3 | 改动记录:119 | 日常组砍到 7 条；近况只留带〔日期〕实况 | 日常 4 条；近况 3 条里 1 条无日期（memory.md:73） | 条数 7→4（后来又合并了）；口径未执行到底 | 部分：合并是有意，近况那条属漏网 |
| B4 | 改动记录:121 | max_tokens 300→500 | 现盘不传 max_tokens，由 provider 配置决定 | 10-27 task-23 把抽取改走框架 provider，采样参数整套删掉 | 是：memory_extract.py:44 注释写明「不再由本插件指定」 |
| B5 | 改动记录:124／待办:67／全景:96 | 注入仍按关键词取 2–5 条、无按组配额 | MAX_INJECT=2；memory_select.py:68-71 有组配额 | 代码比文档更严（2 条＋配额），文档三处未更新 | 是：配额与 600 秒窗口是后加的 |
| B6 | 全景:54 | 四工具说明 469 字/轮 | 实测 636 字（main.py 四工具 docstring 之和） | 差 167 字；可能后续又加过说明，或统计口径不同（是否含空白/标点） | 无法判定：没有当时的统计口径留痕（见 D3） |

## 4. 无法核验（5 条）

| 编号 | 声称 | 为什么核不了 | 想核需要什么 |
| --- | --- | --- | --- |
| D1 | 全景:44／待办:89「17 条判据全 PASS」 | 判据脚本 K-gate-check.py 对现盘报 ImportError（拆模块后未改），只能读到存档 K-gate-out.txt 的 17 行 PASS | 修好脚本重跑一次（见 §2-1） |
| D2 | 全景:29「S6 未过：pulse 62 处、tools 21 处 except 缺留痕」 | 计数口径依赖注释：我用 AST 数（注释里的「可吞」看不见）得 tools 19／memory 6／pulse 61／core 15；人工看 memory 那 6 处全是带「# 可吞」说明的 FileNotFoundError | 判据要双通道：handler 内有 exc/warn 调用 **或** 同 handler 带「可吞」注释，才算已留痕 |
| D3 | 全景:50「27+26 条判据全绿、4 条变异全红」 | 没找到这两个脚本，也没找到「4 条变异」的清单 | 脚本路径＋变异清单 |
| D4 | 搜索抓取的超时与截断（任务点名，但文档未给数字） | 代码有实现：HTTP_TIMEOUT 25 秒、OUT_MAX 7000、fetch 默认 4000／上限 20000、query ≤128、url ≤8192；**文档侧一句数字都没有**，无从对照 | 要么文档补上这四个数，要么这条不算声称 |
| D5 | 待办:60「S12 未上真机验」 | 需要真机群会话才触发裁工具 | 一次真机群聊请求（日志里有 [astr-gate] S12 行） |

## 5. 我核过、但怀疑不成立（4 条）

1. **怀疑「注入 2 条」只是文档说、代码没改** → 不成立：memory_const.py:13 MAX_INJECT = 2，且 memory_select.py:82 用它 break。
2. **怀疑「分组配额」是文档吹的**（改动记录明说「无按组配额」）→ 不成立：memory_select.py:68-71 有 used_groups 去重，只是文档落后。
3. **怀疑 S8 还挡「您」（照 10-27 的 K 件）** → 不成立：tools_const.py:112 只剩「大人」；全文件「您」只有 1 处且是注释（控制组：K 件正文里「您」照样在，说明检索有效，是历史件没回改）。
4. **怀疑 S12 只写在注释里没真裁** → 不成立：tools_napcat.py:91-93 真调 tools.remove_tool("future_task")，并有 no_toolset 留痕分支。
5. **怀疑外发遮蔽（外发前脱敏）只在上行文本里** → 部分不成立：_scrub_upstream 在拼 blob 前打（memory_extract.py:46），先脱敏再截断 6000，顺序对。

## 6. 复现命令（全部只读）

    # a. 行数/版本
    cd C:\Users\LANE\.astrbot\data\plugins && wc -l astr-memory/*.py astr-tools/*.py
    grep -n version astr-memory/metadata.yaml astr-tools/metadata.yaml

    # b. 常量
    grep -n "MAX_INJECT\|MAX_CHARS\|DAILY_CAP\|MAX_NEW_PER_RUN\|MIN_BLOB\|SECTIONS\|MAX_ENTRIES\|CAP_SELF\|CAP_ADULT\|JINKUANG_TTL" astr-memory/memory_const.py
    grep -n "HTTP_TIMEOUT\|OUT_MAX\|CHARS_\|NUM_\|WINDOW_SEC\|DEL_TIMEOUT\|DEL_BUDGET\|HIST_COUNT\|BATCH\|ARTWORKS_ROOT\|PRIVATE_ADDR" astr-tools/tools_const.py

    # c. memory.md 条目/字节/组/条长（node，逐字节 UTF-8）
    node E:\Dev\Cache\dsh-scratch\plug-check\scan-memmd.mjs

    # d. OB_ALLOW 条数 + 四工具说明字数（python AST）
    python E:\Dev\Cache\dsh-scratch\plug-check\count-tools.py

    # e. 裸 except 计数（AST 口径，注释不计）
    python E:\Dev\Cache\dsh-scratch\plug-check\count-bare-except.py

    # f. 结构自检重跑（现盘 FAILS 0，但只覆盖 S1/S4/S8）
    python E:\Dev\Cache\dsh-scratch\check-structure.py

    # g. 四闸判据重跑（现盘报 ImportError，见 D1）
    python E:\Dev\Cache\dsh-scratch\K-gate-check.py

读数备查：memory.md 69 条／6,905 B／9 组／CRLF 99 行；条长 11–82（均 32.5），40–80 内 16 条；他 0／她 13。astr-tools OB_ALLOW 25 条；四工具 docstring 636 字；AST 裸 except tools 19／memory 6／pulse 61／core 15。check-structure.py 重跑 FAILS 0。

—— 报告完（20261028）。§1–§8 只读核对；§9 为 task-20 落实轮（只改自己块的两件）。
## 9. 落实记录（task-20：动作部件每变体补第二句，144 句）

> 作用域：只改 astr-pulse/pulse_const.py（归我独占）与 05-验证/设计-动作部件.md。未碰 pulse 其余件（pulse_compose.py 与新建的 pulse_pools_ext.py 属①）。未 commit。

### 9.1 判据先行（改前红 → 改后绿）

判据脚本：E:/Dev/Cache/dsh-scratch/plug-check/check-parts-144.py（一次性，可删）。判据六条：每类 16 条／合计 144／去重 144／句长 3–8 字／禁词 0／与常量表其它字面量不重句。

| 轮次 | 读数 |
| --- | --- |
| **改前**（未动代码） | 每类仅 **8** 条、合计 **72** 条、去重 72；**FAIL 10**，EXIT=1（9 条「只有 8 条（应 16）」＋「合计 72（应 144）」） |
| **改后** | 每类 **16** 条（9 类全 16）、合计 **144**、去重 **144**、长度 3–7 字、禁词 0、与其它字面量重句 0（对照组：字面量总数 1,212，说明检索有效）；**FAIL 0**，EXIT=0 |
| 编译 | py -3 -m compileall -q astr-pulse/pulse_const.py → **COMPILE_OK** |

### 9.2 条目处置

| # | 条目 | 处置 | 改前值 → 改后值 |
| --- | --- | --- | --- |
| 1 | B1「每变体 2 例句，总 144」 | **已落实**：ACTION_PARTS 5 类、MODIFIER_PARTS 4 类，每类由 8 条扩为 16 条（第 2i-1 与 2i 条同变体，成对相邻） | 每类 8 → **16**；合计 72 → **144** |
| 2 | 新句写法 | 短句、与第一句同色语义（动作＋落点），中文标点 | 例：手放上去／**手落在肩上**；扣着袖口／**手指扣着**；肩膀挨上来／**肩头靠过来**；眼睛弯了一下／**眼里带了笑**；气息抖了一下／**气息乱了一下**；门帘动了／**帘子晃了一下** |
| 3 | 全库不重复 | 断言 144/144 去重；再与 pulse_const 内全部字符串字面量（1,212 条）逐条比 | 重复 0、与其它字面量重句 **0** |
| 4 | 禁词 | 对照 FULL_SET_BAN 与 BANNED_PHRASES（没X） | 命中 **0** |
| 5 | 消费方兼容 | 不改结构（仍是「类→扁平字符串元组」），只加条；pulse_text._part_of 子串探测与 pulse_compose 提示拼接都不用改 | 消费方代码 0 改动 |
| 6 | 设计件同步 | 头行状态改「**已落地**」＋新增 **§6.1 实施状态与句数口径**：代码 144 条短语 vs 本文 144 条整句，各自计数、不互为镜像 | md 196 → **218** 行 |
| 7 | 为什么不用整句 | _part_of 用 w in 文本 做子串探测，整句永远命中不了 ⇒ PART_GAP_N 反重复会失灵；故代码留短语、整句仍只作写作素材 | 写进代码注释与 §6.1 |

### 9.3 锚

| 文件 | 改前 | 改后 | 行尾 |
| --- | --- | --- | --- |
| astr-pulse/pulse_const.py | 1,371 行（sha 未取，见 9.4-2） | **1,439 行**／sha16 33d26ce555b523e0／74,802 B | LF，BOM=n，CR=0 |
| 05-验证/设计-动作部件.md | 196 行 | **218 行**／sha16 0974a7c6b80305e6／17,267 B | LF，BOM=n，CR=0 |

> 改前 sha 未取；改前体量可按 git diff --stat astr-pulse/pulse_const.py 复核（净 +68 行：两类表各 +34 行 + 注释 4 行）。

### 9.4 未验项与我的错

1. **未验**：插件未重启，现盘改动要等 AB 重启才生效（坑表：写插件文件即触发 hot-reload watcher 崩，热载不生效）。生效后的实际效果（提示里部件变多、PART_GAP_N 去重更细）未在真机观察。
2. **我的错**：这轮忘了先取「改前锚」就动手改盘，改后给不出改前 sha16。真因：判据脚本已能跑红（FAIL 10）就以为「红读数＝锚」，但红的只是内容计数、不含文件指纹。改法：先把 sha/行数记下来再动手；本轮补了行数（1,371→1,439，可由 git diff 复核），sha 补不了。
3. 未改：设计件 §二／§三 表格里的 144 条整句一字未动（不在本轮范围，且它们与代码短语是两套口径）。

—— §9 完（20261028）。

