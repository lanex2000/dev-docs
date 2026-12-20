# -*- coding: utf-8 -*-
"""scene-judge-variants.py — 场景判定变体对照（2026-10-27）。

目的：现判据 _is_intimate 会把早上「唔…早」+「（轻轻搂着）」判成场景（场12 就是），
分母灌水、日常回复被要求写身体反应。这里离线跑四个变体，看哪种能砍掉误开场、
又不砍真场景。
  A 现判据：强词(含 唔/嗯…)2 分、弱词 1 分，>=4 或 (强>=1 且 >=3)
  B 去掉 唔/嗯… 的强词资格
  C B + 只数最近 30 分钟内的大人的话
  D C + 强词单独 1 条不再开场（需 >=2 条强词 或 强+弱>=4）
"""
import re, sqlite3, datetime, collections

DB = "C:/Users/LANE/Documents/AB存档/聊天记录.db"
_STRONG_A = re.compile(r"吻|舔|搂|夹紧|胸口(?!闷|疼|口|憋|不舒服)|喘(?!不上气|口气)|唔|嗯…|深处(?!的?灯)")
_STRONG_B = re.compile(r"吻|舔|搂|夹紧|胸口(?!闷|疼|口|憋|不舒服)|喘(?!不上气|口气)|深处(?!的?灯)")
_WEAK = re.compile(r"亲(?!人|戚|友|属)|抱(?!怨|歉)|摸|贴(?!心|纸)|脱(?!鞋|水|口)")
_BODY = re.compile(r"呼吸|气声|闷哼|断句|吸气|抽气|喘|声音|哑|颤|抖|发抖|绷|发紧|发软|"
                   r"发烫|发热|发麻|心跳|汗|咽|喉咙|指尖|肩|背|腰|腿|失控|僵")

def parse(ts):
    try: return datetime.datetime.fromisoformat(str(ts)[:19].replace("T", " "))
    except Exception: return None

c = sqlite3.connect("file:%s?mode=ro" % DB, uri=True)
raw = list(c.execute("select ts, role, text from messages order by ts, id"))
msgs = []
for ts, role, text in raw:
    t = parse(ts)
    if msgs and msgs[-1][1] == role and t and msgs[-1][3] and (t - msgs[-1][3]).total_seconds() <= 3:
        msgs[-1][2].append(text or ""); msgs[-1][3] = t
    else:
        msgs.append([ts, role, [text or ""], t])
msgs = [(m[0], m[1], " ".join(x for x in m[2] if x).strip(), m[3]) for m in msgs]

def judge(win, mode, now=None):
    score = strong = nstrong = 0
    for (role, t, tt) in win:
        if role != "user": continue
        if mode in "CD" and now and tt and (now - tt).total_seconds() > 1800:
            continue
        s = t or ""
        pat = _STRONG_A if mode == "A" else _STRONG_B
        if pat.search(s):
            strong += 1; score += 2
        elif _WEAK.search(s):
            score += 1
    if mode == "D":
        return score >= 4 and (strong >= 2 or (strong >= 1 and score >= 4))
    return (strong >= 1 and score >= 3) or score >= 4

W = 8
for mode in ("A", "B", "C", "D"):
    scene = []
    for i, (ts, role, text, t) in enumerate(msgs):
        if role != "assistant": continue
        win = [(m[1], m[2], m[3]) for m in msgs[max(0, i - W):i]]
        if judge(win, mode, t):
            scene.append(i)
    body = [i for i in scene if _BODY.search(msgs[i][2])]
    days = collections.Counter(msgs[i][0][:10] for i in scene)
    print("变体 %s：场景回复 %3d 条｜有身体反馈 %3d = %5.1f%%｜按日 %s"
          % (mode, len(scene), len(body), 100.0 * len(body) / max(1, len(scene)),
             dict(sorted(days.items()))))
