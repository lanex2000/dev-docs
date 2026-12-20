# 03 · Projects 五仓
> 本件为 2026-10-28 快照；读数以合订根 README 与 05-梳理-20261029（尤其 07-事实表与口径）为准，本件正文不改。

> 2026-10-28 · 女仆长 铮·铁灰 ｜ 只读；扫描根 `E:/Dev/Projects`、深度=不限、排除 `node_modules`／`.git`；数字全为本机现跑。
> 深度参照 `maid-inventory`：读到里面 ＋ 给定处置（六选一）＋ 判据能红。

## ① 三行结论

1. **五个真仓里只有一个还活着**：`Lane-DSH-TUI`（196 MB／1512 件／5 提交，今天 12:03 还在动）；`dev-standards`、`pc-registry` 是它的配套（模板／注册表），**三个都脏**；`PSE` 自 10-19 基线后零提交、`stop-that-shit` 是上游 clone（1 提交，10-15）。
2. **三个脏仓都不是垃圾，全是「做完没提交」**：dev-standards 是 10-27 抓到的 `sha12` 折叠 bug 修复（+10/−1）；TUI 是 `cost.ts` 抽成 `@lane/dsh-cost` 共享包（−179 行）＋钩子与文档微调；pc-registry 是 `dump.mjs` 扩写 88 行＋`registry.yaml` 加 16 行。
3. **最危险的一处不是脏，是「没版本控制」**：抽出来的 `Projects/Lane-DSH-Cost`（4 件 `index.js`／`index.d.ts`／`package.json`／`test/`）**不是 git 仓**，而 TUI 源码已经 `export * from '@lane/dsh-cost'` —— 一份被两处依赖的包没有历史。

## ② 现状读数表

| 仓 | 性质 | 提交 | 最后提交 | 件／字节 | 脏 | hooks | remote |
|---|---|---|---|---|---|---|---|
| `Lane-DSH-TUI` | **app**（`@deepseek-harness-tui/dsh-tui` v1.0.0，DeepSeek Harness 的终端门面；src/ng 源＋lib/types 产物） | 5 | 2026-10-28 12:03 | **1512 件／196 075 049 B** | **8** | `.githooks` | 0 |
| `dev-standards` | **模板／标准仓**（无 package.json；`templates/`＋`extras/`＋`修改体系.md`） | 5 | 2026-10-28 12:02 | 11 件／27 022 B | **1** | `templates/.githooks` | 0 |
| `pc-registry` | **注册表仓**（无 package.json；`registry.yaml`＋`index.json`＋`scripts/*.mjs`＋`manifests/`＋`policies/`） | 9 | 2026-10-28 12:03 | 32 件／202 515 B | **5** | `.githooks` | 0 |
| `PSE` | **PowerShell 应用**（Power Settings Explorer；`PSE_TUI.ps1`／`PSE_GUI.ps1`＋资源＋exe 图标） | 1 | **2026-10-19 00:47（零后续提交）** | 14 件／45 924 798 B | 0 | —（未设） | 0 |
| `stop-that-shit` | **上游 clone**（AI Agent 任务边界 Guard；多宿主 `.claude-plugin`／`.codex-plugin`／`.hermes-plugin`） | 1 | 2026-10-15 20:30（PR #95） | 240 件／1 379 338 B | 0 | —（未设） | **1** |

附带（不是仓，但躺在 Projects 里）：

| 目录 | 性质 | 读数 |
|---|---|---|
| `Lane-DSH-Cost` | `cost.ts` 抽出的共享包 | **无 `.git`**；4 件（`index.d.ts`／`index.js`／`package.json`／`test/`）／10 186 B；被 TUI `src/ng/cost.ts`（现 8 行，`export * from '@lane/dsh-cost'`）依赖 |

### 2.1 三个脏仓：脏在哪（逐条）

**A. `dev-standards`（1 项）**

| 文件 | 改动 | 是什么 |
|---|---|---|
| `templates/pluginlib/abshared.py` | +10 / −1 | `sha12()` 修 `str(s or "")` 把 `0`／`False` 折成 `da39a3ee` 的折叠 bug（改成判 `None`）；`purge_marks()` 加「传 str 会被逐字符拆开」的边界校验。改动自带 ⚠ 实测注释与大人裁决记录 |

