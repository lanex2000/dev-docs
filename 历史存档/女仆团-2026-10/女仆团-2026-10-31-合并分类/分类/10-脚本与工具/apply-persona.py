# -*- coding: utf-8 -*-
"""apply-persona.py —— 把人设 md 写进 AB 的 personas 表（女仆长专用）

用法：
  py -3 apply-persona.py --list                 # 只读：看有几份人设、谁在被用
  py -3 apply-persona.py --file X.md --dry-run  # 只校验不写
  py -3 apply-persona.py --file X.md --apply    # 备份 + 写入 + 回读比对
判据：--apply 后回读 sha256 与写入值一致，且字数/禁词校验通过。
边界：只写 personas.system_prompt；不碰别的表；写前必备份。
"""
import argparse, hashlib, json, os, re, sqlite3, sys, datetime

DB = r"C:/Users/LANE/.astrbot/data/data_v4.db"
BAK_DIR = r"C:/Users/LANE/Desktop/本地内容更新-20261030/附件"
BAN = ["宝宝", "亲爱的", "主人", "爱您", "么么哒"]
BAD_CHARS = ["～", "~", "(*^", "233", "www"]


def body_of(path):
    raw = open(path, encoding="utf-8").read()
    # 正文＝第一个独立 --- 之后，到「## 改了什么」之前
    m = re.search(r"^---\s*$", raw, re.M)
    txt = raw[m.end():] if m else raw
    cut = txt.find("## 改了什么")
    if cut > 0:
        txt = txt[:cut]
    return txt.strip() + "\n"


def han_count(s):
    return len(re.findall(r"[\u4e00-\u9fff]", s))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--file")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--id", type=int, default=1, help="1=私聊(女仆E) 3=群聊(女仆E-群聊)")
    a = ap.parse_args()
    c = sqlite3.connect(DB); c.row_factory = sqlite3.Row
    rows = c.execute("select id, persona_id, length(system_prompt) n, updated_at, substr(system_prompt,1,24) head from personas order by id").fetchall()
    usage = {}
    try:
        for r in c.execute("select persona_id, count(*) n from conversations group by persona_id"):
            usage[str(r[0])] = r[1]
    except Exception as e:
        usage = {"err": str(e)[:60]}
    if a.list or not a.file:
        print(json.dumps({"personas": [dict(r) for r in rows], "conversations_persona_id": usage}, ensure_ascii=False, indent=1))
        return 0
    txt = body_of(a.file)
    n_han = han_count(txt)
    # 禁词判据只管「她说出口的话」：正文里唯一允许出现这些词的地方是「不许说」那一条禁令本身，
    #   其余行命中即红。（2026-10-30：口令写死，别再改成类别描述——插件没有运行时禁词闸，提示词是唯一约束。）
    scan = "\n".join(l for l in txt.splitlines() if "不许说" not in l)
    hits = [b for b in BAN if b in scan]
    bad = [b for b in BAD_CHARS if b in txt]
    print(json.dumps({"file": a.file, "chars": len(txt), "han": n_han, "ban_hits": hits, "bad_chars": bad}, ensure_ascii=False))
    if hits or bad:
        print("FAIL: 禁词/禁用符号命中"); return 1
    if not a.apply:
        print("DRY-RUN ok（未写库）"); return 0
    ts = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    # 2026-10-30 教训：时间戳只到秒，连写两次会互相覆盖（id=1 的原件就这么丢的，见台账）。
    #   文件名带上 id 与微秒，永不撞名。
    bak = os.path.join(BAK_DIR, f"personas-backup-id{a.id}-{ts}-{datetime.datetime.now().microsecond:06d}.json")
    full = c.execute("select * from personas").fetchall()
    open(bak, "w", encoding="utf-8").write(json.dumps([dict(r) for r in full], ensure_ascii=False, indent=1))
    c.execute("update personas set system_prompt=?, updated_at=? where id=?", (txt, datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"), a.id))
    c.commit()
    back = c.execute("select system_prompt from personas where id=?", (a.id,)).fetchone()[0]
    ok = hashlib.sha256(back.encode()).hexdigest() == hashlib.sha256(txt.encode()).hexdigest()
    print(json.dumps({"backup": bak, "readback_match": ok, "han": han_count(back)}, ensure_ascii=False))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
