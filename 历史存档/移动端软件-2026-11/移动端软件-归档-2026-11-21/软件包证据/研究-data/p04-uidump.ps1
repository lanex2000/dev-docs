# p04-uidump.ps1 — P-04「关于」页署名文案 UI 面采集与判据 · C线 2026-09-29
#
# 用途：在设备上进【模块「关于」页】并 dump，验证 UI 文本
#        含 `9.3.55` 且不含 `9.2.75`（P-04 署名 = "F姐 · MessagingStyle for QQ 9.3.55"）。
#
# 设计要点（务必遵守）：
#   · 每步先 `uiautomator dump` → 从【该屏最新 XML】解析目标 bounds → 立即 `input tap` 中心
#     （不复用上一屏坐标：坐标漂移会点偏）
#   · 文本匹配同时支持 `text=` 与 `content-desc=`
#   · 只读：不 force-stop / 不 install / 不 pm clear / 不改任何设置；仅导航性 tap
#   · 幂等可复跑；每步最多重试 2 次；失败则 dump 当前屏并打印可点击项清单（人工接管）
#
# 用法：
#   pwsh -File E:\移动端软件工作区\_work\研究\data\p04-uidump.ps1
#   pwsh -File ...\p04-uidump.ps1 -Serial 192.168.137.82:5555 -OutDir E:\Dev\Cache

param(
  [string]$Serial = '192.168.137.82:5555',
  [string]$OutDir = 'E:\Dev\Cache',
  [int]$StepWaitMs = 1800,      # 每步动作后等待（ms）；dump 采样点 ≥1800ms
  [int]$MaxRetries = 2          # 每步最大重试次数
)

$ErrorActionPreference = 'Continue'
$ProgressPreference   = 'SilentlyContinue'

# ---- adb 解析：优先工作区常用路径，回退 PATH ----
$adb = 'E:\Dev\Tools\android-sdk\platform-tools\adb.exe'
if (-not (Test-Path $adb)) { $adb = (Get-Command adb -ErrorAction SilentlyContinue).Source }
if (-not $adb) { Write-Host '[FATAL] 未找到 adb' -ForegroundColor Red; exit 2 }

if (-not (Test-Path $OutDir)) { New-Item -ItemType Directory -Path $OutDir -Force | Out-Null }

$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$log   = Join-Path $OutDir "p04-uidump-$stamp.log"

function L([string]$m) {
  $line = (Get-Date -Format 'MM-dd HH:mm:ss') + '  ' + $m
  Write-Host $line
  Add-Content -LiteralPath $log -Value $line -Encoding UTF8
}

# adb 封装：统一 -s Serial；返回 [string[]]
function A([string[]]$args2) {
  $out = & $adb -s $Serial @args2 2>&1
  return @($out | ForEach-Object { "$_" })
}
function Sh([string]$cmd) { return A @('shell', $cmd) }

# ------------------------------------------------------------------
# XML 解析：返回节点对象数组（含 text/desc/clickable/bounds/中心点）
# ------------------------------------------------------------------
function Parse-Nodes([string]$xmlPath) {
  if (-not (Test-Path $xmlPath)) { return @() }
  $x = Get-Content -LiteralPath $xmlPath -Raw -Encoding UTF8
  $res = New-Object System.Collections.ArrayList
  foreach ($m in [regex]::Matches($x, '<node[^>]*>')) {
    $n    = $m.Value
    $text = [regex]::Match($n, 'text="([^"]*)"').Groups[1].Value
    $desc = [regex]::Match($n, 'content-desc="([^"]*)"').Groups[1].Value
    $clk  = [regex]::Match($n, 'clickable="([^"]*)"').Groups[1].Value
    $bnd  = [regex]::Match($n, 'bounds="([^"]*)"').Groups[1].Value
    $rid  = [regex]::Match($n, 'resource-id="([^"]*)"').Groups[1].Value
    $cls  = [regex]::Match($n, 'class="([^"]*)"').Groups[1].Value
    $cx = $null; $cy = $null
    $bm = [regex]::Match($bnd, '\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]')
    if ($bm.Success) {
      $x1 = [int]$bm.Groups[1].Value; $y1 = [int]$bm.Groups[2].Value
      $x2 = [int]$bm.Groups[3].Value; $y2 = [int]$bm.Groups[4].Value
      $cx = [int](($x1 + $x2) / 2); $cy = [int](($y1 + $y2) / 2)
    }
    [void]$res.Add([pscustomobject]@{
      text=$text; desc=$desc; clickable=$clk; bounds=$bnd; id=$rid; class=$cls; cx=$cx; cy=$cy
    })
  }
  return $res
}

