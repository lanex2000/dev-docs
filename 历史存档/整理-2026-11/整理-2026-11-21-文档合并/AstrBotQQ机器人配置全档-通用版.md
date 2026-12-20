# AstrBot + NapCatQQ QQ机器人配置手册(通用版)

> 本机实例细节见同目录《AstrBotQQ机器人配置全档.md》；本文为通用脱敏版。
>
> 2026-11-21 归档注：本件是 2026-09-25 通用步骤，与全档重复且较旧；现行以全档为准，本件下沉为脱敏通用流程的附录。
>
> 适用场景:QQ开放平台AIGC机器人禁止进入社群场景(群聊),改用AstrBot + NapCat协议路线——NapCat模拟QQ号收发消息,AstrBot负责AI处理。本文为通用流程,所有个人信息用 `<占位符>` 表示,按自己的环境替换即可。

---

## 第〇步:准备

- **QQ小号一个**(机器人身份,需能扫码登录)
- 网络能访问GitHub(必要时开代理)
- 磁盘空间:程序装数据盘,运行数据通常在C盘

---

## 第一步:下载

| 组件 | 下载来源 | 说明 |
|---|---|---|
| **AstrBot桌面版** | GitHub `AstrBotDevs/AstrBot` releases(或官网) | 选Windows桌面版安装包,自带Python运行时 |
| **NapCatQQ Desktop** | GitHub `NapNeko/NapCatQQ` releases | QQ协议端(OneBot11兼容) |
| **QQ NT** | QQ官网(im.qq.com) | NapCat注入的QQ客户端本体 |

> 踩坑:旧版QQ安装包链接官网常下架404,直接用当前最新版;NapCat对新版QQ可能报 `PacketBackend不支持当前QQ版本架构`——**忽略**,不影响收发(等NapCat更新或降级QQ可根治)。

---

## 第二步:安装

1. **QQ NT**:安装,登录机器人小号,保持在线(可最小化)
2. **NapCatQQ Desktop**:
   - 程序可自定义安装目录,但**运行数据/配置固定在 `C:\ProgramData\NapCatQQ Desktop\`**(Electron惯例)
   - 启动后拉起QQ并注入;WebUI:`http://127.0.0.1:6099/webui?token=xxxx`(token在启动日志,每次启动打印)
   - 配置目录:`C:\ProgramData\NapCatQQ Desktop\components\NapCatQQ\config\`
3. **AstrBot**:安装,启动后WebUI `http://localhost:6185`;首次登录看启动日志的默认密码,**登录后尽快改**

---

## 第三步:连接NapCat ↔ AstrBot(反向WebSocket,核心!)

**架构**:AstrBot = WS **服务器端**(0.0.0.0:6199),NapCat = WS **客户端**(连 `ws://127.0.0.1:6199/ws`)。

### AstrBot侧(WebUI→平台设置→添加aiocqhttp平台)
```
平台名称: <你的平台名>
ws_reverse_host: 0.0.0.0
ws_reverse_port: 6199
ws_reverse_token: (留空)
```

### NapCat侧(WebUI→网络配置→反向WS客户端)
```
URL: ws://127.0.0.1:6199/ws
token: (留空)
messagePostFormat: array
启用: 开
```

**⚠️ token铁律**:两边token必须一致(都空或都同值)。**AstrBot WebUI保存配置时会自动生成token** → NapCat侧403拒连→"机器人挂了/没反应"。出现无响应**先查这个**(改配置后重启AstrBot生效)。

**验证连接**:
- `Get-NetTCPConnection -LocalPort 6199` 应有Established
- NapCat日志出现 `WebSocket反向服务: ws://127.0.0.1:6199/ws, 已启动`
- 群里 @ 机器人发"在吗"测试

---

## 第四步:AstrBot核心配置

### 1. 模型提供商(设置→模型提供商→添加)
```
类型: OpenAI 兼容
api_base: <你的 API 地址,如 https://api.deepseek.com>
API Key: <你的 key>
模型: <默认聊天模型>、<识图/重活模型>
```

