# 移1-文档并库.ps1 · 把三处文档并进 10-文档\（2026-10-06）
$ErrorActionPreference = 'Stop'
$root = 'E:\移动端软件工作区'
$fail = 0
$moved = 0

function Move-Verified([string]$src, [string]$dst) {
  if (-not (Test-Path -LiteralPath $src)) { return }
  $item = Get-Item -LiteralPath $src -Force
  if ($item.PSIsContainer) {
    $files = Get-ChildItem -Recurse -Force -File -LiteralPath $src
    $pre = $files | ForEach-Object { "$($_.FullName.Replace($src,''))|$($_.Length)|$((Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLower().Substring(0,16))" }
    New-Item -ItemType Directory -Force -Path $dst | Out-Null
    robocopy.exe $src $dst /E /MOVE /NFL /NDL /NJH /NJS /R:1 /W:1 | Out-Null
    $post = Get-ChildItem -Recurse -Force -File -LiteralPath $dst | ForEach-Object { "$($_.FullName.Replace($dst,''))|$($_.Length)|$((Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLower().Substring(0,16))" }
    $d = Compare-Object ($pre|Sort-Object) ($post|Sort-Object)
    if ($d) { "✘ 差异 $(Split-Path $src -Leaf): $($d.Count) 条"; $script:fail++ }
    else { "✔ $((Split-Path $src -Leaf))  {0} 件  {1}" -f $files.Count, (Split-Path $dst -Leaf); $script:moved += $files.Count }
  } else {
    $pre = (Get-FileHash -LiteralPath $src -Algorithm SHA256).Hash.ToLower().Substring(0,16)
    New-Item -ItemType Directory -Force -Path (Split-Path $dst -Parent) | Out-Null
    Move-Item -LiteralPath $src -Destination $dst -Force
    $post = (Get-FileHash -LiteralPath $dst -Algorithm SHA256).Hash.ToLower().Substring(0,16)
    if ($pre -ne $post) { "✘ 差异 $(Split-Path $src -Leaf)"; $script:fail++ }
    else { "✔ $(Split-Path $src -Leaf)  ->  $dst"; $script:moved++ }
  }
}

Write-Host '--- 1a common 七类 → 10-文档\common\（编号同名） ---'
foreach ($c in '00-索引与总纲','10-方案与设计','20-清单与表','30-检查与审查','40-记录与台账','50-进展与交接') {
  Move-Verified "$root\软件包\文档\common\$c" "$root\10-文档\common\$c"
}
Write-Host '--- 1b 文档七类顶层件 → 10-文档\{01-速览,02-现状,04-待办,05-技术手册,06-修改日志}（只搬件、留夹壳待清） ---'
$m = @{
  '01-速览'      = '01-速览'
  '02-现状'      = '02-现状'
  '03-项目'      = '03-项目'
  '04-待办'      = '04-待办'
  '05-技术手册'  = '05-技术手册'
  '06-修改日志'  = '06-修改日志'
}
foreach ($k in $m.Keys) {
  $s = "$root\软件包\文档\$k"
  if (Test-Path -LiteralPath $s) {
    Get-ChildItem -File -LiteralPath $s | ForEach-Object {
      Move-Verified $_.FullName "$root\10-文档\$($m[$k])\$($_.Name)"
    }
  }
}
Write-Host '--- 1c QQ 12 档＋2 索引 → 10-文档\QQ\ ---'
Get-ChildItem -File -LiteralPath "$root\软件包\QQ\文档\QQ项目" | ForEach-Object {
  Move-Verified $_.FullName "$root\10-文档\QQ\$($_.Name)"
}
Move-Verified "$root\软件包\QQ\文档\QQ项目\00-索引与总纲" "$root\10-文档\QQ\00-索引与总纲"
Move-Verified "$root\软件包\QQ\文档\QQ项目\90-归档" "$root\10-文档\QQ\90-归档"
Write-Host '--- 1d B站 七类＋tv/intl → 10-文档\B站\ ---'
Get-ChildItem -LiteralPath "$root\软件包\哔哩哔哩国际\文档\B站" -Force | ForEach-Object {
  Move-Verified $_.FullName "$root\10-文档\B站\$($_.Name)"
}

Write-Host ''
Write-Host ("移1 合计 {0} 件；失败 {1}" -f $moved, $fail)