# 取当前屏：dump 到设备临时文件 → pull 回本地（不覆盖历史）
function Grab-Screen([string]$tag) {
  $devXml = '/sdcard/p04_dump.xml'
  $local  = Join-Path $OutDir "p04-$tag-$stamp.xml"
  Sh "rm -f $devXml"                | Out-Null
  $d = Sh "uiautomator dump $devXml"
  # 兼容老版本 uiautomator 不带路径参数的写法
  if (($d -join ' ') -notmatch 'dumped to') { $d = Sh 'uiautomator dump' }
  $pr = A @('pull', $devXml, $local)
  if (-not (Test-Path $local)) { return @{ ok=$false; path=$null; nodes=@(); raw=($d -join ' ') } }
  return @{ ok=$true; path=$local; nodes=(Parse-Nodes $local); raw=(($d + $pr) -join ' ') }
}

# 在节点集合里按 text/content-desc 双通道找目标
function Find-Node($nodes, [string[]]$patterns) {
  foreach ($p in $patterns) {
    foreach ($n in $nodes) {
      if ($n.text -and $n.text -match $p) { return $n }
    }
    foreach ($n in $nodes) {
      if ($n.desc -and $n.desc -match $p) { return $n }
    }
  }
  return $null
}

# 找「可点父行」：目标文本节点本身不可点时，找**完整包含锚点矩形**的可点节点（取面积最小者，即最近祖先行）
# 依据 B 实 dump：设置页 QAuxiliary 文本 [156,439]-[345,495]，其可点行 [39,399]-[1041,535]
# 注意：不可用"中心 x 相等"判定——文本居左(250)而行居中(540)，会永远匹配不上。
function Find-ClickTarget($nodes, $anchor) {
  if ($null -eq $anchor) { return $null }
  $am = [regex]::Match($anchor.bounds, '\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]')
  if (-not $am.Success) { return $null }
  $ax1=[int]$am.Groups[1].Value; $ay1=[int]$am.Groups[2].Value
  $ax2=[int]$am.Groups[3].Value; $ay2=[int]$am.Groups[4].Value
  $acx=[int](($ax1+$ax2)/2); $acy=[int](($ay1+$ay2)/2)
  $best=$null; $bestArea=[long]::MaxValue
  foreach ($n in $nodes) {
    if ($n.clickable -ne 'true') { continue }
    if ($null -eq $n.cx) { continue }
    $bm=[regex]::Match($n.bounds,'\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]')
    if (-not $bm.Success) { continue }
    $bx1=[int]$bm.Groups[1].Value; $by1=[int]$bm.Groups[2].Value
    $bx2=[int]$bm.Groups[3].Value; $by2=[int]$bm.Groups[4].Value
    # 锚点中心须落在该可点节点内，且该节点须包住锚点矩形
    if ($acx -lt $bx1 -or $acx -gt $bx2) { continue }
    if ($acy -lt $by1 -or $acy -gt $by2) { continue }
    if ($bx1 -gt $ax1 -or $by1 -gt $ay1 -or $bx2 -lt $ax2 -or $by2 -lt $ay2) { continue }
    $area = ([long]($bx2-$bx1)) * ([long]($by2-$by1))
    if ($area -lt $bestArea) { $bestArea=$area; $best=$n }
  }
  if ($null -eq $best) {
    # 退化：锚点本身可点则直接用；否则用锚点中心（多半也能命中行）
    if ($anchor.clickable -eq 'true') { return $anchor }
    return [pscustomobject]@{ text=$anchor.text; desc=$anchor.desc; clickable='false'; bounds=$anchor.bounds; class=$anchor.class; cx=$acx; cy=$acy }
  }
  return $best
}

function Tap-Node($n) {
  Sh "input tap $($n.cx) $($n.cy)" | Out-Null
  Start-Sleep -Milliseconds $StepWaitMs
}

