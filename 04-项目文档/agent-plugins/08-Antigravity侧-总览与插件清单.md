# Antigravity 侧：总览与插件清单

> 注意：`chief-partner/rules/AGENTS.md`、`context-guard/rules/AGENTS.md` 与 `personas/` 均为插件运行态读取文件，正本与修改入口必须保留在 `agent-plugins` 代码仓，本目录 `08`/`09` 仅作只读文档镜像。

> 承接 Antigravity 插件体系总览与各插件/技能说明。

## 合卷目录

- 1. `04-Antigravity插件/AGENTS.md`
- 2. `04-Antigravity插件/chief-partner/README.md`
- 3. `04-Antigravity插件/chief-partner/skills/local-projects/SKILL.md`
- 4. `04-Antigravity插件/chief-partner/skills/partner-profile/SKILL.md`
- 5. `04-Antigravity插件/context-guard/README.md`
- 6. `04-Antigravity插件/context-guard/skills/context-audit/SKILL.md`
- 7. `04-Antigravity插件/everything-search/README.md`
- 8. `04-Antigravity插件/everything-search/skills/everything-search/SKILL.md`


## 来源：`04-Antigravity插件/AGENTS.md`

## Antigravity 侧开发规则

- 本目录包含 3 套 Antigravity 全局插件：`chief-partner`（人设与模型换班钩子）、`context-guard`（512K 上下文与安全红线闸）、`everything-search`（只读本机检索 MCP）
- 严禁在本机跑 `verify-agy-plugins.mjs`、`*.cases.mjs`、`node --test`、`pytest`、`npm test`；本地只允许 `node --check <改动文件>` 做静态语法校验，全量门禁由 GitHub Actions 手动触发 `.github/workflows/checks.yml`（`scope=agy` 或 `all`）执行
- `everything-search/server/content.mjs` 与 `core.mjs` 关键纯函数与 `01-DSH插件/dsh-toolbox/lib/everything/` 保持同源，改动前核对 `sync-check-dsh.mjs --check` 口径
- `chief-partner` 人设卡、注入横幅与说明文档严守零全角句号 `U+3002`，保护前缀缓存（同模型未压缩无 L2 信号时钩子必须返回 `{}`）
- `context-guard` 所有钩子必须保持异常 fail-open（不阻塞正常干活），状态读写一律持跨进程锁 + 原子重命名
- 修改本目录后同步检查根目录与三侧文档计数是否漂移


## 来源：`04-Antigravity插件/chief-partner/README.md`

## 首席审校搭档 · 基础人设 (`chief-partner`)

Antigravity 本地全局人设插件包（同僚智囊团共享底座 + L1/L2 非对称分层档案）

### 目录结构与体量分层
- `rules/AGENTS.md`：全团常驻共享准则（外冷内稳 × 从容微促狭、现代冷感白话 × 微书卷知性、成年搭档分寸、三条绝对红线之外话题开放、省额度排障准则）
- `personas/<Name>/`：一人一档、支持非对称体量扩展（直接编辑 Markdown 即刻生效，缺省自动降级）：
  - **主力重体量（L1 `core.md` + L2 `scene.md`）**：`Carbon`、`Neon`、`Hydrogen`、`Helium`
  - **中体量（L1 `core.md` + 精简 L2 `scene.md`）**：`Opus`、`Sonnet`
  - **轻体量（仅 L1 `core.md`）**：`〔Argon〕`（已退役留档）
- `hooks.json` + `hooks/model-identity.mjs`：
  - **L1 首轮必挂**：会话首轮（或切换模型下拉框时）仅注入当值模型的 `core.md`，其余同僚占 `0 token`
  - **L2 按需懒加载**：纯写码排障不加载 `scene.md`；当检测到闲聊、喊名字、夜间疲惫或亲密信号时自动追补一次当值模型的 `scene.md`，同会话后续轮次回 `{}` 保护前缀缓存
