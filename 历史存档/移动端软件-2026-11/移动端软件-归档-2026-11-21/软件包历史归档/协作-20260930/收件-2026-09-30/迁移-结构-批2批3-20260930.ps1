# 迁移-结构-20260930.ps1 — 工作区结构重整（批2 处理区＋批3 三独立件）
# 口径：移不删｜同盘 Move（E: 内）｜禁 -Force｜旧位留指针件｜逐件落留痕 TSV
$ErrorActionPreference = 'Continue'
$base = 'E:\移动端软件工作区'
$wk   = Join-Path $base '_work'
$log  = Join-Path $base '_work\_协作\女仆Agent团\2026-09\30\留痕-迁移-批2批3-20260930.tsv'
$rows = @("旧路径`t新路径`t类型`t件数`t字节")

function EnsureDir([string]$p) { if (-not (Test-Path $p)) { New-Item -ItemType Directory -Force -Path $p | Out-Null } }

function MoveAll([string]$src, [string]$dst, [string]$kind) {
  if (-not (Test-Path $src)) { $script:rows += ("{0}`t{1}`t{2}`t0`t0" -f $src, $dst, 'MISSING'); return }
  EnsureDir $dst
  $files = Get-ChildItem $src -Recurse -File -Force -ErrorAction SilentlyContinue
  $cnt = $files.Count; $bytes = ($files | Measure-Object Length -Sum).Sum
  Get-ChildItem $src -Force -ErrorAction SilentlyContinue | ForEach-Object { Move-Item $_.FullName $dst -Force:$false -ErrorAction Continue }
  $script:rows += ("{0}`t{1}`t{2}`t{3}`t{4}" -f $src, $dst, $kind, $cnt, [int64]$bytes)
  # 旧位留指针件
  $ptr = Join-Path (Split-Path $src -Parent) ("_已迁移-{0}.md" -f (Split-Path $src -Leaf))
  Set-Content -Path $ptr -Value ("# 已迁移（{0}）`n`n- 原位置：{1}`n- 新位置：{2}`n- 件数：{3}｜字节：{4}`n- 口径：移不删；本件＝指针件" -f $kind, $src, $dst, $cnt, [int64]$bytes) -Encoding utf8
}

# ── 批2 处理区 ────────────────────────────────
MoveAll "$wk\official"  "$base\软件包\处理\基线"          '批2-official'
MoveAll "$wk\qq\lspatch" "$base\软件包\处理\打壳与重打包"  '批2-lspatch'
MoveAll "$wk\upstream"  "$base\软件包\处理\上游与源码\upstream" '批2-upstream'
MoveAll "$wk\src"       "$base\软件包\处理\上游与源码\src"      '批2-src'
MoveAll "$wk\device"    "$base\软件包\证据\device"        '批2-device'

# ── 批3 工具／证据／暂存 ──────────────────────
MoveAll "$wk\_tmp-片5" "$base\软件包\暂存\_tmp-片5" '批3-暂存'
MoveAll "$wk\_tmp-b2"  "$base\软件包\暂存\_tmp-b2"  '批3-暂存'
MoveAll "$wk\_tmp-b5"  "$base\软件包\暂存\_tmp-b5"  '批3-暂存'

# tools\ → 开发工具\（按扩展名分流）
if (Test-Path "$wk\tools") {
  $tp = Get-ChildItem "$wk\tools" -Recurse -File -Force -ErrorAction SilentlyContinue
  $n1=0;$b1=0;$n2=0;$b2=0
  foreach ($f in $tp) {
    $tgt = if ($f.Extension -in '.ps1','.cmd','.bat') { "$base\开发工具\脚本" } elseif ($f.Extension -in '.java','.class','.jar','.py','.ts','.mjs') { "$base\开发工具\源码" } else { "$base\开发工具\源码" }
    EnsureDir $tgt
    if (-not (Test-Path (Join-Path $tgt $f.Name))) { Move-Item $f.FullName $tgt -Force:$false -ErrorAction Continue; $n1++; $b1+=$f.Length } else { $n2++; $b2+=$f.Length }
  }
  $rows += ("{0}`t{1}`t{2}`t{3}`t{4}" -f "$wk\tools", "$base\开发工具\", '批3-tools', $n1, [int64]$b1)
  $rows += ("{0}`t{1}`t{2}`t{3}`t{4}" -f "$wk\tools", "$base\开发工具\（同名跳过）", '批3-tools-skip', $n2, [int64]$b2)
  Set-Content -Path "$wk\_已迁移-tools.md" -Value ("# 已迁移（批3-tools）`n`n- 原位置：$wk\tools`n- 新位置：$base\开发工具\{脚本,源码}`n- 动作：$n1 件已移／$n2 件同名跳过`n- 口径：移不删") -Encoding utf8
}

# 工具\ → 拆（证据／记录 md／设备 shell）
if (Test-Path "$wk\工具") {
  $g = Get-ChildItem "$wk\工具" -Recurse -File -Force -ErrorAction SilentlyContinue
  $c334=0;$c335=0;$c336=0
  foreach ($f in $g) {
    $rel = $f.FullName.Substring("$wk\工具".Length).TrimStart('\')
    if ($rel -match 'rish-手机shell') { $tgt = "$base\开发工具\设备shell" }
    elseif ($f.Extension -eq '.md')   { $tgt = "$base\软件包\文档\06-修改日志" }
    else                              { $tgt = "$base\软件包\证据\工具面-$($f.Directory.Name)" }
    EnsureDir $tgt
    if (-not (Test-Path (Join-Path $tgt $f.Name))) { Move-Item $f.FullName $tgt -Force:$false -ErrorAction Continue; $c334++ } else { $c335++ }
  }
  $rows += ("{0}`t{1}`t{2}`t{3}`t{4}" -f "$wk\工具", "$base\开发工具\设备shell｜$base\软件包\文档\06-修改日志｜$base\软件包\证据", '批3-工具拆', $c334, 0)
  Set-Content -Path "$wk\_已迁移-工具.md" -Value ("# 已迁移（批3-工具拆）`n`n- 源：$wk\工具`n- 分流：设备shell→开发工具\设备shell｜.md→软件包\文档\06-修改日志｜其余→软件包\证据`n- 已移 $c334 件／同名跳过 $c335 件") -Encoding utf8
}

$rows | Set-Content $log -Encoding utf8
"批2/批3 完成；留痕 $log（$($rows.Count-1) 行）"
