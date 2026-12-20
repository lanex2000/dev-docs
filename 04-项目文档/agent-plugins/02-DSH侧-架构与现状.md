# DSH 侧：架构与现状

> 承接 DSH 插件体系结构说明、现状卡、已知问题与六面复核报告。

## 合卷目录

- 1. `01-DSH插件/00-索引.md`
- 2. `01-DSH插件/AGENTS.md`
- 3. `01-DSH插件/结构说明.md`
- 4. `01-DSH插件/功能与实现.md`
- 5. `01-DSH插件/现状卡.md`
- 6. `01-DSH插件/已知问题清单.md`
- 7. `01-DSH插件/docs/架构-完整方案-v1.md`
- 8. `01-DSH插件/spec/reports/六面复核-20261101.md`


## 来源：`01-DSH插件/00-索引.md`

## DSH-Plugins · 索引

> 更新:2026-12-17｜维护:女仆长 枢·绀青
> 状态:正本;三仓严禁本地跑测试与门禁(仅允许单文件 `node --check` 与 `gen-persona.mjs --write`),全量门禁由云端 CI 执行
> 判据入口:GitHub Actions(`lanex2000/agent-plugins` 的 `checks.yml`,手动触发,支持 `inputs.scope`:`all`/`dsh`/`ab`/`agy`)

### 一 内容口径

- 正本 `<DSH_PLUGINS_DIR>`:四包自研源码 + 根文档 + 共享层(`dsh-ops` 上游件不入仓,只认 profile 的 npm 0.5.7 + pnpm 补丁)
- 根目录文档:`AGENTS.md`(仓级工作指引)/`00-索引.md`(本件)/`结构说明.md`(树)/`功能与实现.md`(逐包)/`现状卡.md`(交接真源)/`插件规范.md`/`已知问题清单.md`/`PTC四范式.md`/`工具调用方法论-方案稿.md`
- 共享层 `_shared/`:规则真源(`core/rules/*.md`)、5 个共享原语(`core/{atomic-fs,session-id,obs-writer,dsh-paths,inject-sections}.mjs`)、`gate-modes.{json,mjs}`、`fold-fallback.mjs`;6 个历史死文件已于 2026-12-12 清理
- 检查脚本:活源本地不跑测试与门禁;快照仓保留 `dsh-toolbox/check.mjs`、11 套 `dsh-toolbox/test/*.cases.mjs` 与 `maid-agent-team-dsh/scripts/` 10 项校验脚本供 GitHub Actions `checks.yml` 运行

### 二 逐包处置

| 包 | 角色 | 装配 | 入口 | 备注 |
| --- | --- | --- | --- | --- |
| `maid-agent-team-dsh` | 女仆内核(五面) | desktop 已装(`link:`) | `lib/index.js`+`cordis.patch.yml` | 人设、团务、两级授权硬闸、跨会话互通、技能表 |
| `dsh-toolbox` | 护栏链与本机检索 | desktop 已装(`link:`) | exports 六子路径,无 main | 观测/纯编排器护栏链/流去重折旧/检索/入站/世界书 |
| `bmpt-preset` | BMPT 预设 | desktop 已装(`link:`) | `cordis.patch.yml` | 纯预设,无 lib(`thresholdRatio: 0.7`、`headroomTokens: 24576`) |
| `google-proxy` | 谷歌域名代理 | desktop 已装(`link:`) | `lib/index.js` | 其余请求直连 |
| `dsh-ops` | 上游件(文件/PTC 工具) | 依赖已装(npm 0.5.7＋旧补丁),bundle 已摘除停用 | `lib/index.js` | 0.5.7 未适配 DSH 0.3.0,2026-12-13 停用 |

同时装配的第三方:`dsh-context` 0.90.1、`dsh-session-manager` 0.7.13;已卸 `dsh-dream-skin`、`@iasiv5/dsh-skins`

### 三 内核五面

| 面 | 目录 | 管什么 |
| --- | --- | --- |
| core | `lib/core` | 技能注册、纪律注入、工具面分段、调用闸与待命只读锁 |
| modules | `lib/modules` | 分工与两级授权、任务板、裁决、问询、改件留痕、跨会话互通(`session-bridge.js`) |
| persona | `lib/persona` | 人设注入、链路指针、名号色层、BMPT 段 |
| flow | `lib/flow` | `maid_flow` 五动作与状态文件 |
| procedure | `lib/procedure` | 工序规则与命令位判定 |

### 四 判据读数(以云端 CI `checks.yml` 为准)

- 云端 CI `dsh` 作业:全仓 `.js`/`.mjs` 语法通过;`dsh-toolbox/check.mjs`(6 条 exports)通过;`dsh-toolbox/test/*.cases.mjs` 11 套全量汇总跑通(`approval-gate`、`ctx-compact`、`everything`、`gate-guard`、`guards`、`inbox`、`irreversible-repeat`、`maid-lore`、`output-guard`、`period-guard`、`read-cache`);`maid-agent-team-dsh` 10 项检查与自测全绿
- `maid-agent-team-dsh` 门禁明细:`gen-persona.mjs --check`、`verify-sister-persona.mjs`(9 段一致)、`mode-gate-selftest.mjs`(7/7)、`ask-selftest.mjs`、`review-selftest.mjs`(32/32)、`merged-tools-selftest.mjs`、`check-section-owners.mjs`(13/13)、`check-tool-hook-order.mjs`、`check-surface.mjs`(工具 8 件/注入段 2 段)、`check-chain-pointer.mjs`
- `dsh-ops`:已停用(0.5.7 未适配 DSH 0.3.0,宿主拒挂);停用前 `ops_status` 报 `preset=bmpt`、`state=ready`

### 五 变更史(近期)

- 2026-12-04:判据全量迁 CI;`dsh-ops` 升 0.5.7 并加 `bmpt` 补丁;工作副本删除
- 2026-12-06:工具调用方法论升 v0.4 并落地七项护栏/检索修复
- 2026-12-07:双端 P0/P1 体检收口,`dedupe.js` 改**正序保留首次 `system`**,新增 `read-cache.js` 顶层重复读短路
- 2026-12-08:移出本地 `dsh-ops` 0.5.5 副本;新增 `session-bridge.js` 跨会话互通与 `standby` 待命只读锁
- 2026-12-09:八窗实测收口——P0 越权物理硬闸、`[ptc-hint]` 与 `[STOP-RETRY]`、`ops_load_sdk` 搜索工具拦截、`stepToolTurns` 调至 120 并折叠超长 `run_code` 代码入参
- 2026-12-12:架构减法与重构收口——`guards/index.js` 纯编排器化(拆出 `team-gate`/`resident-process-guard`/`ask-lifecycle`/`ptc-monitor`/`guard-state` 5 件),上浮 `_shared/core/{session-id,atomic-fs}.mjs`,清理 `_shared/core/` 6 个死文件与 `lib/obs/obs-writer.js`,授权升级为 level 1/level 2 两级并排否定词,`call-gate` 将 `suspect` 纳入待命硬拦
- 2026-12-17:文档与 CI 收口——删除残留 PATCH-v8/v9 说明,统一三侧禁本地测口径,`checks.yml` 补 `scope` 范围过滤、`dsh-toolbox/check.mjs` 与 `check-chain-pointer.mjs`

### 六 未验

- 上游 `dsh-ops` 再升级需重放 pnpm 补丁
- 2026-12-07/09/12/17 批次改动待桌面端重启后真机观察大窗批量度、缓存命中率与两级授权实效
- AB 侧运行态未在本次核


## 来源：`01-DSH插件/AGENTS.md`

## AGENTS.md — DSH-Plugins

> 2026-12-16 建｜适用于 `<DSH_PLUGINS_DIR>`；全局环境事实见 `<USER_HOME>/.dsh\AGENTS.md`

### 仓范围

- 本目录是 DSH 侧唯一正本源码，工作副本已删；四包自研: `maid-agent-team-dsh`、`dsh-toolbox`、`bmpt-preset`、`google-proxy`，另有 `_shared/` 共享层
- 根文档: `00-索引.md`、`结构说明.md`、`功能与实现.md`、`现状卡.md`、`已知问题清单.md`、`插件规范.md`、`PTC四范式.md`、`工具调用方法论-方案稿.md`
- 评审快照: GitHub `lanex2000/agent-plugins` 的 `01-DSH插件/`，单向导出，改动不回灌

### 判据与常用命令

- 全量门禁: GitHub Actions `lanex2000/agent-plugins` 的 `.github/workflows/checks.yml`（需审批触发）
- 严禁在本地跑 AB / DSH / 反重力的任何测试、用例或门禁脚本（无任何逃生口，推送走 CI）；改代码后仅做目标文件 `node --check` 单文件语法检查
- 人设: `node maid-agent-team-dsh/scripts/gen-persona.mjs --write` 生成
- 纪律真源: `_shared/core/rules/*.md`（6 件）；改后由云端 CI 校验，不另抄一份
- 源码四件走 profile `link:` 直连，改源码即改运行态，需重启桌面端生效；完成定义包含同步回灌本机现役目录（未回灌禁报完成）

### 合并调用与卫生