**B. `Lane-DSH-TUI`（8 项，含 1 未跟踪）**

| 文件 | 改动 | 是什么 |
|---|---|---|
| `src/ng/cost.ts` | **−179 / +2** | 计价逻辑已抽到 `@lane/dsh-cost`，本件缩成 8 行转出（保持既有 `./cost.js` import 路径） |
| `package.json` | +1 | 加 `@lane/dsh-cost` 依赖 |
| `pnpm-lock.yaml` | +3 | 同上锁文件 |
| `.githooks/commit-msg` | +4 / −? | 钩子收紧（与 dev-standards 那轮同批） |
| `bin/lane-tui-green.cmd` | +2 / −2 | 启动器微调 |
| `docs/手册-5-开发与门禁.md`、`docs/绿色终端-vendor-wezterm.md` | 各 +2 / −2 | 文档同步 |
| `_logs/` | **未跟踪** | 运行时日志目录（本不该进仓） |

**C. `pc-registry`（5 项，含 1 未跟踪）**

| 文件 | 改动 | 是什么 |
|---|---|---|
| `scripts/dump.mjs` | **+88 / −?** | 导出器扩写（与 `snapshots/` 配套） |
| `scripts/audit.mjs` | +6 | 审计脚本同步 |
| `registry.yaml` | +16 | 登记项增补 |
| `audit-20261027.md` | +8 / −8 | 审计报告数字更新 |
| `snapshots/` | **未跟踪** | `dump.mjs` 的产物目录（该入库还是该忽略，见 ③-3） |

## ③ 问题清单（`路径:行号`＋为什么＋处置＋严重度）

| # | 路径:行号 | 为什么 | 处置 | 严重度 |
|---|---|---|---|---|
| 1 | `Projects/Lane-DSH-Cost/package.json:1` | 被 TUI 依赖的共享包**没有 git**（`fs.existsSync('.git')=false`）；TUI 源码已 `export * from '@lane/dsh-cost'`。一旦被覆盖/误删，无历史可回 | **整理**：要么 `git init` 独立仓，要么并进 TUI 的 `vendor/` 或 pnpm workspace（TUI 已有 `pnpm-workspace.yaml`） | **P1** |
| 2 | `Lane-DSH-TUI/src/ng/cost.ts:8` | 该文件已缩成 8 行转出，但**改动未提交**（脏）——抽包这件事在 git 里处于「半截」状态：新包未入版本控制、旧件已掏空 | **收口**：把 cost 抽包作为**一个提交**落定（含 package.json／lock／cost.ts 三件），提交信息写 `refactor(cost): 抽出 @lane/dsh-cost` ＋判据：`npm run verify:build` | **P1** |
| 3 | `pc-registry/scripts/dump.mjs:1` | `+88` 行改动 ＋ 未跟踪的 `snapshots/` 目录：产物与生成器同批在飞，但 `snapshots/` 既没提交也没忽略——下一次 `git add -A` 会把一整批快照卷进提交 | **收口＋给定**：先决定 `snapshots/` 是「登记产物（入库）」还是「运行时可再生（进 .gitignore）」；两者必选一，不许悬空 | **P1** |
| 4 | `Lane-DSH-TUI/_logs/:1` | 未跟踪的运行时日志躺在仓根；一旦 `add -A` 进历史就是永久体积 | **清理**：进 `.gitignore`（并确认 `_logs` 里的东西本来就在 `E:/Dev/DSH-Plugins/_logs` 之外） | **P2** |
| 5 | `dev-standards/templates/pluginlib/abshared.py:17` | 这是**模板**里的修复：模板改了但没提交，任何按模板生成的新件都拿不到这个修复 | **收口**：单独提交（`fix(pluginlib): sha12 折叠 + purge_marks 边界`），判据：与 AB 侧四份实件 sha16 对比一致 | **P1** |
| 6 | `Lane-DSH-TUI/.githooks/commit-msg:1` | 钩子改动在脏区 ⇒ **闸自己在未提交状态**；别人复制这个仓拿到的是旧钩子 | **收口**：与 dev-standards 的 `.githooks` 同批提交并互相对齐 | **P2** |
| 7 | `PSE/`:1 | 45.9 MB 里 1 提交、自 10-19 零动作；`docs/` 下只有 `AGENTS.md`／`CHANGELOG.md` | **归档**：若确定不再开发，移 `_attic`；若还在用，补一条「现状＋怎么跑」到 README | **P2** |
| 8 | `stop-that-shit/`:1 | 上游 clone（1 remote，PR #95）留在 Projects 与自有仓混放；无 hooks ⇒ 在它上面提交不设防 | **保留（不整理）**：标明「上游镜像，勿在此改」；如需改，另开 fork 目录 | **P3** |
| 9 | `Lane-DSH-TUI/scripts/archive/`:1 | 见 ④ 专门一节 | — | — |

