# AI工具与机器人手册

> 状态:现行权威手册｜整理日期:2026-12-14｜来源范围:原技术笔记03-AI与机器人及02域中DSH/AB问题合集,2026-09-06至2026-11-21口径
> 安全:API Key、Token、Cookie、密码、机器人/管理员账号等凭据一律不在本册复写;配置字段保留字段名与文件位置,原值只留归档或现役凭据库.部分版本号、端口、路径为该域最后核对时点读数,操作前以实机为准.

## 目录

1. 本地模型与识图/画图链路
2. AstrBot + NapCatQQ 机器人
3. MCP托管、uv launcher与显存排障专题
4. Bing_Search_MCP(search-mcp)
5. MiniMax TTS语音合成
6. DSH与AB历史问题及提示词教训
7. 未决与待复核

## 一、本地模型与识图/画图链路

> 基线为2026-09-21至09-25实读:RTX 4060 Laptop 8GB、31.3GB RAM、ComfyUI 0.37.0+GGUF节点、llama.cpp b11065.2026-11-21归档时标为现行合集,但模型资产与去留有多次变更,以最新变更条为准.

### 1.1 模型档位与推荐

| 类别 | 档位 | 定位与配置 | 现状/取舍 |
| --- | --- | --- | --- |
| 画图SDXL | wai17(waiIllustriousSDXL_v170) | 二次元主力;24步/CFG6/euler-a/hires默认关;约1024²30s、1536²约52s | 主力,保持;曾查无更新版 |
| 画图SDXL | perfect(perfectdeliberate_v10) | 厚涂半写实/韩系质感;24步/CFG6/euler-a | 与qwen写实重叠,曾建议退役省6.6GB;最终未见执行,查实机 |
| 画图Anima | naam(novaAnimeAM_v40) | 柔光清新二次元;24步/CFG5/euler-a;仅文生图 | 保留观望;img2img需分体UNET+CLIP+VAE方案,未见落地 |
| 画图Qwen | qwen21bf16(qwen_image_2.1_bf16,13.25GiB) | 中文长描述/电影感;16步/CFG1/euler;1024²同种子57s | 2026-09-22同种子对比后定为主力推荐;int8曾快不过bf16且后于09-24移除,仅留bf16 |
| 识图 | MiniCPM-V 4.5 Q5_K_M(5.58GB)默认;4.6 F16快档 | llama.cpp;识图默认Q4_K_M已升Q5_K_M,显存约7.6GB偏紧,Q4文件留备用 | 2026-09-24夜记录识图模型全部清空、llama_Vision_MCP保留待用;启用须放回模型并改配置,模型清空时不得启用 |
| 放大 | waifu2x 20250915 / Real-ESRGAN ncnn v0.2.0 | waifu2x x2/RealESRGAN x4;0.1GB级 | 均为当时最新;Real-CUGAN仅低优先候选,未落地 |
| 提示词改写 | PE-T2I/PE-I2I llama.cpp | 按需拉起,与画图错峰加载 | P3候选,未见落地 |

- 工具面:Painting MCP改名ComfyUI_Painting_MCP→painting-proxy(8085)→ComfyUI(8188);识图llama_Vision_MCP(8080,按需加载,空闲约30秒自关);放大ncnn_Upscale_MCP;提示词池子总览含Qwen配方;路线为tag系用英文tag+质量词,Qwen系用中文长描述八步法.
- 关键经验:latent hires优于直接放大(qwen实测算术细节优先重绘;ESRGAN仅放像素会连模糊伪影一起放大);ESRGAN留给成品4K放大. Qwen edit效果偏参考重绘,要保构图用SDXL img2img. 
- 历史性能读数(09-21/22):wai17 1024²约30s/hires1536²约52s;perfect hires约51s;naam hires约125s;qwen21bf16首测64s、同种子57s;qwen21 int8是87→89s且后移除;bf16占盘13.25GB.具体耗时随驱动负载变化.

### 1.2 运行环境与清点口径

