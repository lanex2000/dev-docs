# PSE 项目档合集（说明 ＋ 变更记录 ＋ 审查包 ＋ 开发与问题总结）

> 状态:存档｜最后核对:2026-11-21｜口径来源:笔记侧快照四合一

> 2026-11-02 女仆长合并四份笔记侧快照；权威源在 `E:\Dev\工作\01-项目\归档\PSE`（原 `E:/Dev/Projects/PSE` 为旧位），此处只作追溯。
> 2026-11-21 路径核：文中 `E:\Dev\Projects\PSE`、`E:/Dev/Projects/powersettings*` 等均为旧位，按快照引用、不改正文。

> 已过期(2026-11-21):本节为笔记侧时点快照，权威源已迁 `E:\Dev\工作\01-项目\归档\PSE`；正文保留作追溯。

## PSE - Power Settings Explorer

> 时点快照（笔记侧副本）；权威源=E:\Dev\Projects\PSE（如有差异以仓库为准）。
> R2状态（2026-09-11）：仓库侧09-08新增「文档索引 / 资产清单」两节，见仓库docs/README.md；本副本只留指针，不双维护。

惠普暗影精灵等笔记本的**电源设置管理器**（纯PowerShell实现，无第三方依赖）。
含**图形版**（WinForms GUI，自绘控件）与**命令行版**（TUI），共用同一数据层。

## 功能

- **电源方案**：浏览/切换（图形版下拉选择，切换有确认与失败提示）
- **设置浏览**：60+电源设置按分组展示（处理器/睡眠/显示/硬盘/电池/PCIe/USB/多媒体/电源按钮/AMD电源滑块等），处理器分组按子类归类（性能状态/性能策略/核心放置/阈值/异构/频率调度/空闲深度睡眠）
- **读写AC/DC值**：范围型滑条（NumericUpDown）/枚举型下拉（自绘按钮+实底圆角菜单）；写入成功有绿色闪烁反馈+3秒toast，失败弹警告且状态不更新（防假状态）
- **翻译与说明**：设置名中英对照；悬浮树节点显示描述+推荐值+当前AC/DC + GUID（自定义提示卡片，绝不空白）
- **搜索**：按名称/翻译/描述/GUID过滤，300ms防抖
- **收藏 ★**：一键收藏/取消，树节点标记
- **预设**：节能/平衡/高性能/游戏优化，一键应用
- **导出**：批处理（bat，utf8NoBOM）/JSON（Depth 10）
- **状态栏**：平台（Intel/AMD）、管理员状态、过滤计数、当前方案
- **外观**：深色模式/窗口背景（默认、云母Mica、毛玻璃Acrylic、自定义颜色）/字体大小（9-12pt）/窗口淡入动画；Win11圆角窗口+标题栏材质；透明度/模糊度滑块仅Win10显示（Win11不消费）
- **快捷键**：`Ctrl+F` 聚焦搜索、`Esc` 清空搜索、`F5` 刷新当前方案

## 使用

| 入口 | 说明 |
|---|---|
| `PSE 图形版 管理员终端.lnk` | 图形版（管理员，隐藏控制台窗口） |
| `PSE 管理员终端.lnk` | 命令行版（Windows Terminal+管理员） |
| 手动 | `pwsh -NoProfile -ExecutionPolicy Bypass -File PSE_GUI.ps1`（写操作需管理员） |

**注意**：非管理员运行时AC/DC显示只读文本（无法写入）。

## 文件结构

```
PSE/
├─ PSE_GUI.ps1           图形版（WinForms，自绘控件，约 2128 行）
├─ PSE_TUI.ps1           数据层 + 命令行版（powercfg 解析/翻译/预设/导出，约 1301 行）
├─ PSE.ico               程序图标
├─ *.lnk                 管理员快捷方式（图形版/命令行版）
├─ docs/                 活文档（README、AGENTS、CHANGELOG、开发文档与问题总结、审查包）
│  └─ archive/           归档区（只读）：第三方审查方案 ×5、2026-09-05 审查报告、第三方索引
└─ 资源/                 Python 主版源码/配置（对齐参考）
```

## 配置与日志

| 路径 | 内容 |
|---|---|
| `%LOCALAPPDATA%\PSE\gui.json` | 外观配置（深色/字号/背景/动画）；损坏时自动备份 `.bak` 并重建 |
| `%LOCALAPPDATA%\PSE\favorites.json` | 收藏列表 |
| `%LOCALAPPDATA%\PSE\error.log` | 错误日志（UI线程异常、配置损坏等） |

## 常见问题