## ④ 「该拆／该合／该删」三栏

### 该拆

| 对象 | 为什么拆 | 拆法 |
|---|---|---|
| `Lane-DSH-Cost`（游离包） | 已被 TUI 依赖，却没有自己的身份（无 git、无 exports 契约声明以外的登记） | 二选一：①`git init` 成独立仓（可与 pc-registry 同源登记）②并入 TUI 的 `vendor/`，由 `pnpm-workspace.yaml` 管 |
| `pc-registry/scripts/` 的 `dump.mjs` 与 `audit.mjs` | 两者改同一件事（快照与审计），现在同批在飞、职责重叠 | 先合并成一个 `registry-tool.mjs`（子命令 `dump`／`audit`），再谈收口 |

### 该合

| 对象 | 为什么合 | 合法 |
|---|---|---|
| `dev-standards/templates/.githooks` ＋ `Lane-DSH-TUI/.githooks` ＋ `pc-registry/.githooks` | 三个仓各一份钩子、同一天同一句话收紧（12:02／12:03 三个提交标题完全相同）⇒ **已经是事实上的同源**，却靠三次手工提交维持 | 模板只留一份（dev-standards），另两仓 `core.hooksPath` 指向模板或由生成脚本同步＋sha 比对 |
| `Lane-DSH-TUI/src/ng/cost.ts` ＋ `Lane-DSH-Cost` | 现在是「8 行转出壳 ＋ 一个无版本控制的真源」 | 合成一个可发布包后，TUI 只保留 import，不再留转出壳 |

### 该删

| 对象 | 为什么删 | 删前判据 |
|---|---|---|
| `Lane-DSH-TUI/scripts/archive/legacy-20261003/` 下 **12 件 verify-\*** | `退役清单.tsv` 已逐件写明理由与 sha16：「假 session 缺 snapshotEvents 且断言为脆弱精确计数」5 件、「8 月老契约断言，源码 10-02 重构后过时」5 件、「读已删除的 `src/screens/Chat.tsx`（死引用）」1 件、「引已移除导出 `sessionCwdMatches`（API 漂移）」1 件。**全部是死引用**；且 git 历史里已经存着它们原始内容 | 先留 `退役清单.tsv`（它就是证据），再删 12 件；删后 `verify:build`（lib-fresh＋typecheck）必须仍绿。**注意**：我本轮 grep 全仓 `.ts/.mjs/.json/.cmd` 对这批文件名零命中，但**没跑控制组**（未验证 grep 本身能命中真实存在的引用），所以「零引用」这条建议按 P2 而非 P1 执行 |
| `Lane-DSH-TUI/_logs/`（未跟踪） | 运行时日志，可再生 | 先进 `.gitignore`，再确认无人读它 |
| `PSE`（若已停用） | 45.9 MB 占位、零提交 | 大人一句话确认再动；本轮**不建议**直接删 |

**archive 里另外 4 件的处置（不在 `legacy-20261003/` 也不在 TSV）**：`count-i18n.cjs`、`verify-clipboard.mjs`、`verify-external-editor.mjs`、`verify-update.mjs` —— **没有退役理由记录**，属于「灰区」。处置：**补理由或删**（同理先补 TSV 条目，让它和那 12 件一样有据可查）。

