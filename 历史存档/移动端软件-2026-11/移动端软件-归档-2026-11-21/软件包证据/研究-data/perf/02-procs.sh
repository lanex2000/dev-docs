echo ===PS===
ps -A | grep -Ei 'mobileqq|danmaku|bilibili|heytap|mcs|push|shizuku' | head -120
echo ===STATUS===
pids=$(ps -A | grep -E 'com.tencent.mobileqq|tv.danmaku.bili|com.bilibili.app.in' | awk '{print $2}')
echo "pids=$pids"
for p in $pids; do
  n=$(cat /proc/$p/comm 2>/dev/null)
  t=$(grep -m1 Threads /proc/$p/status 2>/dev/null)
  m=$(grep -m1 VmRSS /proc/$p/status 2>/dev/null)
  echo "pid=$p [$n] $t | $m"
done
echo ===TNAME===
for p in $pids; do
  echo "-- pid=$p"
  (for t in /proc/$p/task/*; do cat $t/comm 2>/dev/null; done) | sort | uniq -c | sort -rn | head -25
done
echo ===MAPS===
for p in $pids; do
  echo "-- pid=$p"
  grep '.so' /proc/$p/maps 2>/dev/null | awk '{print $6}' | sort -u | grep -Ei 'qa|xa|dexkit|tsbattery|biliroaming|lspatch|xposed|dobby|shadowhook' | head -30
done