- **合并工具调用（PTC 优先）**: 读取 2+ 文件、目录探测、哈希/差异比对等只读与批处理动作，必须合并进同 1 个 `run_code`（`Promise.all` 或单脚本）一次返回摘要，禁止一文件一轮；补丁/压缩包限两步收工（第 1 步解压+读说明+全量比对，第 2 步覆盖+`node --check`+`git commit/push`+清理），禁止先 `7z l` 再分步；同文件多处修改优先 `apply_patch`
- **零物理备份与禁跨目录对比**: Git 仓内禁止建 `before/`、`backup/`、`.bak` 或工作克隆副本（留痕用 `git diff`/`git commit`，回退用 `git restore`）；禁止 `git diff --no-index`/`Compare-Object`/`diff -r`/`fc` 跨目录或逐文件对比（补丁包读完说明直接覆盖）；禁止直接调用 `Everything ES.exe`/`es.exe` 做无超时全盘 `content:` 检索（统一走 `dsh_find` 并限定 `path`/`paths`）；`run_code` 内 `spawnSync`/`execFileSync`/`execSync` 必须显式设置 `timeout <= 30000`
- `_logs/`、`data/`、`node_modules/` 不入库；归档/临时件放 `<SCRATCH_DIR>\<日期>-<任务>`
- 文档中文命名；文本口径按全局 AGENTS（正文不用全角句号、中英之间不留空格等）
- 改文档或结构后同步更新 `00-索引.md`、`结构说明.md`、`现状卡.md` 相关条目


## 来源：`01-DSH插件/结构说明.md`

## DSH-Plugins · 结构说明

> 更新:2026-12-17｜维护:女仆长 枢·绀青
> 口径:四包自研＋上游 dsh-ops;件数不写死,以 `git ls-files` 为准
> 定位:正本(工作副本已删);本地检查类件已延 2026-12-12 令删净,全量门禁走 CI

### 一 总树

```text
01-DSH插件/
├─ AGENTS.md        仓级工作指引(入口/判据/存放卫生)
├─ 00-索引.md        入口:定位、逐包处置、判据读数、变更史
├─ 结构说明.md       本件:树、构成、内核五面
├─ 功能与实现.md     逐包功能与实现要点
├─ 现状卡.md         唯一交接真源
├─ 已知问题清单.md   缺陷与优化闭环台账
├─ 插件规范.md       统一版规范
├─ PTC四范式.md      PTC 批量调用范式
├─ 工具调用方法论-方案稿.md  工具调用方法论(含闸分工与缺陷)
├─ eslint.config.mjs 仓根唯一 ESLint 配置
├─ _registry/        注册表.md/json + judge-debt.json
├─ _shared/          共享层:core/(rules 真源、atomic-fs.mjs、session-id.mjs、obs-writer.mjs、dsh-paths.mjs、inject-sections.mjs)、gate-modes.{json,mjs}、fold-fallback.mjs
├─ bmpt-preset/      cordis.patch.yml + package.json + README
├─ dsh-toolbox/      lib/(obs guards stream everything inbox maid-lore components) + test/(11 套云端 CI 用例) + cordis.patch.yml
│  (dsh-ops 2026-12-08 已移出仓:仅存于 profile 的 npm 0.5.7)
├─ google-proxy/     lib/index.js + package.json + README
├─ maid-agent-team-dsh/  内核:lib/(core modules persona flow procedure) + skills/ + docs/persona/ + scripts/
├─ docs/             架构-完整方案-v1.md、归档/
├─ scripts/          sync-mirror.mjs
├─ spec/             反例与复核报告
└─ .gitignore
```

- 2026-12-04 移除 `_gates/`、`.githooks/`、`_shared/core/check-*.mjs` 与 `fixed-checks.*`
- 2026-12-08 移出 `dsh-ops/` 整树(改由 profile 的 npm 0.5.7 承载),新增 `maid-agent-team-dsh/lib/modules/session-bridge.js`
- 2026-12-12 清理 `_shared/core/` 6 个死文件(`check.mjs`/`eslint.config.mjs`/`desktop-abs-baseline.txt`/`gen-doc-index.mjs`/`post-restart-check.mjs`/`scan-exclude.json`)与 `dsh-toolbox/lib/obs/obs-writer.js`、删除 `docs/纪律与规范清单.md` 与 `docs/插件规范.md`;上浮 `_shared/core/{atomic-fs,session-id}.mjs`;`dsh-toolbox/lib/guards/index.js` 纯编排器化并拆出 5 个新组件(`team-gate`/`resident-process-guard`/`ask-lifecycle`/`ptc-monitor`/`guard-state`)

### 二 逐包构成

| 包 | 构成 | 角色 |
| --- | --- | --- |
| `maid-agent-team-dsh` | lib 五面＋`skills/`＋`docs/persona/`＋`scripts/` | 女仆内核:人设注入、团务、两级授权与流程闸、跨会话互通、技能表 |
| `dsh-toolbox` | lib 六子目录＋`components/`（11 套 `test/*.cases.mjs` 仅在云端 CI 跑） | 纯编排器护栏链、流去重折旧、本机检索、外部入站与世界书动态注入 |
| `bmpt-preset` | `package.json`、`cordis.patch.yml`、`README` | 纯预设,无代码 |
| `google-proxy` | `lib/index.js`、`README` | 谷歌域名 fetch 走本地代理 |
| `dsh-ops` | 上游整包(npm 0.5.7) | 文件与 PTC 工具;本地无源码,仅 pnpm 补丁 |

### 三 内核五面

| 面 | 目录 | 管什么 |
| --- | --- | --- |
| core | `lib/core` | 技能注册、纪律注入、工具面分段、调用闸与待命只读锁 |
| modules | `lib/modules` | 分工与两级授权、任务板、裁决、问询、改件留痕、会话互通(`session-bridge.js`) |
| persona | `lib/persona` | 人设注入、链路指针、名号色层、BMPT 段 |
| flow | `lib/flow` | `maid_flow` 五动作与状态文件 |
| procedure | `lib/procedure` | 工序规则与命令位判定 |

### 四 装配与入口

- profile:`<USER_HOME>/.dsh\profiles\desktop`,17 个 bundle
- 自研四件走 `link:` 直连本目录;改源码即改运行态,重启桌面端生效
- `dsh-ops` 走 npm 0.5.7,补丁在 `profiles/desktop/patches/dsh-ops@0.5.7.patch`
- 判据入口:GitHub Actions(`lanex2000/agent-plugins` 的 `checks.yml`,手动触发);本地检查类件已删,仅留 `maid-agent-team-dsh/scripts/` 少数人设/台账脚本

### 五 未验

- 上游 `dsh-ops` 升级后补丁需重放
- AB 侧运行态未在本次核


## 来源：`01-DSH插件/功能与实现.md`

## DSH插件 · 功能与实现

> 更新:2026-12-17｜维护:女仆长 枢·绀青
> 注:文中 `ops_*` 均为历史记录——dsh-ops 0.5.7 因未适配 DSH 0.3.0,已于 2026-12-13 从 profile bundles 摘除,现役工具面用宿主 `pwsh`/`read`/`write`/`edit`/`dsh_find`
> 范围:正本 `<DEV_ROOT>/DSH-Plugins`(工作副本已删);每包六栏:功能/实现/入口/依赖/数据落点/边界
> 口径:不写死行号与件数,读码以文件为准;判据走 GitHub Actions

### 一 bmpt-preset

- **功能**:BMPT 预设(Bash·Minimal·PTC·Ops-Tool),给宿主一套会话预设与工具白名单,含只读巡检件
- **实现**:纯 `cordis.patch.yml`,无 lib 无 JS;预设内嵌 plugins 子树
- **入口**:`cordis.patch.yml`;包面声明见 `package.json` 的 dsh.bundle.patch
- **依赖**:peer `@deepseek-ai/cordis`;条目引用的宿主包如 dsh-agent-preset、dsh-tool-bash、dsh-tool-pwsh
- **数据落点**:无,不写盘
- **边界**:不装则无此预设;改 patch 等于改宿主工具面

**功能清单**

1. 注册 id=bmpt 的 agent preset,order 5,排在各内置预设之后
2. 呈现层固定 PTC 模式,工具走代码呈现
3. shell 面按平台二选一:win32 走 pwsh,其余走 bash;另挂后台作业件
4. 文件面保留宿主 tool-fs 与 tool-fs-search,并关掉超限抽样
5. 计划模式提示词换成中文短版,要求先查现状再写方案,需用户决定时用 `maid_ask`
6. 待办、web 搜索抓取、提问、团队四组工具照单挂入
7. 压缩面调阈值,另加工具结果裁剪
8. 不挂 persona:人设由内核注入,BMPT 专属规矩由 `bmpt-rules`(order 3)补
9. `ops_*` 工具不在此包内,由 profile 的 `dsh-ops` 行按预设发布(见第四节)

**实现要点**

1. 顶层只有一条 insert,`preset-bmpt` 的 order 决定排序
2. shell 两件用 `process.platform === 'win32'` 互斥,只活一件
3. planning 组用 `isolate.planMode` 隔出独立 fiber
4. 团队工具只挂 control 与 subagent 两支,toolName 取 `spawn_teammate`
5. 包面无可 import 的代码;files 含 patch、README 与 package.json

**调用链**

1. profile 的 bundles 按包名整体挂入
2. 宿主读 `package.json` 的 dsh.bundle.patch
3. 加载 `cordis.patch.yml`,插入 `preset-bmpt`
4. 会话选 `agentPreset=bmpt` 时按 order 装配 plugins 子树
5. 关掉:profile 里 enabled:false,或从 bundles 移除

### 二 maid-agent-team-dsh(女仆内核,五面)

> 沿革:由 core-skills-dsh、sister-mode-dsh、maid-flow-dsh 三包于 2026-11-23 并入,五面目录即并入后布局

#### 2.1 总览

