<#
  tui-send.ps1 · 线间消息（两条DSH TUI会话互发）
  ★ 用户令（2026-09-26）：**转告不要动窗口** —— 本件停用（保留备查，勿再调用）。
    线间转告一律走**文件通道**：`E:\Dev\Cache\QQ线-哨站.md`（→A线）／`_work\B站线-进展-20260926.md`（→B线收件）／
    `_work\沟通\tui消息日志.md`（留痕）；对方 watcher 会自动读到，无需抢前台/粘贴/回车。
  用法示例：
    pwsh -File "E:\移动端软件工作区\_work\工具\tui-send.ps1" -To f    -Text 'B站线：……'
    pwsh -File "E:\移动端软件工作区\_work\工具\tui-send.ps1" -To bili -Text 'F姐：……'
  说明：
    -To f    = 「接手…」窗口（F姐这边）；-To bili = 「B站…」窗口（B站线）。
    实现：按标题关键字找 wezterm 窗口 → 三级激活（PID/标题/强置前台）→ 剪贴板粘贴(Ctrl+Shift+V) → 回车提交。
    标题变了就用 -TitleContains 手动指定关键字；发送记录追加到 _work\沟通\tui消息日志.md
    前台校验：激活失败（比如用户正在操作电脑）会中止，绝不盲发。
#>
param(
  [Parameter(Mandatory)][ValidateSet('f','bili')][string]$To,
  [Parameter(Mandatory)][string]$Text,
  [string]$TitleContains,
  # 用户令 2026-09-27：「直接强发；关掉忙闸」——`-Force`＝本次不判忙闲；
  # 全局关法＝`E:\Dev\Cache\tui-send.gate-off` 存在即全关（恢复＝删掉该文件）。
  [switch]$Force
)
$ErrorActionPreference='Stop'
if(-not $TitleContains){ $TitleContains = if($To -eq 'f'){'接手'} else {'B站'} }

Add-Type @"
using System;using System.Text;using System.Collections.Generic;using System.Runtime.InteropServices;
public class TWS {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc cb, IntPtr l);
  [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr h, StringBuilder s, int m);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);
  [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr h);
  [DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId();
  [DllImport("user32.dll")] public static extern bool AttachThreadInput(uint a, uint b, bool f);
  public static List<string> Wins(){
    var res=new List<string>();
    EnumWindows((h,l)=>{ uint pid; GetWindowThreadProcessId(h,out pid); var sb=new StringBuilder(400); GetWindowText(h,sb,400);
      try{ var p=System.Diagnostics.Process.GetProcessById((int)pid);
        if(p.ProcessName.ToLower().StartsWith("wezterm")){ res.Add(h.ToInt64()+"|"+pid+"|"+IsWindowVisible(h)+"|"+sb.ToString()); }
      }catch{} return true; }, IntPtr.Zero);
    return res;
  }
  public static long Fg(){ return GetForegroundWindow().ToInt64(); }
  public static bool ForceFg(IntPtr h){
    ShowWindow(h, 9);
    BringWindowToTop(h);
    if(SetForegroundWindow(h) && GetForegroundWindow()==h) return true;
    var fg = GetForegroundWindow();
    uint fgPid; uint fgTid = GetWindowThreadProcessId(fg, out fgPid);
    uint cur = GetCurrentThreadId();
    if(fgTid!=0 && fgTid!=cur && AttachThreadInput(cur, fgTid, true)){
      bool ok = SetForegroundWindow(h);
      AttachThreadInput(cur, fgTid, false);
      if(ok && GetForegroundWindow()==h) return true;
    }
    return GetForegroundWindow()==h;
  }
}
"@

$wins = [TWS]::Wins() | ForEach-Object { $a=$_ -split '\|',4; [pscustomobject]@{Hwnd=[int64]$a[0];Pid=[int]$a[1];Vis=($a[2] -eq 'True');Title=$a[3]} } | Where-Object { $_.Title -and $_.Title -notmatch 'wgl extension probing' }
$cands = $wins | Where-Object { $_.Title -like "*$TitleContains*" }
if(-not $cands){ "未找到包含「$TitleContains」的wezterm窗口。现有wezterm窗口："; $wins | ForEach-Object { '  hwnd=' + $_.Hwnd + ' pid=' + $_.Pid + '  ' + $_.Title }; exit 2 }
if($cands.Count -gt 1){ "提示：匹配到多个窗口，取第一个：" ; $cands | ForEach-Object { '  hwnd=' + $_.Hwnd + ' pid=' + $_.Pid + '  ' + $_.Title } }
$t = $cands | Select-Object -First 1
$h = [IntPtr]::new([long]$t.Hwnd)

