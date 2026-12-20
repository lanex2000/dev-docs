#!/usr/bin/env bash
# logs-retention.sh —— AB 日志保留策略（2026-10-29 · task-18 / D-05）
#
# 用法：
#   ./logs-retention.sh                # 默认 dry-run：只列「将删什么」，不动一个字节
#   ./logs-retention.sh --apply        # 真删（需大人批；批之前别加这个参数）
#   ./logs-retention.sh --keep-days 7 --max-total-mb 500
#
# 策略（四条，按顺序判）：
#   P1 astrbot_debug.<时间戳>.log 轮转件：mtime 超过 KEEP_DAYS(7) 天 → 删
#   P2 全部 astrbot_debug* 总量超过 MAX_TOTAL_MB(500) → 从最旧删到不超（保留当前在写的 astrbot_debug.log）
#   P3 其它 *.old（后端 stdout/stderr 轮转件）超过 KEEP_DAYS 天 → 删
#   P4 data/logs/plugins/*.log 超过 14 天 → 删（pluginlog.py 自带 14 天/20MB 清理，这里只做兜底）
#
# 判据：dry-run 打印「将删 N 个 / 省 X MB」；--apply 之后再 dry-run 一次应显示 0 个。
# 口径：只看 mtime，不解析日志内容；在写的文件（astrbot_debug.log 本体）永不删。

set -u
ROOT=${AB_ROOT:-/c/Users/LANE/.astrbot}
LOGDIR=${AB_LOGDIR:-$ROOT/data/logs}
PLUGDIR=$LOGDIR/plugins
BACKLOG=${AB_BACKLOG:-/d/AstrBot}
KEEP_DAYS=7
MAX_TOTAL_MB=500
APPLY=0

while [ $# -gt 0 ]; do
  case "$1" in
    --apply) APPLY=1; shift ;;
    --keep-days) KEEP_DAYS=$2; shift 2 ;;
    --max-total-mb) MAX_TOTAL_MB=$2; shift 2 ;;
    -h|--help) sed -n '2,20p' "$0"; exit 0 ;;
    *) echo "未知参数：$1（--apply/--keep-days/--max-total-mb）"; exit 2 ;;
  esac
done

sz() { stat -c %s "$1" 2>/dev/null || echo 0; }
mb() { awk -v b="$1" 'BEGIN{printf "%.1f", b/1048576}'; }
age_days() { echo $(( ( $(date +%s) - $(stat -c %Y "$1") ) / 86400 )); }

DEL_LIST=$(mktemp)
del() { echo "$1" >> "$DEL_LIST"; }

echo "[target]  $LOGDIR（插件日志 $PLUGDIR）｜后端轮转件 $BACKLOG"
echo "[policy]  keep-days=$KEEP_DAYS | max-total=${MAX_TOTAL_MB}MB | mode=$([ "$APPLY" = 1 ] && echo APPLY || echo DRY-RUN)"

# P1 过期的 astrbot_debug 轮转件
if [ -d "$LOGDIR" ]; then
  for f in "$LOGDIR"/astrbot_debug.*.log; do
    [ -f "$f" ] || continue
    d=$(age_days "$f"); s=$(sz "$f")
    if [ "$d" -ge "$KEEP_DAYS" ]; then
      printf '  [P1 过期 %sd] %-52s %8s MB\n' "$d" "$(basename "$f")" "$(mb "$s")"; del "$f"
    fi
  done
fi

# P2 总量封顶：从最旧删到不超
if [ -d "$LOGDIR" ]; then
  TOTAL=0
  for f in "$LOGDIR"/astrbot_debug*; do [ -f "$f" ] && TOTAL=$((TOTAL + $(sz "$f"))); done
  CAP=$((MAX_TOTAL_MB * 1048576))
  if [ "$TOTAL" -gt "$CAP" ]; then
    echo "  [P2 总量 $(mb "$TOTAL") MB > ${MAX_TOTAL_MB}MB，按最旧先删]"
    for f in $(ls -1tr "$LOGDIR"/astrbot_debug.*.log 2>/dev/null); do
      [ "$TOTAL" -le "$CAP" ] && break
      grep -qxF "$f" "$DEL_LIST" && continue
      s=$(sz "$f"); printf '  [P2 超量 %sd] %-52s %8s MB\n' "$(age_days "$f")" "$(basename "$f")" "$(mb "$s")"; del "$f"; TOTAL=$((TOTAL - s))
    done
  fi
fi

# P3 其它 .old 轮转件
for d in "$BACKLOG" "$ROOT/logs" "$ROOT/data"; do
  [ -d "$d" ] || continue
  for f in "$d"/*.old; do
    [ -f "$f" ] || continue
    a=$(age_days "$f"); s=$(sz "$f")
    if [ "$a" -ge "$KEEP_DAYS" ]; then
      printf '  [P3 过期 %sd] %-52s %8s MB\n' "$a" "$f" "$(mb "$s")"; del "$f"
    fi
  done
done

# P4 插件日志兜底（14 天）
if [ -d "$PLUGDIR" ]; then
  for f in "$PLUGDIR"/*.log "$PLUGDIR"/*.log.1; do
    [ -f "$f" ] || continue
    a=$(age_days "$f"); s=$(sz "$f")
    if [ "$a" -ge 14 ]; then
      printf '  [P4 过期 %sd] %-52s %8s MB\n' "$a" "$(basename "$f")" "$(mb "$s")"; del "$f"
    fi
  done
fi

N=$(wc -l < "$DEL_LIST" | tr -d ' ')
BYTES=0
while read -r f; do [ -n "$f" ] && BYTES=$((BYTES + $(sz "$f"))); done < "$DEL_LIST"
echo ""
echo "[summary] 将删 $N 个 / 省 $(mb "$BYTES") MB"

if [ "$APPLY" = "1" ]; then
  while read -r f; do [ -n "$f" ] && rm -f "$f" && echo "  [deleted] $f"; done < "$DEL_LIST"
  echo "[applied] 已删 $N 个"
else
  echo "[dry-run] 一个字节没动；确认后加 --apply（需大人批）"
fi
rm -f "$DEL_LIST"