- **功能**:单会话内核——人设注入、团务(分工与任务板)、改动记录、工序闸、技能注册与纪律注入
- **实现**:入口 `lib/index.js` 按面装配;五面 `lib/core`、`lib/modules`、`lib/persona`、`lib/flow`、`lib/procedure`
- **入口**:`lib/index.js` 的 apply;`cordis.patch.yml` 一条 insert(id=maid-agent-team)
- **依赖**:node:fs/path/url/child_process/os;宿主可选服务 ctx.systemPrompt、ctx.tools、ctx.teamTasks、ctx.roster、ctx.sessionController
- **数据落点**:DATA_ROOT(默认 `_logs/maid-agent-team-dsh`)下 state/ 与 logs/;`<DSH_HOME>/flow/`;`<DSH_HOME>/sister-mode.json`
- **边界**:不写 ctx 属性;日志不许先于事实;TUI 窗格面已下线

**功能清单**

1. 人设面注入:桌面单套人设段(order 0),BMPT 档追加 `bmpt-rules`(order 3);名号色层与 8 张职分语态卡同段装配
2. 团务面注入:两段常驻互斥——solo(round 1)与 maid-division(order 2)
3. 模式与团务:`maid_mode` 读写模式(切 duo/team 须 confirm),`maid_team` 合并看板汇总(`board`)与分工四判据闸(`split`)
4. 裁决与改动卡:`maid_review` 合并任务裁决(`verdict`,默认)与改动卡(`scope`)
5. 改动流:`maid_flow` 五动作 open/review/resubmit/status/card,状态落 `<DSH_HOME>/flow/`
6. 工具面八件:`maid_ask`、`maid_flow`、`maid_git`、`maid_mode`、`maid_review`、`maid_session`、`maid_team`、`skill`
7. 技能注册与路由:扫 `skills/<名>/SKILL.md`,注入六段纪律与路由表
8. 调用闸与装配闸:P1/P2 硬拦、write-scan 写盘识别、A1 改件 sha16 台账与日志脱敏
9. 载入审计与用量观察:审计行带仓库锚;token 水位只测不调

**实现要点**

1. apply 顺序:readiness → 人设 → 日志与审计 → 水位 → 会话钩子 → 两段常驻 → 名册 → 装配闸 → 技能与路由 → 分工 → 裁决 → 工具面 → 改动流
2. 人设副本是生成件:改 `maid-agent-team-dsh/docs/persona/sisters-persona.md` 后跑 `maid-agent-team-dsh/scripts/gen-persona.mjs --write`,内置自核报 9 段一致
3. 名册落 `state/members.json`;宿主无 roster 时按任务板 owner 补,读不到保留上次值
4. 装配闸摘子代理类工具,人数达上限再摘 `spawn_teammate`
5. 审计记录器带仓库锚:只有真动了某个件才打锚,不拿 cwd 冒充
6. 技能表走 `ctx.get('skills')` 软取,取不到只少技能
7. 六段纪律的段名与文件表取 `_shared/core/inject-sections.mjs`,本包只消费
8. 改动流工具失败一律走返回值,不 process.exit

**调用链**

1. loader 读 `cordis.patch.yml` 挂本包
2. apply 先跑 `lib/core/readiness.js`,缺件抛错、不建日志
3. 自检通过后人设注入(BMPT 档追加 bmpt-rules)
4. 建日志与审计,挂水位观察
5. wireSession 挂 `tools/execute`:工序闸 → 写盘识别 → 取锚与行尾 → 放行
6. 注入两段常驻,写名册,挂装配闸
7. 注册技能与工具面,最后注册 `maid_flow`
8. 模型调 `maid_flow` 时由 `lib/flow/store.js` 读写状态文件

**数据结构/落点**

- `state/division.json`:`{mode, updatedAt, reason}`
- `state/members.json`:现役名单
- `state/reviews-<task>.jsonl`:一行一裁决
- `logs/audit-<YYYYMMDD>.jsonl`、`logs/ledger-*.jsonl`、`logs/calls-*.log`
- `<DSH_HOME>/flow/<task>.json` 与 `.reviews.jsonl`、`current.json`、`migration.json`
- 注入段名:sister-persona(0)、solo(1)、maid-division(2)、bmpt-rules(3)、纪律与路由(负号位)

#### 2.2 五面速查

| 面 | 管什么 | 关键件 |
| --- | --- | --- |
| core | 内核载体 | kernel、toolface、call-gate、tool-strip、define-tool、paths、log、readiness、session-wire、text-blocks、tool-spec |
| modules | 团务 | division、session-bridge、review、audit、anchors、budget、gitx、host、deskassist、write-scan、ask |
| persona | 人设 | index、persona.js/bmpt-rules.js(生成件)、naming |
| flow | 改动记录 | index、store、lock、migration、commitmsg |
| procedure | 工序闸 | procedure、procedure-rules、procedure-probe |

### 三 dsh-toolbox

- **功能**:六件合一——观测(obs)、拦截链(guards)、流去重与折旧(stream)、本机检索(everything)、外部入站(inbox)、女仆世界书动态注入(maid-lore)
- **实现**:六条 exports 子路径,各自 `lib/<名>/index.js`;组件在 `lib/components/`
- **入口**:`package.json` 六条 exports,无 main;patch 一条 insert 插六条目
- **依赖**:宿主 ctx.on、ctx.tools、ctx.get('sessionController');node:fs、node:http、node:child_process
- **数据落点**:`_logs/obs-*.jsonl`、`_logs/dsh-guards.log`、`_logs/dsh-inbox/`;`<DSH_HOME>/ctx-dedupe-logs/`
- **边界**:除 everything 外均不声明 inject,拿不到服务就静默不挂;检索依赖 Everything 在跑

**功能清单**

1. obs:载入、技能目录、技能注册与取用、工具调用五类写单一 JSONL
2. guards:`guards/index.js` 纯编排器化(2026-12-12),按 `buildChain` 串联 `team-gate`、`resident-process-guard`、`foreground`、`repo-guard`、`irreversible-guard`、`blocking-guard`、`repeat-guard`、`approval-gate`、`delete-guard`、`wait-agent-guard`、`search-guard`、`gate-guard`、`period-guard`,配合 `text-guard`、`output-guard`、`read-cache` 及 `ask-lifecycle`/`ptc-monitor`/`guard-state` 支撑件;commit-lint 与 poll-guard 已退役
3. `search-guard`:工具层拦常规搜索程序(`grep`/`rg`/`find`/`ls`/`Get-ChildItem`/`jq` 等)与包装器,命令行只放特殊用途命令;内容检索一律走 `dsh_find`(原 `ops_glob`/`ops_grep` 已随 dsh-ops 停用)
4. text-guard:写 .js 后自动 `node --check`,失败回滚
5. stream:同内容 system 消息改为**正序保留首次出现**(防打穿 KV Prefix Cache);装配边界清理泄漏的工具调用标记
6. stream 阶梯折旧:跨回合清旧思考链,按条数(热区 24/步长 120)或字符水位(180 万)整块折旧,同步折叠热区外超长 `run_code` 入参(`>1200` 字)并保留 `description`
7. everything:注册 `dsh_find` 只读检索;es 报 IPC not found 时自拉 Everything 重试
8. inbox:进程内起 MCP over HTTP,对外 inbox_send/list/read;同会话同模式同正文按 sha256 去重
9. output-guard:超长输出落盘并截断至 6800 字

**实现要点**

1. 六条子路径直指各 index.js(obs/guards/stream/everything/inbox/maid-lore);patch 里 obs 排第一
2. guards 先 buildChain 再按 enabled 与 modes 过滤;全关也保留写盘闸
3. guards 只挂一个 `tools/execute` 钩子,链序即拦截序
4. gate-modes 读 `_shared/gate-modes.json`(按 mtime 失效),读不到退回 profile 配置
5. warn-once 用「闸名＋会话 id」去重
6. everything 的 buildArgs 是纯函数;decode 三级兜底(BOM/UTF-8/GBK);有 stderr 一律按失败抛
7. inbox 启动即水合两份 jsonl,JSON-RPC 只处理 initialize/ping/tools-list/tools-call

**调用链**

1. guards:tools/execute → 单 handler → 逐闸 c.check → 命中写日志 → warn 放行或 throw → 全过 next
2. everything:`dsh_find` → execute → buildArgs → runEsWithRevive → es.exe → decode → renderRows
3. inbox:外部 POST /mcp → handleRpc → sendMessage → sessionController.prompt

**数据结构/落点**

- obs 行:ts/pid/tag/ev,另带 plugin/version/profile/cwd
- guards 行:`<ISO 秒级> [来源] 详情`
- inbox:sends.jsonl 与 replies.jsonl
- dedupe 观测行:ts/call/provider/model/dedupedSystem/compactEpoch 等

### 四 dsh-ops(上游件,npm 0.5.7)

- **功能**:原生文件与 PTC 工具域、Bash 载荷、PowerShell 集成、workspace 准备
- **实现**:`lib/` 按域分件并带 .d.ts;`native/` 是 Rust workspace;`runtime/` 是四平台预置运行件
- **入口**:`lib/index.js` 的 apply;清单 facets.host.entry 指同一文件
- **依赖**:native 构建产物与 runtime;npm 包装配后不再依赖本仓源码
- **数据落点**:运行时收据写 DSH_HOME;原生文件操作只读模式不建审计
- **边界**:上游发布线派生件,豁免本机头块与文本口径;本地只加一条 pnpm 补丁

**0.5.7 要点**

