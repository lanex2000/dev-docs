# 待裁·B 报告 · WAL 备份口径 ＋ 日志级别与保留（task-18）

> 时间：2026-10-29 12:28–12:50（北京）｜执行：女仆 bing-standard｜**未重启 AB、未装依赖、未叫子代理**
> 规矩：按 R-12 不生成 `.bak`／副本；改动走 git 提交（带「判据：」行）。按 R-13 执行方优先 bash→脚本文件，两支都是 bash 脚本、都不是一行行贴的长命令。

## 0 改了什么（三处，逐条给落点）

| # | 落点 | 改了什么 |
| ---: | --- | --- |
| 1 | `02-AB侧文档/06-落实核对/验收/db-wal-backup.sh`（新增，4.0 KB） | **WAL 安全快照**：用 sqlite3 的 `.backup`（backup API）从一个 `?mode=ro` 只读连接取一致快照，落 `~/.astrbot/data/_backup/data_v4.db.<yyyymmdd-HHMM>.snapshot`；自带三条校验（integrity_check／表数／脱离 `-wal` 独立打开）＋按份数轮转（默认留 3）。**不用 cp、不碰 `-wal`、不 checkpoint**。 |
| 2 | `02-AB侧文档/06-落实核对/验收/logs-retention.sh`（新增，4.0 KB） | **日志保留策略**：默认 dry-run、`--apply` 才真删。四条：P1 轮转件超 7 天删；P2 `astrbot_debug*` 总量封顶 500 MB 从最旧删；P3 `*.old` 超 7 天删；P4 插件日志兜底 14 天。 |
| 3 | `~/.astrbot/data/config/plugin_log_levels.json`（新建，22 B） | **AstrTools 日志级别 DEBUG → INFO**：写 AstrBot 的 per-plugin 覆盖文件 `{"AstrTools": "INFO"}`（键名＝`astr-tools/metadata.yaml` 的 `name: AstrTools`；级别在白名单 `PLUGIN_LOG_LEVELS` 内）。**不碰运行中进程**，下次插件重载/重启读文件生效。 |

> 口径纠正一条：任务书说「改代码常量」，实际 `astr-tools` 里没有级别常量——`pluginlog.py` 写自己的文件、不做级别过滤；`AstrTools=DEBUG` 的真正来源是 AstrBot 的 **per-plugin 覆盖文件**（不存在时跟随全局 `log_level: DEBUG`）。所以这处是写配置，不是改代码。

## 1 怎么验（命令 ＋ 读数）

### 1.1 WAL 快照：跑一次，三条判据全过

```text
$ cd 02-AB侧文档/06-落实核对/验收 && ./db-wal-backup.sh
[db]      /c/Users/LANE/.astrbot/data/data_v4.db
[size]    主库 14.46 MB ｜ -wal 18.45 MB ｜ -shm 0.03 MB
[tables]  19
[backup]  -> /c/Users/LANE/.astrbot/data/_backup/data_v4.db.20261029-1234.snapshot
[snapshot] 14.46 MB ｜ integrity_check=ok ｜ tables=19
[standalone] 不带 -wal 打开 → tables=19
PASS 快照一致（14.46 MB / 19 表）
real 0m0.931s
```

判据对照：**integrity_check = ok** ✓｜**表数与原库一致（19 = 19）** ✓｜**快照离开 `-wal` 单独打开仍 19 表** ✓（这条最关键：证明拷出来的是完整逻辑库，不是半截页）。

### 1.2 对照实验：只拷主库到底缺多少（实证 D-02 的风险）

```text
$ py -3 dbcnt.py <只拷主库的副本> <快照>
表数 live/copy/snap = 19 19 19
总行数 live/copy/snap = 2515 2486 2515
live vs copy(只拷主库) 差异 = [('platform_message_history', 391, 386),
                             ('platform_stats', 210, 208), ('provider_stats', 1884, 1862)]
live vs snapshot 差异 = （无差异）
```

**结论**：老办法（拷主库文件）此刻会**少 29 行**（provider_stats −22、platform_message_history −5、platform_stats −2）——`-wal` 里那 18.45 MB 没 checkpoint 的提交全丢。而 `.backup` 快照与在线库**逐表行数相同**。这就是「现备份方式可能缺数据」的硬证据。

### 1.3 日志：级别覆盖文件就位 ＋ 保留策略 dry-run

```text
$ cat ~/.astrbot/data/config/plugin_log_levels.json
{ "AstrTools": "INFO" }
$ py -3 chk_lvl.py
内容 = {'AstrTools': 'INFO'}｜键 = ['AstrTools']｜级别合法 = True
metadata name = AstrTools ｜键是否与之相同 = True
```

```text
$ ./logs-retention.sh
[target]  /c/Users/LANE/.astrbot/data/logs（插件日志 …/plugins）｜后端轮转件 /d/AstrBot
[policy]  keep-days=7 | max-total=500MB | mode=DRY-RUN
  [P2 总量 1459.7 MB > 500MB，按最旧先删]
  [P2 超量 0d] astrbot_debug.2026-10-28_18-16-54_408559.log   483.2 MB
  [P2 超量 0d] astrbot_debug.2026-10-28_22-38-35_335756.log   487.6 MB
[summary] 将删 2 个 / 省 970.8 MB
[dry-run] 一个字节没动；确认后加 --apply（需大人批）
```