# 失败兜底：打印当前屏可点击项清单，便于人工接管
function Show-Clickables($nodes, [string]$why) {
  L "[兜底] $why —— 当前屏可点击项清单（供人工接管）："
  $i = 0
  foreach ($n in $nodes) {
    if ($n.clickable -ne 'true') { continue }
    $i++
    $lbl = if ($n.text) { $n.text } elseif ($n.desc) { $n.desc } else { '(无标签)' }
    L ("   #{0} [{1}] {2}  bounds={3}" -f $i, $n.class, $lbl, $n.bounds)
  }
  if ($i -eq 0) { L '   （本屏无可点击项）' }
}

# ==================================================================
# ① 开测前录在役哈希（口径纪律 §十·补2）
# ==================================================================
L "=== P-04 UI 面 dump 开跑 · serial=$Serial · out=$OutDir ==="
$devices = A @('devices')
L ("[0] adb devices: " + (($devices -join ' | ')))

# 目标包：模块（io.github.qauxv）在宿主 QQ 进程内；PM 路径以 QQ 包为准
$pkgQQ   = 'com.tencent.mobileqq'
$pkgMod  = 'io.github.qauxv'

$hashLines = New-Object System.Collections.ArrayList
function Record-Hash([string]$pkg, [string]$tag) {
  $paths = Sh "pm path $pkg"
  $ps = @($paths | Where-Object { $_ -match '^package:' } | ForEach-Object { $_.Replace('package:','').Trim() })
  if ($ps.Count -eq 0) { [void]$hashLines.Add("$tag=$pkg 未安装/无路径"); return }
  foreach ($p in $ps) {
    $sz = (Sh "stat -c %s '$p'") -join ' '
    $h  = (Sh "sha256sum '$p'") -join ' '
    $line = "$tag $pkg $p size=$($sz.Trim())B sha256=$($h.Trim())"
    [void]$hashLines.Add($line)
    L ("[1] 在役哈希 " + $line)
  }
}
Record-Hash $pkgMod 'MODULE'
Record-Hash $pkgQQ  'HOST'

$hashBlock = ($hashLines -join "`n")

# ==================================================================
# ② 拉起 QQ（用 monkey 进主界面：不 force-stop、不清数据）
# ==================================================================
L '[2] 拉起 QQ（am start 主界面）...'
$launch = Sh "monkey -p $pkgQQ -c android.intent.category.LAUNCHER 1"
if (($launch -join ' ') -match 'No activities found') {
  L '[2] monkey 未命中，回退 am start'
  Sh "am start -n $pkgQQ/com.tencent.mobileqq.activity.SplashActivity" | Out-Null
}
Start-Sleep -Milliseconds ($StepWaitMs * 2)

# ==================================================================
# ③ 步行导航（每步 fresh-bounds）
#    设置页 → QAuxiliary → 模块内「关于」
# ==================================================================
$reached = $false