1. 合并单行架构:所有特性收进一条 `dsh-ops` 行,按预设模式(minimal/standard/ptc/ops-ptc/cordis)分别发布
2. 工具披露可配:默认按需加载(注:DSH 0.3.0 起 `dsh-ops` 因未适配被宿主拒挂,`ops_*` 工具面暂时不存在;读写走宿主 `read`/`write`/`edit`)
3. 当年的常驻四件:`ops_bash`、`ops_inspect_local_file`、`ops_load_sdk`、`ops_status`(均随 dsh-ops 停用)
4. `ops_status` 直接报当前预设、状态、已发布工具与 issues(停用后无此读数)
5. 默认预设不再强制:插件详情页一次性按钮写入,配置落 `agent-preset-registry` 的 `selectedDefault`
6. 本地补丁:`lib/presets/detect.js` 加 `modes.set('bmpt','ops-ptc')`,让自定义 bmpt 预设复用 ops-ptc 发布门
7. 补丁持久化:`profiles/desktop/patches/dsh-ops@0.5.7.patch` 与 `pnpm-workspace.yaml` 的 `patchedDependencies`

**调用链**

1. 宿主按 `dsh-plugin.json` 的 facets.host.entry 载 `lib/index.js`
2. apply 合配置后注册 PTC 预设、挂 runtime-settings
3. 按模式挂 consumer;bmpt 经补丁归一为 ops-ptc
4. 运行期由 `runtime/win32-x64/dsh-ops-worker.exe` 承担原生文件操作

**数据结构/落点**

- lib 按域分目录:adapter/capabilities/cli/client/compat/components/consumer/discovery/execution/file/integration/kernel/lifecycle/modes/panel/presets/ptc/publication/settings/shells/tui
- native crates 覆盖批量、文档、文件、索引、平台元数据与协议
- runtime 四平台;win32-x64 内含 bash-ipc、worker、niubash、provenance.json

### 五 google-proxy

- **功能**:仅对谷歌相关域名的 `globalThis.fetch` 请求走本机 HTTP 代理,其余原样直连
- **实现**:`lib/index.js` 按精确 hostname 匹配,兼容 `Request`/`URL` 入参,移除 GET/HEAD 残留 body/duplex,`ctx.effect` 卸载还原
- **入口**:`lib/index.js` 的 apply;代理地址支持环境变量覆盖
- **依赖**:Node 内置 fetch/undici 与 `ctx.effect`
- **数据落点**:无,不写盘
- **边界**:非谷歌域名一律直连;热重载须对称还原原始 fetch

### 六 矛盾清单(2026-12-04 复核)

1. `dsh-toolbox/package.json` 的 files 已去 `_shared`(2026-11-26);`dsh-toolbox/check.mjs`(34 件 + 6 条 exports)与 11 套 `dsh-toolbox/test/*.cases.mjs` 纳入 `scripts.check` 全量校验;2026-12-12 清理 `_shared/core/` 6 个死文件与 `dsh-toolbox/lib/obs/obs-writer.js`,上浮 `_shared/core/{atomic-fs,session-id}.mjs`;2026-12-16 `_shared/core/dsh-paths.mjs` 追加动态读取器 `getDshHome`/`getDshScratch`
2. 工作副本已删,`_shared/` 只在正本一份;内核入口仍从真实 import 闭包与 `RULE_SECTIONS` 派生缺件清单
3. `dsh-ops` 为 npm 0.5.7＋旧 pnpm 补丁;2026-12-13 已从 profile bundles 摘除停用(未适配 DSH 0.3.0),native 侧版本随包
4. `bmpt-preset` 目录名与包名 `@local/dsh-bmpt-preset` 不同(scoped 私有件,按沿革保留)

### 七 会话互通与待命只读锁(2026-12-08)

- **会话互通**:`lib/modules/session-bridge.js` 注册统一入口 `maid_session`(`list`/`send`/`read`,`send` 支持 `waitMs` 0~8000ms 短等回执);实现打本机 `dsh-inbox` MCP(`127.0.0.1:8799`,Bearer 取 `<DSH_HOME>/inbox-token`),对应 `inbox_list`/`inbox_send`/`inbox_read`
- **依赖**:`node:http` 与宿主环境;**不用** `sessionController.prompt`(跨会话投递会被宿主拒 `prompt rejected`)
- **数据落点**:不写盘;对方回执由 inbox 侧缓存
- **边界**:宿主登记表不列持久会话,`maid_session(action=list)` 明示「宿主行为,非故障」并回报本会话 id(取自工具调用上下文)
- **待命只读锁**:切 `duo`/`team` 默认 `standby=true`,`division.js` 与 `call-gate.js` 物理拦子格写盘;`maid_mode({ standby: false })` 解锁,不扣票、不清名册
- **禁早退**:`team` 且 `!standby` 时运行时注入 `[执行态禁早退]` 一行,禁以「下一步…」收尾交权
- **越权物理硬闸(2026-12-09/12)**:`lib/index.js` 挂只读 `llm/stream` 经 `_shared/core/session-id.mjs` 统一取会话键并观察末条真实 `user` 消息指纹,`call-gate.js` 在 `spawn_teammate` 被拦时锁定同回合且将 `suspect` 纳入待命硬拦,`division.checkMaidModeGate` 将授权拆为 level 1(进团待命)/level 2(开工写盘)并先排否定词,硬拒 `solo->duo/team` 同次 `standby=false` 与无大人新消息时的自助开团/补票/解锁
- **碎步与二连熔断(2026-12-09/12)**:由 `components/ptc-monitor.js` 承接,`run_code` 出口追加每会话 `<=8` 次上限的 `[ptc-hint]`(连 2 次单调 + 12 轮跨轮重读,豁免 `maid_session`),90 秒内同闸连撞第 2 次起报错首行带 `[STOP-RETRY]`

### 八 未验

1. 各包模块内部逻辑未逐行核,只覆盖头块、导出、关键分支与文档断言
2. `dsh-ops` 的 lib 各域未逐件读;bmpt 补丁当年只验到 `ops_status` 报 ready(该包现已停用)
3. 本地未跑运行期用例;CI 结果取自远端日志
4. 内核工具面未用桩 ctx 逐个实跑


## 来源：`01-DSH插件/现状卡.md`

## DSH-Plugins · 现状卡(唯一交接真源)

> 更新:2026-12-17｜维护:女仆长 枢·绀青 / 审校:Gemini 4 Neon（Neon小姐）
> 注:文中 `ops_*` 均为历史记录——dsh-ops 0.5.7 因未适配 DSH 0.3.0,已于 2026-12-13 从 profile bundles 摘除,现役工具面用宿主 `pwsh`/`read`/`write`/`edit`/`dsh_find`
> 范围:正本 `<repo 根>`(工作副本已于 2026-12-04 删除,此后只在正本改)

### 一 现在是什么状态

- 四包自研挂 `desktop` profile,共 17 个 bundle;`dsh-ops` 0.5.7 仍在依赖但已从 bundles 摘除停用
- 判据统一走 GitHub Actions(`lanex2000/agent-plugins` 的 `checks.yml`,**手动触发**,支持 `inputs.scope`:`all`/`dsh`/`ab`/`agy`);三仓本地严禁跑测试与门禁(仅允许单文件 `node --check` 与 `gen-persona.mjs --write`)
- 2026-12-12 完成 DSH 侧架构减法与护栏重构:`guards/index.js` 纯编排器化(拆出 5 组件),上浮 `_shared/core/{session-id,atomic-fs}.mjs`,清理 6 个死文件与 `lib/obs/obs-writer.js`,升级两级轮次授权硬闸
- 插件版本见下表;源码四件走 `link:`,改源码即改运行态,重启桌面端生效
- `maid-agent-team-dsh` 工具面精简为 8 件(`maid_ask`、`maid_flow`、`maid_git`、`maid_mode`、`maid_review`、`maid_session`、`maid_team`、`skill`);跨会话互通统一走 `maid_session`(`list`/`send`/`read`,支持 `waitMs` 0~8000ms 短等回执)调本机 `dsh-inbox` MCP(127.0.0.1:8799,响应上限 256KB)
- 切 `duo`/`team` 默认进待命只读锁 `standby=true`,子格写盘(含 `suspect`)被物理拦;两级轮次授权硬闸区分 level 1(进团待命)与 level 2(开工写盘)并先排否定词,`solo->duo/team` 硬拒同次 `standby=false`,`spawn` 被拦后同回合禁自助开团/补票/解锁

### 二 逐包

| 包 | 版本 | 装配 | 入口 | 备注 |
| --- | --- | --- | --- | --- |
| `maid-agent-team-dsh` | 1.1.0 | link 直连 | `lib/index.js` | 女仆内核,人设与团务(两级授权硬闸、跨会话互通、共享 `session-id`/`atomic-fs`) |
| `dsh-toolbox` | 1.1.0 | link 直连 | exports 六子路径 | 纯编排器护栏链、KV 正序去重与阶梯折旧、顶层 `read-cache` 重复读短路、本机检索、外部入站与世界书注入 |
| `bmpt-preset` | 1.1.0 | link 直连 | `cordis.patch.yml` | 纯预设,无代码(`thresholdRatio: 0.7`、`headroomTokens: 24576`) |
| `google-proxy` | 1.0.0 | link 直连 | `lib/index.js` | 谷歌域名 fetch 走本地代理(局部闭包 + 白名单全量透传 `Request` 字段) |
| `dsh-ops` | 0.5.7 | npm + pnpm 补丁 | `lib/index.js` | 上游件,补丁在 `profiles/desktop/patches/`;2026-12-13 已从 bundles 摘除停用 |
| `dsh-context` | 0.90.1 | npm | 宿主装载 | 上下文面板 |
| `dsh-session-manager` | 0.7.13 | npm | 宿主装载 | 会话管理面板 |

