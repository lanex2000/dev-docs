echo ===POWER===
dumpsys power
echo ===ALARM===
dumpsys alarm | grep -Ei 'mobileqq|danmaku|bilibili|qauxv|autodaily|tsbattery' | head -120
echo ===JOBS===
dumpsys jobscheduler | grep -B2 -A8 -Ei 'com.tencent.mobileqq|tv.danmaku.bili|com.bilibili.app.in' | head -160
echo ===SVC===
dumpsys activity services | grep -Ei 'com.tencent.mobileqq|tv.danmaku.bili|com.bilibili.app.in' | head -140