- **写入失败**：未以管理员运行；或OGH/其他电源工具冲突（powercfg返回非零退出码）
- **看不到某设置**：平台过滤（如AMD无Intel专属项），状态栏显示"已过滤N项"
- **窗口背景选了mica没效果**：需要Win11 22H2+（旧系统该项自动置灰）
- **界面文字模糊**：全程实底ClearType渲染（无透明挖空区）；若仍模糊请检查系统DPI/缩放设置

## 技术要点（给维护者）

- 数据层全部走 `powercfg` 命令并检查 `$LASTEXITCODE`（失败绝不假装成功）
- GUI自绘控件（PseTree/PseButton/PseLabel/PseMenuRenderer/PseTrackBar）统一渲染策略：
  实底区域ClearType（TextRenderer / GDI+ ClearTypeGridFit），全程无透明挖空区
- 透明键机制已彻底移除：`transKey` 变量全链删除，窗口**不设TransparencyKey**（挖空区点击穿透为Windows级限制，无法拦截）；材质观感由标题栏/边框DWM承担，工作区为不透明实底卡片
- 标签行高动态计算（`Font.Height × 行数+8`），高DPI下不裁切
- PseTrackBar自绘滑条+NumericUpDown上色：深色主题无系统控件白底残留
- GUI与TUI分层守卫：GUI以 `PSE_GUI_HOST` 显式标记宿主，TUI的UI函数不会被dot-source成GUI休眠代码
- 详情面板行标签为窄宽度+编辑器 `BringToFront()`（全宽标签曾盖住编辑器导致点击失效）
- 所有事件块只引用 `$script:` 变量/`$this`（PowerShell函数局部变量在异步回调时已销毁）
- C# 嵌入块引用 `System.Private.Windows*.dll`（.NET 8+拆分的GDI+依赖）

---

## PSE变更记录（CHANGELOG）

> 时点快照（笔记侧副本）；权威源=E:\Dev\Projects\PSE（如有差异以仓库为准）。
> R2状态（2026-09-11）：仓库侧09-08「文档整理」批次及后续增补见仓库docs/CHANGELOG.md；本副本只留指针，不双维护。

> 版本按日期记录。所有改动均通过 `PSE_TEST` 回归（exit=0）与语法检查。

## 2026-09-05（审查与修复批次）

### 审查
- **E姐汇总审查（R1-R21）**：满足12项/部分满足7项/未满足1项（R10，需求-实现分叉，见决策）；R18需DPI实测；动态验证F1-F4全过，F5视觉项待人工；无P0，建议修补不重写（详见 `docs/archive/PSE审查报告-2026-09-05.md`，原件已归档）
- **R10口径修订（决策）**：由「工作区透明、DWM真效果透出」改为「工作区不透明实底卡片（近似DWM材质色）+标题栏/边框DWM真材质」；窗口不设TransparencyKey（挖空区点击穿透为Windows级限制，README已有依据）；审查包R10/R11/D1-D4/C2与ClearType口径同步修订

### 修复清单
- **动词整改10处+全调用点同步**（映射简表）：
  - TUI：Clear-PSE→Reset-PSEScreen、Read-PSE→Get-PSEInput、Read-PSEFavorites→Get-PSEFavorites、Toggle-PSEFavorite→Switch-PSEFavorite、Sort-PSEGroups→Get-PSEGroupsSorted、Format-PSEPossibleValues→Get-PSEPossibleDesc、Find-PSESettings→Search-PSESettings、Main→Invoke-PSEMain
  - GUI：Hide-PSETip→Set-PSETipVisible、Find-PSETree→Search-PSETree
- **死代码清理**：`transKey` 全链删除（含3处不可达AA分支）、死函数 `Set-PSEEditorValue` 删除、陈旧注释群修订
- **New-PSELabel动态行高**：固定Height=20 → `Font.Height × 行数+8`（125%/150% DPI不再裁切）
- **5处空catch补WHY注释**（TUI:359/384/520/820、GUI:630）；TUI描述46行标点全角化
- **DeviceDpi取值移入Shown**（窗体句柄就绪后再算，避免取到系统默认值）
- **PSE_GUI_HOST分层守卫**：GUI dot-source时显式标记宿主，TUI的UI函数不再休眠混入GUI上下文
- **深色残留清零**：PseTrackBar自绘滑条（深色主题）+NumericUpDown上色

### 验收结论
- 79个函数批准动词0违规；加载16组/60项与预期一致
- 唯一报错为预存注册表VendorIdentifier（Byte[]→Int32）类型转换噪声（TUI:524，catch已兜底，与基线一致，非本次引入）
- 测试前备份的 `gui.json` 已逐字节还原

## 2026-08-23（重构与修复批次）