| 环境 | 位置 | 版本 | 用途/注意 |
| --- | --- | --- | --- |
| AB官方Python | D:\AstrBot\backend\python\python.exe | 3.12.12 | AstrBot本体与画图/放大/搜索/TTS等MCP |
| uv裸环境 | E:\Dev\Python\uv\...\python.exe(原档另有E:\Dev\AI路径版) | 3.11.15 | ComfyUI、proxy、llama_Vision_MCP临时脚本;site-packages保持最小集 |
| ComfyUI venv | E:\Dev\AI\model\ComfyUI\venv | 3.11.15 | 只作包目录被PYTHONPATH引用,**不直接调用其python.exe**(uv launcher会卡死) |
| pdf临时 | E:\Dev\Cache\pdfenv（2026-12-15 实测不在盘,可重建） | 3.12.13 | PDF渲染核对,可重建 |
| llama.cpp | E:\Dev\AI\model\llama.cpp | b11065 | llama-server识图/改写 |
| ncnn-vulkan | E:\Dev\AI\model\realesrgan-ncnn-vulkan-v0.2.0-windows、E:\Dev\AI\model\waifu2x-new | — | 纯可执行 |

- 环境口诀:ComfyUI系走「uv裸环境+PYTHONPATH指向ComfyUI venv」;llama.cpp系直接调可执行;放大走ncnn;AB与其MCP走AB官方环境.路径在2026-09-25迁移E:\Dev\AI\模型→E:\Dev\AI\model,文中旧路径只为对照,实机为准.
- 清点方法:先环境后模型;环境按AB官方/uv裸/venv/临时/原生五类点名;模型按族扫,不按体积;模型清单与服务MODELS表、配置路径、上游文档三处交叉对;产出环境总表+模型明细+漂移项+待复核;查进程排除自身PID;中文路径原生工具可能打不开,验证用纯英文路径.
- 2026-09-24晚最终AI资产口径:本地TTS三款及环境清除约30.7G转MiniMax云端;识图模型清空仅保留链路;Qwen-Image2.1仅留bf16;本地模型本体合计当时约48.2GiB(含已清识图补计)属历史读数,以实机为准.

### 1.3 运维与排障

- 全链冒烟入口（原档 2026-09-22）:python E:\Dev\AI\工具\_smoke\chain_smoke.py ping|vision <图>|painting <模型> <词>|painting-suite|edit <图> <词>|upscale <图>;2026-09-22 全套通过,含跨链显存协调与放大. 2026-12-15 实测 E:\Dev\AI\工具\ 与 chain_smoke.py 均已不在盘上,原读数只作历史,启用前先找现役工具或归档.
- 画图连跑多张偶发 RuntimeError: Fault failed: 2(权重加载异常)→杀ComfyUI进程重启;若comfyui.log报UnicodeEncodeError需钉UTF-8环境.
- ComfyUI冷启慢:超时曾放宽首试70s/复试200s;代理自启约3分钟超时误判时可手动拉起一次;日志在各自目录.
- 识图/画图互踩显存:正常靠自关与跨链协调;僵死再kill8080/8188. 识图档位不热切换,下次冷启动生效. vision请求若用思考链需传chat_template_kwargs.enable_thinking=false直答(旧版兼容经验);max_tokens至少约1500,否则机检可能空.
- MCP日志一律stderr,stdout只能出现JSON-RPC;无响应先查日志污染.
- 已知限制:Zen修脸/修手/修眼链默认关闭(detailers=true仅调试),reason是自建YOLO直检虽修通但采样链本身彩色噪声伪影;edit弱保构图;Lightning少步LoRA无Qwen2.1专属版未接;高分辨率慢;P2文本编码器升int8、P3官方提示词改写器仍可选未决;GPT Image2.5 API线未接.
- 清理存量输出:与作品目录内容相同(MD5)的重复输出才移回收站;2026-09-21两轮共移31张,09-22剩余旧批整体回收467件/575MB.清理前分类,不动上游归档.

