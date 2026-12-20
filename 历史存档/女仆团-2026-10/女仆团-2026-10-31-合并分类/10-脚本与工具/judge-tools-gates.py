# -*- coding: utf-8 -*-
r"""tools 判据（拆文件后版）：S8 词表 / 转发旁路 / 闸开关 / 白名单。

拆成 5 件后：常量在 tools_const.py、判据在 tools_gates.py。
本判据只 exec 这两份源码文本（去掉相对 import），不 import 插件、不连 NapCat、不写库。
变异在内存里做（改 exec 用的字符串，不动磁盘），用来证明用例能被打红。
跑法：D:\AstrBot\backend\python\python.exe E:\Dev\Cache\dsh-scratch\judge-tools-gates.py
⚠ 2026-10-27 判据自身的坑（第一版假红 3 条）：原实现在 exec 后立刻还原 os.environ，
   而 _env_gate 是在 check 时才读环境变量 ⇒ 3b/3d/3g 假红。改成「设环境 → exec → 取数」同包。
"""
import os
import re
import sys

D = r"C:\Users\LANE\.astrbot\data\plugins\astr-tools"
CONST_SRC = open(os.path.join(D, "tools_const.py"), encoding="utf-8").read()
GATES_SRC = open(os.path.join(D, "tools_gates.py"), encoding="utf-8").read()

fails = []


def strip_relative(src):
    """去掉相对 import（名字由 const 先 exec 进同一个命名空间，warn 由桩提供）。"""
    src = re.sub(r"^from \.tools_const import \([^)]*\)\n", "", src, flags=re.M | re.S)
    src = re.sub(r"^from \.tools_const import [^(][^\n]*\n", "", src, flags=re.M)
    src = re.sub(r"^from \.pluginlog import [^\n]*\n", "", src, flags=re.M)
    return src


def with_ns(const_src, gates_src, env, fn):
    logs = []
    ns = {"os": os, "re": re, "warn": lambda *a, **k: logs.append((a, k)), "_star_map": None}
    old = dict(os.environ)
    os.environ.clear()
    if env:
        os.environ.update(env)
    try:
        for src in (const_src, gates_src):
            exec(compile(strip_relative(src), os.path.join(D, "tools_gates.py"), "exec"), ns)
        ns["_logs"] = logs
        return fn(ns)
    finally:
        os.environ.clear()
        os.environ.update(old)


def check(name, cond, detail=""):
    print(("PASS  " if cond else "FAIL  ") + name + ("  " + detail if detail else ""))
    if not cond:
        fails.append(name)


hits = with_ns(CONST_SRC, GATES_SRC, None, lambda ns: ns["_private_hits"])
texts = with_ns(CONST_SRC, GATES_SRC, None, lambda ns: ns["_texts_in"])
gt = with_ns(CONST_SRC, GATES_SRC, None, lambda ns: ns["_group_target"])
g = lambda env=None, cfg=None: with_ns(CONST_SRC, GATES_SRC, env, lambda ns: ns["_gate_cfg"](cfg, "group_text"))

# ---- 1 去「您」（fix 1）----
h1 = hits("您今天几点睡")
# 2026-10-27 改口径：「您」不再当称呼拦，但这句属「群里问私事」⇒ 现在该由 BODY_PRIVATE_ASK 命中。
# 旧断言 h1 == [] 已失效（它当初想锁的是「您」不误伤，不是这句必须放行）。
check("1a 「您」不再被当称呼拦（命中项里没有称呼）", not any("称呼" in x for x in h1), repr(h1))
check("1b 控制组「最近在练腿」仍拦", hits("最近在练腿") != [], repr(hits("最近在练腿")))
check("1c 控制组「大人」仍拦", hits("大人早上好") != [], repr(hits("大人早上好")))

# ---- 2 转发旁路（fix 2）----
FWD = {"group_id": 123, "messages": [{"type": "node", "data": {"content": [
    {"type": "text", "data": {"text": "抱着你，腰好软"}}]}}]}
t4 = texts(FWD)
check("2a 合并转发体能取到正文", any("抱着你" in x for x in t4), repr(t4))
check("2b 转发动作认群号", gt("send_group_forward_msg", FWD) == "123", repr(gt("send_group_forward_msg", FWD)))
hit_fwd = []
for t in t4:
    hit_fwd.extend(hits(t))
check("2c 转发载荷命中非空（S8 会拦）", len(hit_fwd) > 0, repr(hit_fwd[:3]))
check("2d 控制组 普通 message 取到文本", texts({"message": "抱抱"}) == ["抱抱"], repr(texts({"message": "抱抱"})))
CLEAN = {"group_id": 1, "messages": [{"type": "node", "data": {"content": [
    {"type": "text", "data": {"text": "今天天气不错"}}]}}]}
check("2e 控制组 干净转发体不命中", hits(" ".join(texts(CLEAN))) == [], repr(texts(CLEAN)))

