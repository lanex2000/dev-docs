#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""验收自检器（只读）——把《验收方案-20261028》的 G1-G8 / V1-V10 落成能跑的三态表。

用法：
  py -3 check-acceptance.py                # 快跑：静态类 + 自比控制组（十几秒）
  py -3 check-acceptance.py --slow         # 加跑夹具确定性（V6，两趟 sim）与基线（V1/V2）
  py -3 check-acceptance.py --extra-root X # 额外扫一个目录（用于「改坏临时件能红」的反证）

铁律（本脚本自己的口径）：
  1) **只读**：不写任何插件文件；py_compile 的字节码走 PYTHONPYCACHEPREFIX 落到临时目录，
     sim 的输出也落临时目录，跑完删。⚠ 2026-10-28 实测：直接 py_compile 会在插件目录里撒 __pycache__ ✗
  2) 三态只有 PASS / FAIL / SKIP；**SKIP 必须给理由**，不许静默当通过。
  3) 每行都带读数（数字或路径），没有读数的一律 FAIL——防「跑过了」这种无证据结论。
  4) 零命中结论必须带控制组（G4 用已知必然命中的名字做对照）。
  5) 所有子进程输出按 UTF-8 解：本机默认 gbk，读中文输出会抛 UnicodeDecodeError（2026-10-28 实测，reader 线程里炸，主流程照样往下跑 ✗）。