### 功能与修复
- **AC/DC下拉菜单修复（关键）**：根因是详情面板AC/DC行标签为全宽（`$w`），Z序在编辑器之上，真实鼠标点击全部被标签吃掉（`SendMessage` 测试无法发现，`mouse_event` 真实输入测试复现）。修复：行标签改窄130px+编辑器 `BringToFront()`
- **点击穿透修复（关键）**：取消TransparencyKey挖空方案——挖空区域鼠标点击穿透到下层窗口（Windows级行为无法拦截）。改为整窗不透明实色卡片+标题栏DWM材质（Win11设置应用同款）
- **悬浮提示重写**：系统ToolTip（OwnerDraw多行测量不可靠→空白框）替换为自绘 `PseTipForm`（无边框/不抢焦点/按文本实测尺寸），内容 = 描述+推荐+当前AC/DC+GUID，永不空白
- **Omen无关项**：方案/枚举下拉圆角卡片（14px Region，Win11菜单风格）

### 渲染统一（字体发虚根治）
- 实底区域（树/标签/菜单/按钮/状态栏）全部ClearType（TextRenderer或GDI+ ClearTypeGridFit）
- 透明挖空区（已废弃）曾用GDI+抗锯齿+1px阴影补偿
- 详情字号动态化：跟随外观FontSize相对缩放（名称+4/正文同号/取值-1/标签同号/默认-2/GUID-3）

### 数据与说明
- 推荐值补充至52/60项覆盖（处理器策略/显示/待机/电池/电源按钮/AMD滑块等生涩项）
- 导出统一utf8NoBOM；JSON `-Depth 10`

### 外观菜单
- 背景透明度/模糊度滑块仅Win10（build < 22621）显示（Win11 DWM路径不消费）
- Win11圆角窗口（attr 33）+窗口图标（PSE.ico）+详情面板主题色装饰条

## 2026-08-22（任务书批次T33-T41+审查落实）
- T33：powercfg `$LASTEXITCODE` 检查（写入/预设/方案切换失败不假装成功）
- T34：十六进制解析统一 `ConvertTo-PSEInt`
- T35：`$input` → `$choice`；活动方案详情页禁用切换；收藏缓存
- T36：平台过滤中文关键词+大小写不敏感
- T37：深色标题栏attr 20（≥19041）回退19
- T38：滑块MouseUp才写配置
- T39/T40：详情主题化收口、字体缓存
- T41：`Update-PSETree` 移入 `Add_Shown`、ThreadException → error.log、Ctrl+F/Esc/F5、状态栏过滤计数
- KIMI源码优化：GDI释放（ToolTip/SetAcrylic try-finally）、搜索防抖300ms、gui.json损坏备份、PseTree省略号缓存
- GLM自绘：PseButton/PseMessageBox/枚举编辑器/方案下拉（全自绘无紫边）
- 动画A级：PseAnim框架、按钮微交互、平滑滚动、滚动指示条、悬停高亮、写入成功toast+绿色闪烁
- 自动选中：启动/切方案后自动选中第一个设置（右侧不空白）

---

## PSE-GUI审查包

> 时点快照（笔记侧副本）；权威源=E:\Dev\Projects\PSE（如有差异以仓库为准）。
> R2状态（2026-09-11）：已核对，内容与仓库一致。

> 用途：对 `PSE_TUI.ps1` / `PSE_GUI.ps1` 做一次系统性审查（Code Master流程的"自审"环节）。
> 组成：①需求表 ②审查提示词 ③审查问题清单 ④报告模板

---

## 一、需求表（需求→验收标准→状态）

