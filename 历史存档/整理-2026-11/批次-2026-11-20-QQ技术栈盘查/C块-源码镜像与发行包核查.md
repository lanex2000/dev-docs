# C块·源码镜像与发行包核查（只读）

> 状态:存档｜最后核对:2026-11-21｜口径来源:00-索引.md

> 核查时间 2026-11-20 19:0x（北京时间）| 核查人 maid-c | 范围 E:\Dev\Projects\QQ机器人框架
> 性质：只读核查，未 fetch/pull/checkout/commit，未改 README 与任何源码

## 一、证据与读数

### 1. 各仓库来源与完整度

命令：git -C <repo> remote -v / log -1 --format='%h %ci %s' / describe --tags --always / tag | wc -l / status --porcelain | wc -l

| 仓库 | origin | HEAD | describe | tags | dirty | 分支 | 提交数 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| NapCatQQ | xxynet/NapCatQQ（另有 upstream=NapNeko/NapCatQQ） | 72912f29 2026-11-10 09:06 +0800 docs: ending | v4.9.43 | 2 | 0 | main | 5028 |
| AstrBot | AstrBotDevs/AstrBot | feb3e82c3 2026-11-19 17:44 +0800 feat(webui): add animated dual sidebars for chat (#11192) | v4.30.0-beta.1-12-gfeb3e82c3 | 275 | 0 | master | 5574 |
| SnowCatQQ | DandanLLab/SnowCatQQ | e465fba 2026-11-14 17:31 +0800 docs: 增加Star History 图表 (#93) | v6.0.0-51-ge465fba | 1 | 0 | main | 53 |
| SnowLuma | TomyJan/SnowLuma | f2ea3354 2026-11-07 19:49 +0800 chore(release): v2.4.2 | v2.4.2 | 122 | 0 | main | 1319 |
| plugins/astrbot_plugin_private_companion | menglimi/astrbot_plugin_private_companion | 1539a47e 2026-11-20 04:03 +0800 release: 7.2.6 UI 恢复、发送清理与 SQLite 锁容错 (#761) | v7.2.2-36-g1539a47e | 237 | 0 | main | 1747 |
| plugins/astrbot_plugin_memory_companion | menglimi/astrbot_plugin_memory_companion | f6e6e58 2026-11-17 21:15 +0800 Merge pull request #75 from HuaTing-CraneCry/feat/linked-memory-access | v2.6.6-3-gf6e6e58 | 33 | 0 | main | 224 |

六个仓库全部 dirty=0，工作区干净。

### 2. 上游关系（curl + GitHub API，均 200/404 实测）

- NapNeko/NapCatQQ：HTTP 200；archived=false；description=Modern protocol-side framework；default_branch=main；repo size=1(KB)；tags API 返回 0 条、releases API 返回 0 条；pushed_at 2026-11-12
- xxynet/NapCatQQ：HTTP 200；fork=true；parent=NapNeko/NapCatQQ；created_at 2026-11-09；tags 2、releases 1（v4.9.43）
- SnowLuma/SnowLuma：HTTP 404（原仓不存在）
- TomyJan/SnowLuma：HTTP 200；archived=false；tags 100+（本地 122）、releases 1
- DandanLLab/SnowCatQQ：HTTP 200；archived=true（已归档）；tags 1、releases 1

curl 耗时：5 个 URL 均 0.6-0.9s，直连 GitHub 正常，无卡顿。

### 3. 发行包 sha256 与上游对照

| 文件 | 字节 | 本地 sha256 | 上游 digest | 一致 |
| --- | --- | --- | --- | --- |
| releases/napcat/NapCat.Shell.zip | 35968066 | 7ac86403a429de53...1148e | 7ac86403a429de53...1148e | 是 |
| releases/napcat/NapCat.Shell.Windows.Node.zip | 124162910 | 67c56f0c74c6554f...2161 | 67c56f0c74c6554f...2161 | 是 |
| releases/napcat/NapCat.Framework.zip | 36823856 | 5630563938c69e46...025a | 5630563938c69e46...025a | 是 |
| releases/napcat/NapCat.Shell.Windows.OneKey.zip | 225428 | 953bf8d85f872ff0...9322 | 953bf8d85f872ff0...9322 | 是 |
| releases/astrbot/AstrBot-v4.30.0-beta.1-dashboard.zip | 7565596 | 56ae32bc82506fec...671d | 56ae32bc82506fec...671d | 是 |

- 五个发行包全部与上游 GitHub 资产摘要逐字节一致
- file(1) 判定：前四与 AstrBot 包中，除 OneKey 外均为 Zip archive data；OneKey 为 "Unicode text, UTF-8 text"，开头即 <!DOCTYPE html>，确认是 HTML 页而非 zip
- OneKey 的 sha256 与上游资产摘要一致，说明上游当年就上传了 HTML 页，本地未改

### 3b. private_companion v7.2.6 tag 存在性（补证）

命令：git -C plugins/astrbot_plugin_private_companion tag -l v7.2.6 / show -s / merge-base --is-ancestor

- git tag -l v7.2.6 有输出，tag 存在
- tag v7.2.6 指向 2436eea3（2026-11-20 04:02:50 merge main into 7.2.6 UI release）
- git merge-base --is-ancestor v7.2.6 HEAD 返回 NO，即 v7.2.6 不是 HEAD 的祖先
- 结论：v7.2.6 tag 确实存在于本地仓库，但 HEAD(1539a47e) 不在该 tag 上，两者是并行的两条线

### 4. 仓库根两个桌面端 zip（清单单独一节）

| 文件 | 字节 | sha256 |
| --- | --- | --- |
| AstrBot-desktop-main.zip | 492870 | ecc3d36245a062c198c9d84cb10fc1f91ae0a79711e1b879e2fbfc0916e06404 |
| AstrBot-desktop-4.29.4.zip | 474525 | cd9709467213852c6d2e0a021d8520bcf45573ad99034494751c4a8945d8d58f |

两个都是 Zip archive data；对应 commit 在上游存在：
- 784dd41b 200，feat(bridge): add authorized plugin UI extensions，2026-11-03
- 100062dc 200，chore(version): sync desktop version to v4.29.4，2026-10-31
- 上游 AstrBot-desktop 确有 v4.29.4 tag

> 已过期(2026-11-21):盘查结论按 11-20 当时事实保留，处置结果见本批汇总

## 二、结论

- 每个仓库从哪来：六个仓库均有明确 origin，NapCatQQ 唯一带 upstream 指向 NapNeko 原仓
- 完整不完整：六个仓库工作区全干净（dirty=0）；NapCatQQ 5028 提交、AstrBot 5574、SnowLuma 1319、private_companion 1747 均为完整历史；NapCatQQ 标签只有 2 个（v4.9.42/v4.9.43），与上游 fork 的 tags=2 吻合，不是丢标签
- 发行包对不对：五个发行包 sha256 与上游资产全部一致；OneKey 是上游自带的 HTML 页（非 zip），本地照存
- 清单缺哪条：见下

### 与 README-镜像清单.md 的差异（只列不改·7 条）

1. **SnowLuma 整节缺失**：清单里没有 SnowLuma 任何条目；本地 SnowLuma 是 TomyJan/SnowLuma，HEAD f2ea3354=v2.4.2，122 tags，干净
2. **SnowLuma 上游 404 说明缺失**：清单未记 SnowLuma/SnowLuma 已 404、实际镜像源是 TomyJan/SnowLuma
3. **plugins 两仓版本按 tag 名记、未记 describe 偏移**（原条 3+4 合并）：
   - private_companion：清单写"版本 7.2.6，commit 1539a47e"，实际 describe=v7.2.2-36-g1539a47e，HEAD 不在任何 v7.2.6 tag 上，属口径偏差
   - memory_companion：清单写"版本 2.6.6，commit f6e6e58"，实际 describe=v2.6.6-3-gf6e6e58，即 HEAD 在 v2.6.6 之后 3 个提交
4. **AstrBot "该版上游标注为 Beta" 有误**：GitHub API 实测 v4.30.0-beta.1 的 prerelease 字段为 false，上游未标 prerelease（仅 tag 名带 beta）
5. **tags 数口径**：清单未记各仓 tag 数，实测 AstrBot 275、NapCatQQ 2、SnowCatQQ 1、SnowLuma 122、private_companion 237、memory_companion 33
6. **SnowCatQQ 未区分 tag 名与 HEAD 位置**：清单原文"HEAD e465fba，tag v6.0.0"指的是 tag 名，不是 HEAD 所在位置；实际 describe 为 v6.0.0-51-ge465fba。此项不算清单错误，仅提示口径
7. **NapCatQQ 父提交 363a5956 未验证**：清单记"父提交 363a5956"，本次命令未取该字段，未验

## 三、未验项

- NapCat 原仓"README 只剩 Ending"：只据清单，未逐个抓 README 原文（本地 HEAD 提交信息为 docs: ending，可作旁证）
- 清单记的 NapCatQQ 父提交 363a5956：未单独取 git log 校验
- 上游 SnowLuma tags 仅按 API 首 100 条计数，实际数未取 total（本地 122）
- 各发行包解压后的内部文件完整性未抽验