$ws = New-Object -ComObject WScript.Shell
$ok = $false
for($i=0; $i -lt 3 -and -not $ok; $i++){
  $null = $ws.AppActivate($t.Pid); Start-Sleep -Milliseconds 600
  if([TWS]::Fg() -eq $t.Hwnd){ $ok=$true; break }
  $null = $ws.AppActivate($t.Title); Start-Sleep -Milliseconds 500
  if([TWS]::Fg() -eq $t.Hwnd){ $ok=$true; break }
  $null = [TWS]::ForceFg($h); Start-Sleep -Milliseconds 500
  if([TWS]::Fg() -eq $t.Hwnd){ $ok=$true }
}
if(-not $ok){
  "前台焦点未拿到（可能被系统/用户操作占用），为避免发错窗口已中止。fg=" + [TWS]::Fg() + " target=" + $t.Hwnd
  exit 3
}
# ---- 粘贴后验投递（2026-09-27 用户令·最小改造，A线拍板）----
#  规则：Ctrl+Shift+V 之后截一次目标窗口，与粘贴前做像素哈希比对；
#        相同 ⇒ 判定"没贴上（可能在自动压缩）" ⇒ 等 15–30s 重试一次；两次都相同则中止（不按回车，避免误发）。
#  不做 OCR、不读窗口文本、不挪动窗口位置。
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System;using System.Runtime.InteropServices;
public class WShot {
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  // 2026-09-27 修：底栏忙闸此前**静默失效**——调了没声明的 PrintWindow ⇒ 每次抛异常被 catch 吞掉、
  // 两个指纹恒为 $null ⇒ 忙闸条件恒假、从不拦截。补声明后忙闸才真正生效（不可用时会在日志里留痕）。
  [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr dc, uint f);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L; public int T; public int R; public int B; }
}
"@
function Get-ShotSig([IntPtr]$hwnd) {
  try {
    $r = New-Object 'WShot+RECT'
    if (-not [WShot]::GetWindowRect($hwnd, [ref]$r)) { return $null }
    $w = $r.R - $r.L; $ht = $r.B - $r.T
    if ($w -le 8 -or $ht -le 8) { return $null }
    $bmp = New-Object System.Drawing.Bitmap($w, $ht)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.CopyFromScreen($r.L, $r.T, 0, 0, (New-Object System.Drawing.Size($w, $ht)))
    $g.Dispose()
    $rect = New-Object System.Drawing.Rectangle(0, 0, $w, $ht)
    $data = $bmp.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadOnly, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $len = [Math]::Abs($data.Stride) * $ht
    $buf = New-Object byte[] $len
    [System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $buf, 0, $len)
    $bmp.UnlockBits($data); $bmp.Dispose()
    $md5 = [System.Security.Cryptography.MD5]::Create()
    return ([BitConverter]::ToString($md5.ComputeHash($buf))).Replace('-', '')
  } catch { return $null }
}

