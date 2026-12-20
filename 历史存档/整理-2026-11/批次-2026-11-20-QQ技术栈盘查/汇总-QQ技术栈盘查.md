# 汇总·QQ机器人技术栈盘查

> 状态:存档｜最后核对:2026-11-21｜口径来源:00-索引.md

> 核查日期 2026-11-20 | 汇总人 assistant | 三块报账：报账-A-AstrBot.md / 报账-B-NapCat-SnowLuma.md / C块-源码镜像与发行包核查.md ｜ 性质：全程只读，未启停任何进程、未改任何配置与源码、未扫码登录 ｜ 判据说明：本机无固定判据集，全部为人工核对读数
> 已过期(2026-11-21):盘查结论按 11-20 当时事实保留，处置结果见本批汇总

## 一、现状总览

### 1.1 组件与版本

| 组件 | 位置 | 版本 | 版本来源 | 运行状态 |
| --- | --- | --- | --- | --- |
| AstrBot 后端 | D:\AstrBot | 4.29.3 | __init__.py:3 / pyproject.toml:3 / 启动横幅三处一致 | 运行中，PID 53644（15:09:37 启动） |
| AstrBot WebUI | 同目录，端口 6185 | 与核心同版 v4.29.3 | 三处 assets/version 与 bundle SHA256 一致 | 运行中，GET / 返回 200 |
| NapCatQQ Desktop 壳 | D:\NapCat\NapCatQQ-Desktop.exe | 未取（无版本文件） | 只读下未读 PE 资源 | 未运行（15:38:29 已停本机 Bot） |
| NapCat 核心 | components/NapCatQQ | 4.18.41 | napcat.mjs 内联常量加运行日志 | 未运行 |
| SnowLuma 运行时 | components/SnowLuma | 2.2.0 | package.json 加 release.json | 未运行 |
| QQNT 客户端 | D:\QQNT | 9.9.36-53644 | bots 日志 load 行 | 未运行 |
| AstrBot 自研插件 | .astrbot 数据根 | AstrCore 2.1.2 / AstrMemory 1.1.2 / AstrPulse 2.1.2 / AstrTools 2.1.2 | 插件元数据 | 今日全部加载成功 |

AstrBot 数据根实测为 C:\Users\LANE\.astrbot（进程 cwd，未设 ASTRBOT_ROOT，按 astrbot_path.py:29-40 推导）。

### 1.2 端口与链路

| 端口 | 用途 | 监听方 | 状态 |
| --- | --- | --- | --- |
| 6185 | AstrBot WebUI | PID 53644 | 在听，200 |
| 6199 | AstrBot 侧反向 WS 入口 | PID 53644 | 在听，无对端反连 |
| 3000 | NapCat OneBot HTTP 服务端 | 无 | 拒连（10061） |
| 6099 | NapCat WebUI | 无 | 无监听 |

6185 与 6199 同属进程 53644。另有 44088、45688、48744 三个 python 是 53644 的子进程，承载 ComfyUI_Painting_MCP、ncnn_Upscale_MCP、MiniMax_TTS_MCP，与 bot 业务无耦合。

### 1.3 源码镜像

镜像根 E:\Dev\Projects\QQ机器人框架，六仓全部工作区干净：

| 仓库 | origin | HEAD | describe | tags |
| --- | --- | --- | --- | --- |
| NapCatQQ | xxynet/NapCatQQ（upstream NapNeko/NapCatQQ） | 72912f29 | v4.9.43 | 2 |
| AstrBot | AstrBotDevs/AstrBot | feb3e82c3 | v4.30.0-beta.1-12 | 275 |
| SnowCatQQ | DandanLLab/SnowCatQQ | e465fba | v6.0.0-51 | 1 |
| SnowLuma | TomyJan/SnowLuma | f2ea3354 | v2.4.2 | 122 |
| private_companion | menglimi | 1539a47e | v7.2.2-36 | 237 |
| memory_companion | menglimi | f6e6e58 | v2.6.6-3 | 33 |

上游存亡：NapNeko/NapCatQQ 已清空（tags=0、releases=0、仓库 1KB）；SnowLuma/SnowLuma 已 404，实际镜像源为 TomyJan/SnowLuma；DandanLLab/SnowCatQQ 已归档。

发行包：releases/ 下五个 zip 的 sha256 与上游 GitHub 资产 digest 逐字节一致，本地未改。NapCat.Shell.Windows.OneKey.zip 是上游自带的 HTML 页而非 zip，属上游原样。

## 二、三条断点与根因

### 断点 1（首要）：QQ 未登录，NapCat 核心不工作

- 读数：bots/2901266793.log 末次 15:36:42，「正在快速登录 2901266793」→「快速登录错误：登录态已失效」→ 转二维码并保存到 cache/qrcode.png，此后无任何行
- 根因：登录态失效后回退二维码，停在未扫码。未登录则核心不发消息、不建反向 WS
- 影响：全链路第一断点，任何版本升级都绕不过
- 可判定性：已证实（日志直接读数）

### 断点 2：AstrBot 与 NapCat 链路断开