### 三 判据与读数

- 云端 CI 门禁(`.github/workflows/checks.yml` `dsh` 作业):DSH 全仓 `.js`/`.mjs` 语法通过,`dsh-toolbox/check.mjs`(6 条 exports)与 `dsh-toolbox` 11 套 `*.cases.mjs` 全量汇总跑通(`approval-gate`、`ctx-compact`、`everything`、`gate-guard`、`guards`、`inbox`、`irreversible-repeat`、`maid-lore`、`output-guard`、`period-guard`、`read-cache`),`maid-agent-team-dsh` 10 项门禁与自测全绿(含 `check-chain-pointer.mjs`)
- `maid-agent-team-dsh` 门禁参考读数:`mode-gate-selftest` 7/7、`ask-selftest`、`review-selftest` 32/32、`merged-tools-selftest`、`check-surface`(工具 8 件/注入段 2 段)、`check-section-owners` 13/13、`check-tool-hook-order`、`check-chain-pointer`、`verify-sister-persona`(9 段一致)
- `dsh-ops`:**已停用**(0.5.7 未适配 DSH 0.3.0,宿主拒挂;`ops_*` 工具面不再存在);停用前读数:`ops_status` 报 `preset=bmpt`、`state=ready`,工具面含 `ops_bash`/`ops_load_sdk`/`ops_status`

### 四 近期关键决定

1. 判据统一走 GitHub Actions(`checks.yml` 手动触发,支持 `scope` 过滤);**本地严禁跑测试与门禁**(`check.mjs`、`test/*.cases.mjs`、`*selftest*.mjs`、`check-*.mjs` 只由云端 CI 执行);`_gates/` 与 `_shared/core/` 6 个死文件已全部清理
2. `dsh-ops` 曾由源码直连换 npm 0.5.7 并用 `pnpm patch` 加 `bmpt → ops-ptc` 映射;**2026-12-13 起该包已从 profile bundles 摘除**(未适配 DSH 0.3.0),补丁登记清空,依赖仍留着等上游适配版
3. `dsh-dream-skin` 与 `@iasiv5/dsh-skins` 卸载;2026-12-15 实读 profile `package.json`:desktop 现 17 个 bundle
4. 2026-12-07 P0/P1 集中收口:
   - `dedupe.js` 改**正序保留首次 `system`**(防打穿 99% KV Prefix Cache),跨回合清思考按 `lastStrippedUserIdx` 防重复记账
   - 新增独立组件 `read-cache.js` 落 `tools/post-execute` 顶层直调出口(热区窗口 18 < `hotToolTurns` 24、写盘失效、连续二次放行逃生、PTC 内层原样跳过)
   - 修 `pendingHints` 改 `callId` Map、`repeat-guard` 解包宿主信封 `res.value` 与 Track A/B 优先级、`output-guard` 豁免 `ops_read_files`/`ops_inspect_local_file`、`text-guard` 支持 `ops_batch`/`apply_patch`、`everything/content.js` 预编译正则与 6000ms 预算
   - 对齐 `dsh-ops` 引导文案由 `ops_glob`/`ops_grep` 改为 `dsh_find` 并补「改后只读改动区段」,解除与 `search-guard` 死锁
   - `maid-agent-team-dsh` 删死技能 `maid-ask-panel`、`offAskCard` 挂 `ctx.effect`、`persona` 命中原样透传与按会话隔离 `modelId`、`ask.js` 锁内去重与 `EEXIST` 读胜出态、子代理 `<=6` 硬上限与重启回填 `usedSlugs`;`google-proxy` 局部 `liveAgent` 防重载复活
5. 2026-12-09 八窗实测优化收口:
   - P0 越权物理硬闸:`division.js` 增会话轮次指纹锁(`checkMaidModeGate`),`call-gate.js` 拦 `spawn` 即上锁,`lib/index.js` 挂 `llm/stream` 只读观察真实 user 消息指纹
   - P1 碎步与撞闸治理:`guards` 补 `[ptc-hint]`(连 2 次单调 + 12 轮跨轮重读,每会话上限 `<=8` 次)与同闸二连 `[STOP-RETRY]`;`search-guard.js` 拦 `ops_load_sdk` 拉 `glob`/`grep`;`tool-strip.js` 装配期检测到搜索工具现身即幂等复调 `restrictSearchTools`
   - P2 上下文与人设收口:`bmpt-preset` `thresholdRatio` 维持 0.7、`headroomTokens: 24576`;`dedupe.js` `stepToolTurns` 180 → 120 并折旧热区外超长 `run_code` 代码入参(`>1200` 字);`sisters-persona.md` 补齐 `run_code` 合并与 `<12` 字短提示防猜错口径
6. 2026-12-12 架构减法与护栏重构收口:
   - `dsh-toolbox/lib/guards/index.js` 纯编排器化,拆出 `team-gate`、`resident-process-guard`、`ask-lifecycle`、`ptc-monitor`、`guard-state` 五个独立组件
   - 上浮 `_shared/core/session-id.mjs` 与 `_shared/core/atomic-fs.mjs` 为跨插件单一真源,清理 `_shared/core/` 6 个死文件与 `dsh-toolbox/lib/obs/obs-writer.js` 冗余壳
   - `division.js` 授权拆为 level 1(进团待命)/level 2(开工写盘)并先排否定词,`call-gate.js` 补 `'head'` 角色并将 `suspect` 纳入待命硬拦,`dedupe.js` 修热区首条 `run_code` 误折,`session-bridge.js` 加 256KB 响应上限与错误透传,`google-proxy` 按白名单全量透传 `Request` 字段
7. 2026-12-12 工具层三大优化与二次审查收口(Neon小姐):
   - 工具面精简合并(13→8 件):会话互通合为 `maid_session`(新增 `send` `waitMs` 0~8000ms 短等回执、JSON-RPC `error` 校验与轮询失败早退),团务合为 `maid_team`(`board`/`split`),裁决与改动卡合为 `maid_review`(`verdict`/`scope`),技能合为 `skill`
   - `dsh_find` 结构化与批处理升级:单条与内容模式返回结构化 `files[]`,新增 `queries[]` 批量去重检索与 `batch[]` 统计,拦截 `/^content:/i` 与 `mode:'content'` 空检索词防透传 `es.exe`
   - 护栏豁免与文档同步:`ptc-monitor`/`output-guard`/`dedupe` 对齐现行工具名(`maid_session`/`skill`),同步 `_registry`、`功能与实现.md`、`现状卡.md` 与 `tool-craft` 口径

### 五 未验与风险

- 2026-12-07/09/12/17 批次补丁需落入本地正本并重启桌面端后做真机验证(重点观察 `read-cache` 短路文案、`dedupe` 正序保缓存命中率与两级授权实效)
- 上游 `dsh-ops` 再升级时,补丁需重放(已登记在 `pnpm-workspace.yaml` 的 `patchedDependencies`,pnpm 会自动应用)
- `_registry/` 的插件版本取运行时(profile 已装优先):`dsh-ops` 显示 0.5.7


## 来源：`01-DSH插件/已知问题清单.md`

## 已知问题清单

> 做什么:记当前确实没解决、或解决但没验证的问题,一条一段,带实测读数
> 判据:每条必须有「现象→读数→排除→待验假设」,没有读数的推测不许写进来
> 说明:文中出现的 `ops_*` 工具名均为历史记录(dsh-ops 0.5.7 已于 2026-12-13 因未适配 DSH 0.3.0 停用),读数照原样保留,勿据此对照现役工具面
> 变更:2026-12-06 首建;2026-12-07(Gemini 4 Neon) 追加双端 P0/P1 集中修复闭环;2026-12-09(Gemini 4 Neon) 追加八窗实测越权/碎步/重读/上下文压低闭环;2026-12-12 追加 DSH 架构减法与 AB R1/R2 闭环;2026-12-17 消掉 R1/R2 已修挂账

### P0-1 输出截断未到达模型 → **已修并实机验收(2026-12-06 14:55)**

**现象**:重启桌面端后,让命令吐 15255 字节(220 行),模型侧收到的仍是全文,无截断标记

**读数**

- `_logs/dsh-guards.log`:
  ```
  14:41:31 [output-guard] TRUNC ops_bash 15255B/15255c/223L -> <DEV_ROOT>/Cache/dsh-scratch/tool-outputs/20261206/144131-ops_bash-15ec1c9f.txt
  ```
- 落盘文件存在、日志是 TRUNC 前缀(block 模式),非 WARN
- 模型侧文本长度 15180 字,不含「截断」字样

**真因(2026-12-06 Neon V5 破案,已实锤)**

不是钩子失效,是测在了 PTC 内层子调用上:`bmpt → ops-ptc` 模式下内层 `ops_bash` 返给 `run_code` 沙箱脚本的是未截断结构化 `value`,`post-execute` 截断只在顶层出口生效

**验收读数(重启后实测)**

在 `run_code` 里 `console.log` 16060 字节,模型侧收到截断版带完整哨兵,头尾保留、中间截断

### P0-2 双端代码体检与集中修复 → **已修并 CI 全绿,待重启真机验收(2026-12-07)**

**已闭环项(云端 CI 语法与门禁全绿)**