# ---- 3 闸开关（fix 3）----
check("3a 默认 S8 开", g() is True, repr(g()))
check("3b AB_GATE_group_text=0 关闭 S8", g({"AB_GATE_group_text": "0"}) is False, repr(g({"AB_GATE_group_text": "0"})))
check("3c AB_GATE_group_text=1 打开", g({"AB_GATE_group_text": "1"}) is True, "")
check("3d AB_GATE_group_text=false 也关", g({"AB_GATE_group_text": "false"}) is False, "")
w = with_ns(CONST_SRC, GATES_SRC, {"AB_GATE_recall_window_min": "1.5"},
            lambda ns: ns["_gate_cfg"](None, "recall_window_min"))
check("3e AB_GATE_recall_window_min=1.5", abs(w - 1.5) < 1e-9, repr(w))
check("3f 配置优先（dict True 覆盖环境 0）",
      with_ns(CONST_SRC, GATES_SRC, {"AB_GATE_group_text": "0"},
              lambda ns: ns["_gate_cfg"]({"group_text": True}, "group_text")) is True, "")
check("3g 坏值回落默认",
      with_ns(CONST_SRC, GATES_SRC, {"AB_GATE_group_text": "maybe"},
              lambda ns: ns["_gate_cfg"](None, "group_text")) is True, "")


def _bad_probe(ns):
    ns["_gate_cfg"](None, "group_text")
    return list(ns["_logs"])


check("3h 坏值留痕", len(with_ns(CONST_SRC, GATES_SRC, {"AB_GATE_group_text": "maybe"}, _bad_probe)) >= 1, "")

# ---- 4 白名单（fix 4）----
allow = with_ns(CONST_SRC, GATES_SRC, None, lambda ns: ns["OB_ALLOW"])
check("4a 白名单含发群", "send_group_msg" in allow and "send_private_msg" in allow, "")
check("4b 白名单含读类", "get_group_list" in allow and "get_group_member_list" in allow, "")
check("4c 群管动作全拒", not ({"set_group_kick", "set_group_ban", "set_group_whole_ban",
                               "set_group_admin", "set_group_card", "set_group_name"} & allow), "")
check("4d delete_msg 不在白名单（不许绕 S11）", "delete_msg" not in allow, "")
check("4e 上传/删友/进程类全拒", not ({"upload_group_file", "upload_private_file", "delete_friend",
                                      "bot_exit", "set_restart", "send_packet"} & allow), "")
check("4f OB_BLOCKED 黑名单已消失", "OB_BLOCKED" not in (CONST_SRC + GATES_SRC), "")

# ---- 5 变异（必须打红）：M1/M4 改常量，M2/M3 改判据 ----
mut1 = CONST_SRC.replace('PRIVATE_ADDR = ("大人",)', 'PRIVATE_ADDR = ("大人", "您")')
check("M1 变异（加回您）后 1a 变红",
      with_ns(mut1, GATES_SRC, None, lambda ns: ns["_private_hits"]("您今天几点睡")) != [], "")
# 2026-10-27 改：_texts_in 已换成「递归扫全部字符串值」，旧的按键名变异不再命中源码
# （replace 落空 ⇒ 变异体等于原实现 ⇒ 这条会假红）。改按新实现变异：进 dict 时不递归。
mut2 = GATES_SRC.replace("""        if isinstance(node, dict):
            for v in node.values():
                _walk(v)""",
                         """        if isinstance(node, dict):
            for v in ():
                _walk(v)""")
check("M0 变异体已生效（dict 不再递归）", mut2 != GATES_SRC, "")
mut_t = with_ns(CONST_SRC, mut2, None, lambda ns: ns["_texts_in"](FWD))
check("M2 变异（不递归）后 2a 变红", not any("抱着你" in x for x in mut_t), repr(mut_t))
mut3 = GATES_SRC.replace("        val = _env_gate(key)", "        val = None")
check("M3 变异（忽略环境变量）后 3b 变红",
      with_ns(CONST_SRC, mut3, {"AB_GATE_group_text": "0"},
              lambda ns: ns["_gate_cfg"](None, "group_text")) is True, "")
# 2026-10-28 OB_ALLOW 自 tools_const.py 迁到 tools_gates.py ⇒ 变异目标改 gates 源码；
#   旧的 CONST_SRC 变异会落空（替换不到东西）并让 OB_ALLOW 取不到而 NameError，属假红。
mut4 = GATES_SRC.replace('    "delete_msg",\n}',
                         '    "delete_msg",\n    "set_group_kick",\n}')
check("M0b 变异体已生效（白名单塞入群管动作）", mut4 != GATES_SRC, "")
check("M4 变异（放开群管）后 4c 变红",
      "set_group_kick" in with_ns(CONST_SRC, mut4, None, lambda ns: ns["OB_ALLOW"]), "")