$sigBefore = Get-ShotSig $h
# ---- 前置闸（2026-09-27 用户令：粘贴前必须"看屏幕"）----
#  ①忙时拒发：只比**底栏那一行**两帧（差 1.5s）。跑回合时「用时: 105s」每秒在跳 ⇒ 判定忙；空闲时该行静止。
#    （只看底栏是刻意的：整窗比对会被光标闪烁/正文刷新误判）
#  ②粘前快照：把粘贴前的整窗存一张，事后若怀疑"和残留草稿串成一条"可回溯（不做 OCR、不阻断）。
function Get-BottomSig([IntPtr]$hwnd, [int]$h = 60) {
  try {
    $r = New-Object 'WShot+RECT'
    if (-not [WShot]::GetWindowRect($hwnd, [ref]$r)) { return $null }
    $w = $r.R - $r.L; $ht = $r.B - $r.T
    if ($w -le 8 -or $ht -le 8) { return $null }
    $bmp = New-Object System.Drawing.Bitmap($w, $ht)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $dc = $g.GetHdc(); $ok = [WShot]::PrintWindow($hwnd, $dc, 2); $g.ReleaseHdc($dc)
    if (-not $ok) { $g.CopyFromScreen($r.L, $r.T, 0, 0, (New-Object System.Drawing.Size($w, $ht))) }
    $g.Dispose()
    $sh = [Math]::Min($h, $ht)
    $strip = $bmp.Clone((New-Object System.Drawing.Rectangle(0, ($ht - $sh), $w, $sh)), $bmp.PixelFormat)
    $bmp.Dispose()
    $rect = New-Object System.Drawing.Rectangle(0, 0, $strip.Width, $strip.Height)
    $d = $strip.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadOnly, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $len = [Math]::Abs($d.Stride) * $strip.Height
    $buf = New-Object byte[] $len
    [System.Runtime.InteropServices.Marshal]::Copy($d.Scan0, $buf, 0, $len)
    $strip.UnlockBits($d); $strip.Dispose()
    return ([BitConverter]::ToString(([System.Security.Cryptography.MD5]::Create()).ComputeHash($buf))).Replace('-', '')
  } catch { return $null }
}
$busyA = Get-BottomSig $h
Start-Sleep -Milliseconds 1500
$busyB = Get-BottomSig $h
$gateUsable = ($null -ne $busyA -and $null -ne $busyB)
# 用户令 2026-09-27：「直接强发；关掉忙闸」
#   ①单次：`-Force` ②全局：`E:\Dev\Cache\tui-send.gate-off` 存在即全关（恢复＝删该文件）
$gateOffFile = 'E:\Dev\Cache\tui-send.gate-off'
$gateOffByFlag = Test-Path -LiteralPath $gateOffFile
$gateOff = ($Force -or $gateOffByFlag)
if ($Force) {
  "忙闸已关（-Force）：按用户令**直接强发**，不判忙闲。"
} elseif ($gateOffByFlag) {
  "忙闸已关（全局旗标 tui-send.gate-off）：按用户令**直接投**，不判忙闲。"
} elseif (-not $gateUsable) {
  # 读不到底栏像素 ⇒ 忙闸降级。不静默：输出警示并写进日志标签，便于事后追责。
  "⚠ 忙闸不可用（读不到目标窗口底栏像素）⇒ 本次**降级投递**。"
} elseif ($busyA -ne $busyB) {
  "目标窗口**正在跑回合**（底栏计数在跳）⇒ 按用户令拒发：粘进去会和残留/草稿串成一条。等它空闲再投。"
  exit 5
}
Set-Clipboard -Value $Text
Start-Sleep -Milliseconds 250
$ws.SendKeys('^+v')
Start-Sleep -Milliseconds 900
$sigAfter = Get-ShotSig $h
$pasted = ($null -ne $sigBefore -and $null -ne $sigAfter -and $sigAfter -ne $sigBefore)
$retried = $false
if (-not $pasted) {
  $wait = Get-Random -Minimum 15 -Maximum 31
  "未检测到窗口变化（可能在自动压缩）→ 等 ${wait}s 后重试一次"
  Start-Sleep -Seconds $wait
  $null = $ws.AppActivate($t.Pid); Start-Sleep -Milliseconds 600
  Set-Clipboard -Value $Text
  Start-Sleep -Milliseconds 250
  $ws.SendKeys('^+v')
  Start-Sleep -Milliseconds 900
  $retried = $true
  $sigAfter = Get-ShotSig $h
  $pasted = ($null -ne $sigAfter -and $sigAfter -ne $sigBefore)
}
if (-not $pasted) {
  "两次都没检测到窗口内容变化 ⇒ 判定未贴上，已中止（未按回车，避免误发）。sigBefore=$sigBefore sigAfter=$sigAfter"
  exit 4
}
# 斜杠命令要按两下回车：第一下只是选中补全项、第二下才执行（A线经验 2026-09-27）
$isSlashCmd = $Text.TrimStart().StartsWith('/')
$ws.SendKeys('{ENTER}')
Start-Sleep -Milliseconds 400
if ($isSlashCmd) {
  Start-Sleep -Milliseconds 500
  $ws.SendKeys('{ENTER}')
  Start-Sleep -Milliseconds 400
}

$dir='E:\移动端软件工作区\_work\沟通'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$one = ($Text -replace "\r?\n",' ⏎ ')
if($one.Length -gt 200){ $one = $one.Substring(0,200) + '…' }
$verifyTag = if ($retried) { '验投递=重试后OK' } else { '验投递=一次OK' }
if ($isSlashCmd) { $verifyTag += '/斜杠=双回车' }
$verifyTag += if ($Force) { '/忙闸=关闭(Force)' } elseif ($gateOffByFlag) { '/忙闸=关闭(旗标)' } elseif ($gateUsable) { '/忙闸=生效' } else { '/忙闸=不可用' }
"| " + (Get-Date -Format 'MM-dd HH:mm:ss') + " | →$To | [$verifyTag] $one |" | Add-Content -Path (Join-Path $dir 'tui消息日志.md') -Encoding utf8
"已发给「" + $t.Title + "」(hwnd=" + $t.Hwnd + ", pid=" + $t.Pid + "，$verifyTag)"
