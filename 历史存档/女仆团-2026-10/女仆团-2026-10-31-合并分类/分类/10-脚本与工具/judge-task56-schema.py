# -*- coding: utf-8 -*-
r"""task-56 判据（二）：_conf_schema.json 走框架真实加载链路。

单独一件：judge-task56.py 为了 import 插件把 scratch 的 astrbot 桩插进了 sys.path，
这件的 astrbot 必须是**真框架**，混在一起会互相打架（实测 ModuleNotFoundError: astrbot.core）。
跑法：D:\AstrBot\backend\python\python.exe E:\Dev\Cache\dsh-scratch\judge-task56-schema.py
"""
import json
import os
import sys

SRC = r"C:\Users\LANE\.astrbot\data\plugins\astr-tools"
SCHEMA = os.path.join(SRC, "_conf_schema.json")
const_src = open(os.path.join(SRC, "tools_const.py"), encoding="utf-8").read()
ns = {}
exec(compile(const_src, "tools_const.py", "exec"), ns)      # const 零 import，可直接 exec
GATE_DEFAULTS = ns["GATE_DEFAULTS"]

sys.path.insert(0, r"D:\AstrBot\backend\app")
from astrbot.core.config.astrbot_config import AstrBotConfig
from astrbot.core.star.star_manager import PluginManager

R = []


def rec(name, expect, got, ok):
    R.append((name, ok))
    print("%-44s 期望=%-22s 实读=%-22s %s" % (name, str(expect)[:22], str(got)[:22], "PASS" if ok else "FAIL"))


raw = open(SCHEMA, encoding="utf-8").read()
try:
    json.loads(raw)
    rec("a 合法 JSON", "OK", "OK", True)
except Exception as e:
    rec("a 合法 JSON", "OK", type(e).__name__, False)

rec("b 无 BOM / UTF-8", "utf-8", raw[:1].encode("unicode_escape").decode(), not raw.startswith("\ufeff"))

schema = PluginManager._load_plugin_config_schema(SCHEMA)   # 框架真实加载函数（star_manager.py:611）
rec("c 框架加载器读得出 5 键", 5, len(schema), len(schema) == 5)
rec("d 键集合 == GATE_DEFAULTS", sorted(GATE_DEFAULTS), sorted(schema), sorted(schema) == sorted(GATE_DEFAULTS))

defaults = AstrBotConfig._config_schema_to_default_config(None, schema)   # star_manager.py:1167 调的同一套
rec("e 框架算出的默认值 == GATE_DEFAULTS", dict(GATE_DEFAULTS), defaults,
    all(defaults.get(k) == v for k, v in GATE_DEFAULTS.items()) and len(defaults) == len(GATE_DEFAULTS))

bad = json.loads(raw)
bad["group_text"]["type"] = "boolx"
ok = False
try:
    AstrBotConfig._config_schema_to_default_config(None, bad)
except TypeError:
    ok = True
rec("f 变异（非法 type）被框架拒", "TypeError", "TypeError" if ok else "没拒", ok)

missing = json.loads(raw)
del missing["recall_window_min"]
d2 = AstrBotConfig._config_schema_to_default_config(None, missing)
rec("g 少一个键 ⇒ 默认配置也少一个（说明 schema 是唯一真源）", 4, len(d2), len(d2) == 4)

print("")
fails = [r for r in R if not r[1]]
print("PASS=%d FAIL=%d" % (len(R) - len(fails), len(fails)))
for f in fails:
    print("  FAIL", f[0])
sys.exit(1 if fails else 0)