| # | 需求 | 验收标准 | 状态 |
|---|---|---|---|
| R1 | TUI功能对齐py版 | 枚举/读写/搜索/预设/导出/收藏/描述/推荐/翻译/子类/排序全部可用 | ✅ 待验证 |
| R2 | 嵌套层级精简 | 处理器分组无额外子类导航层（子类标题行内嵌） | ✅ 待验证 |
| R3 | 描述格式统一 | 中文标点、无英文直引号 | ✅ 待验证 |
| R4 | 平台过滤 | AMD机不显示Intel专属项（SMT/异构/第1/2类），反之亦然；状态栏显示平台与过滤数 | ✅ 待验证 |
| R5 | 可取值说明 | 枚举取值显示说明（手动表+系统描述兜底），无 `(0x..)` 冗余 | ✅ 待验证 |
| R6 | 自绘树完整显示 | 行高随DPI自适应；文字不裁切（省略号）；箭头完整；分组点击任意位置展开 | ✅ 待验证 |
| R7 | 树滚动 | 滚轮在树区域任意状态可滚动；无滚动条UI | ✅ 待验证 |
| R8 | 深色模式全跟随 | 树/详情/菜单栏/下拉面板/状态栏/提示框/选中高亮全部深色，无白底残留 | ✅ 待验证 |
| R9 | 窗口背景效果 | 默认/云母/毛玻璃/自定义颜色四模式可切换并持久化 | ✅ 待验证 |
| R10 | 云母/毛玻璃下背景无色 | 工作区不透明实底卡片（近似DWM材质色），标题栏/边框DWM真材质；窗口不设TransparencyKey（防点击穿透，Windows级限制，README已有依据） | ✅（口径修订） |
| R11 | 背景透明度/模糊度 | 滑块可调；透明度(0-100) 与模糊度(0-100) 持久化；Win10走ACCENT；Win11（≥22621）隐藏透明度/模糊度滑块入口（DWM路径不消费），持久化正常 | ✅ 待验证 |
| R12 | 文字无紫边 | 任何文字（树/详情/菜单/数字）边缘无紫色（实底ClearType渲染，无挖空区） | ✅ 待验证 |
| R13 | 布局 | 无分割条；树固定360px；详情无滚动条、宽度自适应、内容完整显示 | ✅ 待验证 |
| R14 | 当前值可见 | 详情AC/DC当前值行始终可见（编辑器或文本），编辑控件不空白 | ✅ 待验证 |
| R15 | 枚举选项无数字后缀 | ComboBox只显示名称（无名称才显示索引） | ✅ 待验证 |
| R16 | 翻译完整 | 分组/设置名无未翻译英文（PCI Express（PCIe）/Internet Explorer设置/AMD电源滑块等已映射） | ✅ 待验证 |
| R17 | 全控件跟随外观 | 菜单栏/状态栏/下拉面板/输入框/按钮背景完全跟随外观设置（含透明模式） | ✅ 待验证 |
| R18 | DPI缩放正确 | 125%/150% 缩放下无文字裁切/遮挡；行高/顶部栏自适应 | ✅ 待验证 |
| R19 | 代码规范 | 全部函数使用批准动词（无VSC警告）；无死代码；注释写WHY | ✅ 待验证 |
| R20 | 终端窗口隐藏 | 快捷方式启动无黑窗；GUI内部兜底隐藏 | ✅ 待验证 |
| R21 | 快捷方式/图标 | 管理员运行+PSE.ico | ✅ 待验证 |

---

## 二、审查提示词

```
你是资深 Windows PowerShell + WinForms 代码审查员。请对以下两个文件做一次
系统性静态审查 + 运行验证，不要修改任何代码，只输出审查报告。

审查对象：
- E:\Dev\Projects\PSE\PSE_TUI.ps1  （数据层 + 命令行 UI：powercfg 枚举/读写/过滤/翻译/预设/导出，实测 1301 行）
- E:\Dev\Projects\PSE\PSE_GUI.ps1  （界面层：WinForms + 自绘控件，实测 2128 行）

审查依据（需求表 R1-R21）：
R1 TUI 功能对齐  | R2 层级精简  | R3 描述格式  | R4 平台过滤  | R5 取值说明
R6 自绘树完整显示 | R7 树滚动  | R8 深色全跟随  | R9 背景四模式  | R10 材质色卡片
R11 透明度/模糊度 | R12 无紫边  | R13 布局(无分割条/固定宽/无滚动条) | R14 当前值可见
R15 枚举无数字 | R16 翻译完整  | R17 全控件跟随外观  | R18 DPI 正确
R19 代码规范(批准动词/无死代码) | R20 黑窗隐藏  | R21 快捷方式

审查方法：
1. 静态：逐函数核对职责、事件绑定（禁止引用函数局部变量，必须 $this/script 变量）、
   catch 是否注释原因、死代码/残留引用、批准动词。
2. 动态：pwsh 下 PSE_TEST=1 dot-source 验证加载；构造关键场景验证：
   - 外观模式（云母/毛玻璃）：Set-PSEThemeColors 后 Panel/Menu/Input/Button 四色 == 主题卡片色
   - ClearType：PseTree OnPaint / Label / 菜单渲染器实底 ClearType（TextRenderer 或 GDI+ ClearTypeGridFit），无挖空分支
   - 布局：SplitterDistance==360、IsSplitterFixed、详情无 AutoScroll
   - 翻译：Get-PSEGroupsSorted 输出无纯英文分组名
   - 编辑器：枚举项文本不含 "(数字)"

输出格式：
按 P0(阻断)/P1(严重)/P2(一般)/P3(建议) 分级列出问题，每条含：
文件:行号 / 问题描述 / 违反的需求号 / 修复方向（一句话）
最后给总体结论：哪些需求已满足、哪些未满足、重写还是修补建议。
```

---

## 三、审查问题清单

