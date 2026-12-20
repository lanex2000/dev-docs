# PSE GUI 改造方案合集（GLM5.3 两份 ＋ KIMI2.6 三份）

> 状态:存档｜最后核对:2026-11-21｜口径来源:GUI 改造方案五份合集

> 2026-11-02 女仆长合并：同一改造题五份方案并一份，便于对照取长；原件已删，git 可查。

## GLM5.3 PSE GUI 动画自绘改造方案｜PSE_GUI.ps1零紫边透明改造+回归修复任务书

> 状态注记：方案/报告留档件；落地状态以PSE-CHANGELOG为准。
> R2状态（2026-09-11）：留档件复核，与仓库对应件内容一致（注记/排版差异除外）。

## 目标
云母/毛玻璃模式下：除搜索框与数值输入框（实底玻璃卡片）外，
全部文字与控件无紫边、无残留洋红；深色模式无白底残留。

## 全局禁令（违反任何一条即返工）
1. 禁止UpdateLayeredWindow / WS_EX_LAYERED/整窗位图方案（会杀死DWM真云母）。
2. 挖空区（BackColor==transKey区域）内禁止出现任何系统绘制控件。
3. 所有自绘文字路径必须显式g.TextRenderingHint = AntiAlias；
   挖空区禁止TextRenderer / TextRenderer.DrawText。
4. 事件脚本块内禁止引用Build-PSEForm/函数局部变量，只准 $this与 $script: 前缀变量。
5. 空catch必须注释吞错原因；新函数动词须在批准列表内
   (Build/ConvertTo/Export/Get/Invoke/New/Reset/Search/Set/Show/Switch/Test/Update/Write)。

## 任务
T1键色中性化
   - transKey移入Set-PSEThemeColors开头按深/浅取值：深(10,10,12)/浅(252,252,254)。
   - 校验所有主题色（含T5卡片色）无一与键色完全相等。
T2 PseLabel（Add-Type块内）
   - class PseLabel : Label { OnPaint先e.Graphics.TextRenderingHint=AntiAlias再base.OnPaint }
   - New-Label与顶部栏两个裸Label全部换用；UseCompatibleTextRendering=true必须保留。
T3状态栏
   - $status.Renderer = $script:menuRenderer；SizingGrip=false。
T4按钮
   - class PseButton : Button：SetStyle(UserPaint|AllPaintingInWmPaint|OptimizedDoubleBuffer|ResizeRedraw)，
     OnPaint自绘圆角(半径4)背景+AntiAlias文字+悬停加深(鼠标进入/离开Invalidate)。
   - Show-PSESetting三按钮全部换用；透明模式下BackColor=transKey允许挖空。
T5输入类玻璃卡片
   - Set-PSEThemeColors透明分支：树/面板/菜单=transKey不变；
     InputColor/ButtonColor改主题实色卡片：深(44,44,48)/(58,58,62)，浅(243,243,243)/(235,235,235)。
   - 搜索框、NumericUpDown、（如保留的）系统输入控件背景用卡片色。
T6枚举编辑器重构
   - New-PSEValueEditor枚举分支：ComboBox改为PseButton(显示当前项名，无"(数字)"后缀)
    +点击弹出ContextMenuStrip（各项为ToolStripMenuItem，复用menuRenderer渲染）。
   - 保留"当前值不在列表→追加值 #n"兜底；选中后写回并刷新编辑器文本。
   - Get-PSEEditorValue相应改造（SelectedValue→记录在Tag/字段）。
T7方案下拉同构改造（PseButton+ContextMenuStrip），切换确认逻辑保留。
T8弹出菜单实底
   - PseMenuRenderer增加字段MenuSolid；OnRenderToolStripBackground：
     e.ToolStrip is ToolStripDropDown ? MenuSolid : MenuBack。
   - Set-PSENodeTheme中 $item.DropDown.BackColor与MenuSolid联动（深(40,40,44)/浅(243,243,243)）；
     删除TransparentMode字段与恒等三元（死代码）。
T9自绘PseMessageBox
   - 无边框Form + PseLabel(文字) + PseButton(确定/是/否)，ShowDialog居中父窗口；
     背景透明模式用transKey挖空、否则PanelColor；替换全部MessageBox::Show调用。
T10布局回归修复
   - Controls添加顺序改为：$split(Fill) 最先Add，再top、menu、status；
     或最后 $split.BringToFront()。
   - Form.Add_Resize：若 $script:currentSetting非空→Show-PSESetting重渲染（详情自适应宽度）。
   - $script:treeWidth按DPI缩放：360 * DeviceDpi / 96。
T11事件块回归修复
   - 透明度/模糊度滑块Add_ValueChanged内改用 $this.Value；
   - 收藏按钮Add_Click内改用 $script:currentSetting。
T12杂项回归
   - Show-PSESetting清理：$panel.Controls逐个Dispose后再Clear；
   - Write-PSEChanges：编辑器为 $null时跳过写入（当前会写0）；
   - PSE_TEST：脚本头保存旧值、加载完恢复（修复自删导致外部dot-source直接进消息循环）；
   - 2处空catch补注释；字体切换后重渲染详情面板；unitLbl定位改相对acEditor右缘。

## 验收（云母/毛玻璃×深/浅色各过一遍）
1. GUID行、范围行(0..100步进1%)、推荐行数字：无紫边。
2. 按钮/菜单/状态栏/下拉面板：透明区透出DWM效果，无洋红、无白底。
3. 枚举编辑器：显示纯名称、点击弹出实底列表、值 #n兜底正常。
4. 搜索框中文输入(IME)、NumericUpDown增减正常，卡片色与主题协调。
5. 切回默认背景：TransparencyKey恢复Empty、五色还原、无残影。
6. 125%/150% DPI、窗口拖动/缩放、暗色切换来回5次：无裁切、无异常。

---

## GLM5.3 PSE GUI 源码改造方案｜有，而且不少——下面全部是**前几轮没提过的新点**

> 状态注记：方案/报告留档件；落地状态以PSE-CHANGELOG为准。
> R2状态（2026-09-11）：留档件复核，与仓库对应件内容一致（注记/排版差异除外）。

