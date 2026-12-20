# 清理 · 02-AB侧文档 ＋ 03-GitHubPlus

> 时点：2026-10-29 12:2x（北京时间）。范围只我这一块：`02-AB侧文档/**`（160 件，git 仓）、`03-GitHubPlus/**`（1 件，非 git 仓）。
> 提交：`02-AB侧文档` 仓 `e3c72d1`（3 files changed, 19 insertions(+), 14 deletions(-)），提交正文带三行 `判据：`。

## 1 改了什么（逐件绝对路径 ＋ 前→后）

### 1.1 `C:/Users/LANE/Desktop/文档合订-20261029/原件/02-AB侧文档/00-现状-全景.md`

| # | 位置 | 前 | 后 |
|---|---|---|---|
| 1 | 标题 | 2026-10-28 10:0x 现盘校数 | **2026-10-29 12:2x 现盘校数** |
| 2 | 件首引文 | 只有 10-28 那条「改动不在本页」 | 增一行「**10-29 校数范围**」：写清哪几节重取、其余未改、口径真源指向 `../05-梳理-20261029/07-事实表与口径.md` |
| 3 | §一 进程 | pid 137512＋子进程 127544／154744／136720，2026-10-28 07:04:39 起 | **pid 159304**＋子进程 168572／171980／172024（12:11:46），**2026-10-29 12:11:39** 起；补判据命令与 10-29 重启轨迹（09:57:28 pid 155660 → 12:11:25 stop → 12:11:39） |
| 4 | §一 健康 | 07:04:39 实例、0 ERROR、`astrbot_debug.log` 80 MB | 12:11:39 实例、**287,712 字节、ERROR 0、WARN 0**（三种判据写全）、三轮转件各约 500 MB |
| 5 | §一 看门狗 | 10-28 实际拉起两次：06:55:43、07:04:39 | **10-29 拉起两次：09:57:28（pid 155660）、12:11:39（pid 159304）** |
| 6 | §一 新增「数据文件」行 | 无 | `data_v4.db` **15,159,296 字节**（mtime 09:34）＋ `data_v4.db-wal` **19,347,552 字节＝18.4 MiB（mtime 12:14，未 checkpoint）**；`provider_stats` 今日 28 行、与私聊会话 `content` 同停 **03:18**，之后无新行（原因未核） |
| 7 | §二 四件表 | 2.1.1 四行：pulse 7028／core 2322／memory 1198／tools 1742；列头「main.py｜职责模块（行数）｜合计」 | **2.1.2 四行＋合计行**：pulse **8366**（20 文件，最大件 pulse_engine 1134）／core **2660**（14）／memory **1198**（7）／tools **2279**（12）；合计 **53 文件／14,503 行**；列头改「版本｜文件数｜合计行｜最大件｜职责」；表前写命令与「12:2x 时点值、会漂」提示 |
| 8 | §二 pluginlog | 96 行，四份 md5 相同 | **94 行**，四份同份（判据 `wc -l */pluginlog.py`） |
| 9 | §二 插件仓 | HEAD `b80a346`（工作区净，0 未提交） | HEAD **`6990af4`**（`git status --porcelain` 为空） |
| 10 | §十 文档地图 | 索引「157 件逐件登记」 | **160 件**逐件登记 |

### 1.2 `.../02-AB侧文档/00-现状-文档索引.md`

- §十三 末条：原写「**未登 3 件＝仓库元文件**（`.githooks/commit-msg`、`.githooks/pre-commit`、`.gitignore`），按口径不入登记表」——与现盘不符：这三件**已登记**在 §七 表头三行（状态「辅助」），且 `idx-check` 跑出来未登 0。
- 改成：「**仓库元文件 3 件也已登记**（…，状态「辅助」，见 §七 表前三行）——它们算在 160 件里，别按「元文件不入表」理解」＋补复核读数（160＝160、未登 0、指向不存在 0、重复 0）＋脚本路径。
- 其余 289 行一字未动。

### 1.3 `.../02-AB侧文档/05-验证/上下文缓存未命中-排查与修法-20261027.md`

- 件首加一行 **2026-10-29 12:2x 时点注**：本件是 10-27 快照；现盘 `provider_stats` 读数＝今日 28 条请求／未缓存 1,554,881／命中 3,026,816＝**命中率 66.1%**（00 时 50.3%／01 时 63.2%／02 时 93.7%／03 时 85.1%）；**03:18 之后该表无新行**；前缀侧现盘实测见 `../../05-梳理-20261029/报告/三方B-ab-docs.md` §P4；口径真源见 07-事实表。
- **正文（10-27 的 6–18% 表与结论）一字未改**。

### 1.4 `C:/Users/LANE/Desktop/文档合订-20261029/原件/03-GitHubPlus/README.md`（非 git 仓，随本报告交付）

- 表格 6 行路径全部改正：两条漏了 `_gen\` 前缀（`10-分析与可行性报告-v3.md`、`30-待决四件处置-20261028.md` 实际在 `docs\ghp\_gen\` 下，原路径 `test -e` 不中）；六条由 `docs\ghp\…` 改为绝对路径 `E:\Dev\DSH-Plugins\maid-agent-team-dsh\docs\ghp\…`（真源在合订根外，按「单源真理」写全）。
- 增一行复核：本目录 **1 件**、目标目录 **45 件**、五条路径 `test -e` 全命中。
- 效果：该侧扫描死链 **5 → 0**（那 5 条转成「仓外引用」，因为真源不在合订根内）。

## 2 怎么验（命令 ＋ 读数）

```bash
# ① 索引 ↔ 盘上双向差集
cd E:/Dev/Cache/dsh-scratch/abdocs
node idx-check.mjs C:/Users/LANE/Desktop/文档合订-20261029/原件/02-AB侧文档 00-现状-文档索引.md
# → { "disk": 160, "indexRows": 160, "unlisted": 0, "dead": 0, "dup": 0 }