# --- 步骤 A：主界面 → 头像「账户及设置」 ---
function Step-ToSettings {
  $guard = 0
  $seen = @{}
  for ($try = 1; $try -le ($MaxRetries * 3); $try++) {
    $s = Grab-Screen 'A'
    if (-not $s.ok) { L "[A] dump 失败 (try=$try)"; continue }
    $nodes = $s.nodes

    # 已在**宿主 QQ 设置页**？（判据须用宿主专有锚，避免误判模块页：
    #   宿主设置页文本含 账号与安全 / 关于QQ与帮助 / 个人信息收集清单 / 模式选择 等；
    #   模块页虽也含 QAuxiliary，但**无**上述宿主专有项。）
    $isHostSettings = ($null -ne (Find-Node $nodes @('账号与安全','关于QQ与帮助','个人信息收集清单','模式选择','个性装扮与特权外显')))
    if ($isHostSettings) {
      L '[A] 判定已在宿主设置页（命中宿主专有锚）'
      return @{ ok=$true; nodes=$nodes }
    }

    # 误入模块页：先退回，再走设置链
    if ($null -ne (Find-Node $nodes @('净化设置','实验性功能','愿每个人都被这世界温柔以待'))) {
      L '[A] 当前在模块页而非设置页 —— 返回一级重走'
      Sh 'input keyevent KEYCODE_BACK' | Out-Null
      Start-Sleep -Milliseconds 900
      continue
    }

    # 找主界面头像入口（content-desc="账户及设置"）
    $avatar = Find-Node $nodes @('账户及设置','^头像$')
    if ($null -eq $avatar) {
      # 屏未变则防死循环
      $fp = (($nodes | Where-Object {$_.text} | ForEach-Object {$_.text} | Sort-Object) -join '|')
      if ($fp.Length -gt 300) { $fp = $fp.Substring(0,300) }
      if ($seen.ContainsKey($fp)) {
        $guard++
        L ("[A] 屏未变且无头像入口（#$guard），返回一级")
        Sh 'input keyevent KEYCODE_BACK' | Out-Null
        Start-Sleep -Milliseconds 900
        if ($guard -ge 3) { break }
        continue
      }
      $seen[$fp] = $true
      L ("[A] 未找到头像入口 (try=$try)；本屏文本样本：" + (($nodes | Where-Object {$_.text} | Select-Object -First 8 | ForEach-Object {$_.text}) -join ' / '))
      continue
    }
    L ("[A] 点击头像 desc=[{0}] bounds={1} center=({2},{3})" -f $avatar.desc, $avatar.bounds, $avatar.cx, $avatar.cy)
    $ct = Find-ClickTarget $nodes $avatar
    if ($null -eq $ct) { $ct = $avatar }
    Tap-Node $ct

    # 抽屉：优先直接找「设置」
    $s2 = Grab-Screen 'A2'
    if ($s2.ok) {
      $st = Find-Node $s2.nodes @('^设置$')
      if ($null -ne $st) {
        $ct2 = Find-ClickTarget $s2.nodes $st
        if ($null -eq $ct2) { $ct2 = $st }
        L ("[A2] 点击「设置」bounds={0} center=({1},{2})" -f $st.bounds, $ct2.cx, $ct2.cy)
        Tap-Node $ct2
        Start-Sleep -Milliseconds 1200
        $s3 = Grab-Screen 'A3'
        if ($s3.ok) {
          $isHost = ($null -ne (Find-Node $s3.nodes @('账号与安全','关于QQ与帮助','个人信息收集清单','模式选择','个性装扮与特权外显')))
          if ($isHost) {
            L '[A3] 已到宿主设置页'
            return @{ ok=$true; nodes=$s3.nodes }
          }
          L ('[A3] 未识别为宿主设置页；本屏文本：' + (($s3.nodes | Where-Object {$_.text} | Select-Object -First 12 | ForEach-Object {$_.text}) -join ' / '))
        }
      } else {
        L ("[A2] 抽屉内未见「设置」；本屏文本：" + (($s2.nodes | Where-Object {$_.text} | Select-Object -First 10 | ForEach-Object {$_.text}) -join ' / '))
      }
    }
  }
  return @{ ok=$false; nodes=(Grab-Screen 'A').nodes }
}

# --- 步骤 B：设置页 → 点 QAuxiliary 行 → 模块首页 ---
function Step-ToModule {
  param($nodes)
  for ($try = 1; $try -le $MaxRetries; $try++) {
    if ($null -eq $nodes -or $nodes.Count -eq 0) { $nodes = (Grab-Screen 'B').nodes }
    if ($nodes.Count -eq 0) { L '[B] dump 空，重取'; continue }

    # 已在模块内？（模块页专有锚：净化设置 / 辅助功能 / 实验性功能 / 模块 about 锚；
    #   须排除宿主设置页——它只有 QAuxiliary 一行文本，没有这些类目）
    if ($null -ne (Find-Node $nodes @('净化设置','实验性功能','愿每个人都被这世界温柔以待','模块版本'))) {
      L '[B] 判定已在模块页内'
      return @{ ok=$true; nodes=$nodes }
    }

    # 找宿主设置页的 QAuxiliary 行（该行文本 = "QAuxiliary"，content-desc 亦可能承载）
    $qa = Find-Node $nodes @('^QAuxiliary$')
    if ($null -eq $qa) {
      L "[B] 未见 QAuxiliary 行 (try=$try)；本屏文本：" 
      L ('   ' + (($nodes | Where-Object {$_.text} | Select-Object -First 12 | ForEach-Object {$_.text}) -join ' / '))
      return @{ ok=$false; nodes=$nodes }
    }
    $ct = Find-ClickTarget $nodes $qa
    if ($null -eq $ct) { $ct = $qa }
    L ("[B] 点击 QAuxiliary 行 bounds={0} center=({1},{2})" -f $ct.bounds, $ct.cx, $ct.cy)
    Tap-Node $ct
    Start-Sleep -Milliseconds 1200
    $nodes = @()
  }
  return @{ ok=$true; nodes=(Grab-Screen 'B').nodes }
}