按“正确性bug→资源/性能→健壮性/UX→行为待确认”四档列出，均为重新通读两份源码后新挖出的。
---

## 一、正确性bug（新发现，建议进P1/P2）

| #   | 位置                                                            | 问题                                                                                                                                                                                                                                                                                                                               | 修复                                                                                                                                                                                                      |
| --- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | TUI `Set-PSEValue` / `Apply-PSEPreset` / GUI `Switch-PSEScheme` | **powercfg失败完全检测不到**：native命令非零退出码不抛异常，`try/catch` 形同虚设→`Set-PSEValue` 恒返回 `$true`，写入失败也弹“已写入”；`Apply-PSEPreset` 把失败项照样计入 `$applied`；切方案失败也提示成功                                                                                                                      | 每次调用后判 `$LASTEXITCODE -eq 0`，失败返回 `$false`/不加入applied                                                                                                                                      |
| 2   | TUI `Get-PSEStructure` 全部取值行                               | **十六进制解析隐患**：正则允许 `(0x…                                                                                                                                                                                                                                                                                               | \d+)` 两种，但统一走 `[Convert]::ToInt64($Matches[1].Replace('0x',''), 16)`——纯十进制 `"100"` 会被按16进制解析成256。Vmin/Vmax/Vinc/Ac/Dc全中招。目前powercfg恒输出0x前缀所以未爆发，属于潜伏雷 |
| 3   | TUI六处 `$input = Read-PSE ">"`                                | **`$input` 是PowerShell自动变量**（枚举器），对其赋值是PSScriptAnalyzer明确告警项，特定宿主/StrictMode下行为不可预期                                                                                                                                                                                                          | 全部改名 `$choice`                                                                                                                                                                                        |
| 4   | TUI `Show-PSEDetail` 按 `s`                                     | 在**活动方案自己的详情页**里按s，会弹“确定切换到「自己」？”——无意义确认。GUI版有 `$sel.Guid -eq $schemeGuid` 判断，TUI漏了                                                                                                                                                                                                      | 活动方案隐藏s选项或直接跳过                                                                                                                                                                             |
| 5   | TUI `PLATFORM_AMD_KEYWORDS`（顺带正式回答清单A2）              | **关键词只有英文**："PMF Controller"/"Overlay"/"AMD Power Slider"。zh-CN系统powercfg输出中文原名（“PMF控制器”/“覆盖”），匹配不上→**中文Intel机上AMD专属项照样显示**。另外验证过你担心的误伤：`"最小核心数量"` 不含子串 `"小核心的"`（差一个“的”字），无误伤；`SMT` 理论上AMD也有，但该设置本身仅混合架构暴露，过滤无害 | 关键词补中文变体（“PMF”、“覆盖”、“电源滑块”），或改为按设置GUID过滤（最稳）                                                                                                                             |
| 6   | GUI `Set-PSEWindowEffect` 深色标题栏                            | `$attrDark` 映射错了：19041（Win10 20H1）起就该用attr **20**，代码 `<22000 全用 19` → Win10 2004+深色标题栏可能不生效                                                                                                                                                                                                            | `>=19041 用 20，失败再试 19`                                                                                                                                                                              |

---

## 二、资源与性能（新发现）

| #   | 位置                                         | 问题                                                                                                                                                                       | 修复                                                                                                         |
| --- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| 7   | GUI透明度/模糊度滑块 `Add_ValueChanged`     | **拖动中每tick写一次配置文件**（ValueChanged连续触发→`Write-PSEGuiConfig` 磁盘IO每帧一次）。这正好是OSH文档里Apply/Commit双回调模式要解决的问题                 | 拖动中只更新变量+标签+`Set-PSEWindowEffect`（内存操作，保留实时预览），`Add_MouseUp` 才 `Write-PSEGuiConfig` |
| 8   | GUI `Show-PSESetting` 末尾 `Set-PSETheme`    | **每点一次树节点 = 全窗重刷**：重算整个theme哈希表+递归遍历全部控件（含树/菜单/状态栏）+两次DwmSetWindowAttribute。而New-Label其实已内联取色，这个调用九成是冗余的 | 收尾只对 `$detailPanel`（或仅两个编辑器）做主题化；全窗 `Set-PSETheme` 只留在外观切换时调用                  |
| 9   | GUI `New-Label`                              | **字体句柄泄漏**：每个标签每次选择都 `New-Object Font`，且控件Dispose不会释放Font——选100次设置泄漏几百个GDI字体对象                                                 | `$script:fontCache` 按 "字体名\|字号\|样式" 缓存复用                                                         |
| 10  | TUI `Show-PSESettingList` / `Show-PSESearch` | 循环体内逐行调 `Test-PSEFavorite` → **每行读一次文件+解析一次JSON**，60项列表一次渲染 = 60次磁盘IO                                                                     | 渲染前读一次 `$favSet = @(Read-PSEFavorites)`，行内改 `-contains`                                            |
| 11  | GUI启动顺序                                 | `Update-PSETree`（同步powercfg解析，冷启可能1-2s）排在 `Application.Run` **之前**→窗口出现前就白等一轮                                                                | 移到 `Add_Shown` 里执行（与T29加载遮罩天然配套），首帧先出窗壳                                             |

---

## 三、健壮性/UX补全（可选但便宜）

