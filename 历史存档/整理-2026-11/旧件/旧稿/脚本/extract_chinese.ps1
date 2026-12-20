# 提取正文时保留分类信息
Get-ChildItem -Filter "*.html" | ForEach-Object {
    $content = Get-Content $_.FullName -Raw -Encoding UTF8
    # 提取分类标签 (wgCategories)
    $categoriesMatch = [regex]::Match($content, '"wgCategories":\[(.*?)\]')
    if ($categoriesMatch.Success) {
        $categoriesRaw = $categoriesMatch.Groups[1].Value
        $categoriesList = $categoriesRaw -split ',' | ForEach-Object { 
            $_.Trim() -replace '"', '' 
        }
        $categoryLine = "【分类】" + ($categoriesList -join " · ")
    } else {
        $categoryLine = ""
    }
    # 移除script/style标签
    $cleanContent = $content -replace '<script[^>]*>.*?</script>' -replace '<style[^>]*>.*?</style>', ''
    # 移除HTML标签
    $text = $cleanContent -replace '<[^>]+>', ' ' -replace '\s+', ' '
    # 提取中文段落
    $paragraphs = [regex]::Matches($text, '[^。！？]*[。！？]') | 
        Where-Object { 
            $_.Value.Length -gt 15 -and 
            $_.Value -match '[\u4e00-\u9fff]' -and
            $_.Value -notmatch '^[{}\[\]]'
        }
    if ($paragraphs) {
        $result = @()
        if ($categoryLine) { 
            $result += $categoryLine
            $result += ""
        }
        $result += $paragraphs.Value
        $result -join "`n`n" | Out-File "$($_.BaseName)_正文.txt" -Encoding UTF8
        Write-Host "✓ $($_.Name) - 提取 $($paragraphs.Count) 段 + 分类信息" -ForegroundColor Green
    }
}