# ② 死链（同一支扫描器，前后各跑一次；前＝git archive HEAD 的内容复制到 scratch 再扫）
cd C:/Users/LANE/Desktop/文档合订-20261029/原件/05-梳理-20261029/tools
node docscan.mjs --root <合订根> --scope 02-AB侧文档 --soft
# 改前 dead 744 → 改后 743（可解析 424→428，可解析率 36.3%→36.5%），未升
node docscan.mjs --root <合订根> --scope 03-GitHubPlus --soft
# 改前 dead 5 → 改后 0（external 1→6）

# ③ 四件行数（现盘，逐件 total 相加与四件一次 cat 同值）
cd ~/.astrbot/data/plugins
for d in astr-pulse astr-core astr-memory astr-tools; do echo -n "$d "; find $d -name '*.py' -not -path '*__pycache__*' | xargs wc -l | tail -1; done
# → pulse 8366 / core 2660 / memory 1198 / tools 2279；53 个 .py；合计 14,503

# ④ 进程与端口
# Get-CimInstance Win32_Process -Filter "Name='python.exe'" → pid 159304 CreationDate 2026/10/29 12:11:39（子 168572／171980／172024）
# Test-NetConnection 127.0.0.1 -Port 6185|6199|3000 -InformationLevel Quiet → True / True / True
# D:\AstrBot\ab-service.log 尾：09:57:28 start pid=155660 → 12:11:25 stop → 12:11:39 start pid=159304 → 12:11:51 done web=True

# ⑤ 日志与库
ls -l ~/.astrbot/data/logs/astrbot_debug.log          # 287,712 B
grep -c '\[ERROR\]' ~/.astrbot/data/logs/astrbot_debug.log   # 0（WARN 同样 0）
ls -l ~/.astrbot/data/data_v4.db ~/.astrbot/data/data_v4.db-wal   # 15,159,296 / 19,347,552
# 只读复本：select count(*), sum(token_input_other), sum(token_input_cached) from provider_stats where created_at>='2026-10-29'
# → 28 / 1,554,881 / 3,026,816；max(created_at) = 2026-10-29 03:18:19

# ⑥ 件数
find C:/Users/LANE/Desktop/文档合订-20261029/原件/02-AB侧文档 -type f -not -path '*/.git/*' | wc -l   # 160
find C:/Users/LANE/Desktop/文档合订-20261029/原件/03-GitHubPlus -type f | wc -l                        # 1
```

提交读数：

```bash
cd C:/Users/LANE/Desktop/文档合订-20261029/原件/02-AB侧文档
git log --oneline -1     # e3c72d1 docs(ab): 全景与索引按 10-29 现盘校数——…
git show --stat --oneline HEAD   # 3 files changed, 19 insertions(+), 14 deletions(-)
git status --porcelain   # 空
```

## 3 没验什么

1. **§一「内核 AstrBot v4.29.3」与「WebUI 6185 HTTP 200」两格没重跑**：我只测了端口连通（True），没取 HTTP 状态码与内核版本，保持原样。
2. **§三–§九 各节仍是 10-27／10-28 当日读数**：派单只点了 §一／§二／§十 与「数据文件」，其余没重算，本页首行已声明「校数范围」。
3. **库停在 03:18 的原因没查**：`provider_stats` 与私聊会话 `content` 同刻停写、`-wal` 却长到 18.4 MiB，我只记现象（全景与三方B 报告 §P3 同处），没定位写入路径。
4. **02 里 743 条 dead 没逐条判**：其中 654 条是 `06-落实核对` 与 `90-归档` 里对 `.py` 的历史引用（件已不在原路径），不在派单重点，且本轮死链数未升（744→743）。
5. **03 那 6 条现在记「仓外引用」而已**：真源在 `E:\Dev\DSH-Plugins`，扫描器按「根内可解析」口径只判 external；`test -e` 逐条全中，但不是「根内可解析」。
6. **没跑完整仓的 fixed-checks**：只按事实表读了 `--list` 的 12 条（9 默认／3 手动），没逐条执行。

## 4 风险

1. **四件行数会继续漂**：`~/.astrbot/data/plugins` 今日 12:04–12:10 仍被另一块改（我读数期间 pulse 就 8360→8366 变过一次）。全景已写「12:2x 时点值＋命令＋会漂」，但提交后若再被改，数字立刻旧。
2. **03 改绝对路径的代价**：那个仓若再搬目录，这六行要跟着改；替代做法是留相对路径＋白名单。我按「单源真理在合订根外」选了绝对路径，宁可能搬时改，不愿留下 5 条假死链。
3. **缓存件只加注、不改正文**：正文里 10-27 的 6–18% 命中率还在，若有人只读正文不看件首注，会把旧数当今天。
4. **索引里「160」这个数依赖仓库元文件计入**：本轮把「未登 3 件」口径纠成「已登记」，若将来有人把三件移出表，160 会立刻对不上——口径已写进 §十三，改前先读那一行。