### A. 数据层（PSE_TUI.ps1）
- [ ] A1 `Get-PSEStructure` 是否兼容新旧两套powercfg输出格式（"可能的设置索引"成对行/"可能的电源设置值"列表）？范围型后处理是否清空误收？
- [ ] A2平台过滤关键词表是否准确（AMD机隐藏Intel项无误伤，如"最小核心数量"不被"小核心的"误匹配）？
- [ ] A3分组映射是否覆盖全部英文分组（PCI Express（PCIe）/Internet Explorer设置/AMD电源滑块）？
- [ ] A4预设匹配是否中英文双索引？
- [ ] A5导出bat/json结构是否与py版一致？

### B. 结构与规范（PSE_GUI.ps1）
- [ ] B1所有函数动词是否批准（Build/ConvertTo/Export/Get/Invoke/New/Reset/Search/Set/Show/Switch/Test/Update/Write）？
- [ ] B2 DPI感知是否在任何窗口创建前调用？
- [ ] B3事件脚本块是否全部只用 `$this` / script变量（无Build-PSEForm局部变量引用）？
- [ ] B4有无死代码/残留（TreeView/AutoScroll/ScrollColor2/_trackW/旧函数名）？
- [ ] B5 catch{} 是否都有注释说明吞错原因？

### C. 自绘树（PseTree）
- [ ] C1行高是否 `Font.Height + 8` 动态（DPI自适应）？
- [ ] C2文字是否省略号截断？实底区域是否ClearType（TextRenderer / GDI+ ClearTypeGridFit），无挖空灰度抗锯齿分支？
- [ ] C3展开箭头x起点是否≥0（不被裁剪）？
- [ ] C4分组点击任意位置展开；设置项点击选中并触发SelectionChanged？
- [ ] C5滚轮（焦点+全局过滤器）双通道；无滚动条UI？

### D. 主题与透明
- [ ] D1透明模式（云母/毛玻璃）下Panel/Tree/Menu/Input/Button五色是否全部 == 主题卡片色（无白底残留）？
- [ ] D2 TransparencyKey是否恒Color.Empty（不设透明键，防点击穿透）？
- [ ] D3菜单渲染器是否实底ClearType绘制文字（TextRenderer / GDI+ ClearTypeGridFit）？
- [ ] D4 Label是否实底ClearType渲染（TextRenderer / GDI+ ClearTypeGridFit）？
- [ ] D5透明度/模糊度滑块是否写入配置并调用Set-PSEWindowEffect？

### E. 布局与详情
- [ ] E1 SplitterWidth=1 + IsSplitterFixed + SplitterDistance=360（Add后设置）？
- [ ] E2顶部栏AutoSize（不遮挡树）？
- [ ] E3详情无AutoScroll、宽度自适应面板、AC/DC行始终渲染？
- [ ] E4枚举编辑器文本无 "(数字)"；当前值不在列表时有"值 #n"兜底？

### F. 运行验证
- [ ] F1 PSE_TEST=1 dot-source加载无异常（16分组）？
- [ ] F2全量60设置Show-PSESetting渲染零失败？
- [ ] F3配置往返（Dark/FontSize/Animate/Backdrop/BgColor/Transparency/Blur）？
- [ ] F4 BOM存在（EF BB BF）？
- [ ] F5真实窗口：标题栏DWM材质观感+工作区不透明卡片（近似DWM材质色）、无紫边、无滚动条、分割条不可拖、菜单/状态栏跟随背景？

---

## 四、报告模板

```markdown
# PSE 审查报告
日期：____  审查人：____

## 结论
- 满足需求：R__
- 未满足需求：R__（见 P0/P1）
- 建议：□ 修补 □ 重写

## 问题清单
| 级别 | 位置 | 描述 | 违反需求 | 修复方向 |
|---|---|---|---|---|
| P0 | 文件:行 | ... | R__ | ... |

## 验证记录
（F1-F5 实际执行结果）
```

---

## Power Settings Explorer开发文档与问题总结

> 时点快照（笔记侧副本）；权威源=E:\Dev\Projects\PSE（如有差异以仓库为准）。
> R2状态（2026-09-11）：仓库侧已修订陈旧数字（3.6KB/52KB→70.7KB（1301行））；本副本与之一致。
>
> 项目：PSE重写（2024旧版C# WinForms→现代版）
> 版本：Python+PySide6主版+PowerShell TUI轻量版
> 日期：2026-08-21
> 依据：`PowerSettingsExplorer重写设计.md`（v2.0设计稿）

---

## 一、技术选型与版本

