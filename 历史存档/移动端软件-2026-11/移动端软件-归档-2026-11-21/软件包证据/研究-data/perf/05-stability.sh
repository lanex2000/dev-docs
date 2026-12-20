echo ===PS1===
ps -A | grep -E 'com.tencent.mobileqq|tv.danmaku.bili|com.bilibili.app.in'
echo ===STATUS===
for p in $(ps -A | grep -E 'com.tencent.mobileqq|tv.danmaku.bili|com.bilibili.app.in' | awk '{print $2}'); do
  echo "pid=$p comm=$(cat /proc/$p/comm 2>/dev/null)"; grep -E 'Threads|VmRSS' /proc/$p/status 2>/dev/null
done
echo ===MEMQQ2===
dumpsys meminfo com.tencent.mobileqq
echo ===MAPSTEST===
ls -l /proc/31552/maps 2>&1; head -2 /proc/31552/maps 2>&1
echo ===SYS-MEM===
cat /proc/meminfo | head -10
echo ===PS2===
ps -A | grep -E 'com.tencent.mobileqq|tv.danmaku.bili|com.bilibili.app.in'
echo ===CRASH===
logcat -d -b crash -t 60 2>&1 | tail -60