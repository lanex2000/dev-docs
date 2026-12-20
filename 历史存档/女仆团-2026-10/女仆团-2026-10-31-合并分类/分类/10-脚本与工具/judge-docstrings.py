# -*- coding: utf-8 -*-
r"""task-41 判据：四个 @filter.llm_tool 的 docstring 瘦身。

判什么：
  1 compile 五件全过；
  2 raw __doc__ 字数（lead 基线口径）前→后都在表里、且改后 ≤120；
  3 参数名与顺序一字不改：签名 AST 与 docstring_parser 解析出的参数都要与 HEAD 版一致；
  4 事故叙述不在 docstring 里，改成 # 注释留在代码里。
跑法：D:\AstrBot\backend\python\python.exe E:\Dev\Cache\dsh-scratch\judge-docstrings.py
"""
import ast
import subprocess
import sys

import docstring_parser as dp

D = r"C:\Users\LANE\.astrbot\data\plugins\astr-tools"
FILES = ["main.py", "tools_const.py", "tools_gates.py", "tools_napcat.py", "tools_search.py"]
TOOLS = ["web_search", "web_fetch", "recall_messages", "onebot_action"]
INCIDENT = ["10-27", "都撤了", "delete_msg 与群管", "NC 调试台"]
fails = []


def check(name, cond, detail=""):
    print(("PASS  " if cond else "FAIL  ") + name + ("  " + detail if detail else ""))
    if not cond:
        fails.append(name)


# ---- 1 compile ----
for f in FILES:
    src = open(D + "\\" + f, encoding="utf-8").read()
    try:
        compile(src, f, "exec")
        check("1 compile " + f, True)
    except SyntaxError as e:
        check("1 compile " + f, False, str(e))

# ---- 取 HEAD 版真值 ----
head_src = subprocess.run(["git", "-C", r"C:\Users\LANE\.astrbot\data\plugins",
                           "show", "HEAD:astr-tools/main.py"],
                          capture_output=True).stdout.decode("utf-8")
now_src = open(D + "\\main.py", encoding="utf-8").read()


def grab(src):
    tree = ast.parse(src)
    out = {}
    for node in ast.walk(tree):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)) and node.name in TOOLS:
            args = [a.arg for a in node.args.args if a.arg not in ("self", "event")]
            out[node.name] = (args, ast.get_docstring(node, clean=False))
    return out


head, now = grab(head_src), grab(now_src)

# ---- 2 字数前→后 ----
print("")
print("  工具             前   后   模型可见文本")
for t in TOOLS:
    before = len(head[t][1])
    after = len(now[t][1])
    parsed = dp.parse(now[t][1])
    visible = len((parsed.short_description or "").strip()) + sum(
        len((p.description or "").strip()) for p in parsed.params)
    print("  %-16s %4d %4d   %d" % (t, before, after, visible))
    check("2 %s 改后 raw ≤120" % t, after <= 120, "raw=%d" % after)

# ---- 3 参数名与顺序 ----
for t in TOOLS:
    check("3a %s 签名参数与顺序未变" % t, head[t][0] == now[t][0], str(now[t][0]))
    parsed = [p.arg_name for p in dp.parse(now[t][1]).params]
    check("3b %s docstring 参数与签名同序同数" % t, parsed == now[t][0],
          "docstring=" + str(parsed) + " 签名=" + str(now[t][0]))

# ---- 4 事故叙述挪注释 ----
for t in TOOLS:
    doc = now[t][1]
    leaked = [w for w in INCIDENT if w in doc]
    check("4a %s docstring 里没有事故叙述" % t, not leaked, str(leaked))
com = "\n".join(ln for ln in now_src.split("\n") if ln.lstrip().startswith("#"))
for w in ("10-27", "都撤了", "delete_msg", "调试台"):
    check("4b 注释里保留了「%s」" % w, w in com, "")

print("----")
print("FAILS:", len(fails), fails)
sys.exit(1 if fails else 0)