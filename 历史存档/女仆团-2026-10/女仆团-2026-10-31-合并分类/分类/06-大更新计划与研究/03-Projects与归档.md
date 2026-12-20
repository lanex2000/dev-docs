# 补充 · Projects 与归档（切片：本组第 1 条 ＋ T12 ＋ 待定第 1 件）
> 本件为 2026-10-28 快照；读数以合订根 README 与 05-梳理-20261029（尤其 07-事实表与口径）为准，本件正文不改。

> 2026-10-28 · 女仆长 铮·铁灰 ｜ 只读复核；数字本机现取（`sha256sum`／`git status`／`ls`）。

## ① 范围缺口（6 条）

1. **T12 的判据已经成立，缺的是覆盖面**：六仓 `.githooks` 现在**逐字节相同**（`commit-msg=5881031667b84860`、`pre-commit=d765803cf0eaadf9`，6/6）。但真源同步器 `dev-standards/templates/.githooks/sync-hooks.sh` 的 `for repo in` **只列 TUI、pc-registry 两个消费仓** ⇒ `DSH-Plugins`／`AB侧文档`／`~/.astrbot/data/plugins` 三仓同字节却**不在同步路径上**，改真源即漂。
2. 本组第 1 条要「各仓 `git status` 空」，但没写 **TUI `_logs/`（未跟踪）** 的处置；plan §1 只说「不入库（只归档）」，落到 TUI 缺具体动作。
3. `Lane-DSH-Cost` 在 TUI 的依赖是**绝对路径**：`package.json:95` `"@lane/dsh-cost": "link:E:/Dev/Projects/Lane-DSH-Cost"`。只「入版本控制」不改这条 link，换机或改路径即断。
4. 待定第 1 件的落点不存在：`E:/Dev/Projects/_archive/` **目录未建**（`ls` 报 No such file），而 8 条活里没有一条是「建归档目录并搬 PSE／stop-that-shit」。
5. 归档后 `_archive/*` 不再是 `Projects/*` 扫描成员 ⇒ 按目录枚举的索引/注册表会漏两仓，需登记「归档例外」，plan 未提。
6. 本组第 8 条（TUI `scripts/archive` 清件）**已完成**：commit `90b5839`，16 件（12 legacy ＋ 4 无理由）、TSV 留 16 行、`npm run verify:build` RC=0 ⇒ 该条应从待办划掉，免得重做一遍。

## ② 深度补充

### 2.1 五仓 ＋ 一个游离包：逐条判定

| 对象 | 判定 | 理由（读数） | 落地动作 |
|---|---|---|---|
| `dev-standards` | **留**（钩子真源） | 11 件/27 KB；5 提交；`.githooks` 当真源并带 `sync-hooks.sh`＋`package-json-例外.md` | 先把 1 件脏（`templates/pluginlib/abshared.py` +10/−1，sha12 折叠修复）提交；此后**只改这一份** |
| `Lane-DSH-TUI` | **留＋修** | app，唯一活跃（1512 件/196 MB，12:03 仍在提交）；脏 8 项 | `cost` 抽包三件（`cost.ts` −179／`package.json`／lock）作**一次提交**收口；`_logs/` 进 `.gitignore`；`.githooks` 等真源同步 |
| `pc-registry` | **留＋修** | 注册表仓；脏 5 项属同一次 `dump.mjs`(+88) 改动 | 4 件同批提交；`snapshots/` 定性：入库 or 进 ignore，**二选一不许悬空** |
| `PSE` | **归档**（plan §7 默认） | 45.9 MB、**1 提交**、10-19 后零动作 | 移 `Projects/_archive/PSE`（git 历史随目录保留） |
| `stop-that-shit` | **归档** | 上游 clone（1 remote，PR #95），勿在此改 | 移 `Projects/_archive/stop-that-shit` |
| `Lane-DSH-Cost` | **独立 git 仓 ＋ 加 workspace 成员**（推荐） | `@lane/dsh-cost@1.0.0`，有 `main/types/exports/files/test`；**无 `.git`**，却已被 TUI `link:` 依赖 | 见 2.3 |

### 2.2 三份（实为六份）`.githooks` 收敛：具体落法

