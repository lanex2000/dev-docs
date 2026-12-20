#!/usr/bin/env bash
# db-wal-backup.sh —— AB 侧 data_v4.db 的 WAL 安全快照（2026-10-29 · task-18 / D-02）
#
# 用法：
#   ./db-wal-backup.sh                 # 备份到 ~/.astrbot/data/_backup，保留最近 3 份
#   ./db-wal-backup.sh --keep 5        # 保留 5 份
#   ./db-wal-backup.sh --check-only    # 只读：报库/-wal 大小与表数，不做快照
#   ./db-wal-backup.sh --db <path> --out-dir <dir>
#
# 判据：① 快照 integrity_check = ok ② 表数与原库一致 ③ 快照单独打开（不带 -wal）也读得出表
#
# 为什么不能 cp：库 14.5MB 而 -wal 18.5MB，直接拷主库文件只能拿到「上次 checkpoint 的旧页」，
#                WAL 里那 18.5MB 新数据全丢。sqlite3 的 .backup 走 backup API，WAL 下拿到的是一致快照。
# 为什么不叫 .bak（R-12）：本脚本产出的是**可复现的库快照**——带时间戳、带 integrity 校验、
#                按份数轮转、落 _backup/ 目录，不是改前随手拷的 .bak。改前备份一律靠 git。
# 落点：~/.astrbot/data/_backup/<库名>.<yyyymmdd-HHMM>.snapshot

set -u
DB=${DB:-/c/Users/LANE/.astrbot/data/data_v4.db}
OUTDIR=${OUTDIR:-/c/Users/LANE/.astrbot/data/_backup}
KEEP=3
CHECK_ONLY=0

while [ $# -gt 0 ]; do
  case "$1" in
    --db) DB=$2; shift 2 ;;
    --out-dir) OUTDIR=$2; shift 2 ;;
    --keep) KEEP=$2; shift 2 ;;
    --check-only) CHECK_ONLY=1; shift ;;
    -h|--help) sed -n '2,20p' "$0"; exit 0 ;;
    *) echo "未知参数：$1（--db/--out-dir/--keep/--check-only）"; exit 2 ;;
  esac
done

SQLITE=$(command -v sqlite3 || true)
[ -n "$SQLITE" ] || { echo "FAIL sqlite3 不在 PATH"; exit 3; }
[ -f "$DB" ] || { echo "FAIL 库不存在：$DB"; exit 3; }

# 把 /c/Users/... 转成 C:/Users/...（sqlite3 的 URI 只认 Windows 盘符形态）
win() { echo "$1" | sed -e 's|^/\([a-zA-Z]\)/|\U\1:/|'; }
DBW=$(win "$DB")

sz() { stat -c %s "$1" 2>/dev/null || echo 0; }
mb() { awk -v b="$1" 'BEGIN{printf "%.2f", b/1048576}'; }

DBSZ=$(sz "$DB"); WALSZ=$(sz "$DB-wal"); SHMSZ=$(sz "$DB-shm")
TBL=$("$SQLITE" "file:$DBW?mode=ro" "select count(*) from sqlite_master where type='table';" 2>&1)
echo "[db]      $DB"
echo "[size]    主库 $(mb "$DBSZ") MB ｜ -wal $(mb "$WALSZ") MB ｜ -shm $(mb "$SHMSZ") MB"
echo "[tables]  $TBL"

if [ "$CHECK_ONLY" = "1" ]; then
  echo "[mode]    check-only，未做快照"
  exit 0
fi

mkdir -p "$OUTDIR" || { echo "FAIL 建目录失败：$OUTDIR"; exit 3; }
STAMP=$(date +%Y%m%d-%H%M)
BASE=$(basename "$DB")
OUT="$OUTDIR/$BASE.$STAMP.snapshot"
OUTW=$(win "$OUT")

echo "[backup]  -> $OUT"
# 走 backup API：读连接用 ?mode=ro，绝不写 -wal，也不 checkpoint（不打扰运行中的进程）
if ! "$SQLITE" "file:$DBW?mode=ro" ".backup $OUTW" 2>/tmp/db-wal-backup.err; then
  echo "FAIL .backup 失败："; cat /tmp/db-wal-backup.err; rm -f "$OUT"; exit 4
fi

OKSZ=$(sz "$OUT")
IC=$("$SQLITE" "$OUTW" "pragma integrity_check;" 2>&1 | head -1)
TBL2=$("$SQLITE" "$OUTW" "select count(*) from sqlite_master where type='table';" 2>&1)
echo "[snapshot] $(mb "$OKSZ") MB ｜ integrity_check=$IC ｜ tables=$TBL2"

RC=0
if [ "$IC" != "ok" ]; then echo "FAIL integrity_check=$IC"; RC=5; fi
if [ "$TBL" != "$TBL2" ]; then echo "FAIL 表数不一致：原库 $TBL vs 快照 $TBL2"; RC=5; fi
# 快照必须能独立打开（不依赖 -wal）：拷到临时目录只剩主文件再查一次
TMPD=$(mktemp -d)
cp "$OUT" "$TMPD/probe.db"
TBL3=$("$SQLITE" "$TMPD/probe.db" "select count(*) from sqlite_master where type='table';" 2>&1)
rm -rf "$TMPD"
echo "[standalone] 不带 -wal 打开 → tables=$TBL3"
[ "$TBL3" = "$TBL" ] || { echo "FAIL 快照离开 -wal 后表数变了（$TBL3 ≠ $TBL）"; RC=5; }

# 轮转：只留最近 KEEP 份（按 mtime 新→旧）
n=0
for f in $(ls -1t "$OUTDIR"/$BASE.*.snapshot 2>/dev/null); do
  n=$((n+1))
  if [ "$n" -gt "$KEEP" ]; then echo "[prune]   $f"; rm -f "$f"; fi
done

if [ "$RC" = "0" ]; then echo "PASS 快照一致（$(mb "$OKSZ") MB / $TBL2 表）"; else echo "FAIL 见上"; fi
exit $RC
