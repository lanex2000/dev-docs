echo ===CPUINFO===
dumpsys cpuinfo | head -45
echo ===NET-BILI===
dumpsys netstats detail | grep -A3 -E 'uid=(10026|10049)[^0-9]' | head -90
echo ===PS-FINAL===
date
ps -A | grep -E 'com.tencent.mobileqq|tv.danmaku.bili|com.bilibili.app.in'
echo ===THREAD-KEY===
for p in $(ps -A | grep -E 'com.tencent.mobileqq' | awk '{print $2}'); do
  echo "-- $p"
  for t in /proc/$p/task/*/comm; do cat $t 2>/dev/null; done | sort | uniq -c | sort -rn | grep -Ei 'core|hook|qa|xad|shizuku|tsb|dex|auto|guard|keep|alive|lsp' | head -20
done