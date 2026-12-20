# 13 配置与 profile 深化（切面：生成时机／顺序、档位漂移、并发写、重启闸）
> 本件为 2026-10-28 快照；读数以合订根 README 与 05-梳理-20261029（尤其 07-事实表与口径）为准，本件正文不改。

> 只读实测，未改任何仓与配置。数字均本轮命令所得（每条读数后注明命令或文件+行号）。切片定位：补 T14 与 08 号文**没写的几段**，不重复它们。

## ① 范围缺口（7 条，逐条给读数）

| # | 缺口 | 本轮实测读数 | 不补会怎样 |
| --- | --- | --- | --- |
| G1 | 生成顺序没写：谁先跑、跑漏怎么发现 | 依赖链应是 `pnpm install`（deps 落地）→ bundles ⊆ deps∪内置 → patch 合规 → 注册表。今天七档「本地 bundle 未入 deps」**全 0**，但没有任何命令在守它（node 遍历七档 `package.json` 比对） | 错序跑（先写注册表后装 deps）会写出「注册表说装了、node_modules 没有」的假绿，开机才炸，且炸在启动日志里最难查 |
| G2 | `desktop/cordis.yml` 是**第三份手写面**，七档不齐 | desktop 该文件 **1354 行 / 46,981B / mtime 2026-10-28T04:08**；其余六档 **5 行模板**（首行 `[]`，注释写 Edit cordis.patch.yml, not this file）。loader 文档原文：树是「bundle patches 依序铺在**空 entry list** 上」（`profiles/node_modules/@deepseek-ai/dsh-app-boot/lib/index.js:495`） | 两种可能都紧：若被当基准读 ⇒ bundles 对 desktop 不是真源；若被忽略 ⇒ 一份最像真源的 47KB 死文件，下一个人改它、改完不生效 |
| G3 | 七档差异「哪些有意」没落纸 | bundles 实测（`dsh.profile.bundles` 计数）：desktop **17**、lane-tui **10**（工作树；HEAD 版 9）、web **9**、headless 6、rea 3、acp 2、default 3；`cordis.patch.yml` 行数：desktop 90、lane-tui 109、rea 17，其余 4–5 行 | 看到 web 比 desktop 少 8 个 bundle，无从判断是「远程档免执行面」还是「漏装」，下次必被顺手补齐 |
| G4 | 并发写：配置被两人改没人知道 | 此刻 `~/.dsh/profiles` 工作树 1 项脏：`M lane-tui/package.json`——diff 给 deps 与 bundles 各加 `liang-mode-dsh`，**并删掉文件尾换行**（git 标 No newline at end of file） | 生成器按工作树重写＝替她格式化未提交改动；按 HEAD 生成＝漏掉她这条，注册表与实际不符 |
| G5 | 注册表**从工作树生成**，抄了谁的未提交改动没人知道 | `_registry/注册表.json` 的 `profiles[lane-tui].bundles` 已是 **10 项且含 `liang-mode-dsh`**，git HEAD 版只有 9 项；`generatedAt` = **2026-10-28T04:35:47Z** | 她一提交或一回退，注册表与盘上就对不上而**没有判据会红**；「生成物不可手改」还在，但「生成自哪个状态」没人定义 |
| G6 | 「改配置要重启」没有机器闸 | 七档配置只在进程启动时装载（当前 GUI 进程命令行含 `profiles/desktop`）；v2 只把验证挪到 P1，没写怎么发现「没重启」 | 改完自测「看着好了」，实际旧树继续跑；`_registry` 假记录存活一整天是同类先例 |
| G7 | 「bundles 真源」被 patch 的 `disabled`/`insert` 绕过，而计数没人记 | 档级 patch 实测：desktop **4 条 disabled ＋1 条 insert**（`dsh-ops-ptc=false`、`dsh-ops-background=false`、`optional-terminal-bash=false`、`bash-sandbox=true`；insert＝`dsh-inbox`）；lane-tui **3 条 disabled**（`hmr=true`、`dsh-ops-ptc=false`、`bash-sandbox=true`）；rea **1 条 insert**（mcp-client）；web／headless／acp／default 全 0 | 「装了什么」≠「跑了什么」：bundles 说装了 `dsh-ops`，patch 能把它的子插件关掉。只把 bundles 当真源 ⇒ 有效集合仍由两处合成，判据只能验一半 |

