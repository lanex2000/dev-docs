"""P1 自检：撤回判读三级降级（不打 AstrBot，桩掉框架依赖）。判据见任务书 P1。"""
import asyncio, importlib.util, os, sys, types

PLUG = r"C:\Users\LANE\.astrbot\data\plugins\astr-tools"

def _stub(name, **attrs):
    m = types.ModuleType(name)
    for k, v in attrs.items():
        setattr(m, k, v)
    sys.modules[name] = m
    return m

pkg = _stub("astrpkg"); pkg.__path__ = [PLUG]
_stub("astbot_dummy")
_stub("astrbot"); _stub("astrbot.api"); _stub("astrbot.api.event", AstrMessageEvent=object)
logs = []
_stub("astrpkg.pluginlog", exc=lambda *a, **k: logs.append(("exc", a)),
      info=lambda *a, **k: logs.append(("info", a)), warn=lambda *a, **k: logs.append(("warn", a)),
      error=lambda *a, **k: logs.append(("error", a)), log=lambda *a, **k: logs.append(("log", a)))
_stub("astrpkg.napcat_api", _call=lambda *a, **k: {"status": "ok", "data": {}})
_stub("astrpkg.tools_const", DEL_TIMEOUT=5, RECALL_JUDGE_SYS="sys", RECALL_BOOT_MARKS=("上线",),
      RECALL_CAND_MAX=12, RECALL_CONCL_MARKS=("结论",), WINDOW_SEC=120)
_stub("astrpkg.tools_gates", _int_arg=lambda v, d, lo, hi: int(v) if str(v).isdigit() else d)

def load(mod):
    spec = importlib.util.spec_from_file_location("astrpkg." + mod, os.path.join(PLUG, mod + ".py"))
    m = importlib.util.module_from_spec(spec)
    sys.modules["astrpkg." + mod] = m
    spec.loader.exec_module(m)
    return m

R = load("tools_recall")

def cands(texts):
    return [{"id": 100 + i, "age": 10 + i, "text": t, "src": "bot"} for i, t in enumerate(texts)]

async def slow(u, c):
    await asyncio.sleep(5)
    return "100,101"

async def main():
    dup = cands(["碗给我，我盛好端过去", "碗给我，我盛好端过去呀", "碗给我，我盛好端过去啊"])
    v = await R.judge_recall("这几条都撤", dup, model_call=slow, timeout=0.2, scope="plural")
    print("CASE1 相似3条+模型超时 ->", v)
    assert v["ids"] == [100, 101, 102], v
    assert v["level"] == "rule", v

    diff = cands(["今天风大", "锅里的汤端下来了", "窗帘拉开一半"])
    v2 = await R.judge_recall("这几条都撤", diff, model_call=slow, timeout=0.2, scope="plural")
    print("CASE2 不相似3条+复数+超时 ->", v2)
    assert v2["level"] == "rule_fallback", v2
    assert v2["ids"] == [100, 101, 102], v2
    assert "plural_floor" in v2["reason"], v2

    v3 = await R.judge_recall("这条", diff, model_call=slow, timeout=0.2, scope="single")
    print("CASE3 不相似+单数+超时 ->", v3)
    assert v3["ids"] == [] and v3["level"] == "none", v3

    async def empty(u, c): return ""
    v4 = await R.judge_recall("这几条都撤", diff, model_call=empty, timeout=1.0, scope="plural")
    print("CASE4 模型空返回+复数 ->", v4)
    assert v4["level"] == "rule_fallback" and len(v4["ids"]) == 3, v4

    async def good(u, c): return "101"
    v5 = await R.judge_recall("这几条都撤", diff, model_call=good, timeout=1.0, scope="plural")
    print("CASE5 模型正常 ->", v5)
    assert v5["level"] == "model" and v5["ids"] == [101], v5

    n = {"c": 0}
    async def counted(u, c):
        n["c"] += 1; return "100"
    await R.judge_recall("这几条都撤", dup, model_call=counted, timeout=1.0, scope="plural")
    print("CASE6 规则命中时模型调用次数=", n["c"])
    assert n["c"] == 0, "规则命中不许调模型（判据⑥）"
    print("ALL PASS")

asyncio.run(main())