# fix_titles.ps1
# 用法：在 PowerShell 中运行，输入文件夹路径

param(
    [string]$FolderPath = (Read-Host -Prompt "请输入街区文档所在文件夹路径")
)

if (-not (Test-Path $FolderPath)) {
    Write-Host "文件夹不存在！" -ForegroundColor Red
    exit
}

# 创建备份文件夹
$backupFolder = Join-Path $FolderPath "_backup"
if (-not (Test-Path $backupFolder)) {
    New-Item -ItemType Directory -Path $backupFolder | Out-Null
}

# 处理文件函数
function Update-File {
    param([string]$FilePath)

    $content = Get-Content -Path $FilePath -Raw -Encoding UTF8
    $original = $content
    $filename = Split-Path $FilePath -Leaf

    Write-Host "处理: $filename" -ForegroundColor Cyan

    # 1. 漫展一日：二级标题中的无空格 · 替换为有空格 · （仅限行首 ## ）
    if ($filename -like "*漫展一日*") {
        $content = $content -replace '(?m)^(## [^·]*?)·([^·]*?)$', '$1 · $2'
        Write-Host "  - 已修正漫展一日标题间隔号空格" -ForegroundColor Green
    }

    # 2. 故事集：身材梗三则 -> 身材梗 · 三则
    if ($filename -like "*故事集*") {
        $content = $content -replace '(?m)^(### )身材梗三则$', '${1}身材梗 · 三则'
        Write-Host "  - 已修改身材梗标题" -ForegroundColor Green

        # 将加粗子标题（单独成行的 **xxx**）转换为 #### xxx（仅限特定上下文，简单处理）
        $pattern = '(?m)^(\*\*[^*]+\*\*)\s*$'
        $content = $content -replace $pattern, '#### $1'
        Write-Host "  - 已将加粗子标题转换为四级标题" -ForegroundColor Green

        # 删除三级标题中的括号说明（如（合并设定））
        $content = $content -replace '(?m)^(### .+?)（[^）]+）$', '$1'
        Write-Host "  - 已删除三级标题中的括号说明" -ForegroundColor Green
    }

    # 3. 挽留与演绎记录：地标篇去掉书名号，改为间隔号
    if ($filename -like "*挽留*") {
        $content = $content -replace '(?m)^(### .+?)《([^》]+)》$', '$1· $2'
        Write-Host "  - 已修正地标篇标题中的书名号" -ForegroundColor Green
    }

    # 如果内容有变化，则备份并写入
    if ($content -ne $original) {
        $backupPath = Join-Path $backupFolder $filename
        Copy-Item -Path $FilePath -Destination $backupPath -Force
        Set-Content -Path $FilePath -Value $content -Encoding UTF8
        Write-Host "  ✓ 已更新并备份到 _backup" -ForegroundColor Green
    } else {
        Write-Host "  - 无需修改" -ForegroundColor Gray
    }
}

# 遍历所有 .md 文件
Get-ChildItem -Path $FolderPath -Filter "*.md" -File | ForEach-Object {
    Update-File -FilePath $_.FullName
}

Write-Host "`n所有文件处理完成！" -ForegroundColor Yellow