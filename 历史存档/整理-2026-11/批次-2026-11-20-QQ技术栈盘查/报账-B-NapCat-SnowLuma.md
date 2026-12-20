# B块·NapCat 与 SnowLuma 侧只读核查

> 状态:存档｜最后核对:2026-11-21｜口径来源:00-索引.md

> 核查时间 2026-11-20 19:0x-19:2x（北京时间）| 核查人 maid-b | 任务 task-2 ｜ 性质：只读。未启停任何进程、未扫码、未改 config 与 components、未写脚本文件

## 一、证据与读数

### 1. 三层组件版本来源

| 层 | 版本 | 取自哪里 | 读数 |
| --- | --- | --- | --- |
| Desktop 壳 | 无版本文件 | D:\NapCat\NapCatQQ-Desktop.exe | dsh_find 命中 25.6 MB，无独立版本文件 |
| NapCat 核心 | 4.18.41 | components/NapCatQQ/napcat.mjs 内联常量 | const uQ = {}, Vu = typeof uQ < "u" && "4.18.41" || "1.0.0-dev"；运行时日志 [NapCat] [Core] NapCat.Core Version: 4.18.41 |
| SnowLuma 运行时 | 2.2.0 | components/SnowLuma/package.json + release.json | package.json name=@snowluma/runtime version=2.2.0；release.json 同为 2.2.0 |
| SnowLuma 源码 | 2.4.2 | SnowLuma 仓 packages/runtime/package.json | version=2.4.2；git describe --tags=v2.4.2 |
| NapCatQQ 镜像源码 | 包内 0.0.1 | NapCatQQ/packages/napcat-core/package.json | monorepo 包版本恒为 0.0.1，不随 tag 落版本号；git tag v4.9.43 |

三层之间无版本范围约束：Desktop 只按目录布局找 components/NapCatQQ 与 components/SnowLuma，日志中无任何版本兼容校验行

### 2. SnowLuma 2.2.0（运行时）vs 2.4.2（源码）

命令：git tag -l --format=... | tail -11 / git diff --stat v2.2.0 v2.4.2 / git diff --name-status v2.2.0 v2.4.2 | awk

- tag 链：v2.2.0(10-24) → v2.2.1(10-27) → v2.3.0(10-31) → v2.3.1(10-31) → v2.3.2(11-01) → v2.3.3(11-01) → v2.3.4(11-02) → v2.4.0(11-03) → v2.4.1(11-07) → v2.4.2(11-07)
- 提交数 v2.2.0..v2.4.2 = 72
- 文件变更：299 files changed, 33514 insertions(+), 8362 deletions(-)；A 73 / D 1 / M 225
- packages/runtime 差异：package.json 版本 1 行 + 5 个 native 二进制全部换新
  - snowluma-win32-x64.node 344064 → 359424
  - snowluma-win32-x64.dll 414208 → 494592
  - snowluma-linux-x64.node/.so、snowluma-linux-arm64.node/.so 同步换新
  - .gitignore 只有一条 node_modules，native 产物确实入库

CHANGELOG.md 实测：仓内 CHANGELOG.md 只到 2.0.0 一节，2.0.1-2.4.2 无中文条目；2.2.0→2.4.2 条目只能从 commit 归纳（下列为 release 之间的主要项）：

- v2.2.1：管理员权限动作 / 入群邀请上报 / 嵌套聊天记录转发修复 / 依赖安全告警
- v2.3.0：chore(native): update native artifacts；修协议层入群邀请、好友卡片投递失败、陌生人资料生日；新增 qzone 主页动态与分享卡
- v2.3.1：fix(runtime): prevent Windows client crashes during startup；修 Windows 收消息
- v2.3.2 / v2.3.3：Linux 启动与收消息兼容
- v2.3.4：SDK 反向 WebSocket 接入、OneBot HTTP 事件流、公开联系人资料、bridge 初始连接超时检测
- v2.4.0：WebUI 品牌与配色、依赖漏洞更新
- v2.4.1：修图片在消息历史中丢失、websocket 失败发送与 SDK 请求截止、群文件存储上限、bridge Windows 账号就绪
- v2.4.2：improve ARM64 compatibility

### 3. 源码仓有没有预编译 native