- **全局异常钩子缺失**：事件处理器里任何未捕获异常走WinForms默认错误框，且**全程序无任何日志**。建议 `Application.ThreadException` + AppDomain未处理→写 `%LOCALAPPDATA%\PSE\error.log`+友好提示。对这种到处P/Invoke、DWM、powercfg的程序，日志是排障刚需。
- **没有“重新读取”入口**：GUI数据只在启动/切方案/应用预设时刷新，用户在系统设置里改了值后GUI显示的是旧值。加F5/菜单项“刷新当前值”。
- **搜索框快捷键**：Ctrl+F聚焦、Esc清空，两行代码的体验提升。
- **树排序按原文**：`Sort-Object Name` 排的是**原始名**，英文系统下中文译名顺序乱。改 `Sort-Object { Translate-PSEName $_.Name }`。
- **处理器分组判断靠子串**：三处 `$g.Name.Contains("处理器")`（树构建×2+分组入口）依赖中文展示名，映射表一改就断。换成GUID常量 `54533251-82be-4824-96c1-47b60b740d00` 判断，一劳永逸。
- **滚轮过滤器小竞态**：`PseWheelFilter` 只判光标在树矩形内——若某下拉面板（T6/T7改造后的选项列表）恰好悬在树上方打开，滚轮会滚树而不是列表。过滤器里加“有ComboBox DroppedDown/模态弹层时放行”。
- **状态栏“已过滤0项”**：vendor为other时显示0项有点废话，加 `$script:LAST_FILTER_COUNT -gt 0` 条件。

## 四、导出编码问题（清单A5的补充答案）

- **bat + BOM**：pwsh 7的 `Set-Content -Encoding UTF8` 无BOM，没问题；但**Windows PowerShell 5.1下同代码带BOM**，cmd执行首行 `@echo off` 会报“不是内部或外部命令”。既然声明只跑pwsh，建议显式 `-Encoding utf8NoBOM` 防呆。
- **json + BOM**：带BOM的JSON会让Python `json.load` 直接抛异常（py版如果用Python回读就炸）。同样显式utf8NoBOM。
- **bat中文注释**：UTF-8中文rem行在默认GBK控制台显示乱码——注释行无害，可接受，知晓即可。

## 五、行为待你确认（不是bug，是口径）

- `Export-PSEGui` 导出的是 `$script:groups` = **平台过滤后**的集合。py版若导出全量，这里就对不上（A5）。我的建议：保持过滤后（导出的就是所见），但在导出文件头rem里注明“已按Intel/AMD平台过滤”，留个痕。

---

## 六、任务书增补（T33–T41，追加给DS）

```markdown
## 源码复审增补
T33 powercfg 结果检测: Set-PSEValue/Apply-PSEPreset/Switch-PSEScheme 判 $LASTEXITCODE，
     失败不提示成功; Apply-PSEPreset 失败项不进 $applied。
T34 Get-PSEStructure 取值解析统一改 ConvertTo-PSEInt(修十进制按16进制误解析)。
T35 TUI: $input 全部改名 $choice; 活动方案详情页禁用 's'; 收藏列表渲染前缓存 favSet。
T36 平台过滤关键词补中文变体("PMF","覆盖","电源滑块")。
T37 深色标题栏 attr: >=19041 用 20, 失败回退 19。
T38 滑块写盘改 MouseUp 提交(拖动中仅预览)。
T39 Show-PSESetting 收尾只主题化 detailPanel; 全窗 Set-PSETheme 仅外观切换时调用。
T40 字体缓存表 fontCache 复用; New-Label 取缓存字体。
T41 启动: Update-PSETree 移入 Add_Shown; 加 Application.ThreadException → error.log;
     树排序按 Translate-PSEName; 处理器分组判断改 GUID 常量; Ctrl+F/Esc 搜索快捷键;
     F5 刷新当前方案; 状态栏过滤数>0 才显示; 导出统一 utf8NoBOM。
```

优先级排序：**T33/T34是真bug先修**（一个会骗用户“写入成功”，一个是数据解析雷）；T38–T40是花小钱办大事；T41里除了F5/Ctrl+F都是一次性加固。
一句话总结：**首轮查的是“界面层接没接对”，这一轮挖到的是“数据层在撒谎”——powercfg假成功和hex解析这两个，建议让DS最先动手。**

---

## KIMI2.6 PSE GUI 动画自绘改造方案｜可以，而且你这套架构正是做动画的好底子

> 状态注记：方案/报告留档件；落地状态以PSE-CHANGELOG为准。
> R2状态（2026-09-11）：留档件复核，与仓库对应件内容一致（注记/排版差异除外）。

原因很简单：**动画的前提是“完全控制绘制”**。你的树是自绘的、按钮马上要自绘（T4）、菜单有自己的渲染器——这些都是插动画的天然插槽，WinForms原生控件想做也做不了。但有一条**现存隐患要先修**，然后按性价比分级做。
---

## 一、三条红线（先于一切动画）

**1. 透明模式下禁用窗口Opacity动画（现存bug，先修）**
启动淡入用的是 `$form.Opacity` 渐变。Opacity<1会让WinForms把窗口切到分层窗口alpha模式，与 `TransparencyKey` 色键挖空**互相干扰**——云母/毛玻璃模式下启动瞬间可能整窗发紫或挖空失效。修法：透明背景（Backdrop≠none且无自定义色）时直接 `Opacity=1` 显示，跳过淡入。非透明模式保留淡入。
**2. 动画只准Invalidate，不准重建控件**
所有动画 = 每帧重画位图（改一个数值字段+Invalidate），**严禁**在动画帧里 `Controls.Add/Clear` 或触发布局重排——那是卡顿和闪烁之源。详情面板切换动画之所以排在低优先级，就是因为它的内容是一堆控件，只能用“截图交叉淡化”这种折中。
**3. 前置性能工程：MeasureString缓存**
现在PseTree.OnPaint **每行每帧**调MeasureString判断省略号，静态显示无所谓，动画60fps全树重绘时会明显掉帧。先给 `PseTreeItem` 加缓存字段（截断后文本+计算时宽度，宽度变化才重算），这是所有树动画的前置条件。
另外所有动画必须尊重已有的 `cfgAnimate=false` 开关，一键全关。
---

## 二、动画清单（按性价比分级）

### A级：强烈推荐（低成本、高感知）