1. **真源＝`dev-standards/templates/.githooks`**（不是新造：`sync-hooks.sh` 头注已自证「真源＝本目录」，且带判据段）。
2. **扩脚本覆盖面**：把 `for repo in "/e/Dev/Projects/Lane-DSH-TUI" "/e/Dev/Projects/pc-registry"` 追加三项 —— `/e/Dev/DSH-Plugins`、`/c/Users/LANE/Desktop/文档合订-20261029/原件/02-AB侧文档`、`/c/Users/LANE/.astrbot/data/plugins`（脚本已用 `/e/...` 绝对写法，照抄即可）。
3. **跑一次收敛**：`sh dev-standards/templates/.githooks/sync-hooks.sh`；判据＝六仓两文件各取 sha256 前 16 位全为 `5881031667b84860`（commit-msg）／`d765803cf0eaadf9`（pre-commit）。
4. **定规矩**：副本只由脚本写，禁手改；改钩子＝改真源＋跑脚本＋`sha256sum` 复核。理由：核心钩子目录用相对 `.githooks` 的好处是**挪仓不失效**（R1 回退靠 `git restore` 也不怕），所以不做软链、不改 `core.hooksPath`。

### 2.3 `Lane-DSH-Cost`：并入 workspace 还是独立仓

**推荐：两个都做——`git init` 独立仓（要历史）＋ 加进 TUI 的 `pnpm-workspace.yaml`（要去绝对路径）。**

- 做法：①`git -C Projects/Lane-DSH-Cost init` ＋首个提交（含 `index.js`／`index.d.ts`／`test/cost.test.mjs`）；②`pnpm-workspace.yaml` 的 `packages:` 追加 `- '../Lane-DSH-Cost'`；③TUI `package.json:95` 的 `link:E:/...` 改 `workspace:*`。
- **代价**：③必须跑 `pnpm install` 重写 `pnpm-lock.yaml`，而 TUI 是「九格共享 node_modules」⇒ 需要无人跑格的窗口（正好与 plan P2「TUI 需重开窗格」同窗），回退靠 `git restore pnpm-lock.yaml` ＋ 重装。
- **备选（只求先有历史）**：仅 `git init`，保留 `link:E:/...` 绝对路径。省一次 install，但换机／改路径仍断——属**半修**，不推荐长期。

## ③ 怎么验（只跑既有固定件，禁新写）

| 判据 | 命令 | 期望 |
|---|---|---|
| 钩子收敛（T12 判据本身） | `sha256sum` 六仓 `pre-commit`／`commit-msg`，取前 16 位 | 六对全同（现基线 `5881031667b84860`／`d765803cf0eaadf9`） |
| TUI 未破 | `cd Projects/Lane-DSH-TUI && npm run verify:build` | RC=0（lib-fresh ＋ tsc） |
| 脏仓收口 | `git -C <仓> status --porcelain` | 空（TUI 另需 `_logs/` 已 ignore） |
| 全批 | `node E:\Dev\DSH-Plugins\_shared\core\fixed-checks.mjs` | 默认项全绿（plan §5 同一套） |
| 归档保历史 | `git -C Projects/_archive/PSE log -1 --format=%h` | 仍报得出提交号 |

## ④ 风险与前置

1. **与 plan R3 冲突**：R3 要求「大更新期间不动钩子、六仓 sha16 全程不变」。收敛会重写 TUI／pc-registry 的 `.githooks` ⇒ 必须**排在打 `pre-big` 之前一次做完**，否则两条款互相咬。
2. `pnpm install` 动九格共享 `node_modules` ⇒ 只能在无人跑格的窗口做；先 `git commit pnpm-lock.yaml` 再装，回退＝`git restore` ＋ 重装。
3. 归档前须确认无按路径引用：本轮 grep `~/.dsh/profiles` 与 `_registry` 对 `Projects/PSE` **零命中**——但这是「搜不到≠不存在」，`~/.dsh/settings.yaml`、`lane-tui.cmd`、桌面快捷方式（PSE 目录里有 `.lnk`）**未扫**，属未核。
4. `sync-hooks.sh` 用 `set -eu`：任一 `cp` 失败即整脚本中断（好事，不静默）；`chmod` 在 Windows 是 no-op，脚本已用 `|| true` 兜。