## 二、AstrBot + NapCatQQ 机器人

> 基线:2026-11-21合并的全档正文为现行,附录通用脱敏版为历史重复不另收.正文自带09-10/09-11/09-20/09-22/11-20等多次更新,版本与账号状态请以部署时实读为准.

### 2.1 选型与安装骨架

- QQ开放平台AIGC机器人禁社群场景,故用AstrBot(对话与插件)+NapCatQQ(协议端模拟QQ小号)+QQ NT本体.软件装D盘、数据多在C盘:QQ NT在D:\QQNT;NapCat在D:\NapCat但运行数据/配置在C:\ProgramData\NapCatQQ Desktop\(日志在其logs\,组件配置在其components\NapCatQQ\config\);AstrBot桌面版装D:\AstrBot自带backend Python.
- 下载源:AstrBotDevs/AstrBot releases;NapNeko/NapCatQQ releases;QQ官网.旧QQ安装包链接已404,别死守旧版;NapCat原仓与SnowLuma上游多次变动,曾盘核核心4.18.41/镜像v4.9.43两线勿混称,现役桌面3.2.2/SnowLuma1.14.17为2026-09-20读数,后续升级按最新盘查件.
- 版本链示例:当时AstrBot壳4.27.3/核心4.27.4/WebUI资源版本告警;11-20盘查已4.29.3. **版本读数会过时,查实机**.升级时注意老数据根D:\AstrBot\data已清理,唯一现役数据根C:\Users\LANE\.astrbot.

### 2.2 连接NapCat↔AstrBot(反向WebSocket)

- 架构:AstrBot为WS服务器端(0.0.0.0:6199),NapCat为WS客户端连ws://127.0.0.1:6199/ws.
- AstrBot WebUI→平台设置→添加aiocqhttp平台:平台名可自定义,ws_reverse_host 0.0.0.0,ws_reverse_port 6199;Token等鉴权字段现取现用,不抄录.
- NapCat WebUI→网络配置→反向WS客户端:名称示例ws-client-810,URL ws://127.0.0.1:6199/ws,messagePostFormat array,启用开;同样鉴权字段按现役配置.
- 验证:6199应有Established连接对端QQ进程;NapCat日志出现反向服务已启动;群里@机器人发「在吗」.首次启动NapCat会拉起QQ并注入;升级曾遇PacketBackend版本不兼容,09-15升核心4.18.28后消除,再次出现先核版本档配.
- 机器人「下线」要停AstrBot进程;休眠≠下线,唤醒后QQ补发离线消息会按序处理,不是诈尸.

### 2.3 核心配置

- **模型提供商**:OpenAI兼容,api_base https://api.deepseek.com,模型名当时为deepseek-flash(V4.1 Flash正式名,09-10全链切换);API Key只写占位引用,真实值在配置/凭据库.历史灰度名与旧V4名已退役,不要写回.
- **人设**:存data_v4.db的personas表,走WebUI或ORM;默认聊天-E姐/备选聊天-F姐为09-22口径,之后整治改变以实际库为准.人设结构:性格/语气/口癖/共通原则+群聊规则+用词限制+禁Markdown纯文本;群聊规则为回复克制简短、被@才回、分清对象、不编造;需在system_prompt追加「一律纯文本,禁Markdown」与中文标点规范(全角优先,代码网址除外).报错文案可定制(各persona人设级).
- **回复行为 cmd_config.json(2026-08-14实测值)**:provider_sources.timeout与tool_call_timeout由120调到300对齐识图;provider id大小写需与配置一致防启动WARN;active_reply.enable true但possibility_reply实测0(关闭非@接话);segmented_reply.enable true,words_count_threshold=35(低于阈值才分段,超过直发;旧150使短回复更碎);enable_id_white_list true+管理员豁免,admins_id只存配置不复写;NapCat fileLogLevel调info;正常日志INFO不落盘,排障才临时DEBUG/落盘,排完恢复.
- **提示词分层**:Persona层(data_v4.db,含禁Markdown/标点/画图规则等)→Skill层(IM_Chat_Enhancer聊天增强+识图分工;Code_Master两件;Liang_Mode与DSH同源)→系统配置层(segmented_reply分段、persona_pool、image_caption_prompt、compression等)→平台层白名单/限流.文档间口径若冲突,以现役配置与统一真源为准.

