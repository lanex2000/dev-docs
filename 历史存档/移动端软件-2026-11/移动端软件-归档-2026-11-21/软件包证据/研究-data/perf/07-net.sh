echo ===BUCKETS===
for p in com.tencent.mobileqq tv.danmaku.bili com.bilibili.app.in io.github.qauxv me.teble.xposed.autodaily com.fankes.tsbattery; do
  echo -n "$p = "; cmd activity get-standby-bucket $p 2>&1
done
echo ===WL===
dumpsys deviceidle whitelist | grep -Ei 'mobileqq|danmaku|bilibili|qauxv|autodaily|tsbattery|mcs' 2>&1
echo ===IDLE===
dumpsys deviceidle | grep -E 'mState=|mLightState=|mInactiveTimeout|mNextIdleDelay|mLightEnabled|mDeepEnabled' 2>&1
echo ===NETSTATS===
dumpsys netstats detail | grep -E 'uid=(10361|10026|10049)[^0-9]' | head -130