- 读数：3000 拒连（10061）；6199 上「适配器已连接」全期最后一条为 2026-11-19 15:26:31，今日 0 次；AstrPulse 每十几秒报一次 napcat_send 10061
- 根因：NapCat 侧连同 3000 HTTP 服务端根本没起，AstrBot 的 6199 无人反连
- 与 11-19 的区别：11-19 那轮是反过来，NapCat 在跑而 AstrBot 未起，组件日志 2320 条 ECONNREFUSED 每 5 秒一轮
- 可判定性：已证实

### 断点 3：组件拼装版本不齐（潜在，未爆发）

- 读数：components/NapCatQQ 下 native/ 与 worker/ 全部停在 2026-10-22，napcat.mjs 停在 2026-10-29，mtime 不一致
- 假设 H1（未验）：napcat.mjs 与 native 下 napi2native/packet/pty/conoutSocketWorker 须成套编译，只换一边则 Worker 加载 native 失败被核心重拉，表现为循环退出
- 反证条件：退出日志出现 NODE_MODULE_VERSION 或 cannot open .node 才算证据，出现其它报错则 H1 不成立
- 可判定性：未验。现存 bots/ 只有 11-19、11-20 两份会话，均无 Worker 退出行

### 附带：桌面壳自动升级链路异常（单源）

- 读数：桌面日志 15:34:53 记录代理 502、GitHub 直连 SnowLuma/SnowLuma 404 与 NapNeko/NapCatQQ releases/latest 404、403，末了「GitHub 版本检查失败（将使用缓存或留空）」
- 判定：仅据桌面日志单源，未抓代理侧返回体，只记现象不判责任归属

## 三、可执行修复与回退点

> 每步写明验法与回退，全部需人工拍板后执行，本次一步未动

### 步骤 1：完成登录（解决断点 1）

- 做法：启动 D:\NapCat\NapCatQQ-Desktop.exe，用扫码登录 2901266793
- 验法：bots 日志出现登录成功且不再停在二维码；6099 出现监听
- 回退：关闭桌面端，无副作用

### 步骤 2：让 OneBot 通（解决断点 2）

- 做法：确认 onebot11 配置生效（httpServers 127.0.0.1:3000 与 websocketClients ws://127.0.0.1:6199/ws 均 enable=true），再看 AstrBot 侧 aiocqhttp 平台是否连上
- 验法：AstrBot 日志出现晚于 2026-11-19 15:26:31 的「适配器已连接」；3000 出现监听；AstrPulse 不再报 10061
- 回退：停 NapCat 桌面端，AstrBot 不动，回到当前状态

### 步骤 3：SnowLuma 2.2.0 升 2.4.2（可选，先备份）

- 做法：用上游 2.4.2 完整发行包（含 index.mjs、client/、native/、node.exe）整套替换 components/SnowLuma，不要只换 native 五个文件，也不要从源码目录直接拷（源码仓无 index.mjs、无 client 产物）
- 差距量化：v2.2.0 到 v2.4.2 共 72 提交、299 文件、+33514/-8362，runtime 五个 native 全部换代
- 验法：替换后 package.json 与 release.json 均为 2.4.2，桌面端能拉起 Bot
- 回退：替换前整目录复制到 E:\Dev\Cache\dsh-scratch\2026-11-20-snowluma-backup\，失败即整目录还原

### 步骤 4：NapCat 核心升级（暂缓）

- 现状：现役核心 4.18.41；NapCatQQ 镜像在 v4.9.43 tag，但仓内不含成品 napcat.mjs（全树 1111 文件，无 dist/build/release），34 个二进制均为构建输入 addon，不是可直接替换的合并产物
- 结论：本机无可直接落地的 v4.9.43 成品，升级须先取上游发行包或自行 build
- 铁律：升级须整包替换 components/NapCatQQ（含 native/、worker/、napcat.mjs），严禁单换 napcat.mjs，否则触发断点 3 的 H1 场景
- 验法：升级后 napcat.mjs 与 native/、worker/ 同批 mtime，日志 Core Version 为目标版本，Worker 不再循环退出
- 回退：替换前整目录备份到 Cache 下带日期目录，失败还原

### 步骤 5：修桌面壳升级链路（低优先）

- 做法：核查桌面端代理配置，查清中转 502 与 GitHub 直连 404/403 的成因
- 验法：桌面日志出现 GitHub 拉取成功或版本检查成功
- 回退：无状态改动，改回原代理配置即可

## 四、清单待修项

C块 7 条差异（只列不改，README-镜像清单.md）：

1. SnowLuma 整节缺失（本地实为 TomyJan/SnowLuma，HEAD f2ea3354 即 v2.4.2，122 tags，干净）
2. 未记 SnowLuma/SnowLuma 已 404、实际镜像源是 TomyJan/SnowLuma
3. plugins 两仓按 tag 名记、未记 describe 偏移：private_companion 写 7.2.6 实为 v7.2.2-36（HEAD 不在任何 v7.2.6 tag 上，tag v7.2.6 指向 2436eea3 属并行线）；memory_companion 写 2.6.6 实为 v2.6.6-3
4. 「AstrBot 该版上游标注为 Beta」有误：API 实测 prerelease=false，仅 tag 名带 beta
5. 未记各仓 tag 数（275、2、1、122、237、33）
6. SnowCatQQ 未区分 tag 名与 HEAD 位置（清单「tag v6.0.0」指 tag 名，HEAD 实为 v6.0.0-51），属口径提示不算错误
7. 清单记 NapCatQQ 父提交 363a5956，本次未校验