| 动画           | 位置             | 说明                                                                                                                        |
| -------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 按钮微交互     | PseButton        | 悬停色 **120ms渐入**（hoverAlpha插值，非瞬间变色）、按下加深+文字1px下沉。自绘按钮里各几行代码                          |
| 平滑滚动       | PseTree          | 滚轮不再跳3行，改为目标位置+当前值每帧lerp（ease-out），150ms到位                                                       |
| 滚动位置指示条 | PseTree右缘2px | Fluent风格覆盖式细条：滚动时淡入，停止800ms后淡出。**不算常驻滚动条，不违反R7**（但你要认可这个口径）                   |
| 悬停行高亮     | PseTree          | MouseMove跟踪行号，画浅色高亮条+100ms渐入。现在的树悬停完全无反馈，这是感知提升最大的一个                               |
| 写入成功反馈   | 详情AC/DC行    | 应用修改/恢复默认后，值文本闪绿色500ms渐隐。现在只有MessageBox弹窗打断，加这个可以把“成功”弹窗改成一个小的toast式提示 |

### B级：推荐（核心视觉，成本中）

| 动画           | 位置    | 说明                                                                                                                              |
| -------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 分组展开/收起  | PseTree | 展开时子行渐次滑入（可见行数N0→N1插值+新行alpha/位移），150ms。树是主视觉，这个做完整个应用“活”了                            |
| 启动加载遮罩   | 全窗    | `Update-PSETree` 要同步跑powercfg（首次可能1s+）。加半透明遮罩+“正在读取电源设置…”+三点动画，数据就绪后遮罩淡出、树整体淡入 |
| 搜索空结果提示 | 树区域  | 搜索无匹配时不再白板，显示居中灰字“无匹配设置”，且树内容在输入时快速交叉淡化                                                      |

### C级：可选（锦上添花）

- **选中指示条滑动**：选中高亮从旧行滑到新行（Y插值150ms）。
- **详情切换淡入**：新内容截图与旧内容交叉淡化120ms（因为详情是控件集合，只能截图方案，稍糙）。
- **下拉面板**：ContextMenuStrip（T6/T7改造后）自带系统滑入动画，渲染器不影响它，白捡。

### 不建议做

- **窗口级缩放/淡出动画**：主窗缩放会引发布局重排抖动；关闭淡出在透明模式下又撞Opacity×TransparencyKey，得不偿失。
- **主题切换过渡**（深↔浅颜色逐帧插值）：要插值几十个颜色常量还要刷新所有控件，工程量大、感知低。
- **Tooltip动画**：ToolTip类没有动画API，得自绘弹出窗，投入产出比最差。

---

## 三、任务书增补（追加到上一轮任务书尾部，直接粘给DS）

```markdown
## 动画与反馈增补
### 前置
T20 统一动画基础设施
   - C# 侧 AnimationHelper：单 WinForms.Timer(~15ms) 驱动，注册(目标, 时长, 每帧回调, 完成回调)，
     ease-out cubic 插值；WinForms 侧函数 Start-PSEAnimation 封装。
   - 全部动画在 $script:cfgAnimate = $false 时旁路（直接跳到终态）。
T21 树绘制性能
   - PseTreeItem 增加缓存字段：截断文本 + 计算时的可用宽度；
     宽度未变且文本未变时跳过 MeasureString/省略号循环。
T22 修 Opacity×TransparencyKey 冲突
   - 启动淡入仅限非透明背景；云母/毛玻璃/自定义色模式直接 Opacity=1。
### A 级
T23 PseButton 微交互：悬停色 120ms 渐入(hoverAlpha 字段+Invalidate)、按下加深+文字下移 1px。
T24 平滑滚动：PseTree 增 _scrollTarget，OnMouseWheel/ScrollBy 设目标，动画帧 lerp 至目标(150ms)；
   外部调用 ScrollBy 保持立即生效语义（wheelFilter 路径传平滑标志）。
T25 滚动指示条：右侧 2px 圆角细条（ScrollThumbColor），滚动后 800ms 无操作淡出；不占据布局、非常驻控件。
T26 悬停行高亮：OnMouseMove 记录 hover 行号(+100ms 渐入 alpha)，OnMouseLeave 清除；重绘含悬停条。
T27 写入成功反馈：应用/恢复默认成功后 AC/DC 值文本绿色高亮 500ms 渐隐(经 PseLabel 加瞬时高亮色字段实现)；
   成功 MessageBox 改为 3s 自动关闭的自绘小 toast（复用 T9 的 PseMessageBox 加自动关闭参数）。
### B 级
T28 分组展开/收起动画：PseTree 记录 (起行数,目标行数)，动画期间按插值行数渲染，新行 y 偏移+alpha 渐入，150ms。
T29 启动加载遮罩：Update-PSETree 期间显示半透明遮罩层(PseLabel "正在读取电源设置"+ 三点动画)，
   完成后遮罩淡出+树整体 alpha 淡入 200ms；遮罩期间树区域禁交互。
T30 搜索反馈：无结果显示居中提示；有结果时树 120ms 淡入。
### C 级（可选）
T31 选中指示条 Y 插值滑动 150ms。
T32 详情切换交叉淡化：新内容渲染到位图后与旧截图 120ms 交叉淡化(仅 cfgAnimate=true)。
### 验收增补
1. cfgAnimate=false：所有上述动画全部不出现、功能直达终态。
2. 云母/毛玻璃模式：启动无紫闪、遮罩/toast/指示条无紫边(全部经自绘路径+AntiAlias)。
3. 快速连续滚轮+快速连续展开/折叠分组：无残影、无卡顿(依赖 T21 缓存)，树最终状态正确。
4. 125%/150% DPI：动画位移/尺寸按 DPI 缩放。
5. 遮罩期间无法点击树；数据就绪后可正常操作。
```

---

## 四、验收时你亲自盯两个点

1. **T24/T28连续操作压测**：滚轮连滚+快速反复点分组头，看是否残影或掉帧——这是平滑滚动和展开动画最常见的翻车点，T21缓存没做对就会现形；
2. **透明模式下所有新元素（toast、遮罩、指示条）** 都必须走自绘+AntiAlias路径，让DS别偷懒用系统控件画它们，否则紫边又从新动画里回来了。
   一句话：**动画全押在“你已经自绘”的三块地盘（树/按钮/弹层）上，窗口级的少碰；先把T20-T22三个地基打完再谈效果。**

---

## KIMI2.6 PSE GUI 源码改造方案