# --- 步骤 C：模块内 → 「关于」 ---
# 两条实路（静态已证）：
#   路① 工具栏溢出菜单 menu_item_about「关于」（ConfigV2Activity 模块进程）
#   路② 配置树 other-config → other-about「关于」
function Step-ToAbout {
  param($nodes)
  $seen = @{}                       # 屏指纹去重：防在同一屏反复点、原地打转
  $guard = 0
  for ($try = 1; $try -le ($MaxRetries * 4); $try++) {
    if ($null -eq $nodes -or $nodes.Count -eq 0) { $nodes = (Grab-Screen 'C').nodes }
    if ($nodes.Count -eq 0) { L '[C] dump 空，重取'; continue }

    # 屏指纹：文本集合 + 首节点 bounds
    $fp = (($nodes | Where-Object {$_.text} | ForEach-Object {$_.text} | Sort-Object) -join '|')
    if ($fp.Length -gt 400) { $fp = $fp.Substring(0,400) }

    # 已在关于页？（锚：模块版本 / 构建时间 / 适配维护 / 开放源代码许可 / QAuxiliary 标语）
    $aboutMark = Find-Node $nodes @('模块版本','构建时间','适配维护','开放源代码许可','愿每个人都被这世界温柔以待')
    if ($null -ne $aboutMark) {
      L ("[C] 判定已在「关于」页（锚=[{0}]）" -f $aboutMark.text)
      return @{ ok=$true; nodes=$nodes }
    }

    # 路① 直接找可见的「关于」（**全等**，避免误中宿主设置页的「关于QQ与帮助」）
    $about = Find-Node $nodes @('^关于$')
    if ($null -ne $about) {
      $ct = Find-ClickTarget $nodes $about
      if ($null -eq $ct) { $ct = $about }
      L ("[C] 点击「关于」bounds={0} center=({1},{2})" -f $about.bounds, $ct.cx, $ct.cy)
      Tap-Node $ct
      $nodes = (Grab-Screen 'C').nodes
      continue
    }

    # 路② 找溢出/更多菜单（content-desc 常见「更多」/「菜单」）
    $more = Find-Node $nodes @('更多','菜单','More options')
    if ($null -ne $more) {
      L ("[C] 打开溢出菜单 desc=[{0}] bounds={1}" -f $more.desc, $more.bounds)
      Tap-Node $more
      $nodes = (Grab-Screen 'C2').nodes
      # 溢出菜单展开后，下一轮即是菜单内条目（含「关于」）
      $mAbout = Find-Node $nodes @('^关于$')
      if ($null -ne $mAbout) {
        L ('[C2] 菜单内见「关于」bounds=' + $mAbout.bounds)
        Tap-Node (Find-ClickTarget $nodes $mAbout)
        $nodes = (Grab-Screen 'C').nodes
        continue
      }
      continue
    }

    # 路③ 找「配置」类目，进去再找「关于」
    $cfg = Find-Node $nodes @('^配置$')
    if ($null -ne $cfg) {
      L '[C] 进入「配置」类目寻「关于」'
      Tap-Node $cfg
      $nodes = (Grab-Screen 'C3').nodes
      continue
    }

    # 未命中：若本屏与上一屏相同（点不动），尝试返回一级再找；累计 2 次后放弃
    if ($seen.ContainsKey($fp)) {
      $guard++
      L ("[C] 屏未变（指纹重复 #$guard），返回一级重寻")
      Sh 'input keyevent KEYCODE_BACK' | Out-Null
      Start-Sleep -Milliseconds 900
      $nodes = (Grab-Screen 'C').nodes
      if ($guard -ge 2) { break }
      continue
    }
    $seen[$fp] = $true

    L "[C] 本屏未见「关于」入口 (try=$try)；本屏文本："
    L ('   ' + (($nodes | Where-Object {$_.text} | Select-Object -First 15 | ForEach-Object {$_.text}) -join ' / '))
    $nodes = (Grab-Screen 'C').nodes
  }
  return @{ ok=$false; nodes=$nodes }
}

