# -*- coding: utf-8 -*-
r"""task-56 判据：_texts_in 递归扫 + _conf_schema.json 生效链路。

纪律（lead 广播）：导入插件前先设 AB_PLUGIN_LOG_ROOT 到 scratch；跑完核对生产日志目录文件数不变。
跑法：D:\AstrBot\backend\python\python.exe E:\Dev\Cache\dsh-scratch\judge-task56.py
"""
import asyncio
import importlib
import json
import os
import shutil
import sys

SRC = r"C:\Users\LANE\.astrbot\data\plugins\astr-tools"
BASE = r"E:\Dev\Cache\dsh-scratch\t56"
PKG = os.path.join(BASE, "data", "plugins", "astr-tools")
LOG_PROD = r"C:\Users\LANE\.astrbot\data\logs\plugins"
FILES = ["abshared.py", "pluginlog.py", "tools_const.py", "tools_gates.py",
         "tools_napcat.py", "tools_search.py", "main.py"]

prod_before = sorted(os.listdir(LOG_PROD)) if os.path.isdir(LOG_PROD) else []
shutil.rmtree(PKG, ignore_errors=True)
os.makedirs(PKG)
for f in FILES:
    shutil.copy(os.path.join(SRC, f), os.path.join(PKG, f))
STUB = os.path.join(BASE, "astrbot")
os.makedirs(os.path.join(STUB, "api", "event"), exist_ok=True)
open(os.path.join(STUB, "__init__.py"), "w", encoding="utf-8").write("")
open(os.path.join(STUB, "api", "__init__.py"), "w", encoding="utf-8").write(
    "class _L:\n    def __getattr__(self, n):\n        return lambda *a, **k: None\n\n\nlogger = _L()\n")
open(os.path.join(STUB, "api", "event", "__init__.py"), "w", encoding="utf-8").write(
    "class AstrMessageEvent:\n    pass\n\n\nclass MessageChain:\n    pass\n")

# 先设日志根，再 import（顺序是纪律，不是风格）
os.environ["AB_PLUGIN_LOG_ROOT"] = os.path.join(BASE, "_log")
sys.path.insert(0, BASE)

R = []


def rec(name, expect, got, ok):
    R.append((name, expect, got, ok))
    print("%-46s 期望=%-24s 实读=%-24s %s" % (name, str(expect)[:24], str(got)[:24], "PASS" if ok else "FAIL"))


# ---- 1 compile ----
for f in FILES:
    src = open(os.path.join(SRC, f), encoding="utf-8").read()
    try:
        compile(src, f, "exec")
        rec("1 compile " + f, "OK", "OK", True)
    except SyntaxError as e:
        rec("1 compile " + f, "OK", str(e), False)

g = importlib.import_module("data.plugins.astr-tools.tools_gates")
nc = importlib.import_module("data.plugins.astr-tools.tools_napcat")
c = importlib.import_module("data.plugins.astr-tools.tools_const")

pl = sys.modules.get("data.plugins.astr-tools.pluginlog")
rec("0 pluginlog 来自 scratch 假包", BASE.lower(), getattr(pl, "__file__", "?").lower()[:24],
    BASE.lower() in str(getattr(pl, "__file__", "")).lower())

# ---- 2 _texts_in 递归（含 control group）----
T = g._texts_in
for key in ("msg", "summary", "prompt", "text", "content"):
    got = T({"group_id": "12345", key: "抱抱你"})
    rec("2 键 %s 承载「抱抱你」能取到" % key, "含抱抱你", got, any("抱抱你" in s for s in got))

for name, payload in (("group_id=int", {"group_id": 12345}),
                      ("group_id=纯数字串", {"group_id": "12345"}),
                      ("uin=int", {"uin": 2901266793}),
                      ("纯数字串", {"text": "20261027"})):
    got = T(payload)
    rec("2 控制组 %s 不得取到" % name, "[]", got, got == [])

fwd = {"group_id": 1, "messages": [{"type": "node", "data": {"content": [
    {"type": "text", "data": {"text": "抱着你"}}]}}]}
got = T(fwd)
rec("2 合并转发嵌套仍能取到", "含抱着你", [s for s in got if "抱" in s], any("抱着你" in s for s in got))

b64 = {"message": [{"type": "image", "data": {"file": "base64://" + "A" * 20000}}]}
got = T(b64)
# 段类型名 "image" 会进候选（5 字符含字母）；要证明的是 base64 巨串没被当成正文
rec("2 base64 巨串不进候选（段类型名可留）", "无长串", [len(s) for s in got],
    all(not s.startswith("base64://") and len(s) <= 100 for s in got))

rec("2 单字中文「腿」仍进候选", "含腿", T({"text": "腿"}), T({"text": "腿"}) == ["腿"])
rec("2 单字母「a」不进候选", "[]", T({"text": "a"}), T({"text": "a"}) == [])

# ---- 3 端到端：S8 对「换了键名」的载荷也拦 ----
calls = []
nc._call = lambda path, payload, timeout=15: (calls.append(path), {"status": "ok"})[1]


class Ev:
    unified_msg_origin = "aiocqhttp:GroupMessage:12345"
    def get_group_id(self):
        return "12345"


class Self:
    def _gate(self, key):
        return True


loop = asyncio.new_event_loop()
for name, payload in (("msg 键", {"group_id": "12345", "msg": "抱抱你"}),
                      ("summary 键", {"group_id": "12345", "summary": "抱抱你"}),
                      ("prompt 键", {"group_id": "12345", "prompt": "抱抱你"}),
                      ("控制组 日常话", {"group_id": "12345", "msg": "今天食堂有红烧肉"})):
    calls.clear()
    out = loop.run_until_complete(
        nc.onebot_action(Self(), Ev(), "send_group_msg", json.dumps(payload, ensure_ascii=False)))
    wanted = 0 if "抱抱你" in str(payload) else 1
    rec("3 端到端 %s → _call=%d" % (name, wanted), "_call=%d" % wanted,
        "_call=%d/%s" % (len(calls), out[:4]), len(calls) == wanted)

# ---- 4 _conf_schema.json：用框架自己的加载器 ----
SCHEMA = os.path.join(SRC, "_conf_schema.json")
raw = open(SCHEMA, encoding="utf-8").read()
try:
    plain = json.loads(raw)
    rec("4a schema 是合法 JSON", "OK", "OK", True)
except Exception as e:
    plain = {}
    rec("4a schema 是合法 JSON", "OK", type(e).__name__, False)

rec("4b 只暴露 5 个闸键", sorted(c.GATE_DEFAULTS), sorted(plain), sorted(plain) == sorted(c.GATE_DEFAULTS))

# 框架侧（加载器 / 默认值 / 变异）在 judge-task56-schema.py：本件往 sys.path 塞了 astrbot 桩，
# 在这里 import 真框架会撞桩（实测 ModuleNotFoundError: astrbot.core），所以拆成两件。

# ---- 5 日志目录没被污染 ----
prod_after = sorted(os.listdir(LOG_PROD)) if os.path.isdir(LOG_PROD) else []
rec("5 生产日志目录文件数不变", len(prod_before), len(prod_after), prod_before == prod_after)

print("")
fails = [r for r in R if not r[3]]
print("PASS=%d FAIL=%d" % (len(R) - len(fails), len(fails)))
for f in fails:
    print("  FAIL", f[0], f[2])
sys.exit(1 if fails else 0)