> 状态注记：方案/报告留档件；落地状态以PSE-CHANGELOG为准。
> R2状态（2026-09-11）：留档件复核，与仓库对应件内容一致（注记/排版差异除外）。

 基于现有源码（WinForms子控件方案），除了之前审查的R项问题，还有以下**可落地的优化点**。按优先级排列：

---

## 一、资源泄漏（GDI/内存）

### 1. PseTree每帧 `new SolidBrush` 未释放

`OnPaint` 里逐行创建 `SolidBrush`：

```csharp
g.DrawString(it.Expanded ? "▾" : "▸", Font, ab, ...);   // ab 未 Dispose
using (var b = new SolidBrush(c)) { ... }               // 这个用了 using，但上面箭头没套
```

**优化**：箭头也套 `using`，或把常用 `Brush`（`ForeColor`、`SelBack2`）提升为字段缓存。

### 2. PseMenuRenderer多处 `new SolidBrush` 泄漏

```csharp
e.Graphics.FillRectangle(new SolidBrush(c), ...);      // 未 Dispose
e.Graphics.DrawRectangle(new Pen(MenuBorder), ...);    // Pen 未 Dispose
```

**优化**：全部改用 `using` 或缓存 `Pen`/`SolidBrush` 实例（颜色不变时复用）。

### 3. ToolTip Draw事件泄漏

```csharp
$e.Graphics.FillRectangle((New-Object SolidBrush($bg)), $e.Bounds)
```

**优化**：`using` 包裹，或缓存 `Brush`。

### 4. `PseWin.SetAcrylic` P/Invoke内存泄漏

```csharp
data.Data = Marshal.AllocHGlobal(Marshal.SizeOf(accent));
// 如果 SetWindowCompositionAttribute 抛异常，下面 FreeHGlobal 不会执行
```

**优化**：加 `try-finally` 保证 `Marshal.FreeHGlobal`。

---

## 二、性能与响应

### 5. 搜索无防抖

```powershell
$searchBox.Add_TextChanged({ Search-PSETree })
```

用户连续输入 "processor" 会触发9次全量树重建。
**优化**：加 `Timer` 防抖（300ms），输入停止后才执行搜索。

### 6. `SelectedIndexChanged` 递归风险

`Switch-PSEScheme` 里取消切换时会恢复 `SelectedIndex`，这会再次触发事件，可能导致二次确认弹窗或死循环。
**优化**：加 `$script:_suppressSchemeChange` 标志位抑制递归。

### 7. PseTree省略号测量过度计算

```csharp
while (txt.Length > 1 && g.MeasureString(txt + "…", Font).Width > avail) { ... }
```

每次 `OnPaint` 对每行都做字符串截断测量，且 `MeasureString` 是重量级调用。
**优化**：在 `Rebuild()` 时预计算并缓存每行显示文本（`DisplayText` 字段），`OnPaint` 只读缓存。

### 8. Show-PSESetting频繁重建控件

每次选中设置项都 `$panel.Controls.Clear()` 再 `New-Object` 十几个控件。
**优化**：对静态布局（标签位置固定）使用**对象池**——首次创建后只更新 `.Text`/`.Value`，避免重复构造和GC压力。

### 9. 字体对象重复构造

```powershell
$lbl.Font = New-Object System.Drawing.Font -ArgumentList @("Microsoft YaHei UI", $size, $style)
```

每次切换设置都创建新 `Font`。
**优化**：按 `(名称, 大小, 风格)` 组合缓存到 `$script:fontCache` 哈希表。

---

## 三、代码质量

### 10. `Update-PSEColor` 脚本块开销

```powershell
$clamp = { param($v) [Math]::Max(0, [Math]::Min(255, $v)) }
return [System.Drawing.Color]::FromArgb(255, (& $clamp ($Color.R + $Delta)), ...)
```

每次调用都创建脚本块并调用 `&`，且执行3次。
**优化**：内联为 `[Math]::Max(0, [Math]::Min(255, $Color.R + $Delta))`，或封装为C# 静态方法。

### 11. `ConvertTo-PSEColor` 冗余

```powershell
function ConvertTo-PSEColor { param([int]$R, [int]$G, [int]$B)
    return [System.Drawing.Color]::FromArgb(255, $R, $G, $B) }
```

纯包装函数，增加调用开销。
**优化**：直接内联 `[System.Drawing.Color]::FromArgb(255, r, g, b)`，或改为别名。

### 12. `Point` / `Size` 构造冗长

```powershell
New-Object System.Drawing.Point -ArgumentList @($x, $y)
```

**优化**：`[System.Drawing.Point]::new($x, $y)` 更简洁且性能略好。

### 13. 配置读写无异常隔离

```powershell
try { $cfg = Get-Content ... | ConvertFrom-Json } catch { }
```

如果 `gui.json` 损坏（如半截内容），`ConvertFrom-Json` 抛异常后整个配置丢失。
**优化**：catch里记录日志，并备份损坏文件为 `gui.json.bak` 再重建默认配置。

---

## 四、健壮性

### 14. `powercfg` 输出解析无超时

`Get-PSEStructure` 调用 `powercfg /query`，如果WMI/powercfg卡死，UI会冻结。
**优化**：用 `Start-Process` + `-RedirectStandardOutput` + `-Wait` 并设超时（如10秒），或加 `[System.Windows.Forms.Application]::DoEvents()` 防假死。

### 15. `Set-PSEValue` 错误静默

```powershell
try { powercfg /setacvalueindex ... } catch { return $false }
```

`powercfg` 返回非零退出码时不会抛异常，但设置实际失败。
**优化**：检查 `$LASTEXITCODE -ne 0` 才算失败。

### 16. `Test-PSEPlatformMatch` 大小写敏感

```powershell
if ($Name.Contains($kw)) { return $false }
```

`Contains` 是区分大小写的，但 `powercfg` 输出可能大小写混合。
**优化**：`$Name.ToLower().Contains($kw.ToLower())` 或 `[System.String]::Contains($Name, $kw, [System.StringComparison]::OrdinalIgnoreCase)`。