# 执行导航链
$st = Step-ToSettings
if (-not $st.ok) {
  Show-Clickables $st.nodes '[A] 未能到达设置页'
} else {
  $sm = Step-ToModule -nodes $st.nodes
  if (-not $sm.ok) {
    Show-Clickables $sm.nodes '[B] 未能进入模块页'
  } else {
    $sa = Step-ToAbout -nodes $sm.nodes
    if ($sa.ok) {
      $reached = $true
      # 到达后稳定一拍再取终屏
      Start-Sleep -Milliseconds 800
    } else {
      Show-Clickables $sa.nodes '[C] 未能到达模块「关于」页'
    }
  }
}

# ==================================================================
# ④ 到达则 dump 并 pull（命名含时间戳）；无论到达与否都留末屏证据
# ==================================================================
$final = Grab-Screen 'about-final'
$finalPath = $final.path
if ($final.ok) { L "[4] 终屏 XML = $finalPath" } else { L '[4] 终屏 dump 失败' }

$nodes = $final.nodes
$nodeCount = $nodes.Count
$texts = @($nodes | Where-Object { $_.text } | ForEach-Object { $_.text })
$descs = @($nodes | Where-Object { $_.desc } | ForEach-Object { $_.desc })
$blob  = (($texts + $descs) -join "`n")

# ==================================================================
# ⑤ 自动判据
# ==================================================================
$hit9355 = ([regex]::Matches($blob, '9\.3\.55')).Count
$hit9275 = ([regex]::Matches($blob, '9\.2\.75')).Count
$sampleAt = Get-Date -Format 'yyyy-MM-dd HH:mm:ss'

# 锚行示例（模块关于页常见文本）
$anchors = @('QAuxiliary','模块版本','构建时间','适配维护','开放源代码许可','版本')
$anchorHits = @()
foreach ($a in $anchors) {
  $n = @($nodes | Where-Object { ($_.text -and $_.text -match [regex]::Escape($a)) -or ($_.desc -and $_.desc -match [regex]::Escape($a)) })
  if ($n.Count -gt 0) { $anchorHits += ("$a=" + $n.Count) } else { $anchorHits += "$a=0" }
}

Write-Host ''
Write-Host '================ P-04 UI 面判据 ================'
Write-Host ("到达关于页      = " + $(if ($reached) { 'YES' } else { 'NO（看兜底清单）' }))
Write-Host ("含9.3.55        = $hit9355")
Write-Host ("含9.2.75        = $hit9275")
Write-Host ("节点数          = $nodeCount")
Write-Host ("采样时点        = $sampleAt")
Write-Host ("锚行命中        = " + ($anchorHits -join ' '))
Write-Host '在役哈希:'
$hashLines | ForEach-Object { Write-Host ("  " + $_) }
Write-Host '================================================'

# 结果落盘（与 XML 同目录，便于归档）
$resFile = Join-Path $OutDir "p04-uidump-$stamp.result.txt"
$resTxt = @()
$resTxt += "P-04 UI 面判据 · $sampleAt"
$resTxt += "serial=$Serial"
$resTxt += "reached_about_page=" + $(if ($reached) { 'YES' } else { 'NO' })
$resTxt += "contains_9.3.55=$hit9355"
$resTxt += "contains_9.2.75=$hit9275"
$resTxt += "node_count=$nodeCount"
$resTxt += "anchor_hits=" + ($anchorHits -join ' ')
$resTxt += "xml=$finalPath"
$resTxt += "log=$log"
$resTxt += ""
$resTxt += "[在役哈希]"
$resTxt += $hashBlock
$resTxt += ""
$resTxt += "[末屏文本全集]"
$resTxt += $texts
Set-Content -LiteralPath $resFile -Value $resTxt -Encoding UTF8

L "[5] 判据件 = $resFile"
L ("[5] 结果 reached=$reached 含9.3.55=$hit9355 含9.2.75=$hit9275 节点数=$nodeCount 采样时点=$sampleAt")
L '=== 跑完 ==='

# 退出码：0=达且判据符；1=达但判据不符；3=未达
if (-not $reached) { exit 3 }
if ($hit9355 -ge 1 -and $hit9275 -eq 0) { exit 0 }
exit 1