### 2.4 技能、MCP与日志

- 技能目录C:\Users\LANE\.astrbot\data\skills\(用户技能复制到此);当时用户技能包括Code_Master/Code_Master_Testing/IM_Chat_Enhancer/Liang_Mode,另有AstrBot内置documents/pdf等.旧jiequ-chat/jiequ-create已不在目录,是否重装未决.
- MCP配置唯一现役文件C:\Users\LANE\.astrbot\data\mcp_server.json(2026-09-25口径:五注册四活):ComfyUI_Painting_MCP active画图wai17/perfect/naam;ncnn_Upscale_MCP active放大;Bing_Search_MCP active免key搜索;MiniMax_TTS_MCP active云端TTS;llama_Vision_MCP inactive(QQ识图走V4.1原生caption,本地MiniCPM仅兜底).均用AB官方python跑零依赖server.py,详见各服务节.
- 日志:正常log_level INFO,log_file_enable false;排障临时DEBUG/true,日志在C:\Users\LANE\.astrbot\data\logs\astrbot_debug.log,排完恢复.

### 2.5 代码补丁、重启与验收

- 原档列了升级AstrBot会被覆盖、须重打的5处代码补丁,用于QQ图床防盗链、caption失败时保留本地图路径引导describe_image、主Agent不清空图片信息等;其中含敏感字段/签名的项不在本册复写,归档原档按节可查.原则:升级后逐项重核补丁是否还在;图片链路读实机配置,别把已被新版覆盖的旧补丁经验当现状.
- **重启**:先按 PID 结束后端 python 进程树,再走 `cmd /c D:\AstrBot\.run-backend.cmd`（隐藏窗口,输出重定向到 D:\AstrBot\backend-stdout.log／backend-stderr.log）;就绪判据=6185 返 200 且 6199 在听,2026-12-02 实测约 13 秒. 旧说法「命令行直拉 launch_backend.py 必踩 6185 自检误报」不再作准;现役脚本先切到 C:\Users\LANE\.astrbot 并注入密钥再拉起,仍须核对补丁是否随升级丢失. 恢复:杀半残后端→等约 15s 端口释放→按上法重启.
- 验证顺序:6199监听与Established→MCP实际连接数→群内文字(人设+禁Markdown)、图片(V4.1 caption优先,本地兜底)、画图(ComfyUI运行时).首次识图慢约10秒属按需加载.
- 可用重启脚本:原档有restart_astrbot.ps1延迟8秒杀旧进程再起桌面端,调用参数含鉴权信息不录;远程触发命令同理归档查.另有跨插件脚本/服务版本,以现役入口为准.

### 2.6 排障速查

| 症状 | 根因 | 处理 |
| --- | --- | --- |
| 壳/后端全不在,6185与6199无监听 | 后端初始化崩,桌面壳见后端不可达自杀 | 查C:\Users\LANE\.astrbot\logs\backend.log尾部CRIT/Traceback,修复后整壳重启 |
| 反复点图标无反应,desktop.log报second instance/main window not found | 半死壳占单实例锁,无正常spawn/shutdown | 先杀残留astrbot-desktop-tauri确认归零,再启动;别在旧壳活时反复点 |
| 图片下载400(qpic) | 图床强鉴权/rkey第三方服务失效 | get_image本地缓存路径+浏览器UA/Referer补丁;rkey服务失效可忽略,别硬绕鉴权 |
| 识图不回复 | caption400后图从上下文消失 | 补丁保留本地路径引导describe_image;现代码若已更新先核实现 |
| 回复话很碎 | 分段阈值旧150,短回复反被切 | 已降35或关分段 |
| 休眠唤醒后突然回复 | 离线消息补发 | 正常;真下线停AstrBot进程 |
| NapCat升级备份zip | 桌面备份文件 | 已移C:\ProgramData\NapCatQQ Desktop,别解压覆盖现役配置 |
| **数据库坏值启动崩** | data_v4.db personas.updated_at被写成裸Unix int,SQLAlchemy要求字符串,读persona即TypeError fromisoformat | 写updated_at/created_at必须'YYYY-MM-DD HH:MM:SS'字符串,优先WebUI/ORM;修复:备份db及-wal/-shm→扫全库DATETIME列typeof<>text→UPDATE为ISO字符串→PRAGMA wal_checkpoint(TRUNCATE)→整壳重启.坏值只影响READ,不要改回int.保留有效ISO值即可 |

