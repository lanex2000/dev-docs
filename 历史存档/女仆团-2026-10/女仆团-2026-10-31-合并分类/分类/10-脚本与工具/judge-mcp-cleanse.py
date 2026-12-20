# -*- coding: utf-8 -*-
r"""task-14 判据：MCP 两项（llama_Vision 清理 / TTS 拆密）。

1) mcp_server.json 合法、剩 5 台、llama_Vision 不在。
2) TTS 不再引用 AB 运行时配置（grep 0；控制组＝改前实测 1 处 CFG_PATH）。
3) get_key 行为：环境变量 > key.txt；缺失/空文件都抛错不静默。
4) 参数校验路径不发请求：抓 urllib.request.urlopen，看它有没有被调到。

跑法：D:\AstrBot\backend\python\python.exe E:\Dev\Cache\dsh-scratch\judge-mcp-cleanse.py
"""
import hashlib
import importlib
import json
import os
import sys
import urllib.request

MCP = r"C:\Users\LANE\.astrbot\data\mcp_server.json"
LIVE_TTS = r"E:\Dev\Tools\_mcp\MiniMax_TTS_MCP\server.py"
BASE = r"E:\Dev\Cache\dsh-scratch\mjudge"
COPY_TTS = os.path.join(BASE, "server.py")
# 每次现拷一份（不在产品目录 import，避免留下 __pycache__ / server.log）
import shutil
os.makedirs(BASE, exist_ok=True)
shutil.copyfile(LIVE_TTS, COPY_TTS)

fails = []


def check(name, cond, detail=""):
    print(("PASS  " if cond else "FAIL  ") + name + ("  " + detail if detail else ""))
    if not cond:
        fails.append(name)


# ---- 1 mcp_server.json ----
raw = open(MCP, encoding="utf-8").read()
cfg = json.loads(raw)
srv = cfg["mcpServers"]
check("1a mcp_server.json 合法 JSON", True, "%d 字节" % len(raw.encode("utf-8")))
check("1b 剩 5 台", len(srv) == 5, ",".join(srv))
check("1c llama_Vision_MCP 已移除", "llama_Vision_MCP" not in srv, "")
check("1d 其余四台 + DshInbox 仍在",
      {"ComfyUI_Painting_MCP", "ncnn_Upscale_MCP", "MiniMax_TTS_MCP", "DshRelay", "DshInbox"} == set(srv), "")
check("1e 文件里不再有 llama_Vision 字样", "llama_Vision" not in raw, "")
# ⚠ 行尾必须按字节数：文本模式 open() 的 universal newlines 会把 CRLF 折成 LF（第一版栽在这，假红）
rawb = open(MCP, "rb").read()
check("1f 行尾仍是 CRLF", rawb.count(b"\r\n") == rawb.count(b"\n") and rawb.count(b"\r\n") > 0,
      "CRLF=%d LF=%d" % (rawb.count(b"\r\n"), rawb.count(b"\n")))

# ---- 2 TTS 不再引用 AB 运行时配置 ----
live = open(LIVE_TTS, encoding="utf-8").read()
check("2a 现盘 server.py 里 cmd_config 命中 0（改前实测 1）", live.count("cmd_config") == 0,
      "命中=%d" % live.count("cmd_config"))
check("2b 改成读 key.txt", "key.txt" in live and "KEY_FILE" in live, "")
check("2c 支持环境变量覆盖", "MINIMAX_API_KEY" in live, "")
sha = lambda b: hashlib.sha256(b).hexdigest()[:16]
check("2d 被测副本＝现盘", sha(open(LIVE_TTS, "rb").read()) == sha(open(COPY_TTS, "rb").read()), sha(open(COPY_TTS, "rb").read()))

sys.path.insert(0, BASE)
m = importlib.import_module("server")
KEY = os.path.join(BASE, "key.txt")

# ---- 3 get_key 行为 ----
open(KEY, "w", encoding="utf-8").write("sk-fake-for-test\n")
check("3a 从 key.txt 取到", m.get_key() == "sk-fake-for-test", m.get_key()[:6] + "***")
os.environ["MINIMAX_API_KEY"] = "sk-from-env"
check("3b 环境变量优先于文件", m.get_key() == "sk-from-env", m.get_key()[:6] + "***")
del os.environ["MINIMAX_API_KEY"]
open(KEY, "w", encoding="utf-8").write("\n")
try:
    m.get_key(); ok = False; msg = ""
except RuntimeError as e:
    ok, msg = True, str(e)
check("3c 空 key 文件抛错（不静默）", ok and "空" in msg, msg[:50])
os.remove(KEY)
try:
    m.get_key(); ok = False; msg = ""
except RuntimeError as e:
    ok, msg = True, str(e)
check("3d 缺 key 文件抛错（不静默）", ok and "缺少密钥文件" in msg, msg[:50])

# ---- 4 参数校验路径不发请求 ----
open(KEY, "w", encoding="utf-8").write("sk-fake-for-test\n")
sent = []


def fake_urlopen(req, timeout=None):
    sent.append(getattr(req, "full_url", "?"))
    raise AssertionError("判据失败：本不该发请求")


real = urllib.request.urlopen
urllib.request.urlopen = fake_urlopen
try:
    try:
        m.synth("")
        check("4a 空文本被参数校验拦下", False, "没抛错")
    except ValueError as e:
        check("4a 空文本被参数校验拦下", "text" in str(e), str(e)[:30])
    check("4b 空文本没发请求", sent == [], repr(sent))

    try:
        m.synth("你好", lang="xx")
        check("4c 非法 lang 被拦下", False, "没抛错")
    except ValueError as e:
        check("4c 非法 lang 被拦下", "lang" in str(e), str(e)[:30])
    check("4d 非法 lang 没发请求", sent == [], repr(sent))

    # 控制组：参数合格时一定会走到 urlopen（证明 4b/4d 不是恒真）
    try:
        m.synth("你好")
    except AssertionError:
        pass
    check("4e 控制组 参数合格会走到发送（被桩抓住）", len(sent) == 1, repr(sent))
finally:
    urllib.request.urlopen = real

# ---- 5 变异：把「缺文件抛错」改成静默 return "" ⇒ 3d 必须变红 ----
# 变异体：把「缺文件 → 抛错」整段换成「静默 return 空串」（按锚点切，别手拼引号）
start = live.index("    except FileNotFoundError:")
end = live.index(") from None", start) + len(") from None\n")
mut = live[:start] + '    except FileNotFoundError:\n        return ""\n' + live[end:]
assert "except FileNotFoundError:\n        return \"\"" in mut
open(os.path.join(BASE, "server_mut.py"), "w", encoding="utf-8").write(mut)
sys.modules.pop("server_mut", None)
sys.path.insert(0, BASE)
mm = importlib.import_module("server_mut")
if os.path.exists(KEY):
    os.remove(KEY)
try:
    v = mm.get_key(); silent = (v == "")
except RuntimeError:
    silent = False
check("M1 变异（缺文件静默返回）后 3d 变红", silent, "返回值=%r" % (v if 'v' in dir() else None))

# 收尾：假 key 文件不留在仓外目录（判据自带收尾）
if os.path.exists(KEY):
    os.remove(KEY)
print("----")
print("FAILS:", len(fails), fails)
sys.exit(1 if fails else 0)
