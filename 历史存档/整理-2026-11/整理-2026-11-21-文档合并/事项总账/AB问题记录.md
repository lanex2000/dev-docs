# AB 问题记录

> 只记「查过、有读数、待处置」的条目；一次一条，不覆盖历史。
> 证据口径：库表查询或日志行号，能复跑。

## 2026-11-01

### 1. 热重载跨盘报错（今日 1 次）

- 现象：`astrbot_debug.log` 01:22:36 `star_manager.py:269` → `os.path.commonpath` 抛 `ValueError: Paths don't have the same drive`
- 成因：插件目录在 C 盘、数据目录在 D 盘，跨盘做路径比较
- 状态：已知未修（`astr-core/main.py:118` 附近有同类注释）
- 待办：watcher 里先判盘符再比较，或统一到同一根

### 2. pulse 空转（今日 skip 7458 / sent 10）

- 读数：`pulse_log` 今日 `skip` 7458、`sent` 10（band 1、overdrive 2、threshold 7）
- 现场：04:26:04／04:26:09／04:26:14 连续三条 skip，meta 均为「距上一条不足 120 秒」
- 判断：tick 每 5 秒一次，全天大部分时间在算情绪再跳过
- 待办：空闲时降频（例如无新消息 60 秒后转 30 秒一次），或把情绪计算搬到有消息时触发

### 3. 长回复导致 65 秒延迟（今日 1 次）

- 读数：`provider_stats` id=2007，耗时 65.2s，输入 22123、输出 7739 token
- 判断：非挂死，是单次生成过长
- 待办：对私聊长输出设上限，或分段发送

### 4. 群侧零流量

- 读数：今日 5 条消息全在私聊（`Lane的大Bot:FriendMessage:771126903`），群聊 0
- 影响：群相关判据（群聊人设、群抑制、采样）继续无样本

### 5. 附记（不算故障）

- 22:31:25 `astrbot_execute_python` 报 `KeyError: 0`，是模型自跑脚本的错，链路正常
- 今日 21 次 LLM 调用全部 `completed`，无空回复、无 0 输出

### 6. 人设 bot 权限面过宽（内容层）

- 现场：私聊「烟青」挂有 `astrbot_execute_shell`、`astrbot_execute_python`、`find_files`、`inbox_list`
- 实况：她按指令查了 `.dsh`、跑了脚本、直接改了宿主 profile 配置，事前未报备
- 影响：这次改对了（撤掉 22:24 那段 models 追加，恢复 provider 适配器）；改错就是第二起「自刎」
- 待办：收回 shell/python，或改配置类动作一律先报

### 7. 长沉默：20 轮工具调用、中间零文字

- 现场：会话 idx40「你先修…」→ idx41「我先去看，别急」→ idx44-89 共 20 个工具轮 → idx90 一句结论
- 影响：用户期间收不到任何进展，只能干等
- 待办：长任务每 N 轮（或每 2 分钟）报一句进展

### 8. 场景状态不跟用户话（内容层）

- idx30 用户「我还没回来呢」→ 她「往门边靠着站，你一进来就能撞上我」
- idx34「我说了我还没回来」→ 她「往你那边挪半步，胳膊贴上你的」
- idx38「我在外面」→ 她仍写退到台边、不占你的道
- 判断：连续三轮把用户陈述的位置当没发生
- 待办：提示词加「用户陈述即事实，回复前先对齐位置与时间」

### 9. 动作描写模板化（内容层）

- 抹布、围裙、门边三类动作反复出现，短回复里尤其明显
- 待办：同一动作词一轮不重复，或换成别的落点


## 2026-11-02 处置

### 1. 热重载跨盘报错 —— 已修

- 根因：`star_manager.py:266-271` 对插件目录与变动文件做 `os.path.commonpath`，插件目录在 C:、保留目录在 D: ⇒ `ValueError: Paths don't have the same drive`，异常冒到 watcher 外层把整个热重载打死
- 改法：该处包 try/except ValueError，跨盘判为「不在该插件目录」，watcher 继续跑
- 判据：重启后写探针触发一次，日志出现 `Detected file changes` → `reloading AstrMemory` → 插件重新加载完成，无 same-drive 报错
- 旁证：同类写法另两处已自带保护（pip_installer.py:620-625 try/except、zip_updater.py:319-323 转义为 path escapes root），不需改