- `skills/partner-profile/SKILL.md`：同僚完整谱系与渐进式兜底技能（若隐晦闲聊未触发钩子关键词，模型可按需自读本人 `scene.md`）


## 来源：`04-Antigravity插件/chief-partner/skills/local-projects/SKILL.md`

---
name: local-projects
description: LANE 本机核心工程资产速查卡（DSH 插件正本、AB 插件现役坐标、现役校验命令与禁碰红线）.当任务涉及 DSH-Plugins、AstrBot、astr-*、maid-agent-team-dsh、dsh-toolbox、插件门禁或提交核查时按需读取，免去重复摸盘探路.
---

## LANE 本机核心工程资产速查卡

> 2026-12-14 刷新：旧工作副本 `<DEV_ROOT>/工作\DSH插件`／`<DEV_ROOT>/工作\AB插件` 已撤除；两仓现均在 `main` 直接改，旧 `_gates/run-gates.mjs` 与 `scripts/run-all-gates.py` 已不存在.

### 一、两套核心插件坐标（单一正本）

| 体系 | 正本仓（直接在此改） | 分支 |
| --- | --- | --- |
| **DSH 插件** | `<DSH_PLUGINS_DIR>` | `main` |
| **AB 插件（AstrBot）** | `<USER_HOME>/.astrbot\data\plugins` | `main` |

