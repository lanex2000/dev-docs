# 报账·A块 AstrBot侧只读核查

> 状态:存档｜最后核对:2026-11-21｜口径来源:00-索引.md

任务: task-1 / 状态: 完成(未改任何文件, 未启停服务)
> 核查时间: 2026-11-20 19:06-19:30 (北京时间) ｜ 日志: C:\Users\LANE\.astrbot\data\logs\astrbot_debug.log (45396+行, 首行时间 2026-11-03 00:47:45) ｜ 
## 一、证据路径或命令读数

### 1 版本三处互证
- 文件 D:\AstrBot\backend\app\astrbot\__init__.py:3 → `__version__ = "4.29.3"`
- 文件 D:\AstrBot\backend\app\pyproject.toml:3 → `version = "4.29.3"`(注: 根目录 D:\AstrBot\pyproject.toml 不存在, 真实位置在 backend\app 下)
- 日志 L43244 `[2026-11-20 15:12:18.920] [Core] [INFO] [core.core_lifecycle:163]: AstrBot v4.29.3`
- 运行进程 `Get-CimInstance Win32_Process` → PID 53644 `D:\AstrBot\backend\python\python.exe D:\AstrBot\backend\launch_backend.py --webui-dir D:\AstrBot\webui`
- 进程工作目录(日志 L43209) → `C:\Users\LANE\.astrbot`；按 astrbot_path.py:29-40 未设 ASTRBOT_ROOT 时 data 根 = cwd → 实际数据根即 C:\Users\LANE\.astrbot

### 2 WebUI 资产匹配
- 服务端实际返回: `GET http://127.0.0.1:6185/` → 200, `Server=hypercorn-h11`, 引用 `/assets/index-BHAfzyoV.js` + `/assets/index-CdmaIaXh.css`
- 磁盘 D:\AstrBot\webui\index.html 引用同一对文件 → 一致
- 版本声明文件: D:\AstrBot\webui\assets\version = `v4.29.3`；C:\Users\LANE\.astrbot\data\dist\assets\version = `v4.29.3`；D:\AstrBot\backend\data\dist\assets\version = `v4.29.3`
- 三处同版 bundle 哈希: `Get-FileHash ... index-BHAfzyoV.js` → webui / .astrbot\data\dist / backend\data\dist 全为 `E30F0C9C0929E354`(SHA256 前16位)
- 日志 dashboard_assets WARN: 全期 103 条, 全部为 `core.dashboard_assets:206` `...does not declare a version matching core: v4.29.1, expected v4.29.3 (D:\AstrBot\webui)`
  - 首条 L1 `2026-11-03 00:47:45`；末条 L43292 `2026-11-20 15:12:20`
  - 今天 10 条, 最近三条 L43044 (15:09:55) / L43201 (15:10:50) / L43292 (15:12:20)
  - 全期日志中 `4.29.1` 出现 103 次, 全部来自这条 WARN, 磁盘上找不到声明 4.29.1 的文件
  - 服务未中断: 三条 WARN 紧跟的都是 `dashboard.server:662 Starting WebUI` 且 6185 仍在服务(dist 目录里的 version 是 v4.29.3)

### 3 插件清单(C:\Users\LANE\.astrbot\data\plugins)
| 目录 | metadata name | version | metadata 修改时间 |
| --- | --- | --- | --- |
| astr-core | AstrCore | 2.1.2 | 2026-10-28 04:33 |
| astr-memory | AstrMemory | 1.1.2 | 2026-10-30 02:16 |
| astr-pulse | AstrPulse | 2.1.2 | 2026-10-28 04:29 |
| astr-tools | AstrTools | 2.1.2 | 2026-10-28 04:33 |

- 另有 git 仓结构(.git/.githooks/docs/scripts/data), 无其他插件目录
- 启动日志 L43277/L43280 另加载两个内置插件: astrbot (4.4.0)、builtin_commands (0.0.1)
- 四个插件今天全部加载成功(日志 L43255-L43275), 无 import 错误
- 与镜像对照: 镜像 plugins/ 下是 private_companion 7.2.6 / memory_companion 2.6.6, 本机装的是自研 astr-core/memory/pulse/tools, **属两套不同插件体系, 不存在同版问题**