### 2. 人设与输出(AstrBot数据库personas表)
- 每个persona的system_prompt建议结构:人设(性格/语气/口癖/共通原则)+群聊规则+用词限制+**禁Markdown规则**
- **强烈建议追加"纯文本禁Markdown"规则**(QQ群里Markdown符号原样显示很难看):
  > 输出要求:一律纯文本,禁止输出任何Markdown语法(不用 **加粗**、`反引号`、# 标题、- 列表、> 引用等标记),QQ群里这些符号会原样显示很难看;强调用文字表达,列表用编号或自然句子。
- 可配置 `custom_error_message`(报错文案):如"哎呀,这边出了点小状况,没接上话——不是您的问题,也不是我们的问题"

### 3. 回复行为(主配置)
| 配置项 | 建议值 | 说明 |
|---|---|---|
| active_reply | enable + possibility_reply(如0.05~0.25) | 群聊非 @ 时按概率主动接话;话多调低 |
| segmented_reply | enable + words_count_threshold | **阈值语义:低于阈值才分段,超过直接发**(官方设计);群聊短回复会"碎",调低阈值(如30~40)或关闭 |
| enable_id_white_list | true+管理员豁免 | 白名单模式:只有管理员能触发(多人共用时建议开) |
| admins_id | [<你的QQ>] | 管理员 |

### 4. MCP服务(可选,增强识图/画图)
```json
{"mcpServers": {
  "llama_Vision_MCP": {"active": true, "command": "<python 路径>", "args": ["<vision server.py 路径>"]},
  "ComfyUI_Painting_MCP": {"active": true, "command": "<python 路径>", "args": ["<painting server.py 路径>"]}
}}
```
- 用零依赖python server.py,可复用本地已有的MCP服务(如MiniCPM-V 4.5识图、wai17画图)（2026-09起以V4.1原生caption为主）
- 识图模型按需加载,空闲自动关,首次调用慢10秒属正常
- **注意数据根唯一性**：AstrBot的MCP配置只认**现役数据根**`<数据根>\data\mcp_server.json`；若安装目录下另有一份`data\`（旧版残留/模板），其中同名文件常为空壳`{"mcpServers":{}}`——**勿当现状、勿改**（本机实例双数据根情况见同目录《AstrBotQQ机器人配置全档.md》）

### 5. 技能(可选,复制到 `data\skills\`)
- 群聊增强类技能:识图必调MCP工具、群聊铁律、安全边界、梗库
- 从其他AI客户端(如Cherry Studio)复制改造

---

## 第五步:常见代码补丁(按需,升级会被覆盖)

**场景:QQ图床图片下载失败(HTTP 400/403)+识图模型不支持视觉直传**

| 文件 | 改动 | 解决的问题 |
|---|---|---|
| `core\utils\io.py` | 下载加浏览器UA;图床域名加Referer | 图床防盗链400(兜底) |
| `core\platform\sources\aiocqhttp\aiocqhttp_platform_adapter.py` | image段调用OneBot11 `get_image` API换本地缓存路径,替换图床URL | **核心**:图床URL强鉴权(要cookie)不可靠,本地缓存路径绕开网络下载 |
| `builtin_stars\astrbot\group_chat_context.py` | caption失败时兜底:附本地路径+引导调describe_image工具 | 视觉模型不支持直传时,图片不从上下文消失 |
| `core\astr_main_agent.py` | 同上,失败时保留路径引导Agent用识图工具 | 主Agent请求里不清空图片信息 |

**识图链路**:收图→get_image本地路径→压缩→caption失败(预期,若视觉模型不支持直传)→兜底提示→Agent调识图MCP→回复。

> 为什么caption还开着:caption失败后的兜底提示是识图链条的**触发信号**,关掉后图片会静默消失,Agent反而不知道有图。若未来换支持视觉的provider,可关掉兜底。

---

## 第六步:重启与验收

1. **重启AstrBot**(让配置+补丁+MCP生效)
2. 检查:6199监听、MCP连接成功
3. 群里验收:文字回复(人设+禁Markdown)、图片识别、画图(如需)
4. 日常注意:
   - 机器人"下线"要**停AstrBot进程**;仅休眠电脑的话,唤醒后QQ会补发离线消息,机器人会"突然回复"(正常行为,不是诈尸)
   - 识图首次慢10秒(模型按需加载)属正常

---

## 排障速查

| 症状 | 原因 | 解法 |
|---|---|---|
| WS客户端断开/无响应 | token不匹配(WebUI保存自动生成) | 两侧token清空或同值,重启AstrBot |
| 图片下载400/403 | 图床强鉴权+rkey服务不稳 | get_image本地缓存路径(补丁) |
| 识图不回复 | caption失败后图片从上下文消失 | 兜底引导识图工具(补丁) |
| 回复"话很碎" | 分段阈值太高,短回复反而分段 | 调低阈值或关闭分段 |
| 休眠唤醒后突然回复 | 休眠≠下线,唤醒后补发离线消息 | 正常;真下线要停进程 |
| 报PacketBackend版本警告 | NapCat未内置该QQ版本偏移 | 忽略,等更新 |
| 升级后功能异常 | 补丁被覆盖 | 重打第五步补丁 |

---

## 通用配置要点总结

1. **连接三件套**:host/port/token两边一致,WS方向别搞反(AstrBot服务器、NapCat客户端)
2. **QQ特化**:禁Markdown输出、分段阈值调低、群聊回复简短
3. **识图绕路**:图床URL不可靠→本地缓存;视觉模型不支持直传→兜底引导工具
4. **版本管理**:所有代码补丁要记录,升级后重打;配置文件路径固定,备份要标注版本
5. **成本意识**:AI API可能峰谷定价,活跃机器人注意错峰;用量可从平台导出统计