### 2.7 历史待办(需按现役复核)

- IM_Chat_Enhancer内嵌人设曾与default=E姐有错位,建议删内嵌改引用,后续未确认;是否新增其他persona待用户定;版本链对齐与WebUI版本告警、restart脚本中文乱码(旧PS5.1编码)、MCP JSONRPCMessage告警观察等历史待办,在当前版本可能已变,操作前重测.

## 三、MCP托管、uv launcher与显存排障专题

> 来源:AstrBot配置全档第八节及MCP多实例托管追加(2026-08-14实测),解决Cherry Studio与AstrBot共用本地画图/识图服务的互杀与卡死.

- **多实例共享**:stdio MCP被两客户端各拉一份时,多管家抢llama-server8080/painting-proxy8085,各自空闲互杀是识图时好时坏主因.解决=pid归属文件(仅启动者允许空闲关闭/清理)+busy心跳每10秒刷新、杀前查心跳30s过期+竞争失败先查健康并降级复用+VISION_BORROW_ONLY=1借用者只借不拉不杀.验证:第二实例复用识图15.6s无冲突,借用者退出不杀模型,主人在空闲+心跳过期后正常释放显存.
- **显存回收不等于进程退出**:llama退出后CUDA显存回收滞后;proxy新增轮询nvidia-smi直到显存<500MB再启ComfyUI(最多30s);ComfyUI启动前先清理残留进程;启动超时也清残留再抛错.修后识图后立即画图约38s生成成功.
- **uv官方launcher卡死根因**:ComfyUI venv的python.exe是uv launcher,会spawn uv python真身;冷启动/强杀后launcher偶发卡成1线程10MB僵尸,日志不写.根治=所有Popen入口(proxy拉ComfyUI、MCP拉proxy)的python路径直接指uv python本体并加PYTHONPATH指向venv的site-packages,绝不经过venv launcher;uv版本须与venv一致(3.11.15).修后启动79线程正常.另加防御:40s偏慢重试、180s空闲、杀后确认无main.py残留最多15s.
- **教训**:一个链路上凡是Popen子进程的入口都直接指解释器真身;杀进程返回≠资源释放;单测复现要贴近真实启动链.

## 四、Bing_Search_MCP(search-mcp)

- 2026-09-06自建为search-mcp,09-25更名Bing_Search_MCP,原目录E:\Dev\AI\工具\Bing_Search_MCP\(2026-12-15实测目录不在盘上,仅存历史口径);MCP现状以mcp_server.json与AI手册总表为准.纯requests免key零第三方依赖,工具web_search(query,num_results=8,language=zh-CN)返回标题/链接/摘要.
- 选型实测:Edge headless抓Bing超时不可用;DuckDuckGo国内连不通;Bing RSS可作兜底;最终主走Bing网页cn.bing.com/search+b_algo解析,无结果用RSS.
- 中文检索行为:纯中文完整词质量好;中英混排带空格可能拆词崩坏;生僻品牌词会跑偏(加领域词也救不回);中文品牌跑偏时换英文品牌名重试最高效;摘要需清HTML实体(含十进制/十六进制).实现含_query_variants(原词→去空格→纯中文拼接)、_looks_off_topic(前4条标题/URL均不含关键词判跑偏)自动换变体重试,全失败返回最后结果并标「结果相关度存疑」,不空手.
- 注册:在现役mcp_server.json的mcpServers加条目,active true,command用D:\AstrBot\backend\python\python.exe,args指向server.py;旧D:\AstrBot\data是已清旧根勿改.新增server必须重启整个AstrBot才注册工具;已有server自更新时可只杀其MCP子进程让宿主重连.
- 启动命令、重启脚本调用参数含鉴权/本机入口信息,本册不录;内容仅归档可查.测试样例:中文完整词与英文品牌词多命中,生僻中文词受限于Bing分词本身.
- 后续未做:跑偏自动补英文品牌(需词典)、多引擎切换(要API key)、结果数/摘要长度调参.