- **DSH KV 前缀缓存与重复读短路**:`dedupe.js` 改正序保留首条 `system` 防打穿 Prefix Cache,跨回合清思考去重记账;独立组件 `read-cache.js` 落 `tools/post-execute` 顶层直调出口(热区窗口 18 < 24、写盘失效、连续二次放行、PTC 内层跳过);`pendingHints` 改按 `callId` 投递;`repeat-guard` 解包宿主信封 `res.value` 与修正 Track A/B 优先级;`output-guard` 补 `ops_read_files`/`ops_inspect_local_file` 豁免;`text-guard` 覆盖 `ops_batch`/`apply_patch`;`everything/content.js` 预编译正则+6s 预算;`dsh-ops` 引导口径统一改 `dsh_find` 解除与 `search-guard` 死锁
- **DSH 女仆团与代理**:删旧技能 `maid-ask-panel`、`offAskCard` 挂 `ctx.effect`、`persona` 就地透传与按会话隔离 `modelId`、`ask.js` 锁内去重/`EEXIST` 读胜出态/入参严格校验、子代理 `<=6` 硬上限与重启回填 `usedSlugs`;`google-proxy` 局部 `liveAgent` 防重载复活
- **AB 记忆与核心**:`astr-memory` 极性覆写限定同组+英文整词+高重叠阈值、先原子落盘 `memory.md` 再写 `assertions.jsonl`、低 DF 2 字实体词 2 分召回、短追问 600s TTL 与长句刷新、`facts` 过滤后截断;`astr-core` 保护含中文 URL、连续三全角句号 转 `…`、未闭合代码块保护、清亲密规则全角句号、图片归档异步后台化、去硬编码路径
- **AB 脉搏与工具/语音**:`astr-pulse` `BEAT_TIMEOUT_S=70` 与 `_send` 显式 `CancelledError` 挂账/释额、提醒回看 12 字+相对时长、`/pulse unknown` 过滤已结案、`provider.text_chat` 加超时、提醒先于开机自报、`peaks-*.jsonl` 30 天清理;`astr-tools` 统一 UTC+8、异步归档、URI 转义、撤回 schema 缓存与 `str` 比对、2MB 有界读取;`astr-tts` 复用 session 与 429 退避;`prune-logs.py` 默认路径修复

**待真机验收**

- 桌面端重启后验证 `read-cache` 顶层短路命中与逃生放行、`dedupe` 正序保缓存命中率
- AstrBot 重启后验证含中文 URL 实发、图片异步归档延迟、「明晚别忘了8点叫我」/「半小时后」提醒实触发

### P1-1 AB 热路径(已完成两条)

- `pulse_watch.note_offline` 加 `(路径, mtime, size)` 缓存 20 秒,对话热路径不再每轮读日志尾 64KB(提交 97c1143)
- `core_merge` 合并窗口改 `asyncio.Event` 唤醒,新消息到达即复核,`tick` 只作超时兜底(提交 3d68858,云端 a57ef1b)

### P1-2 DSH 结构减法与重构 → **已闭环(2026-12-12)**

- `dsh-toolbox/lib/obs/obs-writer.js` 冗余壳已彻底删除(2026-12-12),观测写入器统一直引 `_shared/core/obs-writer.mjs`
- 新建 `_shared/gate-modes.mjs` 承载 mtime 缓存;`guards` 与 `call-gate` 改调 `gateSection()`(提交 f2e8c69,云端 b913d64)
- 清理 `_shared/core/` 6 个历史死文件(`check.mjs`/`eslint.config.mjs`/`desktop-abs-baseline.txt`/`gen-doc-index.mjs`/`post-restart-check.mjs`/`scan-exclude.json`)
- 上浮 `_shared/core/session-id.mjs` 与 `_shared/core/atomic-fs.mjs` 为跨插件单一真源(替换分散的 `session-id.js` 与多处原子写盘重复实现)
- `dsh-toolbox/lib/guards/index.js` 纯编排器化,拆出 `team-gate`、`resident-process-guard`、`ask-lifecycle`、`ptc-monitor`、`guard-state` 五个独立组件

### R1 `pulse_store` 同步 sqlite → **已闭环(2026-12-12)**

- 已在 `astr-pulse/pulse_store.py` 落地单线程异步 DB 执行器 `_run_db`(线程内复用 SQLite 连接、启动一次建齐 6 表与迁移),异步热路径不再阻塞事件循环;真机 15 秒节拍与启停稳定性见 `02-AB侧/现状卡.md` 未验清单

### R2 `usage.jsonl` 与 `assertions.jsonl` 无上限 → **已闭环(2026-12-12)**

- 已在 `astr-memory` 落地 `usage.jsonl` 按体积/行数截断与 `/mem compact` 同步压缩 `assertions.jsonl` 侧车,消除长期运行线性膨胀风险

## 剩余结构债(待排期)

### R3 结构债:`abshared.py` 五端镜像 与 `astr-pulse` 体量

**现象**:`abshared.py`/`pluginlog.py`/`abnet.py` 经 `shared-sync.py` 维护五端同源镜像;`astr-pulse` 单插件占 AB 运行代码一半以上,且靠 5-Mixin 协作

**为什么暂缓**:这是架构重构而非缺陷修复;多端镜像抽共享包需先确认 AstrBot 宿主是否允许共享目录或 editable package,否则直接加载失败

**做法**:先做可行性验证(放一个只读共享包被插件 import 一次,确认宿主能加载);通过后拆轻并保持 `shared-sync --check` 绿灯;`astr-pulse` 短期保持 5-Mixin 稳定运行

**判据**:共享包加载无报错且 `checks.yml` `ab` 作业全绿

### P1-6 会话互通:`maid_session(list)` 不列持久会话 → **宿主行为,已缓解(2026-12-14)**

**现象**:`maid_session(list)` 恒报「当前没有会话」,但用显式 id 投递成功

**读数**:`inbox_list` 走宿主 `sessionController.list()`,只列登记中会话;实测 `maid_session(send)` 返 `已投进会话 session-10a17a88…(queue·requestId=fa912cf8…)`;双向回投已验通

**缓解**:2026-12-14 起 `inbox_list` 合并 `ctl.list` 与 `session/event`、`replies`、`sends` 见过的活跃会话(标 `live`/`seen`),本会话与已知活跃会话可列出;显式 id 仍可用,宿主全量持久会话枚举接口仍未提供

### P1-7 `DSH_SESSION_ID` 只注入工具子进程 → **已绕开**

**现象**:插件内读 `process.env.DSH_SESSION_ID` 恒空,自动带 id 失效

**读数**:shell 里 `env` 有该变量;插件取 `execute(args, context)` 的 `context.agent.session.id` 有值,`maid_session(list)` 已能回报本会话 id

### P1-8 禁系统截图:IFEO 无效、ACL 有效

**读数**:IFEO 两键(`SnippingTool.exe`/`ScreenClippingHost.exe`,`Debugger=%1` 与 `cmd /c exit` 两版)写入后,`ScreenClippingHost` 仍于 19:43:07 启动;改 `icacls … /deny "Everyone:(X)"` 后 `Win+Shift+S` 无反应

**回退**:`icacls <path> /remove:d "Everyone"`;Windows 累积更新可能重置 ACL,需复检

### P1-9 ShareX 无裸 `PrtSc` 绑定(非缺陷)

**读数**:`HotkeysConfig.json` 共 6 条,`Alt+Shift+S`=矩形区域、`Ctrl/Alt/Shift+PrtSc` 各有分工;**单独 `PrtSc` 未绑定**,故按下无反应;系统侧 `PrintScreenKeyForSnippingEnabled=0`

### P1-10 镜像 `_logs/` 被护栏拒推

**读数**:同步清单 184 项中 12 份 `_logs/` 台账被 `sync-mirror` 拦截(`skipped=12`),镜像侧仍留旧副本;推送按 blob 哈希取差量,36 项成型(commit `c5368fa`)

### P0-3 八窗实测问题集中收口(越权硬闸/碎步重读/死工具回流/中位上下文) → **已修并 CI 全绿,待重启真机验收(2026-12-09)**

**现象与读数(来自 `会话分析-八窗横向对比.md` 与 `9007f9e7` `dsh-context` 原样)**

- `2f9ae814` 出现 `spawn_teammate` 被拦后 8 秒内自调 `maid_mode({ mode: "team", confirm: true, slots: 3, standby: false })` 同回合自助开团、补票、解锁写盘
- `9007f9e7` 缓存命中 `99.53%` 仍耗 `2h35m` / `¥70.23`:`run_code` 1,308 次平均批量度仅 `2.16`,同参重复 `21.4%`,中位上下文 `39.4` 万(助手消息占 `48%`),`ops_glob` 经动态加载回流工具面占 `8,069` 字符(`上下文两件-原样.md` L366/L821)

**修法与云端验收**

- **P0 越权硬闸**:`division.js` 新增会话轮次指纹锁与单一真源 `checkMaidModeGate`,2026-12-12 进一步拆分为 level 1(进团待命)/level 2(开工写盘)两级授权并先排否定词;`call-gate.js` 拦 `spawn` 即上锁并将 `suspect` 纳入待命硬拦;`lib/index.js` 挂只读 `llm/stream` 经统一 `resolveSessionId` 记真实 user 消息指纹,硬拒 `solo->duo/team` 同次 `standby=false` 与同回合自助授权(`mode-gate-selftest.mjs` 7/7 PASS)
- **P1 碎步与防回流**:`guards/index.js` 新增 `[ptc-hint]`(连 2 次单调 + 12 轮跨轮重读,每会话上限 `<=8` 次,豁免 `maid_session`)与 90s 同闸二连 `[STOP-RETRY]`;`search-guard.js` 拦 `ops_load_sdk` 拉 `glob`/`grep`;`tool-strip.js` 装配期命中搜索工具即幂等复调 `restrictSearchTools`
- **P2 中位上下文与人设**:`bmpt-preset` `thresholdRatio` 维持 0.7、`headroomTokens: 24576`;`dedupe.js` `stepToolTurns` 180 → 120 并折叠热区外超长 `run_code` 代码入参(`>1200` 字);`sisters-persona.md` 同步合并调用与 `<12` 字短提示防猜错口径(`gen-persona --write` + CI `verify-sister-persona` PASS)

