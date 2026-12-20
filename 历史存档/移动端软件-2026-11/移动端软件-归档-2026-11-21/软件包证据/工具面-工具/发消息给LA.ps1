# 向QQ聊天窗口「LA」发送一条消息（十纱→LA）· 零鼠标方案 v2
# 机制：AppActivate(短暂键盘焦点切换,不碰鼠标) → 向Chromium渲染窗口 PostMessage 虚拟点击输入框
#       → 剪贴板粘贴 → 回车 → UIA回读核对（失败不再假报成功）
# 用法: powershell -File 发消息给LA.ps1 "消息内容"
# 注意: 1) QQ窗口需停留在与 LA 的聊天界面
#       2) 键盘焦点会短暂切到QQ(约2秒)后自动切回原窗口；真实鼠标全程不动
#       3) 虚拟点击坐标按窗口尺寸比例计算(输入框位于窗口底部区域)，窗口尺寸变化可适配
#       4) 粘贴前会全选替换，输入框里原有草稿会被覆盖
param([Parameter(Mandatory=$true)][string]$Text)
Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes
Add-Type @"
using System; using System.Text; using System.Runtime.InteropServices;
public class SendKit {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumChildWindows(IntPtr h, EnumProc cb, IntPtr l);
  [DllImport("user32.dll")] public static extern int GetClassName(IntPtr h, StringBuilder s, int m);
  [DllImport("user32.dll")] public static extern IntPtr PostMessage(IntPtr h, uint msg, IntPtr w, IntPtr l);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  public struct RECT { public int Left; public int Top; public int Right; public int Bottom; }
  public static IntPtr FindRender(IntPtr root){ IntPtr f=IntPtr.Zero; EnumChildWindows(root,(h,l)=>{ var c=new StringBuilder(128); GetClassName(h,c,128); if(c.ToString()=="Chrome_RenderWidgetHostHWND"){ f=h; return false; } return true; },IntPtr.Zero); return f; }
}
"@
$ws = New-Object -ComObject WScript.Shell
$prev = [SendKit]::GetForegroundWindow(); $ppid=0; [void][SendKit]::GetWindowThreadProcessId($prev,[ref]$ppid)
$qq = Get-Process QQ -ErrorAction Stop | Where-Object { $_.MainWindowTitle -match 'LA等' } | Select-Object -First 1
if(-not $qq){ throw "未找到标题含'LA等'的QQ窗口（请先在QQ里打开与LA的聊天）" }
$rw=[SendKit]::FindRender([IntPtr]$qq.MainWindowHandle)
if($rw -eq [IntPtr]::Zero){ throw "未找到渲染窗口" }
# 点击坐标按输入框UIA矩形计算（窗口尺寸变化也不失手；此前按0.23W/0.88H比例点在窗口变大后会点偏）
$root=[System.Windows.Automation.AutomationElement]::FromHandle([IntPtr]$qq.MainWindowHandle)
$allEl=$root.FindAll([System.Windows.Automation.TreeScope]::Descendants,[System.Windows.Automation.Condition]::TrueCondition)
$edEl=$allEl | Where-Object { $_.Current.ClassName -like '*ExEditor*' } | Select-Object -First 1
if(-not $edEl){ throw "未找到输入框元素(ExEditor)" }
if($edEl.Current.ClassName -notlike '*is-empty*'){ throw "编辑器非空（可能有草稿）——已中止，未发送" }
$er=$edEl.Current.BoundingRectangle
$rwRect=New-Object SendKit+RECT; [void][SendKit]::GetWindowRect($rw,[ref]$rwRect)
$cx=[int]($er.Left+$er.Width*0.5)-$rwRect.Left; $cy=[int]($er.Top+$er.Height*0.5)-$rwRect.Top
[void]$ws.AppActivate($qq.Id); Start-Sleep -Milliseconds 700
# 焦点护栏：未抢到焦点一律中止（防止粘贴/回车落到别的窗口）
$fg=[SendKit]::GetForegroundWindow(); $fpid=0; [void][SendKit]::GetWindowThreadProcessId($fg,[ref]$fpid)
if($fpid -ne $qq.Id){ [void]$ws.AppActivate($ppid); throw "QQ未抢到焦点(fgPID=$fpid)——已中止，未发送" }
$lx = $cx -bor ($cy -shl 16)
[void][SendKit]::PostMessage($rw, 0x0201, [IntPtr]1, [IntPtr]$lx); Start-Sleep -Milliseconds 120
[void][SendKit]::PostMessage($rw, 0x0202, [IntPtr]0, [IntPtr]$lx); Start-Sleep -Milliseconds 300
Set-Clipboard -Value $Text
$ws.SendKeys('^a'); Start-Sleep -Milliseconds 200
$ws.SendKeys('^v'); Start-Sleep -Milliseconds 600
$fg2=[SendKit]::GetForegroundWindow(); $fpid2=0; [void][SendKit]::GetWindowThreadProcessId($fg2,[ref]$fpid2)
if($fpid2 -ne $qq.Id){ [void]$ws.AppActivate($ppid); throw "回车前焦点丢失(fgPID=$fpid2)——已中止(未回车)" }
$ws.SendKeys('{ENTER}'); Start-Sleep -Milliseconds 1200
[void]$ws.AppActivate($ppid)
Start-Sleep -Milliseconds 600
# UIA回读核对
$ok = $false
try {
  $root=[System.Windows.Automation.AutomationElement]::FromHandle([IntPtr]$qq.MainWindowHandle)
  $all=$root.FindAll([System.Windows.Automation.TreeScope]::Descendants,[System.Windows.Automation.Condition]::TrueCondition)
  $names=@(); $all | ForEach-Object { if($_.Current.Name){ $names += $_.Current.Name } }
  $ok = @($names | Where-Object { $_.Contains($Text) }).Count -gt 0
} catch { }
if($ok){ Write-Output "已发送(已核对): $Text" } else { Write-Warning "发送未确认：会话里未回读到该消息，请检查QQ窗口是否停留在LA聊天、窗口是否被遮挡/改尺寸"; exit 1 }