### 17. 导出JSON深度风险

```powershell
$doc | ConvertTo-Json -Depth 6
```

如果未来结构嵌套超过6层，会被截断为 `{...}`。
**优化**：`-Depth 10` 或根据实际深度动态计算。

---

## 五、可维护性

### 18. 全局变量过于分散

`$script:form`, `$script:tree`, `$script:split`... 共20+个零散变量。
**优化**：封装为 `$script:ui = @{ Form = $null; Tree = $null; ... }`，减少命名空间污染。

### 19. 无错误日志

所有 `catch {}` 都静默吞掉，生产环境排障困难。
**优化**：增加 `Write-PSELog` 函数，写 `%LOCALAPPDATA%\PSE\error.log`。

### 20. `Build-PSEForm` 过长（~400行）

一个函数里塞了菜单构建、控件创建、事件绑定、布局。
**优化**：拆分为 `Build-MenuStrip`, `Build-TopBar`, `Build-SplitContainer`, `Build-StatusBar`。

---

## 推荐DS落地顺序

如果让DS优化，按这个顺序改，每步可验证：

1. **GDI泄漏修复**（PseTree / PseMenuRenderer / ToolTip加 `using`）——防止长期运行后GDI句柄耗尽。
2. **搜索防抖**（300ms Timer）——用户感知最明显的卡顿修复。
3. **SelectedIndexChanged递归锁**——防止方案切换时的异常弹窗。
4. **P/Invoke try-finally**——内存安全。
5. **字体缓存+Point简化**——代码整洁度提升。
6. **Show-PSESetting对象池**——切换设置项时更流畅。
7. **配置损坏备份+错误日志**——生产环境友好。

这些点都不涉及架构重写，在现有WinForms代码上修补即可，风险低、收益高。

---

## KIMI2.6 PSE GUI 自绘改造方案

> 状态注记：方案/报告留档件；落地状态以PSE-CHANGELOG为准。
> R2状态（2026-09-11）：留档件复核，与仓库对应件内容一致（注记/排版差异除外）。

 好，既然DS出工，我出方案。下面是一份**可直接交给DS落地的技术方案**，基于OSH的 `AcrylicMenuForm` 分层窗口架构，为PSE设计一套**无紫边、真可调模糊、全自绘工作区**的渲染层。

---

# PSE GUI分层窗口自绘改造方案

**版本：** 2026.8.22  
**目标：** 彻底解决R12（紫边）+R11（模糊度真实可调）+R13（布局完全可控）  
**参考架构：** OmenSuperHub `AcrylicMenuForm`（`WS_EX_LAYERED` + `UpdateLayeredWindow` + Box Blur）  
**交付物：** 本方案+DS按方案实现的 `PSE_GUI.ps1` 代码

---

## 一、总体架构

```
┌─────────────────────────────────────────────────────────────┐
│  PseAcrylicForm (主窗口)                                     │
│  WS_EX_LAYERED | WS_EX_NOACTIVATE (可选)                     │
│  ─────────────────────────────────────────────────────────  │
│  │  _renderBitmap (ARGB 32bpp 位图，整窗口一张)              │
│  │                                                         │
│  │  ┌──────────────┐  ┌─────────────────────────────────┐  │
│  │  │ PseTree      │  │ PseDetailCanvas (详情面板)       │  │
│  │  │ (已有自绘)   │  │                                 │  │
│  │  │ 直接画到     │  │  ┌───────────────────────────┐  │  │
│  │  │ _renderBitmap│  │  │ 标题标签 (DrawString)      │  │  │
│  │  │              │  │  ├───────────────────────────┤  │  │
│  │  │              │  │  │ 描述文本 (DrawString)      │  │  │
│  │  │              │  │  ├───────────────────────────┤  │  │
│  │  │              │  │  │ 取值说明 (DrawString)      │  │  │
│  │  │              │  │  ├───────────────────────────┤  │  │
│  │  │              │  │  │ AC 行: 标签 + 编辑器        │  │  │
│  │  │              │  │  │    ├─ PseNumericEditor    │  │  │
│  │  │              │  │  │    └─ PseComboEditor      │  │  │
│  │  │              │  │  ├───────────────────────────┤  │  │
│  │  │              │  │  │ DC 行: 同上                 │  │  │
│  │  │              │  │  ├───────────────────────────┤  │  │
│  │  │              │  │  │ 按钮行 (自绘矩形+文字)       │  │  │
│  │  │              │  │  └───────────────────────────┘  │  │
│  │  └──────────────┘  └─────────────────────────────────┘  │
│  └────────────────────────────────────────────────────────  │
│  UpdateLayeredWindow(_renderBitmap) → DWM 合成              │
└─────────────────────────────────────────────────────────────┘
```

**核心原则：**
- 整个窗口是**一张位图**，没有WinForms子控件（除了顶层容器 `Form` 本身）。
- 所有视觉元素（树、文字、按钮、输入框、下拉列表）全部通过 `Graphics.DrawString` / `FillRectangle` 画在这张位图上。
- 背景模糊由代码手动实现（截屏→Box Blur → Tint），**模糊半径真实可调**（1–10 px）。
- 文字统一使用GDI+ `TextRenderingHint.AntiAlias`，**不存在ClearType，不存在紫边**。

---

## 二、核心类设计（C#，通过Add-Type注入）

### 2.1 PseAcrylicForm（主窗口）

```csharp
public class PseAcrylicForm : Form {
    // 分层窗口关键
    protected override CreateParams CreateParams {
        get {
            var cp = base.CreateParams;
            cp.ExStyle |= 0x00080000; // WS_EX_LAYERED
            return cp;
        }
    }
    
    // 位图缓存
    Bitmap _renderBitmap;      // 最终提交给 DWM 的位图
    Bitmap _bgRaw;             // 打开瞬间截屏的原始桌面背景
    Bitmap _bgBlurred;         // 经 Box Blur + Tint 后的背景
    
    // 配置
    public int BlurRadius = 4;        // 1-10，真实可调
    public int BgOpacity = 220;       // 0-255，背景不透明度（Tint 强度）
    public Color TintColor;           // 深色/浅色模式下的 Tint
    
    // 子区域（逻辑坐标，非控件）
    public PseTree Tree;              // 现有 PseTree 改造为"绘制器"
    public PseDetailCanvas Detail;    // 详情面板绘制器
    
    // 方法
    public void BuildBackground();    // 截屏 → 模糊 → 缓存
    public void RenderFrame();        // 合成：_bgBlurred + Tree + Detail → _renderBitmap
    public void Submit();             // UpdateLayeredWindow(_renderBitmap)
    
    // 动画/淡入
    public void AnimateOpacity(double from, double to, int ms);
}
```