- git ls-tree -r --name-only v2.4.2 → 361 个文件
- packages/runtime/native/ 树内有：snowluma-win32-x64.dll/.node、websocket-win32-x64.node、ffmpeg/ffmpegAddon.win32.x64.node、linux 各架构 .node/.so
- git diff --stat 对上述二进制显示 Bin 344064 -> 359424 bytes，本地对象是实体二进制
- git show v2.4.2:packages/runtime/.gitignore → 仅 node_modules
- 仓内没有 index.mjs 合并包、没有 client/ 前端构建产物（packages/webui 只有 src，无 dist）

### 4. OneBot 配置（token 不贴值）

命令：读 components/NapCatQQ/config/onebot11_2901266793.json

- httpServers[0]：name=http-local-server-850，enable=true，host=127.0.0.1，port=3000，messagePostFormat=array，enableCors=true，enableWebsocket=false，token=已配置（非空）
- websocketClients[0]：name=ws-client-810，enable=true，url=ws://127.0.0.1:6199/ws，token=未配置（空串），messagePostFormat=array，reconnectInterval=5000，heartInterval=1000
- httpClients=[]，websocketServers=[]，httpSseServers=[]
- napcat_protocol_2901266793.json：enable=false（协议侧网络全关）
- napcat.json：fileLog/consoleLog=true，日志级 debug，bypass 六项全 true

### 5. 当前状态（2026-11-20 19:1x 实测）

- 进程：Get-Process | Where ProcessName -match 'QQ|NapCat' → 空。NapCatQQ-Desktop / NapCatWinBootMain / QQ 均不在跑
- 端口：Get-NetTCPConnection -State Listen 过滤 6099/3000/6199 → 仅 6199 在听，PID 53644 = D:\AstrBot\backend\python\python.exe（launch_backend.py）
- 6099 无监听；3000 无监听
- 最后一份桌面日志 2026-11-20_15-36-40.log：15:36:41 Bot 启动就绪 → 15:38:24 收到停止 Bot 请求 → 15:38:29 「桌面退出：停止本机 Bot，远端保持运行」
- bots/2901266793.log（17839 行，末次 15:36:42）：
  - [NapCat] [Core] NapCat.Core Version: 4.18.41
  - [WebUi] WebUi User Panel Url: http://127.0.0.1:6099/webui（token 已配置）
  - 正在快速登录 2901266793 → 快速登录错误： 登录态已失效，请重新登录。
  - 未配置回退密码环境变量 ... 将使用二维码登录方式 → 二维码已保存到 ...\cache\qrcode.png
  - 停在扫码，15:36:42 之后无任何后续行
  - QQNT 侧：load from D:\QQNT\versions\9.9.36-53644\QQNT.dll，config_prev_version:9.9.33-52230

### 6. 升级时 Worker 反复退出的线索

