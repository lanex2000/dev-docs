echo ===PATHS===
pm path com.tencent.mobileqq
pm path tv.danmaku.bili
pm path com.bilibili.app.in
echo ===FSIZE===
for pkg in com.tencent.mobileqq tv.danmaku.bili com.bilibili.app.in; do
  ap=$(pm path $pkg | head -1 | sed 's/package://')
  ls -l "$ap" 2>&1
done
echo ===DISK===
dumpsys diskstats | grep -Ei 'mobileqq|danmaku|bilibili|qauxv|autodaily|tsbattery' | head -100