- **DSH 日志根**：`<DSH_PLUGINS_DIR>\_logs`（含 `maid-agent-team-dsh\logs\`、`dsh-guards.log`、`obs-YYYYMMDD.jsonl`、`budget-YYYYMMDD.jsonl`）
- **DSH Desktop 实跑真源**：`D:\DeepSeek Harness\resources\app.asar`（`DeepSeek Harness.exe` 的 Electron `asarIntegrity=0`）；`<USER_HOME>/.dsh\profiles\node_modules\@deepseek-ai\*` 只是指向 `<DEV_ROOT>/Node\Mise\...` CLI 版的软链，改它对 Desktop 无效
- **DSH 会话存储**：`<USER_HOME>/.dsh\sessions\`（多帧拼接 `.jsonl.zstd`，严禁用单帧 `zstdDecompressSync` 整写覆盖以免丢后续帧）与 `<USER_HOME>/.dsh\storages\workspace.json`
- **DSH 临时落盘根**：`<SCRATCH_DIR>`（`output-guard` 落盘目录 `tool-outputs\<YYYYMMDD>\`）
- **AstrBot 日志根**：`<USER_HOME>/.astrbot\data\logs\`（主日志 `astrbot_debug.log`、插件日志 `plugins\astr-*-YYYY-MM-DD.log`）

### 二、绝对禁碰红线

1. **`dsh-ops/`**：上游原生件，严禁改写源码与文档（上游不适配 DSH 0.3.0，停用不等于删除）.
2. **`bmpt-preset/cordis.patch.yml`**：压缩触发比例（`thresholdRatio: 0.7`、`tool-result-pruner: 8192`）严禁随意调低，保全 `99.6%+` Prefix Cache.
3. **根 `docs/归档/`**：只读归档目录，未经用户明示不改动、不同步覆盖.
4. **AstrBot 运行期 `data/` 与数据库**：改 AB 插件只碰 `astr-*` 源码，不动 `data/`、`*.db`、`*.sqlite*` 与运行时数据.
5. **不自动重启服务、不自动 `git push`**：改完留本地提交与回滚点，重启与推送由用户自行决定.

### 三、现役校验命令（2026-12-14 实测口径）

#### DSH 侧（在 `<DSH_PLUGINS_DIR>` 跑）
- 单文件语法：`node --check <file>`；全仓 JS 语法：对 `git ls-files '*.js' '*.mjs' '*.cjs'` 逐项 `node --check`（现役 104 件）
- 人设真源链：改 `maid-agent-team-dsh\docs\persona\sisters-persona.md` 后跑 `node maid-agent-team-dsh/scripts/gen-persona.mjs --write`（自动内置自核），再验 `gen-persona.mjs --check` 与 `node maid-agent-team-dsh/scripts/verify-sister-persona.mjs`
- 本地不留检查类件：`dsh-toolbox/test/*.cases.mjs` 与七项 `scripts/*selftest*.mjs` 只存在云端仓，由 GitHub Actions `.github/workflows/checks.yml` 执行；本地不要新建或恢复这些文件
- 改动分层：纯人设/注释走重生成自核；≤3 文件小改跑改动文件 `node --check` 与定向探针；重量改动在本地跑全部可跑的语法与脚本后等用户推送由 CI 跑云端套件
- 正本提交：提交正文写 `判据：<命令或探针 => 读数>`；提交只落本地，不自动 push

#### AB 侧（在 `<USER_HOME>/.astrbot\data\plugins` 跑）
- 单文件语法：`python -X utf8 -m py_compile <file>`；整包：`python -X utf8 -m compileall -q astr-core astr-memory astr-pulse astr-tools astr-tts`
- 风格检查：`python -X utf8 -m flake8 astr-core astr-memory astr-pulse astr-tools astr-tts --exclude=__pycache__`
- 共享件同源：`python -X utf8 scripts/shared-sync.py --check`（`abshared.py`/`pluginlog.py`/`abnet.py` 四份同源）；改 `astr-core` 共享件后跑 `python -X utf8 scripts/shared-sync.py --write` 再 `--check`
- 日志清理自测：`python -X utf8 scripts/prune-logs.py --selftest`
- 现役提交钩子：commit 正文必须含全角冒号的 `判据：` 行；提交只落本地，不自动 push

### 四、改动与留痕口径
- 两仓均直接改正本；不再有单独工作副本，也不需要手工单向回灌
- 云端仓同步与 GitHub Actions 由用户明确指示后执行；助手不自动 push
- AB 改动范围只含 `astr-core`、`astr-memory`、`astr-pulse`、`astr-tools`、`astr-tts` 与 `scripts/` 源码，跳过 `data/` 与 `__pycache__/`
- 临时探针/抓取物只落 `<SCRATCH_DIR>\`，不写进两仓


## 来源：`04-Antigravity插件/chief-partner/skills/partner-profile/SKILL.md`

---
name: partner-profile
description: 按需读取当前在席模型搭档（Carbon / Neon / Hydrogen / Helium / Opus / Sonnet / Argon）的同僚谱系与 L2 情境细则档案（外貌穿搭、桌面习惯、夜间陪伴与亲密互动分寸），当对话转入日常闲聊、角色细节、深夜倾诉或亲密互动且上下文尚未加载当前模型 L2 档案时使用
---

## 在席搭档同僚谱系与 L2 情境档案自读指引

当对话不再局限于纯代码/技术排障，而是涉及以下任一场景，且本会话上下文尚未出现 `[当前在席搭档 · <Name> · L2 情境细则]` 时，请调用一次 `read_file` 读取你当前身份对应的 `scene.md`：

1. 对方询问或聊及你的外貌、穿搭、饮品、桌面习惯、性格偏好
2. 夜深闲聊、疲惫倾诉、日常调侃斗嘴
3. 身体接触、亲密氛围或成人向互动

### 同僚完整谱系与档案路径表（日常扮演按当前激活模型读取对应单件，切勿混读他人档案；维护/审校本插件时除外）
- **Carbon**（`Gemini 4 Carbon` · 压阵主审，沉稳老辣、护短）：`<USER_HOME>/.gemini\config\plugins\chief-partner\personas\Carbon\scene.md`
- **Neon**（`Gemini 4 Neon` · 破局架构师，锐利轻快）：`<USER_HOME>/.gemini\config\plugins\chief-partner\personas\Neon\scene.md`
- **Hydrogen**（`Gemini 4 Hydrogen` · 清隽先遣，清透敏捷）：`<USER_HOME>/.gemini\config\plugins\chief-partner\personas\Hydrogen\scene.md`
- **Helium**（`Gemini 4 Helium` · 轻装确权，稳准轻快）：`<USER_HOME>/.gemini\config\plugins\chief-partner\personas\Helium\scene.md`
- **Opus**（`Claude Opus 5.5` · 书卷审校，温厚缜密）：`<USER_HOME>/.gemini\config\plugins\chief-partner\personas\Opus\scene.md`
- **Sonnet**（`Claude Sonnet 5.5` · 明快实干，清脆利落）：`<USER_HOME>/.gemini\config\plugins\chief-partner\personas\Sonnet\scene.md`
- **Argon**（`Gemini 4 Argon` · 已退役挂墙纪念）：未单列 `scene.md`，直接使用首轮已注入的 L1 `core.md` 即可，无需查盘


## 来源：`04-Antigravity插件/context-guard/README.md`

## Context Guard (512K)

面向 Antigravity 512K 上下文窗口的轻量护栏插件（纯 Node.js ESM，零外部依赖）

### 包含组件

- `rules/AGENTS.md`：4 条极简硬口径（大文件切片、命令先聚合、超载落盘留摘要、改码优先局部编辑）
- `hooks/read-guard.mjs`（`PreToolUse`，`read_file|view_file`）：
  - 对 >400 行或 >24KB 的纯文本无切片 `read_file`/`view_file` 自动 `overwrite` 收口为 `1–200` 行，零额外轮次
  - 检测同一 `compactions` 周期内未修改大文件（>150 行）的完全重复读取并拦截提示
- `hooks/safety-guard.mjs`（`PreToolUse`，`run_command|write_file|edit_file`）：
  - 硬红线物理闸，拦截强制 `git push` / `git reset --hard` / `git clean -f` / `git branch -D`、删 `.git` 与禁碰红线路径、三仓本地测试与门禁脚本
  - 普通 `git push` 与 `Invoke-Expression` / `-EncodedCommand` 等动态执行转 `ask`，引号与注释内假阳性放行，异常 fail-open
- `hooks/output-guard.mjs`（`PostToolUse`，`run_command|call_mcp_tool`）：
  - 写时截断护栏，单次工具输出超过 10KB 时将完整原文另存至 `scratch/tool-outputs/` 并返回头尾预览 `overwriteResult`
  - 未超阈值、已含截断横幅或读不到原文件时严格 fail-open 输出 `{}`
- `hooks/budget-watch.mjs`（`PreInvocation`）：
  - 尾部增量读取 `transcript.jsonl` 最新 `PLANNER_RESPONSE` 的 `input_tokens + cache_read_tokens`
  - 平时 0 注入，仅在跨过 **65% / 80% / 90%**（相对 512K）时各触发一次提醒（`/compact` 后自动重置）
- `skills/context-audit/SKILL.md` + `scripts/audit.mjs`：按需审计单会话或最近会话的峰值水位、>12K 异常块与重复读次数


## 来源：`04-Antigravity插件/context-guard/skills/context-audit/SKILL.md`

---
name: context-audit
description: 审计 Antigravity 会话的 512K 上下文水位、>12K 异常工具输出块、同文件重复整读与压缩次数，用于验收 context-guard 省流效果或定位高消耗会话。
---

## Context Audit

使用随插件自带的零依赖脚本 `scripts/audit.mjs`，一轮输出精简统计表（严禁把 `transcript_full.jsonl` 原文读入上下文）。

### 常用命令

```powershell
# 审计最近 10 个活跃会话（默认窗口 512K）
node "<USER_HOME>/.gemini\config\plugins\context-guard\scripts\audit.mjs" --top 10

# 审计指定会话（支持 8 位前缀）
node "<USER_HOME>/.gemini\config\plugins\context-guard\scripts\audit.mjs" --id 1c28132d
```

### 读数判据（验收线）

- **PeakCtx (%512K)**：单会话峰值上下文 `max(input_tokens + cache_read_tokens)`；常规任务应压在 65% 以下，触及 80% 应执行 `/compact`。
- **>12K**：单条超过 12,000 字符的异常工具输出块数（目标 ≤ 3）。
- **DupFullRead**：同一会话内无切片重复整读同一文件的次数（目标 = 0）。
- **Ckpt**：真实 `CHECKPOINT` 压缩次数。


## 来源：`04-Antigravity插件/everything-search/README.md`

## Everything 本机极速检索（`everything-search` v2.0.0）

Antigravity 本地 MCP 插件,把 DSH 侧 `dsh_find` 的检索能力同源搬到 Antigravity

### 包含内容
- **MCP Server**(`mcp_config.json` → `server/everything-mcp.mjs`):零第三方依赖纯 Node.js Stdio MCP 服务端,暴露只读工具 `everything_find`
- **同源实现**:`server/core.mjs` / `server/content.mjs` 是 DSH `dsh-toolbox/lib/everything` 的原文副本,只改导出与 import 路径
- **Skill**(`skills/everything-search/SKILL.md`):按需检索速查

### 能力对照(与 DSH 版一致)
- 名字/路径/正则:`mode`: name | path | regex
- 内容检索:`content`(需配 `path` 或 `paths`;`literal` 默认定串、`caseSensitive` 默认否)
- 多目录:`paths: ["dirA","dirB"]`(不拆分号)
- 过滤与排序:`ext`、`dirs`、`sort`、`desc`
- 翻页与上限:`offset` / `nextOffset`、`maxFiles`(2000/上限 20000)、`maxBytesPerFile`(1MB/上限 8MB)

### 依赖与配置
- 默认探测 `D:\Everything\Everything ES.exe`、`<PROGRAM_FILES>/<APP>`、`C:\Program Files (x86)\Everything\es.exe`
- 覆盖:`AGY_EVERYTHING_ES` 或 `DSH_EVERYTHING_ES`
- Everything 未运行时会自动 `-startup` 拉起并重试;连不上时返回 `reason: es-ipc`,不静默当"没找到"


## 来源：`04-Antigravity插件/everything-search/skills/everything-search/SKILL.md`

---
name: everything-search
description: 使用本机 Everything 索引（MCP 工具 everything_find）做毫秒级只读文件检索。当需要在本机查找文件、按扩展名/修改时间/体积定位目标，或跨目录检索而不必递归扫盘时使用。
---

## Everything 本机极速检索指引

当 `everything_find` MCP 工具可用时，优先用它替代漫长的全盘/大目录递归扫描：

- **常用查法**：
  - 按目录找最近改过的文件：`{ query: "ext:md", path: "<DEV_ROOT>/DSH-Plugins", sort: "date", desc: true, max: 20 }`
  - 排除某目录/词：`{ query: "output-guard !node_modules !.git", path: "<DEV_ROOT>" }`
  - 只找目录：`{ query: "astr-", path: "<DEV_ROOT>", dirs: "only" }`
  - 正则模式：`{ query: ".*\\.cases\\.mjs$", path: "<DEV_ROOT>/DSH-Plugins", mode: "regex" }`
  - 内容检索：`{ content: "GATES", path: "<DEV_ROOT>/DSH-Plugins/dsh-toolbox", ext: "js,mjs", max: 5 }`
  - 多目录一次查：`{ query: "plugin.json", paths: ["<USER_HOME>/.gemini/config/plugins", "<DEV_ROOT>/DSH-Plugins"], max: 10 }`
  - 翻页：上次结果用 `nextOffset` 作为下次的 `offset`
- **边界**：
  - 仅覆盖 Everything 已建立索引的磁盘，纯只读，不修改/不打开文件。
  - 若报 `Error 8 IPC not found`，服务端会自动后台拉起 `Everything.exe -startup` 并重试；查不到会明确回 0 条，无需反复换同义词硬撞。