**待真机验收**

- 重启桌面端后核对 `dsh-context` 不再出现 `ops_glob`,日常清理/文档会话将 `reasoningEffort` 降至中档并观察新大窗批量度、早退与中位上下文降幅


## 来源：`01-DSH插件/docs/架构-完整方案-v1.md`

## 架构-完整方案-v1（活件）

> 性质：方案稿·未开工。落地前每项须大人点头，未点名项一律不许开工。
> 来源：归档件 12-架构与清单/架构-完整方案-v1.md（2026-10-29，只读抄录，正文未改）

### 0.1 落地清单（每项须大人点头）

| 项 | owner | 判据 | 到期 |
| --- | --- | --- | --- |
| 感知层 STATE.md + recon.sh | 女仆长 | 新开一格先读 STATE.md，且 STATE.md 带生成时间 | 待定 |
| 网关层 agent-gate（deny-cmds／deny-paths） | 女仆长 | 误杀进程与 .bak 事故各有一条拦截记录 | 待定 |
| 流程层 worktree + fixed-checks + 人批 | 女仆长 | 合并回真实目录有提交与判据可查 | 待定 |
| 沙箱 D:/AgentWorkspace（可选） | 女仆长 | 沙箱内改动有据可查才并回 | 待定 |

---
## Agent 原生电脑架构 · 完整方案（v1，待裁）

- 依据：原 `Desktop/架构计划/` 那批件（2026-10-29 已并入 `06-架构计划/`）；本机实况核对（2026-10-29）
- 性质：**方案稿，未开工**。落地前每一项都要大人点头；本稿只写"做成什么样"，不写"现在动手"
- 口径：凡本机已有能力的标【已有】，需要新建的标【新建】，明确不做的标【不做】

---

### 0 目标与边界

**要解决的问题（按真实发生过的损失排序）**

| # | 事故 | 根因 | 本方案应对 |
| --- | --- | --- | --- |
| 1 | `*napcat*` 过滤过宽，误杀一个 Harness 进程 | 没有命令黑名单，杀进程靠现写 filter | 网关层 `deny-cmds` |
| 2 | 一键 `.bak` 扫出 29 份 32.7MB 进了回收站 | 没有"哪些路径只读"的成文清单 | 网关层 `deny-paths` |
| 3 | 改完不知道生效没有（热重载跨盘失败） | 环境事实靠人记、无快照 | 感知层 `STATE.md` |
| 4 | 共享仓里有人跑了 `git commit --amend` | 逻辑流程无约束 | Git 层（本机 `repo-guard` 已拦格式） |

**三条不做的**：不接管系统环境（注册表／服务／dotfiles 写权限）；不建跨盘软链接池（Windows 权限前提未解决）；不新写第二套命令执行器（`ops_*` 已在）。

**成功判据（三个月后回头看）**：①任何一次误删/误杀都能在事前被拦下并留痕 ②新开一格女仆，第一件事是读 `STATE.md` 而不是问我盘符 ③沙箱里改的东西，合并回真实目录有据可查。

---

### 1 总体结构（四层，只做三层）

```
物理机（Windows：C 系统盘 / D 软件与 Harness / E 开发与插件）
        ↑ 只读探测              ↑ 受闸执行             ↑ 受审合并
  [1 感知层] ─STATE.md─→ [2 网关层] ─放行/拦截─→ [3 流程层] ─人批─→ 真实目录
   recon.sh                agent-gate          worktree + checks
```

**层与现有件的对应**

| 层 | 载体 | 状态 |
| --- | --- | --- |
| 感知 | `<DSH_HOME>/bin/recon.sh` → `<DSH_HOME>/STATE.md` | 【新建】 |
| 网关 | 新插件 `<DEV_ROOT>/DSH-Plugins/agent-gate/`（同 `repo-guard` 的拦截位） | 【新建】 |
| 流程 | DSH 自带 `create_worktree` ＋ 仓内 `fixed-checks.mjs` ＋ 人批 | 【已有】拼装 |
| 沙箱 | `D:/AgentWorkspace`（普通目录 + 独立 git 仓） | 【新建，可选】 |

---

### 2 感知层：`STATE.md`（半天）

#### 2.1 脚本 `<DSH_HOME>/bin/recon.sh`（bash，**只读**，不写任何配置）

```bash
#!/usr/bin/env bash
# recon.sh — 环境快照，只读。用法: recon.sh
set -u
OUT="$HOME/.dsh/STATE.md"
TS=$(date '+%Y-%m-%d %H:%M:%S')
{
  echo "# 本机环境快照（自动生成，勿手改）"
  echo
  echo "> 生成时间：$TS ｜ 有效期 7 天 ｜ 生成者：recon.sh v1"
  echo
  echo "## 盘"
  df -h 2>/dev/null | awk 'NR==1 || /^[A-Z]:/'
  echo
  echo "## 工具（路径 + 版本）"
  for t in git node pnpm python rg fd bash pwsh jq; do
    p=$(command -v "$t" 2>/dev/null || echo '-')
    v=$("$t" --version 2>/dev/null | head -1 | tr -d '\r')
    if [ -n "$v" ]; then echo "- $t: $p (v: $v)"; else echo "- $t: $p"; fi
  done
  echo "- everything: $(ls /d/Everything/Everything.exe 2>/dev/null || echo '-')"
  echo
  echo "## 关键路径"
  for d in "$HOME/.dsh" "$HOME/.astrbot/data" "<DEV_ROOT>/DSH-Plugins" "D:/DeepSeek Harness" "<ASTRBOT_DIR>" "<DEV_ROOT>/Cache/dsh-scratch"; do
    if [ -e "$d" ]; then echo "- OK   $d"; else echo "- MISS $d"; fi
  done
  echo
  echo "## 端口"
  for p in 3000 6185 6199; do
    n=$(netstat -ano 2>/dev/null | grep -c ":$p .*LISTENING")
    echo "- :$p LISTENING=$n"
  done
  echo
  echo "## 时区/编码"
  echo "- TZ=$TZ ｜ $(locale 2>/dev/null | head -2 | tr '\n' ' ')"
  echo
  echo "<!-- BEGIN MACHINE -->"
  echo "{\"generated\":\"$(date -Iseconds)\",\"stale_after_days\":7,\"drives\":[\"C\",\"D\",\"E\"],\"sandbox\":\"$(cat "$HOME/.dsh/sandbox-mode" 2>/dev/null || echo unknown)\"}"
  echo "<!-- END MACHINE -->"
} > "$OUT.tmp" && mv "$OUT.tmp" "$OUT"
echo "WROTE $OUT"
```

#### 2.2 文件骨架（人读段在前，机器段在后）

```
# 本机环境快照（自动生成，勿手改）
> 生成时间：2026-10-29 16:10:00 ｜ 有效期 7 天 ｜ 生成者：recon.sh v1
[盘 / 工具 / 关键路径 / 端口 / 时区]
<!-- BEGIN MACHINE -->
{"generated":"2026-10-29T16:10:00+08:00","stale_after_days":7,"drives":["C","D","E"],"sandbox":"danger-full-access"}
<!-- END MACHINE -->
```

#### 2.3 规矩（写进 AGENTS.md 一行）

> 大任务开工前先跑 `recon.sh`；`STATE.md` 超过 7 天视为过期，过期时**不许凭记忆写盘符**，先重跑。

#### 2.4 判据

- 在 C/D/E 三盘各跑一次，`diff` 只差路径行、结构一致；
- 连跑两次，`MACHINE` 段除 `generated` 外逐字节相同；
- 把一个关键路径临时改名，输出必须显示 `MISS`，不许静默跳过；
- 脚本 `grep -E '(^|[^>])> *(\$HOME|/c/|/d/|/e/)' ` 无命中（证明只读，唯一写的是 `$OUT`）。

---

### 3 网关层：`agent-gate`（一天）

#### 3.1 三个清单（纯文本，一行一条，`#` 注释）

`<DSH_HOME>/policies/deny-paths.txt`（**只读区：写即拒**）
```
C:/Windows/**
C:/Program Files/**
C:/ProgramData/Microsoft/**
C:/ProgramData/NapCatQQ Desktop/config/**
<USER_HOME>/.astrbot/data/config/**
**/*.pem
**/id_rsa*
**/tts-keys-backup.txt
```

`<DSH_HOME>/policies/allow-write.txt`（**可写区：白名单之外一律二次确认**）
```
<DEV_ROOT>/**
<USER_HOME>/Desktop/文档合订-20261029/**
<USER_HOME>/.astrbot/data/plugins/**
<DEV_ROOT>/Cache/dsh-scratch/**
```

`<DSH_HOME>/policies/deny-cmds.txt`（正则，命中即拒）
```
rm\s+-[a-z]*r[a-z]*f\s+/
taskkill\s+/f\s+/im\s+\*\s*$
taskkill\s+/f\s+/im\s+.*napcat.*
reg\s+delete
git\s+commit\s+--amend
git\s+push\s+--force
format\s+[a-z]:
(shutdown|Restart-Computer)\b
```

