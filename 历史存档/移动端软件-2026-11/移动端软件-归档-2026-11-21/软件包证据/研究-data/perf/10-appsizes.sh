echo ===APPSIZES===
dumpsys diskstats | grep -E '^(com\.tencent\.mobileqq|tv\.danmaku\.bili|com\.bilibili\.app\.in|com\.absinthe\.libchecker|moe\.shizuku\.privileged\.api):' 
echo ===APPSIZES-HEADER===
dumpsys diskstats | grep -n 'App Sizes' | head -5
echo ===APPSIZES-CTX===
dumpsys diskstats | sed -n '/App Sizes/,/^$/p' | head -40