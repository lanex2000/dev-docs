echo ===SAMPLE1===
date; ps -A | grep -E 'com.tencent.mobileqq'
sleep 12
echo ===SAMPLE2===
date; ps -A | grep -E 'com.tencent.mobileqq'
echo ===EVENTS===
logcat -b events -d -t 400 2>/dev/null | grep -Ei 'mobileqq|danmaku|bilibili' | tail -80
echo ===MAIN===
logcat -b main -d -t 800 2>/dev/null | grep -Ei 'lspatch|qaux|tsbattery|autodaily|xauto|QAuxiliary' | tail -80
echo ===ACT-PROC===
dumpsys activity processes | grep -Ei 'mobileqq|danmaku|bilibili|frozen' | head -100
echo ===COMM-FULL===
for p in 31552 30785 16930 25943; do
  echo "-- pid=$p"
  for t in /proc/$p/task/*/comm; do cat $t 2>/dev/null; done | sort | uniq -c | sort -rn
done