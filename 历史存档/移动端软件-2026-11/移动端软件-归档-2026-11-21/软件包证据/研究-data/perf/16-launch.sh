echo ===LAUNCHES===
logcat -b events -d -t 3000 2>/dev/null | grep -E 'am_activity_launch_time|am_activity_fully_drawn' | tail -60
echo ===STATE===
date
ps -A | grep -E 'com.tencent.mobileqq|tv.danmaku.bili|com.bilibili.app.in'