## 五、MiniMax TTS语音合成

### 5.1 接口与请求

- 同步端点POST https://api.minimax.cn/v1/t2a_v2(实测.cn通,旧api.minimax.chat是AB默认旧域);备用https://api-bj.minimaxi.com/v1/t2a_v2;异步长文本与WebSocket流式另有端点.鉴权头/API Key只按现役凭据库填,不录.
- 请求体必填model/text;text<10000字符,超3000建议流式;model可选speech-2.8-hd/2.8-turbo/2.6-hd/2.6-turbo/02-hd/02-turbo/01-hd/01-turbo;AB默认曾speech-02-turbo旧,建议speech-2.8-turbo.voice_setting含voice_id/speed默认1/vol默认1/pitch默认0/emotion默认auto(auto不传该字段);可带pronunciation_dict、audio_setting(sample_rate如32000/bitrate如128000/format mp3/channel1)、subtitle_enable、stream.
- 文本层能力:换行分段;停顿<#x#>(x秒0.01–99.99最多两位,夹在可发音文本间,不可连续多个);行内发音用括号标拼音/音标/粤语临时覆盖多音字;语气词标签如(laughs)等仅speech-2.8系列.
- 返回data.audio是hex编码,落盘前需hex解码成bytes再写mp3/wav;extra_info.usage_characters是实际计费字符数可对账;base_resp.status_code=0为成功.
- 计费参考(2026-09-24抓取):speech-*-turbo合成¥2/万字符,hd¥3.5/万;音色设计/快速复刻约¥9.9/音色;STT¥2.5/小时;资源包Turbo¥360/200万、HD¥630/200万有效期1个月等.以官方最新价为准.

### 5.2 AB接入、音色与已知问题

- AB映射:配置项api_key→鉴权;minimax-group-id→URL查询GroupId;model→model;minimax-voice-id→voice_setting.voice_id;speed/vol/pitch/emotion→对应字段;is-timber-weight+timber-weight→音色混搭(多voice_id+weight);langboost→语言增强.AB通道id示例MiniMax_TTS_Eve,type=minimax_tts_api.
- 2026-09-24四姐妹音色定案:E姐甜心小玲tianxin_xiaoling(provider MiniMax_TTS_Eve);F姐智性少女Chinese (Mandarin)_IntellectualGirl(Freya);Q妹少女音色female-shaonv(Queenie);V妹温暖少女Chinese (Mandarin)_Warm_Girl(Vera).候选池认可六个,采用前四,温暖闺蜜/傲娇御姐未分配. **AB不支持人设级TTS**:provider_tts_settings.provider_id指向谁全局就用谁;当时默认E姐的甜心小玲,换全局改provider_id一行. 
- 社区自定义音色(如智性少女)不在303系统音色表,get_voice不返回,只能实调合成status_code=0为准.当时AB自动TTS关闭,按需合成;另有独立MiniMax_TTS_MCP工具generate_speech/merge_audio供直接调用.
- **结尾被吃字**:接口端末尾收束不完整,audio_length与实际一致,不是本地处理问题.已在MiniMax_TTS_MCP固化两招:发送前text.rstrip()+「\n」,让末尾余量从约2升到300+;落盘后末尾200ms线性淡出再补300ms静音,淡出治合成收束、静音治QQ语音转码截尾.可选语速0.85–0.9改善收尾但改变节奏.
- 待确认:emotion枚举未列全;社区「漫游少女」「热忱女孩」未在网页端添加过,试40个命名字符均voice id not exist;域名、模型与价格随官方更新.不再使用旧TTS模型列表当现役.