**关键：**
- 没有 `SplitContainer`，没有 `Panel`。树和详情面板的布局完全由代码计算矩形区域（`Rectangle`），手动分配。
- 树宽固定360px（或DPI缩放后），剩余宽度给详情面板。
- 窗口Resize时重新 `BuildBackground()` + `RenderFrame()` + `Submit()`。

### 2.2 PseTree（改造）

现有 `PseTree` 继承 `Control`，有 `OnPaint`。改造为**不继承Control，纯绘制类**：

```csharp
public class PseTree {
    public Rectangle Bounds;          // 在主窗口位图中的位置
    public int RowHeight;
    public ArrayList Roots;
    public PseTreeItem Selected;
    
    // 原 OnPaint 逻辑搬到这里，接收 Graphics g（主窗口位图的 g）
    public void Paint(Graphics g) {
        // g.TextRenderingHint = AntiAlias; （已设）
        // 绘制树内容到指定 Bounds 内
        // 支持滚轮偏移 _scroll
    }
    
    // 命中测试：把鼠标坐标转换成树内逻辑坐标
    public PseTreeItem HitTest(int x, int y) { ... }
}
```

### 2.3 PseDetailCanvas（详情面板，全新）

```csharp
public class PseDetailCanvas {
    public Rectangle Bounds;
    
    // 当前设置
    public object CurrentSetting;
    
    // 编辑器（逻辑对象，非控件）
    public PseEditorBase AcEditor;
    public PseEditorBase DcEditor;
    
    // 按钮（逻辑对象）
    public PseButton ApplyBtn;
    public PseButton ResetBtn;
    public PseButton FavBtn;
    
    // 布局与绘制
    public void Layout();             // 根据 Bounds 宽度和内容计算各行 Y 坐标
    public void Paint(Graphics g);    // 绘制全部内容到主窗口位图
    
    // 输入状态机
    public PseEditorBase FocusedEditor; // 当前焦点在哪个编辑器
    public void HandleKeyPress(KeyPressEventArgs e);
    public void HandleMouseDown(int x, int y);
}
```

### 2.4自绘编辑器体系

```csharp
// 基类
public abstract class PseEditorBase {
    public Rectangle Bounds;
    public bool Focused;
    public abstract void Paint(Graphics g);
    public abstract void OnKeyPress(char c);
    public abstract void OnKeyDown(Keys key);
    public abstract long GetValue();
    public abstract void SetValue(long v);
}

// 数值编辑器（替代 NumericUpDown）
public class PseNumericEditor : PseEditorBase {
    public long Min, Max, Increment;
    public long Value;
    public string Unit;               // 如 "%", "MHz"
    
    public override void Paint(Graphics g) {
        // 画边框矩形
        // 画数值文本（右对齐）
        // 若 Focused，画光标竖线
        // 画单位文本（右侧 muted 色）
    }
    public override void OnKeyPress(char c) {
        // 数字输入、退格、负号（若允许）
    }
    public override void OnKeyDown(Keys key) {
        // Up/Down 增减 Increment
        // Enter 确认
    }
}

// 枚举编辑器（替代 ComboBox）
public class PseComboEditor : PseEditorBase {
    public ArrayList Items;           // { Text, Value }
    public int SelectedIndex;
    public bool DroppedDown;          // 是否展开下拉列表
    
    public override void Paint(Graphics g) {
        // 画边框 + 下拉箭头 ▾
        // 画当前选中项文本
        // 若 DroppedDown，在 Bounds 下方画下拉列表矩形（超出 Detail 区域？需处理裁剪或覆盖）
    }
}
```

**下拉列表处理：**
- 由于整窗口是一张位图，下拉列表可以直接画在主窗口位图上（超出编辑器Bounds）。
- 需要记录当前展开的下拉列表矩形，用于命中测试和关闭。

### 2.5自绘按钮

```csharp
public class PseButton {
    public Rectangle Bounds;
    public string Text;
    public bool Enabled;
    public bool Hover;
    
    public void Paint(Graphics g) {
        // FillRectangle(背景色)
        // DrawString(文本, 居中)
        // 若 Hover，画高亮边框
    }
}
```

---

## 三、背景模糊管线（真实可调）

完全复刻OSH方案：

```csharp
void BuildBackground() {
    // 1. 截屏（窗口显示前，窗口位置）
    _bgRaw = new Bitmap(Width, Height);
    using (var g = Graphics.FromImage(_bgRaw)) {
        g.CopyFromScreen(Location, Point.Empty, new Size(Width, Height));
    }
    
    // 2. Box Blur（半径可调 1-10）
    _bgBlurred = ApplyBoxBlur(_bgRaw, BlurRadius);
    
    // 3. 叠 Tint（深色/浅色模式）
    using (var g = Graphics.FromImage(_bgBlurred)) {
        using (var brush = new SolidBrush(Color.FromArgb(255 - BgOpacity, TintColor))) {
            g.FillRectangle(brush, 0, 0, _bgBlurred.Width, _bgBlurred.Height);
        }
    }
}
```

**Box Blur算法：**
- 水平方向+垂直方向两次均值模糊（可分离卷积），半径由 `BlurRadius` 控制。
- OSH里半径1-4，PSE可以扩展到1-10。
- 性能：窗口尺寸1100x720，半径4时，两次遍历像素约3ms，完全可接受。