- components/NapCatQQ/ 结构：napcat.mjs（3.0 MB 合并包）+ native/（99.5 MB，含 dpapi/napi2native/packet/pty/ffmpeg）+ node_modules/ + static/ + worker/conoutSocketWorker.mjs + config/ + cache/
- worker/conoutSocketWorker.mjs 仅 405 字节，mtime 2026-10-22 01:09；native/napi2native、packet、ffmpeg 同为 2026-10-22 01:09；napcat.mjs 为 2026-10-29 00:15
- 组件日志 2026-11-19_09-57-30.397.log（3608 行）：error 行 2320 条，几乎全是「[WebSocket Client] 反向WebSocket (ws://127.0.0.1:6199/ws) 连接错误 Error: connect ECONNREFUSED 127.0.0.1:6199」，每 5 秒一轮，09:57:32 到 15:26:26 未间断
- 构建产物比对（跨仓，仅作参考）：SnowCatQQ/release-tools/build/napcat.mjs 内联常量 gl = typeof t$ < "u" && "4.18.42"；该文件属 SnowCatQQ 仓构建目录，不是 NapCatQQ 镜像的产物，不能拿来判 NapCatQQ 镜像版本
- 桌面日志 15:34:53 那份：中转代理拉取失败，回退 GitHub 直连 (err=Status(502))；SnowLuma/SnowLuma releases/latest Status(404)；NapNeko/NapCatQQ releases/latest Status(404)；no matching release for filter=Desktop in list response；Status(403)；最后「GitHub 版本检查失败（将使用缓存或留空）」
- 11-19 08:52:55 那份：09:41:20「Bot 运行异常已标记为崩溃」+ panic at ... tao-0.35.2 ... cannot move state from Destroyed（Desktop 壳层 panic，不是 NapCat Worker 退出）

> 已过期(2026-11-21):盘查结论按 11-20 当时事实保留，处置结果见本批汇总

## 二、结论

1. 现在跑的是：Desktop 壳（D:\NapCat，无版本号）+ NapCat 核心 4.18.41 + SnowLuma 运行时 2.2.0。此刻三者都不在跑（15:38:29 桌面退出时已停本机 Bot）
2. SnowLuma 差 8 个版本：2.2.0 → 2.4.2（v2.2.1、v2.3.0-2.3.4、v2.4.0-2.4.2），72 提交、299 文件、+33514/-8362，运行时 5 个 native 二进制全部换代
3. 源码仓缺发行物（无 index.mjs 合并包、无 client 前端产物），不能直接拿源码目录替换；但 2.4.2 完整发行包（含 index.mjs、client/、native/、node.exe，形态与现役 2.2.0 组件目录一致）直接替换 components/SnowLuma 即可，不必自己 build
4. NapCatQQ 镜像仓 HEAD 在 v4.9.43 tag 上（git describe --tags --always 实测），但仓内不含已编译产物；4.18.42 那份 napcat.mjs 来自 SnowCatQQ 仓的 build 目录，与 NapCatQQ 镜像无关。镜像里没有可直接替换用的 v4.9.43 二进制
5. OneBot 断点两处：①硬断——NapCat 未登录（快速登录失效、停在扫码），核心不发消息、不建反向 WS；②11-19 那轮 6199 全程 ECONNREFUSED（AstrBot 当时没起），NapCat 只能 5 秒一轮重连
6. 端口职责实测：6099 = NapCat WebUi（今日无监听，进程未起）；3000 = NapCat OneBot HTTP 服务端（今日无监听）；6199 = bot 侧 WS 入口（今日 AstrBot 在听）。三者互不替补
7. Worker 反复退出只到「假设」层，不下结论。实测：native/、worker/ 文件全部停在 2026-10-22，napcat.mjs 停在 2026-10-29，mtime 不一致，是一次只换了一部分文件的拼装。假设 H1（未验）：napcat.mjs 与 native 下 napi2native/packet/pty/conoutSocketWorker 须成套编译，只换一边则 Worker 加载 native 失败并被核心重拉，表现为循环退出。依据仅 mtime 不一致，无任何 Worker 退出日志。反证条件：若退出日志出现 NODE_MODULE_VERSION 或 cannot open .node 才算证据；出现其它报错则 H1 不成立
8. 桌面壳自动升级链路异常：代理 502 → GitHub 直连 404/403 → 版本检查失败走缓存。仅据桌面日志单源，未抓代理侧返回体，故只记现象不判责任归属
9. 升级路径（仅结论，未执行）：用上游完整发行包整套替换 components/NapCatQQ 与 components/SnowLuma，不要单换 napcat.mjs；SnowLuma 2.4.2 同步换 native 五个文件与 client 产物
10. 登录态与版本无关：当前第一断点是扫码未完成；升级解决不了扫码

## 三、未验项

1. 未能确认「v4.9.43 后 Worker 反复退出」的真实报错文本：现存 bots/ 只有 11-19、11-20 两份会话，均无 Worker 退出行；components/NapCatQQ/logs 只有 11-19 两份；升级当次日志已被覆盖或未落盘。这直接决定 H1（结论 7）能否被证实或反证
2. 未能确认 Desktop 壳自身版本号（D:\NapCat\NapCatQQ-Desktop.exe 无版本文件，只读下未读 PE 版本资源）
3. SnowLuma 2.2.0→2.4.2 官方中文 CHANGELOG 缺失，条目由 commit 归纳，可能与上游发布说明不符
4. 源码仓 native 是否为 git LFS 指针未做终判（diff --stat 显示真实字节，倾向实体二进制，未执行 git lfs ls-files）
5. OneBot HTTP 3000 端口的调用方未找到配置证据，AstrBot 侧适配器配置不在本块范围
6. 「升级后 Worker 退出」根因仍是假设 H1（结论 7），未做替换实验验证（只读边界，不启停进程）
