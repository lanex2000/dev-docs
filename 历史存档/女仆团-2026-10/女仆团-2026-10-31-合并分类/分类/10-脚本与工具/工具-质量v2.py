# 工具-质量v2.py —— AB 侧聊天质量读数（只读 sqlite / JSONL）
# 用法：py -3 工具-质量v2.py --db <聊天记录.db> [--since ...] [--umo ...] [--json [--out x.json]]
#       py -3 工具-质量v2.py --jsonl <聊天记录.jsonl> [...]
# 判据：--db 须命中 7 个已知数；--jsonl 60 秒内跑完并命中已知数；--json 可被 json.load 解析。
"""

旧口径来源：E:/Dev/女仆团/工具/bin/weekly-quality.py（只读参考，不改它；它输出目录还写着已废弃的 AB存档/质量，本工具不写那里）。
注意：本工具只读；不改 AB、不写 AB存档、不重启。
"""
import argparse
import datetime
import difflib
import json
import re
import sqlite3
import sys

MOTIF = "凉"                       # 意象词（Q 层：意象垄断，单一意象复现率）
STOP_RE = re.compile(r"到这儿|就搁这儿|剩下的[^，。]{0,4}(不|今晚)")   # 同义停线句（Q 层）
BRACKET_RE = re.compile(r"[（(][^）)\n]{1,40}[）)]")
CLOCK_RE = re.compile(r"[一二三四五六七八九十百零\d]{1,3}点(多|半|了)")   # 口径 v1：只认「X点＋多/半/了」
TIME_TELL_RE = CLOCK_RE
LEAK_RE = re.compile(r"\.log|Traceback|umo|C:\\|Errno|HTTP \d|token")  # 口径 v1：区分大小写
ENV_HEADS = ("窗", "风", "光", "屋", "桌", "茶", "夜", "雨", "灯", "门", "凉", "肩")
TAIL_SPLIT = re.compile(r"[。！？；，,、\s]+")
TECH_WORDS = ()  # 口径 v1：改由 LEAK_RE 判定（见上）
ERR_RE = None


def norm(s):
    return re.sub(r"\s+", "", s or "")


def pctl(vals, p):
    if not vals:
        return 0
    i = min(len(vals) - 1, max(0, int(round(p * (len(vals) - 1)))))
    return vals[i]


def load_db(path, since=None, umo=None):
    con = sqlite3.connect("file:" + path + "?mode=ro", uri=True)
    sql = "select ts, role, umo, text from messages order by id"
    rows = []
    for ts, role, u, text in con.execute(sql):
        if since and str(ts) < since:
            continue
        if umo and umo not in str(u or ""):
            continue
        rows.append({"ts": str(ts), "role": str(role), "umo": str(u or ""), "text": str(text or "")})
    con.close()
    return rows


