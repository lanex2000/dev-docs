# 整理-改引用.ps1 · 2026-10-06 · 导航面路径批量订正（逐件留改前/改后锚）
$ErrorActionPreference = 'Continue'
$root = 'E:\移动端软件工作区'
$log  = @()

# 目标：导航/索引面（不动历史件正文）
$targets = @(
 '00-速览\README-文档索引.md',
 '00-速览\说明-根目录与顶层件.md',
 '00-速览\00-纪律-命名规则.md',
 '00-速览\00-纪律-术语表.md',
 '软件包\文档\01-速览\账-00-索引-速览.md',
 '软件包\文档\02-现状\账-00-索引-现状.md',
 '软件包\文档\02-现状\账-两线-逐项检查-20261006.md',
 '软件包\文档\04-待办\账-00-索引-待办.md',
 '软件包\文档\04-待办\账-待办总表-20261006.md',
 '软件包\文档\05-技术手册\账-00-索引-技术手册.md',
 '软件包\文档\03-项目\_协作\账-00-索引.md',
 '软件包\文档\03-项目\_协作\_共哨.md',
 '软件包\文档\common\40-记录与台账\账-改动台账-20261006.md',
 '软件包\文档\common\40-记录与台账\账-关键资产台账-20260928.md',
 '软件包\文档\common\50-进展与交接\账-两线-交接卡-20260928.md',
 '软件包\文档\common\50-进展与交接\账-两线-阻塞台账-20260928.md',
 '软件包\工具\复跑卡-总表-20260930.md',
 '软件包\QQ\文档\QQ项目\00-索引与总纲\QQ项目-文档总索引-20260929.md',
 '软件包\QQ\文档\QQ项目\12-索引与地图.md',
 '软件包\证据\证-原包核对-20261006.md',
 '软件包\证据\研究-data\evidence-manifest.txt'
)

# 替换规则（顺序敏感：长串在前）
$rules = @(
  @{ from = '`_归档\';                                    to = '`90-归档\' },                       # 归档面改名
  @{ from = '\_归档\';                                    to = '\90-归档\' },                       # 全路径内
  @{ from = '`_work\_协作\';                              to = '`软件包\文档\03-项目\_协作\' },      # 协作面现位
  @{ from = 'E:\移动端软件工作区\_work\_协作\';            to = 'E:\移动端软件工作区\软件包\文档\03-项目\_协作\' },
  @{ from = '`90-归档\暂存-一次性中间物-20260930\';        to = '`软件包\暂存\' },                   # 暂存已搬回
  @{ from = 'E:\移动端软件工作区\90-归档\暂存-一次性中间物-20260930\'; to = 'E:\移动端软件工作区\软件包\暂存\' },
  @{ from = '`_work\_tmp\';                               to = '`软件包\暂存\' }                    # _tmp 已清空（守则注改口径）
)

foreach ($t in $targets) {
  $p = Join-Path $root $t
  if (-not (Test-Path -LiteralPath $p)) { $log += "SKIP 缺件  $t"; continue }
  $raw = Get-Content -LiteralPath $p -Raw -Encoding UTF8
  $orig = $raw
  $hits = 0
  foreach ($r in $rules) {
    $c = ([regex]::Matches($raw, [regex]::Escape($r.from))).Count
    if ($c -gt 0) { $raw = $raw.Replace($r.from, $r.to); $hits += $c }
  }
  if ($raw -ne $orig) {
    $before = (Get-FileHash -LiteralPath $p -Algorithm SHA256).Hash.ToLower().Substring(0,16)
    Set-Content -LiteralPath $p -Value $raw -Encoding UTF8 -NoNewline
    $after = (Get-FileHash -LiteralPath $p -Algorithm SHA256).Hash.ToLower().Substring(0,16)
    $log += ("OK   {0,-46} 替换 {1,3} 处  {2} -> {3}" -f (Split-Path $t -Leaf), $hits, $before, $after)
  } else {
    $log += ("--   {0,-46} 无需替换" -f (Split-Path $t -Leaf))
  }
}
$log
$log | Set-Content -LiteralPath (Join-Path $root '_work\_回退锚-整理-20261006\引用订正-日志.tsv') -Encoding UTF8