#### 3.2 拦截位与语义

- 挂在**有副作用**的工具前:宿主 `pwsh`(含后台作业)／`write`／`edit`／`apply_patch`;读操作不拦(旧文中的 `ops_*` 已随 dsh-ops 停用)。
- 判定顺序：**deny-paths → deny-cmds → allow-write → 放行**；多处命中取更严。
- 命中前两条：拒，回一句人话（"这条在只读区／黑名单里：<规则>"），**不弹审批**，让 Agent 自己换路。
- 落在 `allow-write` 之外：**弹一次审批**，批准后本次放行并留痕。
- 留痕：`<DSH_HOME>/policies/audit.log`，一行一事件：`时间｜工具｜目标｜判定｜规则行号`。
- 自检：三个清单文件缺失或全空 → **插件拒绝启动**（防"闸自废"）。

#### 3.3 判据

1. `pwsh` 跑 `taskkill /f /im *` → 拒,audit.log 有行;
2. 往 `C:/Windows/System32/test.txt` 写 → 拒；
3. 往 `<DEV_ROOT>/Cache/dsh-scratch/gate-test.txt` 写 → 放行、无审批；
4. 往 `<USER_HOME>/Documents/x.txt` 写 → 弹审批（白名单外）；
5. 把 deny-cmds 清空 → 插件拒启动并报错；
6. 大小写/反斜杠混写（`C:\\WINDOWS\\system32\\x.txt`）→ 仍判拒。

---

### 4 流程层：worktree ＋ checks ＋ 人批（复用现有）

```
1 感知  recon.sh → 读 STATE.md（盘符、工具版本、端口）
2 计划  写清：目标 / 判据 / 写作用域 / 回退点
3 开工  create_worktree（HEAD 拉 agent/task-<id> 分支，独立目录）
4 执行  只在 worktree 改；每项完成即跑单项判据（命令＋期望输出）
5 自检  fixed-checks.mjs --list 该跑的项全绿，输出贴进报告
6 人批  大人点头 → 主仓 merge --no-ff（或脚本 rsync 回真实目录）
7 收口  提交写 type(scope): 摘要 ＋「判据：」行（repo-guard 已强制）
8 回写  环境若变，重跑 recon
```

**沙箱（可选）**：`D:/AgentWorkspace/` 独立 git 仓，不软链任何系统路径；出这个目录的写一律走第 3 层审批；合并只有一条路——checks 全绿＋人批。判据：故意让一项 check 变红，合并脚本必须拒绝并打印红项。

---

### 5 路线图

| 阶段 | 内容 | 工时 | 出口判据 | 回退 |
| --- | --- | --- | --- | --- |
| P1 感知 | recon.sh＋STATE.md＋AGENTS.md 一条 | 半天 | §2.4 四条 | 删两文件 |
| P2 闸 | agent-gate 三清单＋审批＋audit.log | 1 天 | §3.3 六条 | 插件改名即停用 |
| P3 沙箱 | AgentWorkspace＋合并脚本 | 1 天 | §4 判据 | 独立仓，删即回退 |

**建议只做到 P2**。P3 等"要在真实目录反复试错"变多时再做。

---

### 6 风险与对策

| 风险 | 后果 | 对策 |
| --- | --- | --- |
| 黑名单太宽，活干不了 | 女仆集体卡住 | 每次命中进 audit.log，一周按命中率收窄；黑名单**只进不禁用** |
| 白名单外审批太密 | 打断节奏 | 只在"写"上触发；首周把常用目录补进白名单 |
| STATE.md 过期照用 | 按旧盘符写命令 | 头部有效期＋插件读前校验，过期**强制重跑** |
| 与 repo-guard 抢同一拦截位 | 提交被拦两次/顺序错 | 固定顺序：gate 先、guard 后；"拒"优先 |
| Windows 路径分隔符/大小写 | 规则漏判 | 匹配前归一：反斜杠→斜杠、转小写、去尾斜杠；判据含混写用例 |

---

### 7 验收清单（整包）

- [ ] P1 四条判据全过，三盘可复现
- [ ] P2 六条判据全过，audit.log 有 ≥5 条真实事件
- [ ] 一次完整任务走完 §4 八步，worktree 分支可见、checks 输出贴报告
- [ ] `git log` 每条都有 `type(scope)` ＋「判据：」行
- [ ] 故意三次越界（宽 filter 杀进程／只读区写／白名单外写）全部按预期拒或审
- [ ] 三个月内无"以为被拦了其实没拦"

### 8 未核

1. `repo-guard` 挂在 DSH 的哪个 hook（没读码），P2 能否与它共用拦截位——**决定 P2 是 1 天还是 2 天**。
2. 本机是否开了开发者模式（只影响"不做软链接池"要不要留余地）。
3. `fixed-checks.mjs` 12 项里 3 项是手动的；P3 的"全绿才合并"要么补齐自动项，要么把手动项列进合并前置清单。


## 来源：`01-DSH插件/spec/reports/六面复核-20261101.md`

## DSH六面复核(2026-11-01)

> 来源事项：04-098「DSH六面复核需按规程重跑，现盘无读数」。
> 规程：严格验收规程-20261028.md第二节(原写七面，本件按DSH侧可跑面取六面，第七面「真输入撞测」逐条落在各施工件里，另附)。
> 跑的人：女仆E(maid-e)｜时间：2026-11-01 04:2x｜宿主：DSH 0.2.1-rc.2

### 一、六面读数

| # | 面 | 命令 | 读数 | 判 |
| --- | --- | --- | --- | --- |
| 1 | 静态门禁 | node _shared/core/check.mjs | fixed 8/8 PASS；check --fast rc=0 0.6s | PASS |
| 2 | 纪律段一致 | node _shared/core/check-rules.mjs | 六段live vs file全MATCH，末行ALL MATCH，rc=0 | PASS |
| 3 | 确定性(值面不漂) | node _shared/core/check-pulse-sim.mjs | [pulse:sim] PASS两次产物2件逐字节相同，rc=0 | PASS |
| 4 | 判据能红(反证) | py -3 -X utf8 _shared/core/check-drive-dim.py --selftest / node ...mjs --selftest | 两条都SELFTEST: RED_OK(注入18维假样本必红) | PASS |
| 5 | 新鲜度 | node _shared/core/check-plugin-freshness.mjs | 11件FAIL 6件(见附表)，rc=1 | FAIL |
| 6 | 吞异常 | 自数(本机无grep，走node扫js/mjs/py两棵树) | 空体真0处；1处pass带理由(astr-pulse/pulse_archive.py:59-60)；裸catch无留痕26件文件/50处(启发式，见附二) | 部分PASS |

附面(规程第一面的子项)：node _shared/core/check-exception-due.mjs ⇒ exception-due 1条、红0条(today 2026-10-31)。

### 二、哪几项复核了

1. 静态门禁八条固定件(inject/ledger/persona/chain/stream-selfcheck/exception-due/watcher/no-desktop-abs)逐条重跑。
2. 六段纪律段(code-master三条＋dev-sop三条)live文本与rules文件sha16对照。
3. pulse sim两次独立跑，产物逐字节比对(确定性面)。
4. 两支drive-dim判据的自检反证(改坏必红)。
5. 11个插件的盘上改动时间vs加载时间(新鲜度面)。
6. 两棵树的空catch/带理由pass/裸catch计数(吞异常面)。

### 三、附一：新鲜度逐件读数

| 插件 | 判 | 读数 |
| --- | --- | --- |
| bmpt-preset | FAIL | 无plugin-load行(没加载) |
| core-skills-dsh | FAIL | 盘上比加载晚6254s(改了没重启) |
| dsh-everything | PASS | 加载晚于最后改动93835s |
| dsh-guards | FAIL | 盘上比加载晚5874s |
| dsh-inbox | PASS | 加载晚于最后改动3970s |
| dsh-obs | PASS | 加载晚于最后改动96778s |
| dsh-stream | PASS | 加载晚于最后改动3855s |
| liang-mode-dsh | FAIL | 无plugin-load行(没加载) |
| maid-agent-team-dsh | PASS | 加载晚于最后改动3513s |
| maid-flow-dsh | FAIL | 无plugin-load行(没加载) |
| sister-mode-dsh | FAIL | 盘上比加载晚5210s |

口径：PASS＝加载时刻晚于盘上最后改动；FAIL｜改了没重启＝要一次宿主重启才生效；FAIL｜没加载＝该件没进任何profile(bmpt-preset、liang-mode-dsh、maid-flow-dsh)。

### 四、附二：吞异常明细

- 空体：真0处。唯一形似的一处是astr-pulse/pulse_archive.py:59-60的except sqlite3.DatabaseError: pass # 只读盘/内存库上WAL不可用：沿用原模式，不当失败 —— 有写明可吞理由，按纪律算合规。
- 裸catch(catch体内120字符内无console/logger/throw/注释)：26件文件、共50处。分布：maid-agent-team-dsh 19、dsh-guards 8、_shared/core 12、其余11。属启发式读数，**未**逐处判定；要收口需逐条过目，本轮只给数。
- 本轮顺手修一处：_shared/core/check-drive-dim.mjs的walk里catch为空，已补一行可吞理由注释(目录读不到就跳过)。

### 五、结论

- 六面里4面PASS、1面FAIL(新鲜度：6件)、1面部分PASS(裸catch 26处待人工过目)。
- 报告与实况对齐：所有读数都是本轮现跑，命令可复跑；没有抄旧报告。
- 未验：第七面「真输入撞测」不在本件范围(逐条落在各施工件)，本轮不重复。