## ⑤ 五仓骨架 vs DSH 八插件：统一契约的障碍

| 维度 | DSH 侧（8 插件 ＋ `_shared`） | `Lane-DSH-TUI` | `dev-standards` | `pc-registry` | `PSE` | `stop-that-shit` |
|---|---|---|---|---|---|---|
| `package.json` | 9/9 有（`private:true` 者 3 个） | 有（v1.0.0，`dsh:true`） | **无** | **无** | **无** | 有（上游） |
| `cordis.patch.yml` | **8/8 有** | 有 | 无 | 无 | 无 | 无（别的宿主） |
| `lib/` | 9/9 有 | 有（产物 `lib/types/**`） | 无 | 无 | 无 | 有 |
| `src/` | 无（插件直接写 lib） | **有**（`src/ng/**` 源） | 无 | 无 | 无 | 有 |
| `skills/` | 3/8（core-skills／maid／sister） | 无 | 无 | 无 | 无 | 无 |
| `scripts/` | 3/8（stream／maid／sister） | **有**（19 个 npm scripts） | 无 | 有（`*.mjs`） | 有（`*.ps1`） | 有 |
| `docs/` | 3/8（inbox／maid／sister） | 有 | 有（markdown 正文） | 部分（`../../../02-AB侧文档/06-落实核对/INDEX.md`／`方案.md`） | 有 | 有 |
| 语言 | JS/ESM | TS → 编译产物 | 文档＋模板 | JS/ESM | **PowerShell** | JS（多宿主） |

**障碍（按硬度排）**：

1. **两类东西被当成一类**：DSH 侧 8 个是 **plugin**（`dsh.bundle.patch` 指向 `cordis.patch.yml`，宿主按 patch 装载）；`Lane-DSH-TUI` 是 **app**（有 `dsh` 字段但无 bundle patch，靠 bin 启动）。统一契约要么给 app 一个「不是插件」的正名，要么让 app 也产 patch——现在两边都不做，于是「八插件」这个说法永远包不进 TUI。
2. **三个不是 npm 包**：`dev-standards`（模板仓）、`pc-registry`（yaml 注册表＋散装 `*.mjs`）、`PSE`（PowerShell）。它们没有 `name/version/exports` 三元组，任何「按 package.json 收口」的统一脚本都会跳过它们——**跳过就是漏**。
3. **构建期与运行期不分**：DSH 插件是「改完即生效」（纯 prompt＋工具注册），TUI 是「改 `src` 必重编 `lib`」。同一套闸（比如「新增源文件要判据头」）在两边含义不同：插件侧查 `.js`，TUI 侧该查 `src/**` 而不该查 `lib/**`。
4. **钩子三份手抄**：三个仓各一份 `.githooks`，今天同一句话改了三次（12:02／12:03×2）——这是「统一契约」现在唯一的实际障碍：没有单一真源，靠三次提交对齐。
5. **`private:true` 口径不一**：`_shared`、`core-skills-dsh`、`dsh-guards`、`dsh-inbox` 带 `private`，其余不带；要不要进 registry 发布，取决于这个字段，现在没人能一句话说清。

## ⑥ 我没核的

| 项 | 为什么没核 |
|---|---|
| `Lane-DSH-Cost` 的 `test/` 是否真能跑、被谁跑 | 只看了目录；禁跑测试（固定件清单里没有它） |
| 12 件 verify-* 的「零引用」控制组 | 只做了 grep 零命中，没构造一条能命中的对照组来证明 grep 有效 |
| `PSE` 是否已停用 | 只看提交时间与 README；停用与否得大人确认 |
| `pc-registry/snapshots/` 里的内容量 | 未统计字节与件数 |
| `stop-that-shit` 与本机是否有实际使用关系 | 只看了它是上游 clone；未查 profile／插件清单是否装它 |
| 三个脏仓的**行级**逐处审读 | 只看了 `diff --stat` ＋ dev-standards 的完整 diff；TUI 的 179 行删除与 pc-registry 的 88 行新增**没逐行读** |