### 4 网关/适配
- 配置 C:\Users\LANE\.astrbot\data\cmd_config.json `platform[]`: id=`Lane的大Bot`, type=`aiocqhttp`, enable=true, `ws_reverse_host=0.0.0.0`, `ws_reverse_port=6199`, `ws_reverse_token=""`(未设)
- `Get-NetTCPConnection -State Listen` → PID 53644 监听 `0.0.0.0:6199` 与 `0.0.0.0:6185`
- `GET http://127.0.0.1:6199/` → HTTP 405 (反问 WS 端点, 非 HTTP 服务)
- 适配器日志: L43290 `Loading IM platform adapter aiocqhttp(Lane的大Bot)`, 但今天三次启动都**没有** `aiocqhttp(OneBot v11) 适配器已连接`(该行全期 54 条, 最后一条 L42892 2026-11-19 15:26:31)
- 今天进程表无 NapCat / QQ.exe 进程
- NapCat 配置 C:\ProgramData\NapCatQQ Desktop\components\NapCatQQ\config\onebot11_2901266793.json: websocketClients `ws://127.0.0.1:6199/ws` enable=true；httpServers 127.0.0.1:3000 token 已配置(43字符)
- `GET http://127.0.0.1:3000/` → 连接被拒(10061)
- AstrPulse 直发 NapCat 的基址 abshared.py:150 `http://127.0.0.1:3000`；今天 ERRO `napcat_send 失败 ... [WinError 10061]` 1463 条(今天) / 11289 条(全期, L 自 2026-11-03 06:00 至 2026-11-20 19:10)

### 5 未解决告警/错误(按来源, 带行号)
今天(2026-11-20) ERRO:
| 来源 | 条数 | 行号 | 是否未恢复 |
| --- | --- | --- | --- |
| astr-pulse.abshared:182 napcat_send 10061 | 1463(截至 19:11 读数) | L43215 起, 末条 L45465 (19:11:44) | 未恢复(NapCat 没跑, 3000 拒连) |
| dashboard.server:678 端口 6185 已被占用 | 4 | L43047 L43121 L43204 L43295 | 已恢复(旧实例 PID 53644 仍在服务, 新实例退让) |
| utils.network_utils:86 APIConnectionError | 1 | L45321 | 瞬时一次(19:01:51) |

今天 WARN:
| 来源 | 条数 | 行号 |
| --- | --- | --- |
| core.dashboard_assets:206 v4.29.1 不符 | 10 | L43044 L43201 L43292 等 |
| sources.request_retry:68 OpenAI Connection error 重试 | 6 | L45317-L45323 (19:01:30-19:01:57) |
| utils.event_loop_diagnostics:93 Event loop lag | 3 | L44427(804s) L44945 L45316(3426s) |

全期(11-03 至 11-20) ERRO 来源合计:
| 来源 | 条数 |
| --- | --- |
| astr-pulse.abshared:182 | 5128 |
| astr-pulse.abshared:179 | 6098 |
| pipeline.context_utils:121 | 55 |
| provider.manager:347/348/814 | 14/14/14 |
| dashboard.server:678 | 4 |
| star.star_manager:1153/1154 | 4/4 |
| t2i.network_strategy:135 | 4 |
| provider.func_tool_manager:616 | 3 |
| utils.network_utils:86 | 3 |
| astrbot.group_chat_context:219 | 2 |
| asyncio.base_events:1833 | 2 |

全期 WARN: astr-pulse.pulse_beat:424 = 551；core.dashboard_assets:206 = 103；utils.event_loop_diagnostics:93 = 31；sources.request_retry:68 = 22；provider.manager:285 = 16；provider.manager:648 = 14；utils.llm_metadata:57 = 10；astr-memory.memory_select:191 = 5；其余各 ≤4

已自愈/历史项(今天 0 条): provider Missing credentials 56 条(末条 2026-11-19 15:26:25)；astr-pulse 导入失败 `DAILY_SEND_CAP`(2026-11-07 17:19)；t2i 端点超时(末次 2026-11-07)

> 已过期(2026-11-21):盘查结论按 11-20 当时事实保留，处置结果见本批汇总

## 二、结论

