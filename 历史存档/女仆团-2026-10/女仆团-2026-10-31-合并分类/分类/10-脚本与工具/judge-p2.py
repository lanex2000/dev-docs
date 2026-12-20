"""P2 自检：跨回合同内容闸（不打 AstrBot，桩掉框架依赖）。"""
import asyncio, importlib.util, os, sys, types

PLUG = r"C:\Users\LANE\.astrbot\data\plugins\astr-core"

def _stub(name, **attrs):
    m = types.ModuleType(name)
    for k, v in attrs.items():
        setattr(m, k, v)
    sys.modules[name] = m
    return m

pkg = _stub("corepkg"); pkg.__path__ = [PLUG]
_stub("astrbot"); _stub("astrbot.api", star=types.SimpleNamespace(Star=object, Context=object))
_stub("astrbot.api.event", AstrMessageEvent=object)
logs = []
_stub("corepkg.pluginlog", exc=lambda *a, **k: logs.append(("exc", a)),
      info=lambda *a, **k: logs.append(("info", a, k)), warn=lambda *a, **k: logs.append(("warn", a, k)),
      error=lambda *a, **k: logs.append(("error", a)), log=lambda *a, **k: logs.append(("log", a, k)))

def load(mod):
    spec = importlib.util.spec_from_file_location("corepkg." + mod, os.path.join(PLUG, mod + ".py"))
    m = importlib.util.module_from_spec(spec)
    sys.modules["corepkg." + mod] = m
    spec.loader.exec_module(m)
    return m

C = load("core_const")
G = load("core_guard")

class Comp:
    def __init__(self, t): self.text = t
class Res:
    def __init__(self, t): self.chain = [Comp(t)]
class Ev:
    def __init__(self, t): self._r = Res(t); self.unified_msg_origin = "Lane的大Bot:FriendMessage:771126903"; self._x = {}
    def get_result(self): return self._r
    def get_extra(self, k, d=None): return self._x.get(k, d)
    def set_extra(self, k, v): self._x[k] = v

LONG = "碗给我，我盛好端过去，手贴上后腰，别动，汤在锅里温着"
LONG2 = "碗给我，我盛好端过去，手贴上后腰，别动，汤在锅里温着。"

async def main():
    og = G.OutputGuard(None)
    e1 = Ev(LONG); await G.OutputGuard.guard(og, e1)
    assert len(e1.get_result().chain) == 1, "第一次不该被拦"
    e2 = Ev(LONG2); await G.OutputGuard.guard(og, e2)
    print("CASE1 同段+标点差异 → chain 长度", len(e2.get_result().chain))
    assert len(e2.get_result().chain) == 0, "第二次应被拦（相似≥0.9）"
    hit = [x for x in logs if x[0] == "info" and "dup_send" in str(x[2])]
    print("CASE1 dup_send 日志条数", len(hit), "|", str(hit[0][2])[:80] if hit else "")
    assert hit, "必须留 dup_send 日志"

    e3 = Ev("在"); await G.OutputGuard.guard(og, e3)
    e4 = Ev("在"); await G.OutputGuard.guard(og, e4)
    print("CASE2 短应答重复 → chain 长度", len(e4.get_result().chain))
    assert len(e4.get_result().chain) == 1, "短文本不该拦"

    e5 = Ev("锅里的汤我端下来了，灶上的火关了，屋里比刚才想的凉")
    await G.OutputGuard.guard(og, e5)
    print("CASE3 换内容 → chain 长度", len(e5.get_result().chain))
    assert len(e5.get_result().chain) == 1, "不同内容不该拦"

    # 窗口过期：把时间戳拨回去
    key = G._sess_key(e5)
    txt, _ts = G._LAST_SENT[key]
    G._LAST_SENT[key] = (txt, _ts - (C._DUP_SEND_WINDOW_S + 5))
    e6 = Ev(LONG2); await G.OutputGuard.guard(og, e6)
    print("CASE4 超窗口 → chain 长度", len(e6.get_result().chain))
    assert len(e6.get_result().chain) == 1, "超窗口不该拦"
    print("ALL PASS")

asyncio.run(main())