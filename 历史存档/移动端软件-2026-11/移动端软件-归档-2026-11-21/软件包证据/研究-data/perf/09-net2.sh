echo ===NET-UID-TEST===
dumpsys netstats --uid 10361 2>&1 | head -60
echo ===NET-IDENT-CTX===
dumpsys netstats detail | grep -A3 -E 'uid=10361[^0-9]' | head -100