1. 运行时版本 = **AstrBot 4.29.3**(版本文件、pyproject、启动横幅三处一致)
2. **运行时 4.29.3 vs 镜像 HEAD feb3e82c3(v4.30.0-beta.1-12): 落后一个 beta 大版本号, 差 v4.30.0-beta.1 及其后 12 个提交**；本机没升级过, 镜像已到 4.30 线
3. WebUI **页面资产匹配**: 6185 返回的 index-BHAfzyoV.js/index-CdmaIaXh.css 与磁盘一致, 三处 dist 的 assets/version 都是 v4.29.3, 同名 bundle SHA256 完全相同；但日志里 dashboard_assets 仍报 `v4.29.1 vs 期望 v4.29.3`, **这条 WARN 与磁盘实况矛盾, 未解决**, 今天 10 条
4. **装的插件 4 个**: AstrCore 2.1.2 / AstrMemory 1.1.2 / AstrPulse 2.1.2 / AstrTools 2.1.2, 另内置 astrbot 4.4.0 与 builtin_commands 0.0.1；均无导入错误
5. 插件与镜像 plugins/(private_companion 7.2.6、memory_companion 2.6.6)**不是同一套, 无法同版比对**
6. **当前断着的链路 = AstrBot ↔ NapCat**: NapCat/QQ 进程未运行, 3000 HTTP 拒连, 6199 上无人反连(`适配器已连接`今天 0 次), AstrPulse 直发 NapCat 每十几秒报一次 10061
7. **活的链路 = 后端 ↔ WebUI**: 6185 由 PID 53644 持续服务, HTTP 200；PID 53644 是今天最早启动的那一个(CreationDate 15:09:37), 也是唯一监听 6185/6199 的进程
8. **单实例**；6185 的 4 条占用告警属**启动期重试**，非双实例。依据: 进程表只有一个 AstrBot 进程(PID 53644, CreationDate 15:09:37, CommandLine=launch_backend.py --webui-dir D:\AstrBot\webui)，另三条 python(44088/45688/48744)是 53644 派生的 MCP server；Get-NetTCPConnection 6185/6199 的 OwningProcess 全为 53644，3000/6099 无监听；日志里 4 条"已被占用"的占用信息块指向的 PID 都是 53644——**包括最早那条 L43047**, 即同一进程在建主循环前的启动窗口里连试 L43047 15:09:55 / L43121 15:09:58 / L43204 15:10:50 / L43295 15:12:20 四次，每次都继续加载插件并接管 6185(由 L43121-L43143 可见: 报完占用后进程照常加载 MCP 与插件、下一轮从 L43144 重打横幅)。**残留不确定**: 前两次 Windows 套接字已被本进程打开而未完成 accept 的窗口, 为何 bind 会判"已被占用", 日志里没有直接证据，只确认结果为四次重试后成功
9. LLM 侧当前正常: 今天无 Missing credentials, deepseek-flash 已选为默认 provider；19:01 有一次网络抖动(1 ERRO + 6 次重试)
10. 需要盯的隐患: **Event loop lag 今天 3 次**, 行号与时刻——L44427 16:47:38 **946.203s**、L44945 17:37:36 **804.015s**、L45316 19:01:30 **3426.266s**；**与 6185 端口争抢不同段**(端口报错全在 15:09:55-15:12:20 一段, 早期启动期, 二者相隔 1.5 小时以上), 是**运行期主循环长时间阻塞**, 时间上紧贴 19:01:30-19:01:57 的 OpenAI 连接失败 + 6 次重试(同一秒的 lag 与随后的网络失败, 先后关系无法从单条日志确定)；在全期也非偶发(全期 31 次, 最高 L41380 2026-11-08 26363.219s)

## 三、未验项

1. **v4.29.1 的来源没找到**: 已查的点位——D:\AstrBot\webui(含 assets)、D:\AstrBot\webui\assets 的 438 个 JS 文件、C:\Users\LANE\.astrbot\data\dist、D:\AstrBot\backend\data\dist、D:\AstrBot\backend\app(含 astrbot/core)、四个插件目录、cmd_config.json 与插件配置, **均无 4.29.1 声明**, 三份 assets/version 都是 v4.29.3。可判定下一步(源码已读, 结论如下): `dashboard_assets.py:206` 那条 WARN 的 `explicit_version` 来自 `_read_dashboard_version(explicit_dist)`(第 23-38 行), 只读 `<dist>/assets/version` 的文本；而 `_is_dist_compatible`(第 98-111 行)走 `_is_version_complete` + `_is_version_compatible` → `VersionComparator.compare_version`(version_comparator.py:6)。也就是说 WARN 分支只在"第 98 行判不兼容"时进入, 打印的字符串**就是该文件当前内容**；现在磁盘上该文件是 v4.29.3 且 core 也是 4.29.3 ⇒ 按现行代码不该进该分支。**未验原因改为: 日志里没有把读到的原始字节打印出来, 无法区分"启动当时文件内容是 v4.29.1(之后被改写, 文件 mtime 2026-10-24 23:47 与日志首条 2026-11-03 不符, 也不支持此说)"与"版本比较器对 v4.29.3 vs 4.29.3 返回非 0"两种可能**；下一步可做的判定是同一台机器上以只读方式 import VersionComparator 对 (v4.29.3, 4.29.3) 试算, 或等下一次重启看该 WARN 是否复现(本块按边界不执行)
2. **WebUI 版本接口没取到**: `/api/stat/version`、`/api/version`、`/api/config/astrbot` 全部 401(需登录态), 未用第三处接口互证
3. **NapCat 侧登录态/配置细节未核**: 按边界只读了 NapCat onebot11 配置, 未启停、未扫码、未查登录态(B 块负责)
4. **6199 无主连线的精确断开时间未定**: 日志里没有断开事件, 只能从今天三次启动都缺 `适配器已连接` 推断, 无直接断开记录
5. **镜像 4.30 与本机 4.29.3 的差量清单未算**: 镜像目录不属本块范围(C 块), 只取 lead 给的 HEAD 读数
6. 无固定判据集可跑, 本块全部为人工核对读数
