echo ===MEM-SUB===
for p in com.tencent.mobileqq:MSF tv.danmaku.bili:pushservice com.bilibili.app.in:pushservice com.bilibili.app.in:ijkservice com.bilibili.app.in:download; do
  echo "-- $p"
  dumpsys meminfo "$p" 2>&1 | grep -E 'MEMINFO in pid|TOTAL PSS|TOTAL|App Summary' | head -6
done
echo ===PROC-STAT===
for p in $(ps -A | grep -E 'com.tencent.mobileqq|tv.danmaku.bili|com.bilibili.app.in' | awk '{print $2}'); do
  n=$(cat /proc/$p/comm 2>/dev/null)
  s=$(cat /proc/$p/stat 2>/dev/null | awk '{print "utime="$14" stime="$15" cutime="$16" cstime="$17}')
  echo "$n($p) $s"
done
echo ===PROC-IO===
for p in $(ps -A | grep -E 'com.tencent.mobileqq$|com.tencent.mobileqq:MSF|tv.danmaku.bili$|com.bilibili.app.in$' | awk '{print $2}'); do
  echo "-- $p $(cat /proc/$p/comm)"; cat /proc/$p/io 2>&1 | head -8
done
echo ===SHIZUKU===
ps -A | grep -Ei 'shizuku|rikka' 2>&1
pm list packages | grep -Ei 'shizuku' 2>&1
dumpsys activity services 2>&1 | grep -Ei 'shizuku' | head -20
echo ===DU===
du -sh /data/user/0/com.tencent.mobileqq 2>&1; du -sh /data/user/0/tv.danmaku.bili 2>&1; du -sh /data/user/0/com.bilibili.app.in 2>&1