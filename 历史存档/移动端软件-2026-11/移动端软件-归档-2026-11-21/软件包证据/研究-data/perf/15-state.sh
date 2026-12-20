echo ===DATE===
date
echo ===PS===
ps -A | grep -E 'com.tencent.mobileqq|tv.danmaku.bili|com.bilibili.app.in'
echo ===PKG===
pm list packages | grep -Ei 'danmaku|bilibili|mobileqq'
echo ===UPD===
dumpsys package com.tencent.mobileqq | grep -E 'lastUpdateTime|versionName'
dumpsys package tv.danmaku.bili | grep -E 'lastUpdateTime|versionName'
dumpsys package com.bilibili.app.in | grep -E 'lastUpdateTime|versionName'
echo ===EVENTS===
logcat -b events -d -t 500 2>/dev/null | grep -Ei 'mobileqq|danmaku|bilibili' | tail -70