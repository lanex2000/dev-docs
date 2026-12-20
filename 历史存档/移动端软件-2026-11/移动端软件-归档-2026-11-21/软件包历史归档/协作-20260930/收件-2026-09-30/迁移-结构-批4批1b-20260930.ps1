# 迁移-结构-批4批1b-20260930.ps1 — 产物区（批4）＋ 文档区（批1b）＋残留
# 口径：移不删｜同盘 Move｜禁 -Force｜旧位留指针件｜逐条落留痕 TSV
$ErrorActionPreference = 'Continue'
$base = 'E:\移动端软件工作区'; $wk = Join-Path $base '_work'
$log  = Join-Path $base '_work\_协作\女仆Agent团\2026-09\30\留痕-迁移-批4批1b-20260930.tsv'
$rows = @("旧路径`t新路径`t类型`t件数`t字节")
function EnsureDir([string]$p) { if (-not (Test-Path $p)) { New-Item -ItemType Directory -Force -Path $p | Out-Null } }
function MoveOne([string]$src, [string]$dst, [string]$kind) {
  if (-not (Test-Path $src)) { $script:rows += ("{0}`t{1}`t{2}`t0`t0" -f $src,$dst,'MISSING'); return }
  EnsureDir (Split-Path $dst -Parent)
  $files = Get-ChildItem $src -Recurse -File -Force -ErrorAction SilentlyContinue
  $cnt = $files.Count; $bytes = [int64](($files | Measure-Object Length -Sum).Sum)
  Move-Item $src $dst -Force:$false -ErrorAction Continue
  $script:rows += ("{0}`t{1}`t{2}`t{3}`t{4}" -f $src,$dst,$kind,$cnt,$bytes)
}
# ── 批4 产物区（out\ 逐顶层映射） ──────────────
$qq = "$base\软件包\QQ\工作\产物"; $bl = "$base\软件包\哔哩哔哩国际\工作\产物"; $tv = "$base\软件包\TV\工作\产物"
$map = @{
  'B类适配'=$qq; 'qq-anchor'=$qq; 'QAux定向抓取'=$qq; 'QAux功能异常'=$qq; 'QAux全量'=$qq; 'QAux异常重扫'=$qq
  'Q2模块瘦身'=$qq; 'O1-dex-reclaim'=$qq; 'spoof'=$qq; '点9最小试验'=$qq; '工8'=$qq; '工20'=$qq; 'B互检-20260926'=$qq
  '_device'=$qq; 'jadx-integrations'=$qq; 'jadx-ks'=$qq; 'jadx-neb'=$qq; 'jadx-nf'=$qq; 'jadx-patches1233'=$qq
  'jadx-qaux2905'=$qq; 'jadx-structd'=$qq; 'jadx-vercheck'=$qq; 'notif-fix'=$qq
  'bili-anim'=$bl; 'bili-p4'=$bl; 'bili-res'=$bl
  '工1-zipalign-final-20260926.txt'=$qq; '观察-260926-1.png'=$qq; '观察-260926-2.png'=$qq; '观察-260926-3.png'=$qq; '收口验收-20260926-2.txt'=$qq
  'bili-intl-signed.apk'=$bl; 'bili-intl-signed.apk.idsig'=$bl; 'bili-intl-trimmed-signed.apk'=$bl; 'bili-intl-trimmed-signed.apk.idsig'=$bl
  'bili-tv-signed.apk'=$tv; 'bili-tv-signed.apk.idsig'=$tv; 'bili-tv-trimmed-signed.apk'=$tv; 'bili-tv-trimmed-signed.apk.idsig'=$tv
}
foreach ($k in $map.Keys) { MoveOne (Join-Path "$wk\out" $k) (Join-Path $map[$k] $k) '批4-out' }
# bili\ → 哔哩哔哩国际\工作\
MoveOne "$wk\bili" "$base\软件包\哔哩哔哩国际\工作\bili" '批4-bili'
# ── 批1b 文档区 ────────────────────────────────
MoveOne "$wk\QQ项目" "$base\软件包\QQ\文档\QQ项目" '批1b-QQ项目'
MoveOne "$wk\B站"   "$base\软件包\哔哩哔哩国际\文档\B站" '批1b-B站'
MoveOne "$wk\研究\data" "$base\软件包\证据\研究-data" '批1b-研究data'
$md = Get-ChildItem "$wk\研究" -Recurse -File -Force -ErrorAction SilentlyContinue
$n=0
foreach ($f in $md) {
  $rel = $f.FullName.Substring("$wk\研究".Length).TrimStart('\')
  $tgt = Join-Path "$base\软件包\文档\03-项目\研究" (Split-Path $rel -Parent)
  if ($tgt -eq "$base\软件包\文档\03-项目\研究\") { $tgt = "$base\软件包\文档\03-项目\研究" }
  EnsureDir $tgt
  if (-not (Test-Path (Join-Path $tgt $f.Name))) { Move-Item $f.FullName $tgt -Force:$false -ErrorAction Continue; $n++ }
}
$rows += ("{0}`t{1}`t{2}`t{3}`t{4}" -f "$wk\研究(md)", "$base\软件包\文档\03-项目\研究", '批1b-研究md', $n, 0)
# _协作（除 女仆Agent团／外部AI-收件）
if (Test-Path "$wk\_协作") {
  $m=0
  Get-ChildItem "$wk\_协作" -Force -ErrorAction SilentlyContinue | Where-Object { $_.Name -notin @('女仆Agent团','外部AI-收件') } | ForEach-Object {
    MoveOne $_.FullName (Join-Path "$base\软件包\文档\03-项目\_协作" $_.Name) '批1b-_协作'; $m++
  }
}
# ── 残留 ───────────────────────────────────────
MoveOne "$wk\qq\qq-original-cert.der" "$base\软件包\处理\基线\qq-original-cert.der" '残-证书'
if (Test-Path "$wk\tools") { Get-ChildItem "$wk\tools" -Force -EA SilentlyContinue | ForEach-Object { MoveOne $_.FullName (Join-Path "$base\开发工具\源码" $_.Name) '残-tools' } }
$rows | Set-Content $log -Encoding utf8
"批4/批1b/残留 完成；留痕 $log（$($rows.Count-1) 条）"
