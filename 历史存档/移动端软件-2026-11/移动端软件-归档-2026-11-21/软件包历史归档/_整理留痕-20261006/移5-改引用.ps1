# 移5-改引用.ps1 · 10-06 三轮整理：导航面路径订正（软件包\ → 新五格）
$ErrorActionPreference = 'Continue'
$root = 'E:\移动端软件工作区'

$targets = @(
 '00-速览\README-文档索引.md',
 '00-速览\说明-根目录与顶层件.md',
 '00-速览\00-纪律-命名规则.md',
 '00-速览\00-纪律-术语表.md',
 '00-速览\00-纪律-口径纪律.md',
 '10-文档\01-速览\账-00-索引-速览.md',
 '10-文档\02-现状\账-00-索引-现状.md',
 '10-文档\02-现状\账-两线-逐项检查-20261006.md',
 '10-文档\04-待办\账-00-索引-待办.md',
 '10-文档\04-待办\账-待办总表-20261006.md',
 '10-文档\05-技术手册\账-00-索引-技术手册.md',
 '10-文档\03-项目\_协作\账-00-索引.md',
 '10-文档\03-项目\_协作\_共哨.md',
 '10-文档\common\40-记录与台账\账-改动台账-20261006.md',
 '10-文档\common\40-记录与台账\账-关键资产台账-20260928.md',
 '10-文档\common\50-进展与交接\账-两线-交接卡-20260928.md',
 '10-文档\common\50-进展与交接\账-两线-阻塞台账-20260928.md',
 '10-文档\QQ\00-索引与总纲\QQ项目-文档总索引-20260929.md',
 '10-文档\QQ\12-索引与地图.md',
 '20-工作台\工具\复跑卡-总表-20260930.md',
 '20-工作台\证据\证-原包核对-20261006.md',
 '20-工作台\证据\研究-data\evidence-manifest.txt'
)

# 长串在前（防前缀吞噬）
$rules = @(
  @{ f='软件包\处理\上游与源码';        t='30-依赖\上游与源码' },
  @{ f='软件包\处理\打壳与重打包';      t='20-工作台\基线\打壳工具链' },
  @{ f='软件包\处理\基线';              t='20-工作台\基线' },
  @{ f='软件包\QQ\文档\QQ项目';         t='10-文档\QQ' },
  @{ f='软件包\哔哩哔哩国际\文档\B站';  t='10-文档\B站' },
  @{ f='软件包\文档\common';            t='10-文档\common' },
  @{ f='软件包\文档';                   t='10-文档' },
  @{ f='软件包\QQ\工作';                t='20-工作台\QQ\工作' },
  @{ f='软件包\QQ';                     t='20-工作台\QQ' },
  @{ f='软件包\哔哩哔哩国际\工作';      t='20-工作台\哔哩哔哩国际\工作' },
  @{ f='软件包\哔哩哔哩国际';           t='20-工作台\哔哩哔哩国际' },
  @{ f='软件包\证据';                   t='20-工作台\证据' },
  @{ f='软件包\暂存';                   t='20-工作台\暂存' },
  @{ f='软件包\工具';                   t='20-工作台\工具' },
  @{ f='_work\签名';                    t='20-工作台\签名' },
  @{ f='_work\_回退锚-整理-20261006';   t='90-归档\_整理留痕-20261006' }
)

$log = @()
foreach ($t in $targets) {
  $p = Join-Path $root $t
  if (-not (Test-Path -LiteralPath $p)) { $log += "SKIP 缺  $t"; continue }
  $raw = Get-Content -LiteralPath $p -Raw -Encoding UTF8
  $orig = $raw; $hits = 0
  foreach ($r in $rules) {
    $c = ([regex]::Matches($raw, [regex]::Escape($r.f))).Count
    if ($c -gt 0) { $raw = $raw.Replace($r.f, $r.t); $hits += $c }
  }
  if ($raw -ne $orig) {
    $b = (Get-FileHash -LiteralPath $p -Algorithm SHA256).Hash.ToLower().Substring(0,16)
    Set-Content -LiteralPath $p -Value $raw -Encoding UTF8 -NoNewline
    $a = (Get-FileHash -LiteralPath $p -Algorithm SHA256).Hash.ToLower().Substring(0,16)
    $log += ("OK   {0,-46} {1,3} 处  {2} -> {3}" -f (Split-Path $t -Leaf), $hits, $b, $a)
  } else { $log += ("--   {0,-46} 无需替换" -f (Split-Path $t -Leaf)) }
}
$log
$log | Set-Content -LiteralPath "$root\90-归档\_整理留痕-20261006\移5-引用订正-日志.tsv" -Encoding UTF8