**读数来源**（本轮命令，可复跑）：

- 档位计数与 patch 行数：node 读七档 `~/.dsh/profiles/<档>/package.json` 的 `dsh.profile.bundles`／`dependencies`，`cordis.patch.yml` 按行计数并解析 `- id:` 后的 `disabled:` 与 `- insert:`。
- 脏项：`git -C ~/.dsh/profiles status --short`（1 行）＋`git diff -- lane-tui/package.json`。
- 注册表：读 `E:/Dev/DSH-Plugins/_registry/注册表.json`；`profiles` 8 项（含 `.git`，过滤后 7 真档）。
- desktop 形态：`stat` 46,981B／1354 行；其余六档 `cordis.yml` 各 5 行。
- 有效集合：解析各档 `cordis.patch.yml` 的 `- id:` 段内的 `disabled:` 与 `- insert:`，得 desktop 4+1、lane-tui 3+0、rea 0+1、其余 0。

## ② 判据加深（五条，都能变异打红）

1. **幂等判据**：`profile-gen --check` 连跑两次，第二次 `git diff --exit-code` 必须 0。打红＝手改注册表任一 bundle 名 ⇒ 非 0 并指名该档该条。
2. **⊆ 判据**：每档 `bundles` 里每个非 `@deepseek-ai/*` 项必须在同档 `dependencies`。打红＝往 web 的 bundles 塞不存在的 `dsh-ghost` ⇒ 拒跑。
3. **生成基准判据**：注册表只从 HEAD 生成（或生成时把脏项写进 `dirtyAt`）。打红＝保留当前 lane-tui 脏项生成 ⇒ 注册表必须仍 9 项；变 10 即红。
4. **有效集合判据**：每档记三元组 `bundles`／`disables`／`inserts`，把「有效插件集合」算出来存档。打红＝在 desktop patch 里把 `bash-sandbox=true` 改成 false ⇒ 有效集合必须多一项；判据不红即漏项。
5. **重启指纹判据**：七档 `package.json`＋`cordis.patch.yml` 的 sha16 合成指纹写 `~/.dsh/state/profile-fingerprint.json`，每次启动比对。打红双向：改一个 bundle 不重启 ⇒ 启动日志出现「配置已变，本进程仍为旧树」；指纹改回旧值 ⇒ 告警必须消失。

## ③ 新增提案（表格）