| 版本 | 技术栈 | 体积 | 定位 |
|---|---|---|---|
| **Python主版** | Python 3.12 + PySide6 (Qt6) | 44MB (onefile exe) | 功能完整、界面现代 |
| **PowerShell TUI版** | PowerShell + powercfg命令 | 71KB (脚本) | 轻量命令行 |
| C版（放弃） | C + Win32 API + powrprof.dll | ~几百KB | 因下载编译器太慢放弃 |

### 选型决策
- **Python主版**：设计文档6.1主版本，功能全（枚举/读写/大小核/导出/预设）
- **TUI版**：用户要轻量替代→尝试C版（需装MinGW，下载110MB太慢）→改用PowerShell写TUI，直接调powercfg命令，零依赖
- **C版**：pse.c写了核心（Win32窗口+powrprof枚举），因编译器下载慢搁置

### 目录结构
```
E:\Dev\Projects\powersettings\     # Python 源码工程（历史路径，已不存在；现 E:\Dev\Projects\PSE\，Python 主版源码留档 资源\PowerSettingsExplorer_py_源码.md）
  app.py          # 入口
  core/           # powerapi(ctypes)/powercfg/model/settings_cache/presets
  ui/             # mainwindow/detail_pane/settings_tree/scheme_slider/hetero_form
  export/         # bat/json 导出
  tools/          # translations/setting_category/subgroup_order/favorites
E:\Dev\Projects\powersettings_c\   # TUI 版 (PSE.ps1)（历史路径，已不存在；现 E:\Dev\Projects\PSE\PSE_TUI.ps1）
```

---

## 二、Python版核心实现

### 枚举架构
- **动态枚举**：powerprof.dll的 `PowerEnumerate`（ACCESS_SCHEME/SUBGROUP/INDIVIDUAL_SETTING），GUID不硬编码
- **ctypes P/Invoke**：`core/powerapi.py` 复刻C# 原版
- **读写**：`PowerReadAC/DCValueIndex` / `PowerWriteAC/DCValueIndex`
- **默认值**：`PowerReadAC/DCDefaultIndex`

### 界面
- 左树（分组逻辑排序→子类） | 右详情（取值/当前值/标识符折叠） | 底部方案滑块
- 分组排序：处理器→睡眠→显示→硬盘→电池→PCIe→USB→图形
- 处理器95项细分7子类

---

## 三、开发过程遇到的问题与错误

### 3.1致命bug（审计发现+实测修复）

#### F1. PowerReadValueMin/Max/Increment传参错位→范围型设置全失效
- **问题**：这3个API签名是 `(Root, SubGroup, Setting, out)` **无Scheme参数**，代码却传了 `(None, scheme, sg, out)`，把方案GUID塞进SubGroup槽位。
- **后果**：调用必然失败→`is_ranged` 恒为False→所有范围型设置走错枚举分支，还误转成假的 `range[0..64]`。
- **发现**：审计报告用SDK签名比对抓出，实测 `(None,sg,st,out)` 返回0成功、错位传法返回2失败。
- **修复**：去掉scheme参数→正确 `range[0..100 %]`。
- **教训**：p1验证显示"ranged=True"其实是假的（误转范围型假象），**静态审查+实测签名**才能抓出参数错位。

#### F2. PowerReadValueUnitsSpecifier实参个数不符→必抛TypeError
- **问题**：该API无Scheme参数（5参），但走了 `_read_string` 模板（固定6参）。
- **后果**：被F1掩盖（F1让此代码不可达），F1修复后会触发。
- **修复**：单独写5参读取路径 `_read_string_units`。

#### S1. 方案切换confirm未接线→滑块死功能
- **问题**：`confirm_requested` 唯一emit在 `confirm()`，但全工程无调用。
- **修复**：滑块 `sliderReleased` 触发确认。

#### S2. 搜索过滤父先于子→结果错误
- **问题**：单遍先序遍历，分组判断子项isHidden时子项未处理。
- **修复**：重写两遍遍历（先算设置项，再算分组）。

#### G1. configparser解析XML→分栏读取失败
- **问题**：exe.Config是XML，configparser（INI）必抛异常。
- **修复**：改用ElementTree。

### 3.2性能与边界

#### 4096值遍历卡死（加载38.9s → 1.9s）
- **问题**：枚举型设置遍历可取值时，部分设置实际是0..4095连续数值枚举，逐个遍历4096次P/Invoke，巨慢。
- **修复**：可取值超64个视为连续数值枚举，转范围型（用已收集min/max）。
- **教训**：这是P1验证"40s"的根源，加采样上限解决。

#### 无界值4294967295（识图发现）
- **问题**：部分设置 `value_max=0xFFFFFFFF`（Windows占位"无界"上限），QSpinBox `setRange(0,4294967295)` 超其有符号上限(2147483647)会钳制/报错。
- **发现**：用识图模型看截图时发现，实测该设置max=4294967295。
- **修复**：`_build_value_editor` 对无界值钳制到QSpinBox允许上限。
- **教训**：识图看界面+实测值域，能抓到纯静态审查漏掉的数据边界bug。

