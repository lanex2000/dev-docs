"""P6 实盘三例：用真 NapCat bot 日志（只读）验看护；不重启任何进程。"""
import importlib.util, json, os, sys, types
PLUG = r"C:\Users\LANE\.astrbot\data\plugins\astr-pulse"
pkg = types.ModuleType("pulse"); pkg.__path__ = [PLUG]; sys.modules["pulse"] = pkg
def mk(n, **a):
    m = types.ModuleType(n)
    for k, v in a.items(): setattr(m, k, v)
    sys.modules[n] = m; return m
mk("pulse.pluginlog", exc=lambda *a, **k: None, info=lambda *a, **k: None, warn=lambda *a, **k: None, error=lambda *a, **k: None, log=lambda *a, **k: None)
spec = importlib.util.spec_from_file_location("pulse.pulse_watch", os.path.join(PLUG, "pulse_watch.py"))
W = importlib.util.module_from_spec(spec); sys.modules["pulse.pulse_watch"] = W; spec.loader.exec_module(W)

print("candidates:", W.log_candidates())
L = W.log_candidates()[0]
print("default_exists:", os.path.exists(L), "size:", os.path.getsize(L) if os.path.exists(L) else -1)

# 例1 实盘：真实日志尾 200 行里认重连/离线行
lines = W.tail_lines(L)
hit = W.scan_offline(lines)
print("CASE1 实盘 scan_offline ->", hit)
assert hit and ("快速登录" in hit or "离线" in hit), hit

# 例2 实盘：note_offline 落状态 + offline_hint 出提示（读的同一份真日志）
at = W.note_offline()
hint = W.offline_hint()
print("CASE2 note_offline ->", at)
print("CASE2 offline_hint ->", hint[:90])
assert at and hint and "掉线" in hint and "没收到" in hint

# 例3 两条路径都不在：静默、不抛错
W.log_candidates = lambda: [r"Z:\nope\a.log", r"Z:\nope\b.log"]
try:
    got = W.note_offline()
    print("CASE3 双路径缺失 -> note_offline =", repr(got), "（未抛错）")
    assert got == ""
except Exception as e:
    raise AssertionError("不该抛错：%r" % e)

# 例4 只有 notice、没有接收行 ⇒ 不算入站（P3 口径用同一份日志）
recv = [x for x in W.tail_lines(L) if any(m in x for m in W.RECV_MARKS)]
notices = [x for x in W.tail_lines(L) if "[Notice]" in x]
print("CASE4 日志尾 200 行：接收行", len(recv), "条｜notice 行", len(notices), "条 ->", (notices[0][:70] if notices else ""))
print("ALL PASS")