补充一条不计入 C 块口径：清单未记 NapCat 核心 4.18.41 与镜像 v4.9.43 是两条不同版本线，易被误读成「装的是 v4.9.43」。

## 五、未验项汇总

| # | 未验内容 | 原因 | 归属 |
| --- | --- | --- | --- |
| 1 | Worker 反复退出的真实报错文本 | 升级当次日志已覆盖或未落盘 | B |
| 2 | Desktop 壳自身版本号 | 无版本文件，只读下未读 PE 资源 | B |
| 3 | SnowLuma 2.0.1 到 2.4.2 官方中文 CHANGELOG | 上游缺失，条目由 commit 归纳 | B |
| 4 | 源码仓 native 是否 git LFS 指针 | 未跑 git lfs ls-files，diff 显示真实字节倾向实体二进制 | B |
| 5 | OneBot HTTP 3000 的调用方配置 | 跨块范围，未查 AstrBot 适配器绑定细节 | A/B |
| 6 | 日志中 v4.29.1 的来源 | 已查点位均无 4.29.1 声明，dashboard_assets.py:23-38 只读 assets/version 文本、:98-111 走 VersionComparator；WARN 分支只在不兼容时进入，而磁盘此文件是 v4.29.3。日志没打读到的原始字节，分不清「启动当时文件是 4.29.1」与「比较器判不等」；mtime 2026-10-24 早于日志首条，不支持前者。判定法：只读 import VersionComparator 试算 (v4.29.3, 4.29.3)，或等下次重启看是否复现 | A |
| 7 | WebUI 版本接口互证 | 三个接口全 401，无登录态 | A |
| 8 | 6199 最后断开的精确时间 | 日志无断开事件，只能从三次启动均缺「适配器已连接」推断 | A |
| 9 | 6185 启动期为何 bind 判「已被占用」 | 4 条占用告警指向的 PID 都是 53644 本进程（含最早的 L43047 15:09:55），四次重试后接管；套接字已开未 accept 的窗口为何触发占用，日志无直接证据 | A |
| 10 | Event loop lag 与 OpenAI 连接失败的先后关系 | L45316 19:01:30 lag 3426s 紧贴 19:01:30-19:01:57 的 6 次重试，同一秒内先后无法从单条日志定；属运行期阻塞，与 15:09-15:12 端口争抢不同段 | A |
| 11 | NapCat 原仓「README 只剩 Ending」原文 | 未抓原文，本地 HEAD 提交信息 docs: ending 作旁证 | C |
| 12 | NapCatQQ 父提交 363a5956 | 未单独取 git log 校验 | C |
| 13 | 上游 SnowLuma tags 总数 | API 只取首 100 条，本地实测 122 | C |
| 14 | 各发行包解压后内部文件完整性 | 未抽验 | C |

## 六、一句话结论

现在只有 AstrBot 4.29.3 与它的 WebUI 在跑（单实例 PID 53644，6185/6199 都归它），NapCat 全栈未运行，第一断点是 QQ 未扫码登录；版本侧真正的风险不在「AstrBot 落后一个 beta」，而在 components/NapCatQQ 是一次不完整的拼装（napcat.mjs 与 native/ 不同批），此后任何人动 NapCat 都必须整包替换。

## 七、初验记录

| 块 | 任务 | 初验结论 | 退回条数 | 关键复核读数 |
| --- | --- | --- | --- | --- |
| A | task-1 | 通过（返工一轮后） | 4（3 条首验加 1 条补验） | 本人复跑 curl 6185 得 200；Get-NetTCPConnection 6185/6199 归 53644；Get-CimInstance 四条 python 中 53644 为 AstrBot、另三条为其 MCP 子进程 |
| B | task-2 | 通过（返工一轮后） | 4 | git -C NapCatQQ describe 得 v4.9.43；ls components/SnowLuma 得 index.mjs、client、native、node.exe |
| C | task-3 | 通过（返工一轮后） | 3 | git tag -l v7.2.6 有输出、describe 得 v7.2.2-36；E 盘与 C 盘两份件 92 行逐字一致 |

反例记录：A 块首验的结论8 原写「旧实例活着、新实例退让」，本人实测否掉（只有一个 AstrBot 进程），女仆A 已按读数改为单实例。B 块结论4 原把 SnowCatQQ 仓的 build 产物当成 NapCatQQ 镜像产物，本人复核 describe 后纠正。C 块结论7 原把 tag 名误判为 HEAD 位置，已改判为口径提示。

## 八、交付物清单

- 报账-A-AstrBot.md
- 报账-B-NapCat-SnowLuma.md
- C块-源码镜像与发行包核查.md（另有一份副本在同名 C 盘用户目录下，内容逐字一致）
- 汇总-QQ技术栈盘查.md（本文件）