def load_jsonl(path, since=None, umo=None):
    rows = []
    with open(path, encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if not line:
                continue
            r = json.loads(line)
            ts = str(r.get("ts") or "")
            if since and ts < since:
                continue
            if umo and umo not in str(r.get("umo") or ""):
                continue
            rows.append({"ts": ts, "role": str(r.get("role") or ""), "umo": str(r.get("umo") or ""),
                         "text": str(r.get("text") or "")})
    return rows


def repeat_pairs(texts, max_len_diff=20):
    """老口径：最近 300 条，邻近 12 条、去掉空白后 len 差 ≤max_len_diff、difflib ≥0.85 记一对。"""
    tail = texts[-300:]
    ns = [norm(t) for t in tail]
    pairs = 0
    for i in range(len(ns)):
        for j in range(i + 1, min(len(ns), i + 12)):
            if abs(len(ns[i]) - len(ns[j])) > max_len_diff:
                continue
            if difflib.SequenceMatcher(None, ns[i], ns[j]).ratio() >= 0.85:
                pairs += 1
    return pairs


def tail_clauses(text):
    parts = [p for p in TAIL_SPLIT.split(text or "") if p]
    return parts[-1] if parts else ""


def clock_mentions(text):
    return CLOCK_RE.findall(text or "")


def compute(rows, source):
    a = [r for r in rows if r["role"] == "assistant"]
    u = [r for r in rows if r["role"] == "user"]
    ne = [r["text"] for r in a if r["text"].strip()]
    n = len(rows)
    lens = sorted(len(t) for t in ne)
    q = sum(1 for t in ne if ("？" in t or "?" in t))
    bracket = sum(1 for t in ne if BRACKET_RE.search(t))
    short5 = sum(1 for t in ne if len(t) <= 5)
    has_she = sum(1 for t in ne if "她" in t)
    has_motif = sum(1 for t in ne if MOTIF in t)
    stop = sum(1 for t in ne if STOP_RE.search(t))
    tech = sum(1 for t in ne if LEAK_RE.search(t))
    tail_tpl = sum(1 for t in ne if tail_clauses(t)[:1] and tail_clauses(t)[0] in ENV_HEADS)
    # time_repeat：同一会话内相邻报时 <120 分钟计数
    ts_list = [r for r in a if CLOCK_RE.search(r["text"])]
    time_repeat = 0
    prev = None
    for r in ts_list:
        try:
            cur = datetime.datetime.strptime(r["ts"][:19], "%Y-%m-%d %H:%M:%S")
        except ValueError:
            prev = None
            continue
        if prev is not None and (cur - prev) < datetime.timedelta(minutes=120):
            time_repeat += 1
        prev = cur
    motif_win = 0
    for i, t in enumerate(ne):
        win = ne[max(0, i - 6):i + 1]
        if sum(1 for w in win if MOTIF in w) >= 2:
            motif_win += 1
    return {
        "source": source,
        "n": n, "assistant": len(a), "user": len(u),
        "range": [rows[0]["ts"], rows[-1]["ts"]] if rows else ["", ""],
        "q_rate": round(q / len(ne) * 100, 1) if ne else 0.0,
        "q_count": q,
        "len_p25": pctl(lens, 0.25), "len_p50": pctl(lens, 0.5), "len_p75": pctl(lens, 0.75),
        "repeat_pairs": repeat_pairs(ne, 20),
        "repeat_pairs_25": repeat_pairs(ne, 25),
        "bracket": bracket, "bracket_denom": len(ne),
        "short5": short5, "has_she": has_she, "has_motif": has_motif,
        "stop": stop, "tech": tech, "tail_tpl": tail_tpl, "time_repeat": time_repeat,
        "tell": sum(1 for t in ne if TIME_TELL_RE.search(t)),
        "motif_rate": round(motif_win / len(ne) * 100, 1) if ne else 0.0,
        "motif_share": round(has_motif / len(ne) * 100, 1) if ne else 0.0,
        "tail_tpl_rate": round(tail_tpl / len(ne) * 100, 1) if ne else 0.0,
        "person3_rate": round(has_she / len(ne) * 100, 1) if ne else 0.0,
        "stop_rate": round(stop / len(ne) * 100, 1) if ne else 0.0,
        "tech_rate": round(tech / len(ne) * 100, 1) if ne else 0.0,
        "new_prop": 0,
        "new_prop_note": "待 T4 提供白名单后实现（当前恒 0，不是真实读数）",
    }


NEW_METRICS = [
    ("motif_rate", "意象垄断率", "近 6 条窗口内同一意象词（凉）复现 ≥2 条的回复占比", 15.0),
    ("tail_tpl_rate", "模板收尾率", "末分句以环境名词（窗/风/光/屋/桌/茶/夜/雨/灯/门/凉/肩）开头的回复占比", 20.0),
    ("person3_rate", "第三人称率", "含「她」（自称/自身指代）的回复占比", 5.0),
    ("stop_rate", "停线句复读率", "含「到这儿/就搁这儿/剩下的」这类停线句的回复占比", 10.0),
    ("time_repeat", "报时冷却违规数", "报时句（X点+多/半/了，口径 v1）相邻两次间隔 <120 分钟的条数", 0.0),
    ("tech_rate", "术语泄漏率", "含 .log/Traceback/umo/C:盘符路径/Errno/HTTP n/token 的回复占比（口径 v1，区分大小写）", 1.0),
    ("new_prop", "新提议率", "回复里主动提出新话题/新计划的占比（白名单待 T4）", 5.0),
]


def report(data):
    print("== 质量 v2 · " + data["source"] + " ==")
    print("样本 %d 条（她 %d / 大人 %d）｜%s → %s" % (data["n"], data["assistant"], data["user"],
                                                     data["range"][0], data["range"][1]))
    print("")
    print("[老指标]")
    print("  问句率 %s%%（%d/%d）" % (data["q_rate"], data["q_count"], data["assistant"]))
    print("  长度 中位 %d｜p25 %d｜p75 %d" % (data["len_p50"], data["len_p25"], data["len_p75"]))
    print("  复读对（近300条、邻近12、≥0.85、len差≤20）%d｜len差≤25 %d" % (data["repeat_pairs"], data["repeat_pairs_25"]))
    print("  报时 %d｜术语泄漏 %d" % (data["tell"], data["tech"]))
    print("  括号动作段 %d/%d｜≤5字 %d｜含她 %d｜含凉 %d｜停线句 %d" % (
        data["bracket"], data["bracket_denom"], data["short5"], data["has_she"], data["has_motif"], data["stop"]))
    print("")
    print("[新指标]（读数／阈值／越界）")
    for key, cn, definition, limit in NEW_METRICS:
        val = data[key]
        breach = "越界" if float(val) > float(limit) else "正常"
        print("  %-14s %s = %s ／ 阈值≤%s ／ %s" % (key, cn, val, limit, breach))
        print("      定义：" + definition)
    print("")


def main(argv=None):
    ap = argparse.ArgumentParser(description="AB 侧聊天质量读数 v2（只读）")
    ap.add_argument("--db", help="聊天记录.db（只读）")
    ap.add_argument("--jsonl", help="聊天记录.jsonl（只读）")
    ap.add_argument("--since", default="", help="起始时间 YYYY-MM-DD HH:MM:SS")
    ap.add_argument("--umo", default="", help="按 umo 子串过滤")
    ap.add_argument("--json", action="store_true", help="输出 JSON（可被 json.load 解析）")
    ap.add_argument("--out", default="", help="把 JSON 写入该路径")
    args = ap.parse_args(argv)
    if not args.db and not args.jsonl:
        ap.error("需要 --db 或 --jsonl 之一")
    if args.db:
        rows = load_db(args.db, args.since or None, args.umo or None)
        source = "db:" + args.db
    else:
        rows = load_jsonl(args.jsonl, args.since or None, args.umo or None)
        source = "jsonl:" + args.jsonl
    data = compute(rows, source)
    if args.json or args.out:
        text = json.dumps(data, ensure_ascii=False, indent=2, sort_keys=True)
        if args.out:
            with open(args.out, "w", encoding="utf-8", newline="\n") as fh:
                fh.write(text + "\n")
        if args.json:
            print(text)
    if not args.json or args.out:
        report(data)
    return 0


if __name__ == "__main__":
    sys.exit(main())