| 编号 | 落点（绝对路径） | 为什么现在不做会出事 | 验收判据（含打红） | 风险与回退 |
| --- | --- | --- | --- | --- |
| **S-配置-01** 一条幂等生成器 | `E:/Dev/DSH-Plugins/_shared/core/profile-gen.mjs`（并在 `fixed-checks.mjs` 挂 `shared:profile-gen`） | bundles／patch／注册表三处靠人同步；今天七档恰一致是运气不是机制（G1） | `--check`：①七档 ⊆ 违例 0 ②注册表 7 项与盘上一一对应 ③连跑两次 diff=0。打红＝手改注册表一项 ⇒ 非 0 | 只读盘→比对→写注册表一处，**不写 bundles**；回退＝删脚本还原注册表 |
| **S-配置-02** `cordis.yml` 定性并统一 | 七档 `~/.dsh/profiles/<档>/cordis.yml` | desktop 那份 1354 行会继续被误认成真源（G2）；不处置＝「bundles 真源」只写在纸上 | 七档统一 5 行 `[]` 模板，或统一带 `# generated: do not edit` 头且与 bundles 组合逐条相等。打红＝往 desktop 版插一条假 entry ⇒ 必红 | 若它真被 loader 读，清空会丢 desktop 加载项 ⇒ 与重启窗口合并，先启动验证再动 |
| **S-配置-03** 重启指纹闸 | `~/.dsh/state/profile-fingerprint.json`＋自检脚本（不改宿主代码） | 改完不重启＝旧树跑且看不出来（G6） | 见 §② 判据 5 的双向打红 | 每次改都告警会疲劳；收敛为「只在 ≥1 条 bundle 变化时告警」 |
| **S-配置-04** 并发写闸 | `~/.dsh/profiles`（git）＋生成器前置检查 | 今天就有别人未提交改动（G4），生成器一跑就替她格式化 | 开头 `git status --porcelain` 非空 ⇒ 拒跑并列文件。打红＝保留当前脏项直接跑 ⇒ 非 0 且指名 `lane-tui/package.json` | 会挡紧急修复：留 `--force --reason=` 出口，force 一次写一行台账 |
| **S-配置-05** 档位差异＋有效集合入注册表 | `E:/Dev/DSH-Plugins/_registry/注册表.json` 的 `profiles[*]`＋`docs/ghp/` 一页 | 差异无理由 ⇒ 下次被顺手补齐（G3）；有效集合不记 ⇒ disabled 永远查不到（G7） | 每档记有序 `bundles`＋`disables`＋`inserts`＋每条一个 `why`；`why` 缺失或数不对即红；`disabled` 生效项与 patch 逐条相等。打红＝删任一 `why`／改一条 `disabled` 不重生成 | `why` 只许一句话、只由人写；生成器只校验在不在，不生成 |

**已覆盖、建议加深到 X（不重复提案）**：

- 08 号文 G1–G8（bundles 真源、patch 降覆盖层、`insert:` 禁令、`.git` 混入 profiles）——加深到：全挂进 `profile-gen --check` 同一份清单，一次跑完。
- v2 T14「验证需重启（挪 P1）」——加深到：重启前先落指纹（S-配置-03），否则 P1 的「bundles 生效核」没有对照物。
- v2 §2 单一真源清单——加深到：补一行 `profile bundles = <档>/package.json#dsh.profile.bundles`，与现有五条并列。
- 分工边界：08 号文负责「口径与禁令」，本切片负责「时机、顺序、闸与档位清单」；重叠处（`insert:` 禁令）以 08 为准，落地判据一律走本切片的 `--check`。

## ④ 风险

1. **生成器自己变成第六个真源**：只许读 bundles、只写注册表一处（S-配置-01 限死），否则它悄悄取代人手改。
2. **desktop 是 Electron 独占**：S-配置-02 必须重启桌面端，会打断当前会话 ⇒ 与 P1 窗口合并，一次重启核两件事。
3. **并发写闸会挡人**：档级并发是常态；`--force` 必须留且留台账，否则会被绕过成默认。
4. **指纹告警疲劳**：改一次告警一次容易进「点掉不看」循环；S-配置-03 已给收敛选项。
5. **注册表口径切换有阵痛**：改「只从 HEAD 生成」后，今天这份含未提交改动的注册表会先红一次；要么先提交 lane-tui 那笔，要么接受一次红并记录原因。
6. **有效集合会随插件内部变化漂移**：`dsh-ops` 的子插件名（`dsh-ops/ptc` 等）来自包内 patch，不改本仓也会变；判据只能比「本档 patch 的 disable/insert」，不能比包内部件名。
8. **判据依赖 pnpm 窗口**：`profile-gen --check` 要读 deps 落地结果，`pnpm install` 未跑或锁文件与 deps 不一致时它会先红；这属于 P1 安装窗口的已知噪音，需在窗口内跑一次而不是当成缺陷。
7. **未验**：desktop/cordis.yml 到底被不被 loader 当基准读，本轮只拿到 loader 文档串与文件形态证据，**没有实机启动对照**——必须在重启窗口内做，不能靠读码断言。
—— 以上读数采集于 2026-10-28 16:05（北京时间），采集过程未做任何写操作。