## 六、DSH与AB历史问题及提示词教训

> 原档为2026-10-11至10-13四份材料合一,当时环境DSH0.1.7-rc.2/desktop0.2.0-rc.2,与现行0.3.x版本已不同;以下保留问题机理和可迁移教训,当前是否已上游修复须以现役版本实测,不能把旧版本号当现状.

- **issue-A 工具参数JSON损坏(tool input is invalid JSON/MALFORMED_RESPONSE)**:模型流式工具调用参数偶发非合法JSON,适配器JSON.parse失败抛硬错,该轮终止、不重试、错误不回显原文;普通短中文指令也会偶发,非必现也非触发条件.原文已在assistant/attempt.stream的tool-call-chunks留档;失败attempt不提交为assistant/message.当时建议:适配器容错解析(仍待裁)、错误带原文/可选重试分类(配置retryableCodes整表替换仅限provider route支持,当时默认可重试码不含MALFORMED_RESPONSE).教训:工具流解析在边界要能诊断,失败轮不能污染历史.
- **issue-B DSML协议标记泄露进正文**:模型正文里出现内部工具调用标记(有时整套、有时只剩壳),宿主不适配也不清洗,污染会随历史回放自增强且当轮工具调用丢失.本地已做适配处置,未单独开上游帖;教训:协议标记应在进入助手正文前拦截/清洗,防自增强.
- **两层修复需求**:Layer1当轮要活下来(畸形参数不炸整轮);Layer2会话不能写死(失败attempt不污染后续).历史建议仍值得做回归设计:人为构造畸形工具调用看是否降级可恢复.
- **AB侧对话问题七类(2026-10-13实录)**:1答非所问/挂错锚,尤指宾语缺失时往旧话题(前缀/人设)硬挂,最多;2复述与重复,把批评再抄一遍或同内容多次发;3加用户没要的东西,自设规矩、擅动常在件、重复提已否方案;4报告挂多余尾巴如追加问句/要不要我;5撤令对象判错,默认撤最新而非用户指的那条,甚至撤自己提示;6文体固定三条式总结腔(认账+123条+表态);7认账后照犯.根因:无宾语句往旧锚挂、长篇与表态习惯.已落技能:先定本轮之题/纠错即作废/出稿前自检,先定对象/一次只撤所指,一轮一工具,常在件只认点名令;仍靠自觉的是只答所问、不附方案、不追加问句、不套三条腔.此与后来DSH交付红线E1-E4同向,应按现行规则执行.

## 七、未决与待复核

- 模型资产现状以实机为准:旧档里识图模型清空/本地TTS清除/Int8移除是2026-09-24状态,11-12月整治可能再次变化;启用停用的MCP链路前先核模型文件与配置.
- 未落地/未决:Zen detailers采样链修复或改Impact FaceDetailer;Qwen Lightning少步LoRA兼容;文本编码器int8;官方提示词改写器;perfect退役;naam img2img;Real-CUGAN;GPT Image2.5接入等均为当时待办.
- AstrBot旧待办:jiequ技能是否重装、IM_Chat_Enhancer内嵌人设错位、是否新增persona、版本链告警、脚本中文乱码等,以现役复核为准.
- AstrBot代码补丁是升级易失资产,5项中敏感字段不录;升级后必须逐项核实补丁是否还在,不可盲套旧路径.
- Bing搜索后续优化(pair自动英文补词、多引擎)未做;MiniMax emotion枚举/社区音色未确认;DSH/AB历史问题是否在现行版本复现已未验;若仍复现按现行缺陷单另立.