### 3.3界面问题（反复调，教训最深）

| 问题 | 根因 | 修复 |
|---|---|---|
| 分组卡/展开不了 | 分组无子项无展开箭头；懒加载慢 | 预置占位子项；4096转range |
| 只有处理器能展开 | 其他分组无子项 | 全部分组预置占位 |
| 滑块太长 | 占满宽度 | 固定240px |
| 滑块文字不全 | 只有两端标签 | 三标签对齐滑块刻度 |
| 滑块节能不显示 | 方案GUID匹配失败 | 改名称匹配 |
| 默认值高度不对齐 | 标题 `_sec_title` 带margin-top:8px，内容 `_sel_label` | 标题行统一 `_row_label`(无margin、同字号) |
| 默认值位置错 | 我理解错用户意图 | 用户例子"当前值丨默认(值)"→默认值跟标题行 |
| 可取值意外改当前值 | 误做成可点击按钮 | 改回只读展示 |
| 默认值撑开 | QHBoxLayout均分拉伸 | setSizePolicy + addStretch |
| 标题比内容小 | 内容继承全局字体13，标题被压11 | 显式设字号14/12/10 |
| 白色遮罩叠加 | 编辑控件切换不清理 | deleteLater旧控件 |
| 子标题没对齐 | `_sec_title` margin导致 | 统一辅助函数 |
| 左侧实心三角箭头 | 子类节点加"▸" | 去掉 |

### 3.4开发流程/协作问题（我反复踩的坑）

#### 答非所问/改错方向
- 用户说"挪下默认值位置"，我理解成"和AC同行"，改错。
- 用户给例子"当前值丨默认(值)：(默认信息)"，我仍多次改错，最后才明白是"默认值跟标题行"。
- 用户说"可取值会改当前值"是**不想要**的行为，我却以为要"点击改值"。
- **教训**：用户给例子/描述时，先复述确认理解，别急着动手；改布局前问清意图。

#### 手写setPointSize造label
- 我多次手写 `setPointSize(12)` 造默认值/标题label，风格不一致导致对不齐。
- 用户直接骂"你加setContentsMargins是有病吗"、"还是手写setPointSize"。
- **教训**：UI元素用统一辅助函数（`_sec_title`/`_key_label`/`_sel_label`/`_row_label`），不手写字号/margin，否则天生对不齐。

#### exe "启动即退出code=0" 误判
- 我多次测试exe启动，看到code=0就以为崩溃，反复排查。
- 实际是**用户自己关闭的窗口**，exe根本没坏。
- **教训**：别反复拉起测试exe又杀掉；用户明确说"我自己关的，你拉起来干什么"。

#### 反复打包（每改一处就重打一次）
- 布局每改一处就重新PyInstaller打包（几十次），浪费大量时间。
- **教训**：先offscreen验证源码，确认无误再打包，减少无谓重打。

### 3.5环境/工具问题

| 问题 | 说明 |
|---|---|
| E:\dev重组 | 源码从E:\dev移到E:\Dev\Projects，目录结构大变，一度找不到源码 |
| venv重建 | uv run触发重建，Python 3.11 → 3.12 |
| GitHub直连超时 | 走中转站ghfast.top |
| PyPI慢 | uv走清华镜像 `UV_DEFAULT_INDEX` |
| dnSpy反编译 | 原仓库只有exe无源码，alexdow/PowerSettings已404，用dnSpy.Console反编译 |
| make_md.py编码 | PowerShell生成md遇GBK乱码，改用Python生成（UTF-8无BOM） |
| 删文件前确认归属 | E:\dev有并行版本，先查清再删，避免误删 |
| 工具装D盘/E:\Dev | 软件归D盘、开发归E:\Dev规范 |

### 3.6 PowerShell TUI版

