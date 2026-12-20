# ===== 副本 · 历史（W2·2026-09-30 标注）=====
# 本件**非权威**：同名脚本**唯一权威版为** `E:\移动端软件工作区\开发工具\脚本\safe-move.ps1`。
# 保留原因：历史实现（Source/Destination/LogFile 参数形态），供追溯；**新调用一律用权威版**。
# 标注依据：W2 令「两份 safe-move 副本请以 开发工具\脚本\ 为唯一权威、另一份标『副本·历史』」（路径按实际在役更正·2026-09-30）。
# ==========================================
# safe-move.ps1 · 安全移动（女仆团结构迁移用）
# 规则（硬）：① 目标同名预检（存在即中止，**禁 -Force**）② 支持 -WhatIf 演练 ③ 每步留痕（源/目标/字节/sha16/时点）
# 用法：
#   pwsh -File safe-move.ps1 -Source <件或夹> -Destination <目标夹> -LogFile <留痕件> [-WhatIf]
# 说明：-WhatIf 走 PowerShell 标准 ShouldProcess（本脚本用 SupportsShouldProcess，演练时零动盘）。
[CmdletBinding(SupportsShouldProcess=$true)]
param(
  [Parameter(Mandatory)][string]$Source,
  [Parameter(Mandatory)][string]$Destination,
  [string]$LogFile = ''
)
$ErrorActionPreference='Stop'
function Get-Sha16([string]$p){ if((Get-Item -LiteralPath $p).PSIsContainer){ '' } else { (Get-FileHash -LiteralPath $p -Algorithm SHA256).Hash.Substring(0,16).ToLower() } }
function Log([string]$m){ if($LogFile){ $m | Out-File -FilePath $LogFile -Append -Encoding utf8 } }

if(-not (Test-Path -LiteralPath $Source)){ throw "源不存在：$Source" }
if(-not (Test-Path -LiteralPath $Destination)){ throw "目标夹不存在：$Destination" }

$src = Get-Item -LiteralPath $Source
$target = Join-Path $Destination $src.Name

# ① 目标同名预检（新规：禁静默覆盖）
if(Test-Path -LiteralPath $target){
  $msg = "同名预检失败（目标已存在·中止·未动）：$target"
  Log ("[{0:yyyy-MM-dd HH:mm:ss}] FAIL`t{1}" -f (Get-Date), $msg)
  throw $msg
}

$before = Get-Sha16 $src.FullName
$size = if($src.PSIsContainer){ (Get-ChildItem -LiteralPath $src.FullName -Recurse -File -Force | Measure-Object Length -Sum).Sum } else { $src.Length }
$n    = if($src.PSIsContainer){ @(Get-ChildItem -LiteralPath $src.FullName -Recurse -File -Force).Count } else { 1 }

# ② -WhatIf 演练：只报计划，不落盘
if($PSCmdlet.ShouldProcess($src.FullName, "Move-Item -> $target")){
  Move-Item -LiteralPath $src.FullName -Destination $target -ErrorAction Stop   # 注意：无 -Force
  $after = Get-Sha16 $target
  $ok = if($after -eq '' -or $after -eq $before){'OK'}else{'MISMATCH'}
  Log ("[{0:yyyy-MM-dd HH:mm:ss}] {1}`t{2}`t件={3}`t字节={4}`tsha16={5}`t-> {6}" -f (Get-Date), $ok, $src.Name, $n, $size, $before, $target)
  [pscustomobject]@{ Name=$src.Name; Files=$n; Bytes=$size; Sha16Before=$before; Sha16After=$after; Target=$target; Result=$ok }
} else {
  Log ("[{0:yyyy-MM-dd HH:mm:ss}] DRYRUN`t{1}`t件={2}`t字节={3}`t计划 -> {4}" -f (Get-Date), $src.Name, $n, $size, $target)
  [pscustomobject]@{ Name=$src.Name; Files=$n; Bytes=$size; Sha16Before=$before; Sha16After='(dry-run)'; Target=$target; Result='DRYRUN' }
}