**动态刷新：**
- 模糊度滑条拖动时→节流100ms→基于 `_bgRaw` 重新跑 `ApplyBoxBlur` + `Tint` → `RenderFrame()` → `Submit()`。
- 无需重新截屏（`_bgRaw` 缓存），所以响应很快。

---

## 四、消息循环与输入处理

由于几乎没有子控件，主窗口需要手动处理所有输入：

```csharp
protected override void WndProc(ref Message m) {
    switch (m.Msg) {
        case 0x0201: // WM_LBUTTONDOWN
            var x = (short)(m.LParam.ToInt32() & 0xFFFF);
            var y = (short)(m.LParam.ToInt32() >> 16);
            HandleMouseDown(x, y);
            break;
        case 0x020A: // WM_MOUSEWHEEL
            // 判断鼠标在 Tree 区域还是 Detail 区域
            // Tree.ScrollBy(delta)
            break;
        case 0x0100: // WM_KEYDOWN
        case 0x0102: // WM_CHAR
            // 转发给 FocusedEditor
            break;
        // ...
    }
    base.WndProc(ref m);
}
```

**焦点管理：**
- `FocusedEditor` 指向当前激活的编辑器（AC数值框/DC数值框/AC下拉框/DC下拉框）。
- 鼠标点击编辑器Bounds → `FocusedEditor = editor` → `RenderFrame()` 重绘光标。
- 键盘输入直接进 `FocusedEditor.OnKeyPress()` / `OnKeyDown()`。

**光标闪烁：**
- `Timer` 间隔500ms，切换 `FocusedEditor.CursorVisible` → `RenderFrame()` → `Submit()`。

---

## 五、与现有TUI数据层的集成

自绘层只负责**显示和输入**，不碰数据逻辑。集成点：

| 现有函数 | 集成方式 |
|---|---|
| `Get-PSEStructure` / `Sort-PSEGroups` | 不变，数据传给 `PseTree.Roots` |
| `Show-PSESetting` | 改为创建 `PseDetailCanvas`，设置 `CurrentSetting`，调用 `Layout()` + `RenderFrame()` |
| `New-PSEValueEditor` | 改为创建 `PseNumericEditor` 或 `PseComboEditor`，绑定到 `Detail.AcEditor` / `DcEditor` |
| `Write-PSEChanges` / `Reset-PSEChanges` | 从 `Detail.AcEditor.GetValue()` 取值，调用原有 `Set-PSEValue` |
| `Switch-PSEFavorite` | 按钮点击事件触发原有逻辑，然后 `Tree.Rebuild()` + `RenderFrame()` |

---

## 六、给DS的实现Checklist

按以下顺序实现，每步可独立验证：

1. **PseAcrylicForm骨架**
   - `CreateParams` 加 `WS_EX_LAYERED`
   - `UpdateLayeredWindow` 提交一张纯色位图，确认窗口能显示
   - 实现 `Submit()` 方法

2. **背景截屏+Box Blur**
   - `BuildBackground()` 截屏+模糊（半径先写死4）
   - 画到窗口上，验证模糊效果真实存在
   - 加 `BlurRadius` 滑条，验证1-10可调

3. **PseTree迁移**
   - 把现有 `PseTree` 的 `OnPaint` 逻辑提取为 `Paint(Graphics g, Rectangle bounds)`
   - 绑定到主窗口左侧区域
   - 验证滚轮、点击展开、点击选中正常

4. **PseDetailCanvas基础**
   - 画标题、描述、取值说明（纯文本）
   - 验证文字无紫边（`TextRenderingHint.AntiAlias`）

5. **PseNumericEditor**
   - 自绘边框+数字显示+光标闪烁
   - 键盘输入数字、退格、Enter确认
   - 上下箭头增减、滚轮调整

6. **PseComboEditor**
   - 自绘下拉箭头+当前值
   - 点击展开下拉列表（画在主窗口位图上）
   - 点击选项关闭并赋值

7. **PseButton+事件**
   - 应用、恢复默认、收藏三个按钮
   - Hover效果+Click事件绑定原有逻辑

8. **主题系统适配**
   - 深色/浅色/自定义颜色→TintColor+文字色
   - 云母/亚克力/默认/自定义→统一走 `BuildBackground()`，只是Tint不同

9. **DPI适配**
   - 树宽、行高、字体大小按 `Graphics.DpiX / 96` 缩放

10. **收尾**
    - 移除所有WinForms子控件（SplitContainer、Panel、Label、NumericUpDown、ComboBox、Button）
    - 验证配置持久化、动画淡入、全局滚轮过滤器

---

## 七、风险与注意事项

| 风险 | 缓解措施 |
|---|---|
| **文本输入框自绘复杂**（光标、选中、输入法） | PSE的输入场景极简（纯数字或下拉选择），无需完整文本框。数值编辑器只接收数字键，输入法可忽略；下拉选择无需键盘输入 |
| **下拉列表超出详情面板区域** | 下拉列表直接画在主窗口位图上，记录全局矩形做命中测试，不受父区域限制 |
| **性能：每帧重绘整张1100x720位图** | 实际只需在输入/滚动/Hover时重绘，静止时不刷新。位图操作在内存中，GDI+处理800KB位图 < 1ms |
| **失去系统标题栏** | 保留 `FormBorderStyle = Sizable`，`WS_EX_LAYERED` 与标准边框兼容。若要用自定义标题栏，需额外处理拖拽和按钮，建议第一阶段保留系统标题栏（DWM云母效果由 `DwmSetWindowAttribute` 继续作用于标题栏） |
| **多屏/混合DPI** | 截屏 `CopyFromScreen` 使用窗口的 `Location`，确保在正确屏幕上。DPI缩放通过 `DpiAwareness` 已处理 |

---

## 八、一句话总结

**把PSE从"透明窗口上放控件"改成"一张分层位图，所有内容自绘，背景手动Box Blur"，紫边和假模糊度一起解决。**

DS按上面10步Checklist实现，每步验证通过后再下一步。核心参考OSH的 `AcrylicMenuForm.cs` 截屏/模糊/提交逻辑，但把菜单项渲染换成树+详情面板渲染。
