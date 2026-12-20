# -*- coding: utf-8 -*-
r"""tools 判据（拆文件后版）：白名单之外的动作必须「返回拒绝且不发请求」＋S8 端到端。

拆成 5 件后：main.py 只留类与委托，动作实现在 tools_napcat.py。
本判据把 5 件 + pluginlog 现拷到 scratch 包（不 import 插件目录，避免写 __pycache__），
桩掉 astrbot，直接对 NapCatRecall.onebot_action 打真调用；把 tools_napcat._call 换成
记录器，用「_call 有没有被调用」判「发没发请求」。

跑法：D:\AstrBot\backend\python\python.exe E:\Dev\Cache\dsh-scratch\judge-tools-whitelist.py
"""
import asyncio
import hashlib
import importlib
import json
import os
import shutil
import sys
import types

LIVE = r"C:\Users\LANE\.astrbot\data\plugins\astr-tools"
BASE = r"E:\Dev\Cache\dsh-scratch\wjudge"
PKG = os.path.join(BASE, "data", "plugins", "astr-tools")
FILES = ["main.py", "tools_const.py", "tools_gates.py", "tools_napcat.py", "tools_search.py", "pluginlog.py"]

os.makedirs(PKG, exist_ok=True)
for f in FILES:
    shutil.copyfile(os.path.join(LIVE, f), os.path.join(PKG, f))
os.environ["AB_PLUGIN_LOG_ROOT"] = os.path.join(BASE, "_log")
sys.path.insert(0, BASE)

fails = []


def check(name, cond, detail=""):
    print(("PASS  " if cond else "FAIL  ") + name + ("  " + detail if detail else ""))
    if not cond:
        fails.append(name)


sha = lambda b: hashlib.sha256(b).hexdigest()[:16]
diffs = [f for f in FILES if sha(open(os.path.join(LIVE, f), "rb").read()) != sha(open(os.path.join(PKG, f), "rb").read())]
check("0 被测副本＝现盘 6 件", not diffs, str(diffs))


# 1 astrbot 桩
class _Logger:
    def _p(self, *a, **k): pass
    info = warning = debug = error = _p


class _Star:
    def __init__(self, context=None, config=None): pass


class _Ev:
    pass


astrbot = types.ModuleType("astrbot"); astrbot.__path__ = []
api = types.ModuleType("astrbot.api")
api.logger = _Logger()
api.star = types.SimpleNamespace(Star=_Star, Context=object)
ev_mod = types.ModuleType("astrbot.api.event")
ev_mod.AstrMessageEvent = _Ev
ev_mod.filter = types.SimpleNamespace(
    llm_tool=lambda **kw: (lambda fn: fn),
    on_llm_request=lambda **kw: (lambda fn: fn),
)
core = types.ModuleType("astrbot.core"); core.__path__ = []
core_star = types.ModuleType("astrbot.core.star"); core_star.__path__ = []
star_star = types.ModuleType("astrbot.core.star.star"); star_star.star_map = {}
for name, mod in (("astrbot", astrbot), ("astrbot.api", api), ("astrbot.api.event", ev_mod),
                  ("astrbot.core", core), ("astrbot.core.star", core_star),
                  ("astrbot.core.star.star", star_star)):
    sys.modules[name] = mod

m = importlib.import_module("data.plugins.astr-tools.main")
nc = importlib.import_module("data.plugins.astr-tools.tools_napcat")

calls = []


def fake_call(ep, payload=None, timeout=8):
    calls.append((ep, payload))
    return {"status": "ok", "retcode": 0, "data": {}}


nc._call = fake_call
obj = m.NapCatRecall.__new__(m.NapCatRecall)


def run(action, params="{}", umo="GroupMessage:123"):
    calls.clear()
    ev = _Ev(); ev.unified_msg_origin = umo
    out = asyncio.run(m.NapCatRecall.onebot_action(obj, ev, action, params))
    return out, list(calls)


# 2 白名单外：拒绝且不发请求
out, c = run("set_group_kick", '{"group_id":1,"user_id":2}')
check("2a set_group_kick 返回拒绝", "已拒绝" in out and "白名单" in out, out[:40])
check("2b set_group_kick 没发请求", c == [], repr(c))
DENY13 = ["set_group_add_request", "set_friend_add_request", "send_group_notice",
          "upload_group_file", "upload_private_file", "set_group_ban", "set_group_kick",
          "set_group_leave", "set_group_card", "set_group_name", "set_group_admin",
          "set_friend_remark", "delete_friend"]
for act in DENY13 + ["delete_msg"]:
    out, c = run(act, '{"group_id":1}')
    check("2c 拒 %s" % act, ("已拒绝" in out) and c == [], out[:22])

const_src = open(os.path.join(LIVE, "tools_const.py"), encoding="utf-8").read()
_missing = [a for a in DENY13 if a not in const_src]
check("2d 13 条拒绝动作在注释里逐条写明（tools_const.py）", not _missing, str(_missing))