- **特点**：零依赖（仅powercfg命令），71KB脚本；功能对齐Python主版：方案→分组→设置浏览、AC/DC读写、方案切换（确认）、分组逻辑排序+展示名映射、处理器7子类细分、设置名翻译/通俗描述/推荐值/大小核标注、搜索（名称/GUID/分组）、预设（节能/平衡/高性能/游戏优化）、导出bat/json、收藏★（LOCALAPPDATA\PSE\favorites.json）、移动平台才显示DC、非管理员提示只读。
- **坑**：powercfg /query输出是**中文**且新格式（Win11 24H2+："可能的设置索引: 000" 十进制成对行、"最小可能的设置"），需兼容旧格式（"可能的电源设置值: 0x... 列表"、"最小可能设置"）与英文格式。
- **坑**：pwsh在管道/无终端句柄时 `Clear-Host` 的 `$RawUI.CursorPosition` 报错（测试环境问题，真实终端无碍）→用 `Reset-PSEScreen` 封装忽略。
- **坑**：stdin关闭（管道/重定向）时 `Read-Host` 返回 $null会导致主循环死循环→用 `Get-PSEInput` 封装抛异常，Main catch后正常退出。
- **坑**：空数组经管道给 `ConvertTo-Json` 无输出→收藏写入用 `-InputObject` 保持数组结构。
- **用法**：`pwsh -File PSE_TUI.ps1`

### 3.7审查批次（2026-09-05）

- **摘要审查结论**（E姐汇总，依据 `PSE审查包.md` R1-R21+清单A-F）：满足12项/部分满足7项/未满足1项（R10，需求-实现分叉）/需动态验证1项（R18，DPI）；动态验证F1-F4全过、F5视觉项待人工；无P0，建议**修补不重写**（审查时行数：TUI 1281 / GUI 2088）
- **修复清单**：
  - 动词整改10处+全调用点同步（Clear-PSE→Reset-PSEScreen、Read-PSE→Get-PSEInput、Read-PSEFavorites→Get-PSEFavorites、Toggle-PSEFavorite→Switch-PSEFavorite、Sort-PSEGroups→Get-PSEGroupsSorted、Format-PSEPossibleValues→Get-PSEPossibleDesc、Find-PSESettings→Search-PSESettings、Main→Invoke-PSEMain、Hide-PSETip→Set-PSETipVisible、Find-PSETree→Search-PSETree）
  - 死代码清理：`transKey` 全链（含3处不可达AA分支）、死函数 `Set-PSEEditorValue`、陈旧注释群
  - New-PSELabel动态行高（`Font.Height × 行数+8`）；5处空catch补WHY；TUI描述46行标点全角化；DeviceDpi移入Shown
  - `PSE_GUI_HOST` 分层守卫（GUI dot-source时TUI UI函数不再休眠混入）；PseTrackBar自绘滑条+NumericUpDown上色
- **决策记录（R10口径修订→全不透明设计）**：审查发现「工作区透明挖空透出DWM真效果」与实现（TransparencyKey恒Empty+不透明近似色卡片）分叉。决策：正式放弃透明挖空方向——挖空区点击穿透为Windows级行为无法拦截，故窗口**不设TransparencyKey**，工作区为不透明实底卡片（近似DWM材质色），材质观感由标题栏/边框DWM承担；渲染口径统一为实底ClearType（TextRenderer / GDI+ ClearTypeGridFit），无挖空抗锯齿分支；审查包R10/R11/D1-D4/C2、README、本文档同步修订
- 修复后行数TUI 1281→1301 / GUI 2088→2128；验收：79函数0动词违规、16组/60项加载、唯一错误为预存注册表VendorIdentifier噪声（TUI:524，catch兜底，与基线一致）；`gui.json` 已还原字节一致
- 遗留：UpDown步进按钮区与ComboBox下拉仍系统绘制（代码已注释说明）；F5真窗口视觉项待人工

---

## 四、已知待办/未实现

- TUI版：
  - 默认值显示（powercfg无读默认值命令，需ctypes层）→**✅ 完成**（2026-09-05复核）：P/Invoke层 `Get-PSEDefaultValue`（PsePInvoke::AcDefault/DcDefault）已落地，GUI详情展示默认值并支持一键恢复默认；TUI控制台详情页仍未展示默认值（如需可再接入）
  - 隐藏设置过滤（powercfg不输出hidden属性）→维持待办
  - 大小核4字节取值编辑→维持待办
- C版：半成品（pse.c已写核心，未编译）→**✅ 已关闭**：C路线放弃，由PowerShell TUI零依赖版替代（见「一、选型决策」）
- Python版：审计报告剩余项（G2导出阻塞、G7 GUID搜索、G9写值是否需setactive等）未处理

---

## 五、核心教训

1. **ctypes P/Invoke参数错位是最大隐患**：签名比对+实测，别信表面输出
2. **验证要干净**：p1的"ranged=True"是假象，需实测真实API签名
3. **UI对齐根因常在小细节**：margin/字号继承/stretch，统一辅助函数避免手写
4. **听清用户意图**：给例子/描述时先复述确认，别答非所问
5. **别反复拉起测试又杀掉**：用户会自己关窗口，别误判成崩溃
6. **先offscreen验证再打包**：减少无谓PyInstaller重打
7. **轻量方案**：不是一定要C，PowerShell TUI零依赖更快交付