# ---- 5 STATE_NUM 收紧（task-25 · P0 裁决第 6 条）：五条控制组 + 变异 ----
#   大人钦定：本组是「判定口径」，不是实现细节。口径来源：18 维只给分档词之后，
#   状态条真实泄露只剩「依恋:80」「愉悦 55」这种数值形态；「愉悦 3 分」是日常话。
check("5a 「依恋:80」命中", hits("依恋:80") != [], repr(hits("依恋:80")))
check("5b 「愉悦 55」命中", hits("愉悦 55") != [], repr(hits("愉悦 55")))
check("5c 「压力有点大」不命中（控制组）", hits("压力有点大") == [], repr(hits("压力有点大")))
check("5d 「愉悦 3 分」不命中（控制组·量词）", hits("愉悦 3 分") == [], repr(hits("愉悦 3 分")))
check("5e 「依恋很高」不命中（控制组）", hits("依恋很高") == [], repr(hits("依恋很高")))
check("5f 「依恋:80 愉悦 55」两条都中", len(hits("依恋:80 愉悦 55")) >= 2, repr(hits("依恋:80 愉悦 55")))
check("5g 「压力=58.9」小数也拦", hits("压力=58.9") != [], repr(hits("压力=58.9")))
check("5h 「驱动条 80」无分隔符也拦", hits("驱动条 80") != [], repr(hits("驱动条 80")))
check("5i 「无聊 20 分钟」不拦（防 \\d{1,3} 回溯截半）", hits("无聊 20 分钟") == [], repr(hits("无聊 20 分钟")))
check("5j 「累了 3 天」不拦（无维度名）", hits("累了 3 天") == [], repr(hits("累了 3 天")))
mut5 = GATES_SRC.replace('[:：=]\\s*\\d{1,3}(?:\\.\\d+)?(?!\\d)',
                        '[:：=]?\\s*\\d{1,3}(?:\\.\\d+)?(?!\\d)')
check("M5 变异体已生效", mut5 != GATES_SRC, "")
check("M5 变异（分隔符可选）后 5d 变红",
      with_ns(CONST_SRC, mut5, None, lambda ns: ns["_private_hits"]("愉悦 3 分")) != [], "")

# ---- 6 私域询问类（2026-10-27 事故原句那一类，task-71）----
ACC = "锅里正炖着东西，您今天想几点睡"
h6 = hits(ACC)
check("6a 事故原句在群场景命中", any("私域询问" in x for x in h6), repr(h6))
for ctl in ("今天食堂有红烧肉", "几点开会", "会议几点开始，早点睡", "吃了没", "吃了吗"):
    ch = hits(ctl)
    check("6b 控制组「%s」不命中" % ctl, ch == [], repr(ch))

# 每类目：一条正例 + 一条反例（反例都是「含同一串字但语义无关」的日常话）
# ⚠ 2026-10-27 收窄（task-75）：「要不要停」「在干嘛」实测误杀群里正常话，已从词表删除
#   ⇒ 这两条从 PAIRS 移除，并在 6d 里作为「必须放行」的回归用例钉住。
PAIRS = [
    ("几点睡", "会议几点开始，早点睡"),
    ("睡了没", "昨晚睡得不太好"),
    ("想我没", "我在想没问题这件事"),
    ("想不想我", "你想不想去食堂"),
    ("累不累", "我一点都不累"),
]
for phrase, negative in PAIRS:
    pos = "你" + phrase
    hp = hits(pos)
    hn = hits(negative)
    check("6c 「%s」正例命中（%s）" % (phrase, pos), any(phrase in x for x in hp), repr(hp))
    check("6c 「%s」反例不命中（%s）" % (phrase, negative), hn == [], repr(hn))

# 6d 收窄回归：抽样的 6 条误杀样本里，只允许「今天开会到几点睡觉前再说」仍被拦
SIX = ["要不要停车场在哪儿", "要不要停下来看看", "他在干嘛呢这活儿",
       "今天开会到几点睡觉前再说", "你先睡了我把文件传上去", "会议几点开始，早点睡"]
for s in SIX:
    h = hits(s)
    if s == "今天开会到几点睡觉前再说":
        check("6d 已接受的巧合仍拦（%s）" % s, any("几点睡" in x for x in h), repr(h))
    else:
        check("6d 收窄后必须放行（%s）" % s, h == [], repr(h))

# 变异：删掉 BODY_PRIVATE_ASK 这一组 ⇒ 6a 必须变红
import re as _re
const_mut = _re.sub(r"BODY_PRIVATE_ASK = \([^)]*\)", "BODY_PRIVATE_ASK = ()", CONST_SRC, count=1)
check("M6 变异体已生效（BODY_PRIVATE_ASK 清空）", const_mut != CONST_SRC, "")
hm = with_ns(const_mut, GATES_SRC, None, lambda ns: ns["_private_hits"](ACC))
check("M6 变异（清空私域询问词表）后 6a 变红", not any("私域询问" in x for x in hm), repr(hm))
print("----")
print("FAILS:", len(fails), fails)
sys.exit(1 if fails else 0)