执行后仍在：1459.7 − 970.8 = **488.9 MB ≤ 500 MB**，达标；当前在写的 `astrbot_debug.log`（389 KB）不在删除名单里。

### 1.4 仓状态

```text
$ git -C 02-AB侧文档 log --oneline -2   → 见 §1.5 提交号
$ git -C 02-AB侧文档 status --porcelain | wc -l   → 0
```

### 1.5 提交（判据行照 R-12）

见文末「提交记录」小节的实测输出（提交号与 `status` 读数都在那儿）。

## 2 没验什么（写清卡在哪）

1. **INFO 是否真生效没验**：`plugin_log_levels.json` 要等插件重载/重启才被读进来，本单明令不许重启 AB。验法留在这儿：重启后跑 `grep -c "plugin.AstrTools.*DEBUG" ~/.astrbot/data/logs/astrbot_debug.log`，应为 0。
2. **没做真删**：`--apply` 需大人批；本单只交 dry-run 清单（2 个文件 / 970.8 MB）。
3. **没动全局 `log_level: DEBUG`**：那才是 512 MB × 3 的来源（`log_file_max_mb: 512`、`backup_count=3`）。它影响全体日志，超出「tools 的级别」这个范围，留建议不动手（见 §3）。
4. **没做恢复演练**：只验了「快照能开、表数/行数与在线一致」，没真把快照换回去跑一次。
5. **插件日志 14 天清理没实跑**：那是 `pluginlog.py` 自带逻辑，本脚本 P4 只做兜底，盘上没有超期件可删。

## 3 风险与建议

1. **盘上还有 11 个 `.bak` 类文件（7 个备份主件 ＋ 4 个伴生 `-shm`/`-wal`，合计 41.7 MB）**，按 R-12 属「历史遗留」——**我没删没动**。清单（`find data -maxdepth 2 -name '*.bak*' -o -name '*.pre*'`）：
   - 库备份主件：`data_v4.db.bak-batch3-20261026`(9.5MB)、`data_v4.db.bak-final-20261026`(9.5MB)、`data_v4.db.bak-persona-20261029-040050`(15.2MB)
   - `_backup/` 下：`data_v4.db.bak.20261022-004740`(8.8MB)、`data_v4.db.pre429.20261022-010142`(0.7MB)
   - 配置件：`cmd_config.json.bak.20261022-010142`(13KB)、`mcp_server.json.bak.20261022-010142`(1.5KB)
   - 伴生 `-shm`/`-wal`：4 个（都是上面两个 bak 库的侧车，0 或 32KB）
   要不要清、清哪几份，等你一句话（我没动一个字节）。
2. **`plugin_log_levels.json` 不在任何 git 仓**（`~/.astrbot/data/config/` 不是仓）：这处改动只靠本报告留痕，**没有生成 `.bak`**（R-12 的例外不是借口，我只写一次新文件）。若以后要版本化，得把 `data/config` 纳入某个仓。
3. **建议动 `log_file_max_mb`**：512 → 128（配合 `backup_count=3` 上限 384 MB），否则光靠清理脚本是「删了又长」。这属于 AstrBot 核心配置，不在本单范围，建议单独一批做。
4. **`.backup` 是读锁**：0.93 秒内完成，期间不影响写入（backup API 会分步重试）；但若库特别大或磁盘满，脚本会 `FAIL` 并删掉半截快照（`rm -f "$OUT"`），不会留下假快照。
5. **键名依赖 metadata name**：若哪天 `astr-tools` 的 `metadata.yaml` 改名，覆盖文件的键要同步改，否则失效（脚本里没兜这个，属配置常识）。

## 4 提交记录（实测输出）

```text
$ git -C 02-AB侧文档 log --oneline -1
3447cad chore(ab): 待裁B 交两支可跑脚本——WAL 安全快照 + 日志保留（dry-run 默认）
$ git -C 02-AB侧文档 status --porcelain | wc -l
0

$ git -C 文档合订-20261029 log --oneline -3
<本次更正提交> docs(梳理): 待裁B 报告——更正提交记录（amend 误折他人提交的记账）
92e3e2e docs(事项表): 待裁 A/B/C 三块并入——……WAL快照实证、日志级别与保留、记忆命中率诊断
bc6deae docs(梳理): 待裁B 交件——WAL 快照与日志保留脚本、AstrTools 级别改 INFO（task-18）
$ git -C 文档合订-20261029 status --porcelain | wc -l   → 0
```

两条信息里都带 `判据：` 行（R-12）。

### 4.1 一次操作失误（如实记）

报告初版提交在 `bc6deae`；回填本节时我用了 `git commit --amend`，而那一刻 HEAD 已被他人推进到 `92e3e2e`（「待裁 A/B/C 三块并入」）——结果**把我的补丁折进了别人的提交**。

- 影响面：`92e3e2e` 的树内容正确（他人对 `00-事项表.md` 的改动没丢，我的报告补丁也在），但文件归属与提交信息对不上。
- 处理：**没有擅自改写历史**（没 reset／没 rebase）。补了这一笔独立更正提交，把这件事写在明面；要不要把补丁从 `92e3e2e` 里拆出来重排，交女仆长定。
- 教训（应进规范）：多人共用一仓时，回填自己文件**只许新提交，不许 amend**——HEAD 随时可能是别人的。