"""

import argparse
import ast
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

AB_ROOT = Path("C:/Users/LANE/.astrbot/data/plugins")
DSH_ROOT = Path("E:/Dev/DSH-Plugins")
PLAN_DOC = Path("C:/Users/LANE/Desktop/AB侧文档/06-落实核对/验收方案-20261028.md")
AB_PLUGINS = ["astr-pulse", "astr-core", "astr-memory", "astr-tools"]

ROWS = []
V1_SEEDS_OVERRIDE = ""   # 由 --v1-seeds 注入（反证用），空＝照基线 meta.seeds


def emit(cid, name, status, reading):
    ROWS.append((cid, name, status, reading))
    print("%-4s %-4s %-30s %s" % (cid, status, name, reading))


PY_DUP = []   # 去重掉的重叠件（roots 里 astr-pulse 与 astr-pulse/spec 会重复枚举 spec 下的脚本）


def py_files(roots):
    """把 roots 下所有 .py 收敛成**唯一**一份。

    ⚠ 2026-10-28 验收打回（第二轮①）：roots 同时给了 astr-pulse 与 astr-pulse/spec，
      spec 是前者子目录 ⇒ rglob 两遍都把 spec/*.py 数进去，报「40 件」而盘上只有 38 件。
      按 resolve 后的路径去重（Windows 大小写不敏感，统一 lower），并记下重复的件以便读数里明说。
    """
    out, seen = [], set()
    del PY_DUP[:]
    for r in roots:
        p = Path(r)
        if not p.exists():
            continue
        for f in sorted(p.rglob("*.py")):
            if "__pycache__" in f.parts:
                continue
            key = str(f.resolve()).lower()
            if key in seen:
                PY_DUP.append(f)
                continue
            seen.add(key)
            out.append(f)
    return out


def read_lines(path):
    return path.read_text(encoding="utf-8", errors="replace").splitlines()


def g1_compile(files, cache_dir):
    """G1 编译：用 -m py_compile 逐件编，字节码不许落插件目录。"""
    env = dict(os.environ)
    env["PYTHONPYCACHEPREFIX"] = str(cache_dir)
    bad = []
    for f in files:
        r = subprocess.run([sys.executable, "-m", "py_compile", str(f)],
                           capture_output=True, text=True, encoding="utf-8", errors="replace", env=env)
        if r.returncode != 0:
            # ⚠ 2026-10-28 实测：写成 (f, X)[0] 会被解析成「取元组第 0 项」⇒ bad 里全是 Path，报 TypeError。
            #   必须把 X 整个用一层括号括起来才是「X 的首元素」。
            bad.append((f, ((r.stderr or "").strip().splitlines()[-1:] or [""])[0]))
    if bad:
        emit("G1", "编译", "FAIL", "%d/%d 件编译失败，首例 %s :: %s" % (len(bad), len(files), bad[0][0].name, bad[0][1]))
    else:
        emit("G1", "编译", "PASS", "%d 件全部 exit 0（字节码落临时目录）" % len(files))


def scan_except(files):
    """把每个 except 的「体」抓出来（同行体＋缩进块体），供 G2/G3 共用。"""
    found = []
    for f in files:
        lines = read_lines(f)
        for i, line in enumerate(lines):
            s = line.strip()
            if not s.startswith("except"):
                continue
            indent = len(line) - len(line.lstrip())
            if ":" not in s:
                continue
            tail = s.split(":", 1)[1].strip()
            if tail.startswith("#"):
                tail = ""      # ⚠ 2026-10-28 实测：`except X:  # noqa` 的行内注释会被当成语句体 ⇒ 127 处假红。注释不是体，往下扫块。
            body = []
            if tail:
                body.append(tail)
            else:
                j = i + 1
                while j < len(lines):
                    nxt = lines[j]
                    if not nxt.strip():
                        j += 1
                        continue
                    ind = len(nxt) - len(nxt.lstrip())
                    if ind <= indent:
                        break
                    body.append(nxt.strip())
                    j += 1
            found.append((f, i + 1, indent, body, lines[max(0, i - 1):i + 1]))
    return found


def g2_empty_except(blocks):
    """G2 空体：同行 pass 或块体只有 pass/... 且无注释理由 ⇒ 违规。"""
    bad = []
    for f, ln, _ind, body, _ctx in blocks:
        code = [b for b in body if not b.startswith("#")]
        if not code:
            bad.append((f, ln, "无语句"))  # 带完整名，main.py 四个插件都有
            continue
        if len(code) == 1 and code[0] in ("pass", "...", "continue"):
            reason = any("可吞" in b or "why:" in b for b in body)
            if not reason:
                bad.append((f, ln, code[0] + " 无理由"))
    if bad:
        emit("G2", "空体 except", "FAIL", "%d 处无理由，首例 %s:%d（%s）" % (len(bad), bad[0][0].parent.name + "/" + bad[0][0].name, bad[0][1], bad[0][2]))
    else:
        emit("G2", "空体 except", "PASS", "%d 个 except 块，0 处「只有 pass 且无理由」" % len(blocks))


KEEP = ("log", "logger", "warn", "swallow(", "raise", "print(")


CTRL_EXC = ("CancelledError", "KeyboardInterrupt", "GeneratorExit", "SystemExit")
ALLOW_PATH = Path("C:/Users/LANE/Desktop/AB侧文档/06-落实核对/验收/g3-allowlist.json")
G4_ALLOW_PATH = Path("C:/Users/LANE/Desktop/AB侧文档/06-落实核对/验收/g4-allowlist.json")


def load_allow():
    """G3 白名单：{file, line, reason} 三元组列表；缺文件即空表。

    为什么要有：有些 return-only 的 except 是真合理的（停机/无数据快速返回），
    但**只放行列出的那几条**，其余照样红——防「一次放行变永久假绿」。
    """
    if not ALLOW_PATH.exists():
        return []
    return json.loads(ALLOW_PATH.read_text(encoding="utf-8")).get("allow", [])


def g3_silent(blocks):
    """G3 静默失败：留痕 / 抛 / 注释写明可吞，三选一必中。

    豁免：控制流异常（CancelledError 等）本来就是「停机信号」，不该记日志——
    ⚠ 2026-10-28 实测：不豁免会把 `except asyncio.CancelledError: return` 判红 ✗
    """
    allow = load_allow()
    allowed, bad = 0, []
    for f, ln, _ind, body, ctx in blocks:
        head = ctx[-1] if ctx else ""
        if any(k in head for k in CTRL_EXC):
            continue
        blob = " ".join(body)
        if any(k in blob for k in KEEP):
            continue
        if "可吞" in blob or any("可吞" in c for c in ctx):
            continue
        code = [b for b in body if not b.startswith("#")]
        if code and (code[0].startswith("return") or code[0].startswith("drives =") or code[0].startswith("raw =")):
            if any(a.get("file") == f.name and int(a.get("line", -1)) == ln for a in allow):
                allowed += 1
                continue
            bad.append((f, ln, code[0][:36]))
    if bad:
        emit("G3", "静默失败三选一", "FAIL", "%d 处只 return/赋值不报（白名单放行 %d 条），首例 %s:%d（%s）" % (len(bad), allowed, bad[0][0].parent.name + "/" + bad[0][0].name, bad[0][1], bad[0][2]))
    else:
        emit("G3", "静默失败三选一", "PASS", "%d 个 except 块全部有留痕/抛/理由" % len(blocks))


def load_g4_allow():
    """G4 白名单：{file, name, why} 三元组；缺文件即空表（＝全部照判红）。

    为什么要有：宿主/框架按名字回调的空实现，仓内本来就不该有调用点——删了会改事件面。
    只放行 file+name 逐条对上的；缺 why 的条目照样放行但会在报告里被点名（见 README §12）。
    """
    if not G4_ALLOW_PATH.exists():
        return []
    return json.loads(G4_ALLOW_PATH.read_text(encoding="utf-8")).get("allow", [])


def _rel_of(path):
    """相对 AB_ROOT 的 posix 路径；外来的件（--extra-root）就用绝对路径。"""
    try:
        return str(Path(path).relative_to(AB_ROOT)).replace(os.sep, "/")
    except ValueError:
        return str(path).replace(os.sep, "/")


def _name_tokens(path):
    """把一份 .py 拆成「NAME 记号」列表：只留标识符，注释/字符串/docstring 全丢。

    ⚠ 2026-10-28（丙-06）：死代码判据数的是「这个名字有没有人**在代码里**用」。
      用整份文本做子串计数会把注释里出现的名字也算成引用（实测把 exc_tb 那种
      文件头「入口：…」写法当成使用者），于是真死代码被判活。
      解析失败（语法错）退化成「按行去掉 # 之后的部分」——宁可少算也不算错，
      因为语法错的件 G1 已经先判红，这里只是别让 G4 崩掉。
    """
    import io as _io
    import tokenize as _tk
    out = []
    try:
        with _io.open(path, "rb") as fh:
            for tok in _tk.tokenize(fh.readline):
                if tok.type == _tk.NAME:
                    out.append(tok.string)
    except (SyntaxError, IndentationError, _tk.TokenError):
        for line in read_lines(path):
            out.extend(line.split("#", 1)[0].replace("(", " ").replace(")", " ").replace(",", " ").split())
    return out


def g4_deadcode(files):
    """G4 死代码：模块级 def 名字全仓数 NAME 记号；零命中要配控制组。"""
    defs = []
    for f in files:
        for i, line in enumerate(read_lines(f)):
            if line.startswith("def ") and "(" in line:
                name = line[4:line.index("(")].strip()
                if name and not name.startswith("_"):
                    defs.append((f, i + 1, name))
    # ⚠ 2026-10-28（丙-06）：原来拿整份源码做子串计数 ⇒ 文件头注释里的「入口：… exc_tb」
    #   也被当成一次引用，于是真正没人调的 def 被判成「有人用」。引用只算**代码里的名字**：
    #   走 tokenize 只取 NAME 记号，注释与字符串（含 docstring）一律不计。
    names = {}
    for f in files:
        names[f] = _name_tokens(f)
    flat = [n for toks in names.values() for n in toks]
    # ⚠ 2026-10-28 验收打回（第二轮②）：四份共享件（abshared／pluginlog）里同名 def 各有一次，
    #   原来拿 flat.count(name) <= 1 判零引用 ⇒ 4 个 def 自己撑出「4 次出现」⇒ 真死代码被判活
    #   （pluginlog.exc_tb 就是这样躲过两轮）。现在先把**同名 def 数**扣掉，剩下的才算引用。
    defcount = {}
    for _f, _ln, _nm in defs:
        defcount[_nm] = defcount.get(_nm, 0) + 1
    allow = load_g4_allow()
    dead, passed = [], []
    for f, ln, name in defs:
        if flat.count(name) - defcount.get(name, 1) > 0:
            continue
        rel = _rel_of(f)
        # 白名单只对「file + name」两条都对上才放行；只对 name 不对 file 一律不放行（防同名件被顺手放走）
        if any(a.get("name") == name and str(a.get("file", "")).replace("\\", "/") == rel for a in allow):
            passed.append((rel, name))
            continue
        dead.append((f.name, ln, name))
    control = "_clamp"
    ctrl = flat.count(control)
    if ctrl <= 0:
        emit("G4", "死代码零引用", "FAIL", "**控制组失效**：搜 %s 得 0 命中 ⇒ 本判据不可信" % control)
        return
    tail = "；白名单放行 %d 个%s（引用数＝NAME 记号 − 同名 def 数）" % (len(passed), ("（" + "、".join(n for _r, n in passed) + "）") if passed else "")
    if dead:
        emit("G4", "死代码零引用", "FAIL", "%d 个公开函数零引用（控制组 %s=%d）%s，首例 %s:%d %s"
             % (len(dead), control, ctrl, tail, dead[0][0], dead[0][1], dead[0][2]))
    else:
        emit("G4", "死代码零引用", "PASS", "%d 个公开函数，0 零引用（控制组 %s=%d）%s" % (len(defs), control, ctrl, tail))


def eol_count(path):
    b = path.read_bytes()
    crlf = b.count(b"\r\n")
    lf = b.count(b"\n") - crlf
    return crlf, lf


def eol_shape(crlf, lf):
    """行尾**形态**（纯 LF／纯 CRLF／混合／空）——不记行数。

    ⚠ 2026-10-28 验收打回（丙-05）：拿「CRLF/LF 行数」当判据是假红——正常往文件里加 47 行
      纯 LF 代码，行数就变了，可行尾**形态**一点没变。行尾判据要防的是「被顺手规范化」
      （纯 LF ⇄ 纯 CRLF ⇄ 混合），不是「文件长了几行」。所以只比形态，不比行数。
    """
    if crlf and lf:
        return "mixed"
    if crlf:
        return "crlf"
    if lf:
        return "lf"
    return "empty"


SNAP = "line-endings.snapshot.json"


def g5_eol(files, ab_root, bless=False):
    """G5 行尾按字节：与改前快照比，变了就 FAIL 并指出哪件。

    快照只由 --bless 生成（默认跑绝不写插件目录——这是本脚本的只读铁律）；
    ⚠ 2026-10-28 实测：只报读数不判红等于没判据，行尾被顺手规范化也看不出来。
    """
    snapshot_path = ab_root / "astr-pulse" / "spec" / SNAP
    cur = {}
    for f in files:
        crlf, lf = eol_count(f)
        try:
            rel = str(f.relative_to(ab_root)).replace(os.sep, "/")
        except ValueError:
            rel = str(f)      # --extra-root 的件用绝对路径记，不与插件目录混
        cur[rel] = [crlf, lf]
    if bless:
        # 快照只存形态（老快照存的 [crlf,lf] 两数仍能读：形态由两者推出来，不必重 bless）
        snap = {rel: eol_shape(v[0], v[1]) for rel, v in cur.items()}
        snapshot_path.write_text(json.dumps(snap, indent=2, sort_keys=True) + "\n", encoding="utf-8")
        emit("G5", "行尾形态", "PASS", "已写入快照 %d 件（只存形态）→ %s" % (len(cur), snapshot_path.name))
        return
    if not snapshot_path.exists():
        emit("G5", "行尾按字节", "SKIP", "缺快照 %s（先跑一次 --bless 生成改前分布）" % SNAP)
        return
    old = json.loads(snapshot_path.read_text(encoding="utf-8"))
    changed, fresh = [], []
    for rel, (crlf, lf) in sorted(cur.items()):
        was = old.get(rel)
        if was is None:
            # ⚠ 2026-10-28（丙-05）：原来这里直接 continue ⇒ 新增件的行尾从来没被判过，
            #   报告却显示「N 件全部相同」，等于拿没验过的件凑数。现在必须显式报「新增，未比」。
            fresh.append(rel)
            continue
        was_shape = was if isinstance(was, str) else eol_shape(int(was[0]), int(was[1]))
        if eol_shape(crlf, lf) != was_shape:
            changed.append((rel, was_shape, eol_shape(crlf, lf)))
    if changed:
        rel, was, now = changed[0]
        emit("G5", "行尾形态", "FAIL", "%d 件行尾形态变了，首例 %s：%s→%s" % (len(changed), rel, was, now))
    elif fresh and len(fresh) == len(cur):
        emit("G5", "行尾形态", "SKIP", "%d 件全是新增、无对照（未比）：首例 %s" % (len(fresh), fresh[0]))
    elif fresh:
        emit("G5", "行尾形态", "PASS", "%d 件形态与快照相同；新增 %d 件未比（首例 %s）"
             % (len(cur) - len(fresh), len(fresh), fresh[0]))
    else:
        emit("G5", "行尾形态", "PASS", "%d 件形态与快照相同（纯 LF／纯 CRLF／混合；比形态不比行数）" % len(cur))



def g6_surface(ab_root, dsh_root):
    """G6 常量面/导出面：pulse_const 键集与 sha16；DSH 导出靠 node 探针（缺则 SKIP）。"""
    const = ab_root / "astr-pulse" / "pulse_const.py"
    if not const.exists():
        emit("G6", "常量面/导出面", "SKIP", "缺 %s" % const)
        return
    # ⚠ 2026-10-28（P6 拆件）：口径由「行首大写且带 = 的文本行」改成 **AST 顶层赋值名并集**。
    #   为什么：拆成 const/drives/pools/rules 之后，文本行口径每件只看到一部分名字——要么漏判、
    #   要么一拆就假红。判据要守的是「导出的常量名集合不变」，那就直接按语法树取名字。
    #   扫描面：astr-pulse/pulse_const*.py（主件 + 拆分件），并集去重后排序。
    names = []
    # 2026-10-28（P6-S1）：拆到 pulse_drives/pools/rules 之后，名字不再只在 pulse_const*.py 里；
    #   扫描面＝const 家族 ＋ 三件，并集口径不变（拆前拆后同值，判据 C1）。
    _files = sorted((ab_root / "astr-pulse").glob("pulse_const*.py")) + [
        ab_root / "astr-pulse" / "pulse_drives.py",
        ab_root / "astr-pulse" / "pulse_pools.py",
        ab_root / "astr-pulse" / "pulse_rules.py",
    ]
    for f in [x for x in _files if x.exists()]:
        tree = ast.parse(f.read_text(encoding="utf-8"))
        for node in tree.body:
            if isinstance(node, ast.Assign):
                tgt = node.targets
            elif isinstance(node, ast.AnnAssign):
                tgt = [node.target]
            else:
                continue
            for t in tgt:
                if isinstance(t, ast.Name):
                    names.append(t.id)
    keys = sorted(set(names))
    h = hashlib.sha256("|".join(keys).encode("utf-8")).hexdigest()[:16]
    probe = Path("E:/Dev/Cache/dsh-scratch/plug-check/exports-probe.mjs")
    node = shutil.which("node")
    if probe.exists() and node and dsh_root.exists():
        r = subprocess.run([node, str(probe)], capture_output=True, text=True, encoding="utf-8", errors="replace", cwd=str(dsh_root))
        n = len([x for x in (r.stdout or "").splitlines() if " :: " in x])
        emit("G6", "常量面/导出面", "PASS" if n else "SKIP",
             "pulse_const 键 %d 个 sha16=%s；DSH 导出探针 %d 件" % (len(keys), h, n))
    else:
        emit("G6", "常量面/导出面", "SKIP", "pulse_const 键 %d 个 sha16=%s；无 node 或探针" % (len(keys), h))


def g7_docs():
    if not PLAN_DOC.exists():
        emit("G7", "文档一致", "SKIP", "缺验收方案：%s" % PLAN_DOC.name)
        return
    emit("G7", "文档一致", "SKIP", "需人工抽 ≥3 条读数复跑（本脚本不替人判文档）")


def g8_self():
    bad = [r for r in ROWS if not r[3].strip()]
    if bad:
        emit("G8", "判据可跑", "FAIL", "%d 行无读数" % len(bad))
    else:
        emit("G8", "判据可跑", "PASS", "%d 行全部有读数（跑不通即判据无效，不许算跳过）" % len(ROWS))


def v8_beat(sim_py):
    if not sim_py.exists():
        emit("V8", "覆盖率声明", "SKIP", "缺 spec/sim.py")
        return
    n = sim_py.read_text(encoding="utf-8", errors="replace").count("_beat")
    if n == 0:
        emit("V8", "覆盖率声明", "PASS", "sim.py 里 _beat 出现 0 次 ⇒ 决策链零覆盖，报告须写明")
    else:
        emit("V8", "覆盖率声明", "FAIL", "sim.py 里 _beat 出现 %d 次，与「零覆盖」的声明矛盾" % n)


def v9_ghost(sim_dir):
    """V9 幽灵判据：**spec/ 下的判据脚本逐个对盘**，方案提到的 spec 路径必须落地。

    ⚠ 2026-10-28 验收打回（第二轮③）：原口径只从方案正文抽「带 / 的 .py」，抽到 2 条就只判 2 条，
      盘上真正的脚本一个没对——判据资产有几件、在不在，全靠方案怎么写，方案漏写就不判。
      现在改成**双向**：①以盘为准：spec/*.py 逐个列出来（这才是判据资产的真身）；
      ②以方案为准：方案里写成 spec/xxx.py 的必须在 spec/ 里存在；
      ③scratch 探针（正文里裸文件名举例、实体在 E:/Dev/Cache 下）不算缺口，只登记个数。
    """
    on_disk = sorted(p.name for p in sim_dir.glob("*.py"))
    if not on_disk:
        emit("V9", "判据脚本对盘", "FAIL", "spec/ 下一个 .py 都没有（判据资产全丢）")
        return
    if not PLAN_DOC.exists():
        emit("V9", "判据脚本对盘", "SKIP", "缺验收方案；spec/ 现有 %d 个脚本：%s" % (len(on_disk), ",".join(on_disk)))
        return
    spec_refs, scratch, missing = set(), set(), []
    for line in read_lines(PLAN_DOC):
        for tok in line.replace("`", " ").replace("（", " ").replace("）", " ").replace(",", " ").split():
            tok = tok.strip("()[]：:，。")
            if not tok.endswith(".py") or "*" in tok:
                continue
            if tok.startswith("spec/"):
                spec_refs.add(tok)
            elif "/" in tok:
                scratch.add(tok)      # 别处的路径（scratch 探针等）：不是本仓判据资产，不算缺口
            else:
                scratch.add(tok)      # 裸文件名：正文举例，不算缺口
    for ref in sorted(spec_refs):
        if Path(ref).name not in on_disk:
            missing.append(ref)
    if missing:
        emit("V9", "判据脚本对盘", "FAIL", "方案提到但 spec/ 里没有：%s（盘上现有 %d 个：%s）"
             % (",".join(missing[:4]), len(on_disk), ",".join(on_disk)))
    else:
        emit("V9", "判据脚本对盘", "PASS", "spec/ 下 %d 个脚本逐个对盘（%s）；方案提到 %d 条 spec 路径全部落地；scratch 探针 %d 条不算缺口"
             % (len(on_disk), "、".join(on_disk), len(spec_refs), len(scratch)))


def v7_dtmin(sim_py):
    """V7 拍长无关性：先用源码判 --dt-min 是不是 int（int 就跑不出 5 秒）。"""
    if not sim_py.exists():
        emit("V7", "拍长无关性", "SKIP", "缺 spec/sim.py")
        return
    txt = sim_py.read_text(encoding="utf-8", errors="replace")
    seg = txt.split("dt-min", 1)
    is_int = "type=int" in seg[1][:200] if len(seg) > 1 else None
    if is_int is None:
        emit("V7", "拍长无关性", "SKIP", "sim.py 里找不到 --dt-min 定义")
    elif is_int:
        emit("V7", "拍长无关性", "SKIP", "--dt-min 仍是 type=int ⇒ 5 秒拍长跑不出，拍长无关性未验")
    else:
        emit("V7", "拍长无关性", "SKIP", "--dt-min 已支持小数，但需 --slow 双跑才有读数")


def latest_baseline(sim_dir):
    """取 spec 下**最新**的基线前缀（按 .values.json 的 mtime）。

    ⚠ 2026-10-28：写死 baseline-20261028 会假红——常量改过之后旧基线的 L1 天生不等。
    默认跟最新，让 V1 验的是「当前代码 vs 当前基线」，不是跟历史对账。
    """
    cands = sorted(sim_dir.glob("baseline-*.values.json"), key=lambda p: p.stat().st_mtime)
    if not cands:
        return sim_dir / "baseline-20261028"
    return Path(str(cands[-1])[: -len(".values.json")])


# V7 分两档上界（2026-10-28 大人令裁决）：cap 维贴 balance_table 的硬夹线，超调量 O(dt) 是
# 「每拍施加硬边界」的真实性质（非随机噪声），单列上界比强行拉平诚实；改 cap 施加方式会整体
# 移位 5 分钟读数、要重定基线，代价大于收益。解析式与实测见验收方案 §V 组「V7 为什么分两档上界」。
V7_CAP_DIMS = ("calm", "focus", "sleepiness")
V7_TOL = 0.6          # 非 cap 维
# cap 维上界由**解析式**推出来，不是拿实测反推：超调 ≈ 该维最大单拍变化率 × dt；
# 5 分钟拍 calm 单拍最大漂移实测 0.8 ⇒ 超调上界就是**一整拍**≈0.8，取 0.85 = 0.8 + 0.05 余量。
# ⚠ 本上界随 cap 维单拍漂移走：日后若调源让单拍漂移变大，要同步重算这个数。
# ⚠ 实测最坏 calm 0.813（贴 0.85 只余 0.037）——属紧贴天花板，换 seed 需复跑。
V7_TOL_CAP = 0.85     # cap 维（0.7 → 0.85，2026-10-28 大人令）


def v7_pitch_invariance(sim_py, tmp, second_dt="0.0833333", tol=V7_TOL, tol_cap=V7_TOL_CAP):
    """V7 拍长无关性：同一批事件在 5 分钟／5 秒两种拍长下，各维 p95 偏差判 PASS。

    口径（分两档）：非 cap 维 ≤ tol(0.6)；cap 维（V7_CAP_DIMS）≤ tol_cap(0.7)。

    为什么比 p95：p95 对噪声不敏感、又能抓住「按拍累加」的单位错。

    ⚠ 2026-10-28 验收打回（丙-11 附条）：脚本原写 tol=1.5、方案写 ≤0.6、实测 0.921 —— 两边都留着
      就等于「脚本偷偷放宽判据」：按方案该红的东西，脚本放绿了。现在按方案 0.6 收口，
      并在 README §11 记明：此刻 V7 是红（0.921 > 0.6），红得对——要么修拍长相关的那条源，
      要么拿实测重新定标并把新阈值写进方案，不许在脚本里单独放水。
    """
    if not sim_py.exists():
        emit("V7", "拍长无关性", "SKIP", "缺 spec/sim.py")
        return
    runs = {}
    for tag, dt in (("5min", "5"), ("second", second_dt)):
        prefix = tmp / ("v7" + tag)
        r = subprocess.run([sys.executable, str(sim_py), "--seeds", "7,11,23", "--days", "3",
                            "--dt-min", dt, "--out-prefix", str(prefix)],
                           capture_output=True, text=True, encoding="utf-8", errors="replace",
                           cwd=str(sim_py.parent.parent))
        vp = Path(str(prefix) + ".values.json")
        if r.returncode != 0 or not vp.exists():
            emit("V7", "拍长无关性", "SKIP", "%s 拍跑不出（dt-min=%s，exit=%d）" % (tag, dt, r.returncode))
            return
        runs[tag] = json.loads(vp.read_text(encoding="utf-8"))["all"]["dims"]
    worst, worst_dim, n = 0.0, "", 0
    worst_cap, worst_cap_dim = 0.0, ""
    bad = []
    for dim in sorted(runs["5min"]):
        a = float(runs["5min"][dim]["p95"])
        b = float(runs["second"][dim]["p95"])
        n += 1
        gap = abs(a - b)
        if dim in V7_CAP_DIMS:
            if gap > worst_cap:
                worst_cap, worst_cap_dim = gap, dim
            if gap > tol_cap:
                bad.append((gap, dim, a, b, tol_cap))
        else:
            if gap > worst:
                worst, worst_dim = gap, dim
            if gap > tol:
                bad.append((gap, dim, a, b, tol))
    detail = ("非 cap 维最大 %.3f（%s）≤ %.1f；cap 维 %d 条最大 %.3f（%s）≤ %.1f"
              % (worst, worst_dim, tol, len([d for d in runs["5min"] if d in V7_CAP_DIMS]),
                 worst_cap, worst_cap_dim, tol_cap))
    if bad:
        bad.sort(reverse=True)
        g, d, a, b, lim = bad[0]
        emit("V7", "拍长无关性", "FAIL", "%d 维里 %d 维超各自上界，最坏 %s：%.4f vs %.4f 差 %.3f > %.1f｜%s"
             % (n, len(bad), d, a, b, g, lim, detail))
    else:
        emit("V7", "拍长无关性", "PASS", "%d 维全部达标｜%s" % (n, detail))


def v5_selfcompare(cmp_py, baseline):
    """V5 自比控制组：自己比自己必须 0 差；有差说明判据不可信。

    基线是**前缀**（`baseline-20261028` 配 `.values.json` / `.anchors.json` 两件），
    ⚠ 2026-10-28 实测：按单个 .json 判存在会误打 SKIP ✗
    """
    if not cmp_py.exists() or not Path(str(baseline) + ".values.json").exists():
        emit("V5", "自比拒跑", "SKIP", "缺 compare-baseline.py 或基线文件")
        return
    r = subprocess.run([sys.executable, str(cmp_py), "--old", str(baseline), "--new", str(baseline), "--tol", "1e-4"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace", cwd=str(cmp_py.parent.parent))
    out = ((r.stdout or "") + (r.stderr or "")).strip()
    tail = out.splitlines()[-1] if out else ""
    # ⚠ 2026-10-28 验收打回（丙-08）：原来 rc!=0 和 rc==0 **两个分支都 PASS** ⇒ 这条判据恒真，
    #   永远红不了。自比控制组只有一种合法结果：compare-baseline 认出自比并**拒跑**（rc=2，
    #   VERDICT REFUSED）。若它真跑出 PASS（rc=0）、或跑出 rc=1 的普通 FAIL，都说明自比保护坏了。
    if r.returncode == 2 and "REFUSED" in out:
        emit("V5", "自比拒跑", "PASS", "自比 exit=2 且 VERDICT REFUSED（拒绝通过即正确）：%s" % tail[:44])
    elif r.returncode == 0:
        emit("V5", "自比拒跑", "FAIL", "自比竟然 exit=0（恒真保护失效，等于判据可被自己蒙过）：%s" % tail[:40])
    else:
        emit("V5", "自比拒跑", "FAIL", "自比 exit=%d 但不是 REFUSED（应 rc=2）：%s" % (r.returncode, tail[:40]))


def _l2_detail(out, limit=12):
    """把 compare-baseline 的 L2 输出压成「结论 ＋ 前 N 条逐维行」。

    ⚠ 2026-10-28 验收打回（第二轮④）：原来只留 splitlines()[-1:] —— V2 红的时候，
      逐维差异全被丢掉，读数只剩「VERDICT FAIL」一句，等于让人自己重跑才知道哪几维坏了。
      现在：结论行 ＋ 最多 limit 条差异行；超出的写明「另有 N 条」。
    """
    lines = [ln.rstrip() for ln in out.splitlines() if ln.strip()]
    if not lines:
        return "（无输出）"
    verdict = lines[-1]
    body = [ln.strip() for ln in lines[:-1]
            if (" vs " in ln or "差异" in ln or "dims" in ln or "delta" in ln or ">" in ln)]
    if not body:
        return verdict[:120]
    shown = body[:limit]
    more = "" if len(body) <= limit else "（另有 %d 条）" % (len(body) - limit)
    return "%s；差异 %d 条%s：%s" % (verdict[:40], len(body), more, " ｜ ".join(shown))


def v1v2_baseline(cmp_py, baseline, sim_py, tmp):
    """V1 元信息精确相等 + V2 数值面（--slow 才跑）。

    ⚠ 2026-10-28 实测两坑：
      1) sim 的真实参数是 **--out-prefix**（不是 --out，写错就永远「跑不出」）；
      2) 必须**照基线自己的 seeds/days/dt_min 跑**，否则 L1 天生不等，V2 得出来的红是假的。
    """
    bpath = Path(str(baseline) + ".values.json")
    if not (cmp_py.exists() and sim_py.exists() and bpath.exists()):
        emit("V1", "基线 L1", "SKIP", "缺夹具或基线")
        return
    base = json.loads(bpath.read_text(encoding="utf-8"))
    meta = base["meta"]
    # ⚠ 2026-10-28（B 定位）：sim 用 sort_keys 落盘，seeds 这个 dict 的键序会被排成 11,23,7；
    #   而 compare-baseline 的 L1 把 seeds 当**列表**精确比 ⇒ 按 dict 键序喂 --seeds 会把顺序带进去，L1 必红（假红）。
    #   口径：**按基线 meta.seeds 的列表顺序喂**，dict 键序一律不用。
    seeds = V1_SEEDS_OVERRIDE or ",".join(str(s) for s in base["meta"]["seeds"])
    prefix = tmp / "v1run"
    r = subprocess.run([sys.executable, str(sim_py), "--seeds", seeds, "--days", str(meta["days"]),
                        "--dt-min", str(meta["dt_min"]), "--out-prefix", str(prefix)],
                       capture_output=True, text=True, encoding="utf-8", errors="replace", cwd=str(sim_py.parent.parent))
    npath = Path(str(prefix) + ".values.json")
    if r.returncode != 0 or not npath.exists():
        emit("V1", "基线 L1", "SKIP", "夹具跑不出（exit=%d）：%s" % (r.returncode, ((r.stderr or "").strip().splitlines()[-1:] or [""])[0][:40]))
        return
    new = json.loads(npath.read_text(encoding="utf-8"))
    l1 = []
    if base["params"] != new["params"]:
        diff = [k for k in sorted(set(base["params"]) | set(new["params"]))
                if base["params"].get(k) != new["params"].get(k)]
        l1.append("params 差 %d 键（首例 %s：%s→%s）" % (len(diff), diff[0], base["params"].get(diff[0]), new["params"].get(diff[0])))
    if sorted(base["seeds"]) != sorted(new["seeds"]):
        l1.append("seed 集不同：%s vs %s" % (list(base["seeds"]), list(new["seeds"])))
    for k in ("days", "dt_min"):
        if base["meta"].get(k) != new["meta"].get(k):
            l1.append("%s 不同：%s vs %s" % (k, base["meta"].get(k), new["meta"].get(k)))
    if l1:
        emit("V1", "基线 L1", "FAIL", "元信息不等：%s" % "；".join(l1)[:110])
        emit("V2", "基线 L2", "SKIP", "L1 已不等，L2 比对无意义（先让批次一致）")
        return
    emit("V1", "基线 L1", "PASS", "params %d 键＋seeds %d 个＋days=%s／dt_min=%s 全部精确相等"
         % (len(base["params"]), len(base["seeds"]), meta["days"], meta["dt_min"]))
    c = subprocess.run([sys.executable, str(cmp_py), "--old", str(baseline), "--new", str(prefix), "--tol", "1e-4"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace", cwd=str(cmp_py.parent.parent))
    out = ((c.stdout or "") + (c.stderr or "")).strip()
    emit("V2", "基线 L2", "PASS" if c.returncode == 0 else "FAIL",
         "L2 比对 exit=%d：%s" % (c.returncode, _l2_detail(out)))


def v6_determinism(sim_py, tmp):
    """V6 夹具确定性：同 seed 两趟，values 段必须逐字节相同。"""
    if not sim_py.exists():
        emit("V6", "夹具确定性", "SKIP", "缺 spec/sim.py")
        return
    outs = []
    for i in (1, 2):
        p = tmp / ("det%d" % i)
        r = subprocess.run([sys.executable, str(sim_py), "--seeds", "1", "--days", "2", "--out-prefix", str(p)],
                           capture_output=True, text=True, encoding="utf-8", errors="replace", cwd=str(sim_py.parent.parent))
        vf = Path(str(p) + ".values.json")
        if r.returncode != 0 or not vf.exists():
            emit("V6", "夹具确定性", "SKIP", "第 %d 趟跑不出（exit=%d）" % (i, r.returncode))
            return
        outs.append(vf.read_bytes())
    if outs[0] == outs[1]:
        emit("V6", "夹具确定性", "PASS", "同 seed 两趟逐字节相同（%d 字节）" % len(outs[0]))
    else:
        emit("V6", "夹具确定性", "FAIL", "同 seed 两趟不同：%d vs %d 字节" % (len(outs[0]), len(outs[1])))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ab-root", default=str(AB_ROOT))
    ap.add_argument("--dsh-root", default=str(DSH_ROOT))
    ap.add_argument("--extra-root", action="append", default=[])
    ap.add_argument("--slow", action="store_true")
    ap.add_argument("--v1-seeds", default="", help="反证用：覆盖 V1 喂给 sim 的 seeds 串")
    ap.add_argument("--v7-second", default="0.0833333", help="V7 的第二档拍长（分钟），反证时传 300")
    ap.add_argument("--baseline", default="", help="基线前缀（省略＝spec 下最新的 baseline-*）")
    ap.add_argument("--bless", action="store_true", help="写 spec/line-endings.snapshot.json（唯一会写盘的模式）")
    ap.add_argument("--verbose", action="store_true")
    a = ap.parse_args()

    global V1_SEEDS_OVERRIDE
    V1_SEEDS_OVERRIDE = a.v1_seeds
    ab_root = Path(a.ab_root)
    roots = [ab_root / p for p in AB_PLUGINS] + [ab_root / "astr-pulse" / "spec"]
    roots += [Path(x) for x in a.extra_root]
    files = py_files(roots)
    print("== 验收自检 ==  根：%s%s  件数：%d（去重后；重叠 %d 件：%s）"
          % (ab_root, (" +额外 " + ",".join(a.extra_root)) if a.extra_root else "",
             len(files), len(PY_DUP), ",".join(sorted(p.name for p in PY_DUP)) or "无"))
    print("")

    tmp = Path(tempfile.mkdtemp(prefix="acceptance-"))
    try:
        g1_compile(files, tmp / "pycache")
        blocks = scan_except(files)
        g2_empty_except(blocks)
        g3_silent(blocks)
        g4_deadcode(files)
        g5_eol(files, ab_root, bless=a.bless)
        g6_surface(ab_root, Path(a.dsh_root))
        g7_docs()
        sim_dir = ab_root / "astr-pulse" / "spec"
        v7_pitch_invariance(sim_dir / "sim.py", tmp, a.v7_second)
        v8_beat(sim_dir / "sim.py")
        v9_ghost(sim_dir)
        base_prefix = Path(a.baseline) if a.baseline else latest_baseline(sim_dir)
        print("== 基线：%s（%s）" % (base_prefix.name, "指定" if a.baseline else "自动取最新"))
        v5_selfcompare(sim_dir / "compare-baseline.py", base_prefix)
        if a.slow:
            v1v2_baseline(sim_dir / "compare-baseline.py", base_prefix, sim_dir / "sim.py", tmp)
            v6_determinism(sim_dir / "sim.py", tmp)
        else:
            emit("V1", "基线 L1", "SKIP", "需 --slow（要跑夹具）")
            emit("V2", "基线 L2", "SKIP", "需 --slow（要跑夹具）")
            emit("V6", "夹具确定性", "SKIP", "需 --slow（两趟 sim）")
        emit("V3", "L3 锚点只打印", "SKIP", "人工读输出：锚点允许变，不据它判红绿")
        emit("V10", "报告可复跑", "SKIP", "需人工抽 ≥3 条读数")
        g8_self()
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    npass = sum(1 for r in ROWS if r[2] == "PASS")
    nfail = sum(1 for r in ROWS if r[2] == "FAIL")
    nskip = sum(1 for r in ROWS if r[2] == "SKIP")
    print("")
    print("== 总表：%d 行  PASS %d / FAIL %d / SKIP %d ==" % (len(ROWS), npass, nfail, nskip))
    if nfail:
        print("!! 有 FAIL：按《验收方案》§4 打回对应步骤，不许带红收口")
    return 1 if nfail else 0


if __name__ == "__main__":
    sys.exit(main())