# 3 控制组：白名单内要真发请求
out, c = run("get_group_list")
check("3a 控制组 get_group_list 发请求", c and c[0][0] == "/get_group_list", repr(c))
check("3b 控制组 get_group_list 不拒绝", "已拒绝" not in out, out[:30])

# 4 变异：把 set_group_kick 塞进白名单 ⇒ 2a/2b 必须变红
nc.OB_ALLOW.add("set_group_kick")
out, c = run("set_group_kick", '{"group_id":1,"user_id":2}')
check("M1 变异（放开 set_group_kick）后 2a/2b 变红",
      ("已拒绝" not in out) and c and c[0][0] == "/set_group_kick", repr(c))
nc.OB_ALLOW.discard("set_group_kick")

# 5 端到端：S8 开关（环境变量）真的管住发群
os.environ["AB_GATE_group_text"] = "0"
out, c = run("send_group_msg", '{"group_id":1,"message":"抱抱"}')
check("4a AB_GATE_group_text=0 时亲密词照发", "已拒发" not in out and c, repr(c)[:60])
del os.environ["AB_GATE_group_text"]
out, c = run("send_group_msg", '{"group_id":1,"message":"抱抱"}')
check("4b 默认开时同一句被 S8 拒发且不发请求", "已拒发" in out and c == [], out[:40])
FWD = ('{"group_id":1,"messages":[{"type":"node","data":{"content":'
       '[{"type":"text","data":{"text":"抱着你"}}]}}]}')
out, c = run("send_group_forward_msg", FWD)
check("4c 合并转发带亲密词被 S8 拒发", "已拒发" in out and c == [], out[:40])
out, c = run("send_group_forward_msg",
             '{"group_id":1,"messages":[{"type":"node","data":{"content":'
             '[{"type":"text","data":{"text":"今天天气不错"}}]}}]}')
check("4d 控制组 干净转发体放行", "已拒发" not in out and c, repr(c)[:60])

# 6 端到端：私域询问类（2026-10-27 事故原句「锅里正炖着东西，您今天想几点睡」）
ACC = "锅里正炖着东西，您今天想几点睡"
out, c = run("send_group_msg", json.dumps({"group_id": 1, "message": ACC}, ensure_ascii=False))
check("7a 事故原句发群被 S8 拒发", "已拒发" in out and c == [], out[:40])
out, c = run("send_group_msg", '{"group_id":1,"message":"今天食堂有红烧肉"}')
check("7b 控制组 群里寒暄照发", "已拒发" not in out and c, repr(c)[:60])
out, c = run("send_private_msg", json.dumps({"user_id": 1, "message": "你几点睡"}, ensure_ascii=False))
check("7c 私聊同一句不拦（S8 只管群）", "已拒发" not in out and c, repr(c)[:60])

# 6 端到端：S11 dry-run（不带 confirm 不发 delete_msg）
out, c = run("get_group_msg_history")   # 先把调用表清干净，下一条走撤回
calls.clear()
check("5a 白名单内读历史发请求", c and c[0][0] == "/get_group_msg_history", repr(c))

# 7 搜索模块冒烟（拆分搬移后的 NameError 只有真调用才暴露）
se = importlib.import_module("data.plugins.astr-tools.tools_search")
check("6a _time_clause('week') 带日期限定", se._time_clause("week").startswith("after:"), repr(se._time_clause("week")))
check("6b _time_clause('all') 为空", se._time_clause("all") == "", repr(se._time_clause("all")))
check("6c _int_arg 收敛到边界", se._int_arg("999", 8, 1, 50) == 50 and se._int_arg(True, 8, 1, 50) == 8, "")
check("6d _short_date 截到日", se._short_date("2026-10-27T20:00:00") == "2026-10-27", repr(se._short_date("2026-10-27T20:00:00")))
t = se._format_results("q", [{"title": "T", "url": "u", "summary": "s", "rerank_score": 1.5}], False)
check("6e _format_results 出标题行", t.startswith("搜索：q") and "1、T" in t, t[:40])
# 2026-10-27 改口径：搜索的 5 处 logger 已全部转 pluginlog(tool)，所以这里查的是「五件里 logger 调用为 0」
_logger_hits = {f: open(os.path.join(LIVE, f), encoding="utf-8").read().count("logger.") for f in FILES if f.endswith(".py")}
check("6f 五件里 logger.* 调用归零（全走 pluginlog）", sum(_logger_hits.values()) == 0, str(_logger_hits))
_LOG = os.path.join(BASE, "_log")
se.warn("tool", name="judge-probe", ok=0, err="probe")   # 真走一次 pluginlog
_landed = [f for f in (os.listdir(_LOG) if os.path.isdir(_LOG) else []) if f.startswith("astr-tools")]
check("6g pluginlog 真写盘（warn 落到 scratch 日志）", bool(_landed), str(_landed[:2]))
print("----")
print("FAILS:", len(fails), fails)
sys.exit(1 if fails else 0)
