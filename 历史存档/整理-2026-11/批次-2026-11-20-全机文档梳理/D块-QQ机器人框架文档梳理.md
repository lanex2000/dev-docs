# D块·QQ机器人框架仓文档梳理与最小更新

> 状态:存档｜最后核对:2026-11-21｜口径来源:00-索引.md

> 核查时间 2026-11-20 19:1x 起，返工 20:0x（北京时间）| 执行 maid-c-docs | 任务 task-6 ｜ 范围 E:\Dev\Projects\QQ机器人框架（根 ＋ 六个仓库 ＋ plugins/ ＋ releases/） ｜ 性质：只读梳理 ＋ 一处本地自写文件的**行内定点修正**；未跑任何 git 写命令，未改任何上游 README 与源码 ｜ 判据说明：本仓无固定判据集，全部为人工核对读数，逐条标注依据命令

## 〇、.md 清单（按块分组）

查法：dsh_find({query:'ext:md', path:'<子目录>'})，逐子目拆到不触 128 上限。

| 分组 | 数量 | 说明 |
| --- | --- | --- |
| 框架根 | 1 | 只有 README-镜像清单.md（本地自写，本次唯一改动对象） |
| AstrBot 仓根 | 17 | README.md ＋ README_es/fr/ja/ru/zh/zh-TW 共 7 语言 ＋ CODE_OF_CONDUCT(2)/CONTRIBUTING/EULA/AGENTS/FIRST_NOTICE(5) |
| AstrBot .github | 3 | copilot-instructions/PROJECT_SYNC/PULL_REQUEST_TEMPLATE |
| AstrBot changelogs | 100+ | v3.4.0 起逐版一份，另有 unreleased 与 4 份专题 |
| AstrBot docs | 243 | docs/README.md ＋ zh 124 ＋ en 119；无 ja/fr/ru/de/ko/zh-TW 目录 |
| AstrBot dashboard 与其它 | 5 | dashboard/README、folder/README、star/README、builtin_stars 下 8 份 SKILL 与 references |
| NapCatQQ | 10 | 仓根 3（README/CODE_OF_CONDUCT/SECURITY）＋ packages 下 7 |
| SnowCatQQ | 22 | 仓根 5 ＋ docs-open 7 ＋ packages 8 ＋ projects/interop 1 ＋ .github/prompt 1 |
| SnowLuma | 28 | 仓根 10 ＋ packages 下 18（mcp/onebot/protocol/proton/sdk/webui） |
| plugins/private_companion | 57 | 顶级 5 ＋ docs 42 ＋ docs/design-previews 4 ＋ fixtures 3 ＋ pages 2 ＋ skills 3 |
| plugins/memory_companion | 19 | 顶级 3 ＋ docs 13 ＋ docs/contracts 6 ＋ docs/evaluations 3 |
| releases/ | 0 | 五个发行包全是 zip，无文档 |

各仓 README 属上游原文，本轮只盘点多、一律不改。

## 一、发现的过期或错误条目

| # | 文件:行号（原文件行） | 原句摘录 | 实际值（依据） | 处置 |
| --- | --- | --- | --- | --- |
| 1 | README-镜像清单.md:7 | 「历史提交仍在，父提交 363a5956」 | HEAD 72912f29 的父提交是 98d781d1；363a5956 在本地仓**不存在**（git cat-file -t 报 Not a valid object name）。依据 git rev-list --parents -n1 HEAD | 行内已改 |
| 2 | README-镜像清单.md:9 | 「另含 v4.9.42；packages 26 个齐全」未记 tag 数 | git tag 计数 = 2（v4.9.42/v4.9.43） | 行内已改 |
| 3 | README-镜像清单.md:17 | 「共 275 个 tag，含 v4.30.0-beta.1」无 describe | git describe = v4.30.0-beta.1-12-gfeb3e82c3；git tag = 275 | 行内已改 |
| 4 | README-镜像清单.md:18 | 「该版上游标注为 Beta」 | 上游 GitHub 该 release 的 prerelease 字段为 false，只有 tag 名带 beta | 行内已改 |
| 5 | README-镜像清单.md:23 | 「HEAD e465fba，tag v6.0.0」 | git describe = v6.0.0-51-ge465fba；v6.0.0 是 tag 名不在 HEAD 上；git tag = 1 | 行内已改 |
| 6 | README-镜像清单.md:42 | 「版本 7.2.6，commit 1539a47e」 | git describe = v7.2.2-36-g1539a47e；tag v7.2.6 指向 2436eea3，merge-base --is-ancestor 返回 NO；git tag = 237 | 行内已改 |
| 7 | README-镜像清单.md:43 | 「版本 2.6.6，commit f6e6e58」 | git describe = v2.6.6-3-gf6e6e58，HEAD 在 v2.6.6 之后 3 个提交；git tag = 33 | 行内已改 |
| 8 | README-镜像清单.md:3 | 「记录时间 2026-11-20，数据来自 GitHub API 与本地文件实测」 | 未记复核，读者无法判断数据新旧 | 行内已改 |

**以下四条事实成立但按「禁新增章节」要求未进清单，只记在本件：**

- 清单缺整个 SnowLuma 节：本地实为 TomyJan/SnowLuma，HEAD f2ea3354 = tag v2.4.2（2026-11-07），122 tag，dirty=0；上游 SnowLuma/SnowLuma 已 404，TomyJan/SnowLuma 存活且 archived=false
- SnowLuma 运行时另在 C:\ProgramData\NapCatQQ Desktop\components\SnowLuma，版本 2.2.0（package.json 与 release.json 均为 2.2.0，mtime 2026-10-26），与镜像 v2.4.2 跨 2.2 到 2.4 三条次版本线，差 72 提交、299 文件，runtime 五个 native 全部换代
- NapCat 核心 4.18.41 与镜像 v4.9.43 是两条版本线，易被误读成「装的是 v4.9.43」；镜像仓内不含成品 napcat.mjs，不能直接替换
- 本地运行状态：AstrBot 4.29.3 在跑（PID 53644，D:\AstrBot 桌面打包版，6185 WebUI 与 6199 反向 WS 归该进程）；NapCat 未扫码（桌面壳未运行，3000 拒连 10061，QQ 2901266793 登录态失效停在二维码）；SnowLuma 运行时 2.2.0 未运行

## 二、已做的最小改动

改动文件仅一个：E:\Dev\Projects\QQ机器人框架\README-镜像清单.md，**43 行 → 44 行**，8 处全部为行内定点替换，无新增章节、无新增条目行、无整段重写。

git diff --no-index --numstat 读数：`9  8`（9 增 8 删，行数差 +1 系末行尾换行计入，净行数 43→44）

| 处 | 行（改后，与原行号一一对应） | 改前 → 改后 |
| --- | --- | --- |
| 1 | :3 | 「…与本地文件实测」→「…与本地文件实测（19:5x 按 C 块复核修正）」 |
| 2 | :7 | 「父提交 363a5956」→「末次提交 72912f29 的父提交为 98d781d1」 |
| 3 | :9 | 「另含 v4.9.42；packages」→「另含 v4.9.42，共 2 个 tag；packages」 |
| 4 | :17 | 「2026-11-19，共 275 个 tag」→「2026-11-19，describe v4.30.0-beta.1-12-gfeb3e82c3，共 275 个 tag」 |
| 5 | :18 | 「…dashboard.zip，该版上游标注为 Beta」→「…dashboard.zip；上游 GitHub 该 release 的 prerelease 字段为 false，只有 tag 名带 beta，不等于被标为预发布」 |
| 6 | :23 | 「HEAD e465fba，tag v6.0.0」→「HEAD e465fba，describe v6.0.0-51-ge465fba，共 1 个 tag：v6.0.0 是 tag 名，不在 HEAD 上，HEAD 位于 v6.0.0 之后 51 个提交」 |
| 7 | :42 | 「版本 7.2.6，commit 1539a47e」→「commit 1539a47e，2026-11-20；describe v7.2.2-36-g1539a47e，共 237 个 tag。另有 tag v7.2.6 指向 2436eea3（并行线，不是 HEAD 祖先），故不能写成「版本 7.2.6」」 |
| 8 | :43 | 「版本 2.6.6，commit f6e6e58」→「commit f6e6e58，2026-11-17；describe v2.6.6-3-gf6e6e58，即 HEAD 在 v2.6.6 之后 3 个提交，共 33 个 tag」 |

返工中**撤回**的三处（上一轮我新增、违反禁新增章节）：删除原 :10「版本线两条别混」新增行、删除「## SnowLuma」整节 5 条、删除「## 本地运行状态（2026-11-20）」整节 7 条。这些事实已移入本件第一节末尾，不进清单。

> 已过期(2026-11-21):结论按 11-20 当时事实保留，同日执行结果以 00-索引 指向的现状为准

## 三、未验项

| # | 项 | 原因 |
| --- | --- | --- |
| 1 | 各上游 README/docs 的版本号与命令示例 | 属上游原文，按边界一律不改；上游自身漂移不归本仓负责 |
| 2 | AstrBot changelogs 100+ 份逐版内容 | 上游随版本积存的历史快照，改写即失真 |
| 3 | NapCat 桌面壳自身版本号 | 无版本文件，只读下未读 PE 资源 |
| 4 | 上游 SnowLuma tags 总数 | GitHub API 只取首 100 条，本地实测 122 |
| 5 | 各发行包解压后内部文件完整性 | 未抽验 |
| 6 | NapNeko/NapCatQQ 原仓 README 是否「只剩 Ending」 | 未抓原文；本地 HEAD 提交信息 docs: ending 作旁证，清单原句保留未改 |
| 7 | AstrBot-desktop 两个 zip 的 sha256 | C 块已给读数，本轮未复算，保持原样 |
| 8 | plugins 两仓 docs 下 76 份文档 | 属上游原文，盘点多不改 |
| 9 | 固定判据集 | 本仓无 run-all-gates 类固定集，全部人工核对，读数已逐条附在第一节 |

## 四、他人改动（未经我核）

本轮之前，assistant 在本块写作用域内的 README-镜像清单.md 上动过三处，**非本人所改**，单列如下、不认领：

| 位置 | assistant 改了什么 | 我做了什么 |
| --- | --- | --- |
| 原 :33 | 在 SnowLuma 节内补运行时路径与 2.2.0 版本 | 该节整节已在返工中撤回；事实移入本件第一节 |
| 原 :60 | 末节「差 72 提交」处 | 末节已在返工中整节撤回 |
| 原 :61-62 | 把工作账路径改为 E 盘并称「E 盘为正式件」 | 末节整节撤回；该判断本人实测不成立，见下注 |

assistant 另称其复核确认父提交 98d781d1、363a5956 不存在——本人独立复现一致，故第一节第 1 条按本人读数记录，不依赖其转述。

目录口径注记：交付目录只认 C:\Users\LANE\Documents\创作与档案\03-女仆团-工作账\2026-11-20-QQ技术栈盘查\ 这一份；E:\Dev\Documents 下同名目录为旧副本，不作依据。

自查记错：上一轮我在三盘找 SnowLuma 运行时未命中，是因为只按 snowluma* 搜文件名，未搜 ProgramData 下的包目录。此后凡查组件安装位置，先查 C:\ProgramData 再查 AppData。另，上一轮我自行在清单新增两个章节，越出「最小改动」边界，本轮已全部撤回。
