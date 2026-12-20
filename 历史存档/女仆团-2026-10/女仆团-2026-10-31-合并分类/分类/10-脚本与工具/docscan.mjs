#!/usr/bin/env node
// docscan.mjs —— 文档文本引用的**唯一**扫描器（T-09 / task-11，2026-10-29）
//
// 为什么要有这一支：合订轮同一批文档被三支扫描器量出三套数（863／1,249／687），
// 差在四条口径上：①围栏代码块里的命令行算不算引用 ②<域>.md/*.py 这类模板算不算死链
// ③仓外路径（E:/Dev/…、~/.astrbot/…）算不算失踪 ④`## 附` 之后的白名单附录算不算正文。
// 本件把这四条写死，并**只输出一次**，谁跑都一样。
//
// 用法：
//   node docscan.mjs                        # 扫默认根（本脚本上两级 = 合订根）
//   node docscan.mjs --root <dir>           # 指定根
//   node docscan.mjs --scope 01-大更新       # 只扫某子树（用于与旧扫描器对账）
//   node docscan.mjs --list dead            # 打印某一类的明细（dead|external|placeholder|inCode|appendix|ok）
//   node docscan.mjs --json                 # 额外打印整份 JSON（不写盘）
//   node docscan.mjs --ext md              # 只看某几种扩展名（对账旧扫描器用，逗号分隔）
//   node docscan.mjs --include-reports     # 把 05-梳理/报告 与 tools 也算进来（默认排除）
//   node docscan.mjs --soft                 # 即使有死链也 exit 0
// 退出码：无死链 0；有死链 1（--soft 恒 0）。只读：不写任何文件。

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, dirname, resolve, basename, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const flag = (n) => argv.includes(n);
const val = (n, dflt) => { const i = argv.indexOf(n); return i >= 0 && argv[i + 1] ? argv[i + 1] : dflt; };
const ROOT = resolve(val('--root', resolve(HERE, '..', '..')));
const SCOPE = val('--scope', '');
const BASE = SCOPE ? resolve(ROOT, SCOPE) : ROOT;

// ── 规则 1：扫哪些文件 ───────────────────────────────────────────────
// 只扫 .md/.txt（文本件）。docx/pdf 是二进制，引用关系不进本判据；
// .git / node_modules / __pycache__ / .venv 一律跳过（免把第三方内容算进来）。
const TEXT_EXT = new Set(['.md', '.txt']);
// 规则 1b：默认排除「工作记录」——05-梳理-20261029/报告（各块过程报告，里面全是命令行与临时路径）
// 与 tools（本脚本自己）。它们不是文档面，算进可解析率会把分母污染成噪声。
// 要连它们一起扫，加 --include-reports。
const INCLUDE_REPORTS = process.argv.includes('--include-reports');
const EXCLUDE_SUBSTR = INCLUDE_REPORTS ? [] : ['05-梳理-20261029/报告', '05-梳理-20261029\\报告', '05-梳理-20261029/tools'];
const isExcluded = (path) => EXCLUDE_SUBSTR.some((s) => path.split('\\').join('/').includes(s.split('\\').join('/')));
// 规则 1c：默认认全部文档扩展名；--ext md 只数 .md（旧三支扫描器都只数 .md/.txt，
// 这一条是把「1,249」这类旧数与本件对上号的关键）。
const EXT_FILTER = (val('--ext', '') || '').split(',').map((s) => s.trim()).filter(Boolean)
  .map((s) => (s.startsWith('.') ? s : '.' + s)).map((s) => s.toLowerCase());
// 只过滤「引用 token」的扩展名（不是源文件）：--ext md,.txt 就是老扫描器的口径。
const acceptToken = (tok) => (EXT_FILTER.length ? EXT_FILTER.includes(extname(tok).toLowerCase()) : true);
const SKIP_DIR = new Set(['.git', 'node_modules', '__pycache__', '.venv', 'dist', 'build']);
function walk(dir, acc = []) {
  let ents; try { ents = readdirSync(dir, { withFileTypes: true }); } catch { return acc; }
  for (const e of ents.sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (SKIP_DIR.has(e.name)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (TEXT_EXT.has(extname(e.name).toLowerCase()) && !isExcluded(p)) acc.push(p);
  }
  return acc;
}

// ── 规则 2：什么算「文本引用」 ─────────────────────────────────────
// 只认两种写法：①行内代码 span `...`  ②markdown 链接 [文本](路径)。
// 正文里裸写的路径（不带反引号、不在链接里）**不算**——它们没法可靠切词，
// 这一条正是「1,249 vs 863」差异的主因之一。
// 一个 token 要像路径：以已知扩展名结尾、不含空格、长度 3..200。
const PATH_EXT = new Set(['.md', '.txt', '.docx', '.doc', '.pdf', '.json', '.ps1', '.js', '.mjs', '.cjs',
  '.py', '.yml', '.yaml', '.sh', '.csv', '.xlsx', '.png', '.jpg', '.jpeg', '.log', '.toml', '.ini']);
const BT = String.fromCharCode(96);
const BS = String.fromCharCode(92);
const looksLikePath = (s) => {
  if (s.length < 3 || s.length > 200) return false;
  if (s.includes(' ') || s.includes('\t')) return false;
  if (/^https?:/i.test(s)) return false;
  return PATH_EXT.has(extname(s).toLowerCase());
};

// ── 规则 3：模板/占位（第 3 类）────────────────────────────────────
// 含 <…>、*、… 的一律算模板：写的是**格式**不是文件（`<域>.md`、`*.py`、`T*-报告.md`）。
// 以 / 结尾的（`docs/`）算目录提及，也归这里。
// 额外认一种「示例占位」写法：用字母 N 当序号的模板名（`计划-vN.md`、`验收-N.md`、`复盘-N.md`）。
// 它没有通配符，但同样不是真文件；不认它就会被算成死链（旧扫描器 link-jia5 就是这么漏的）。
const SEQ_PLACEHOLDER = /(^|[-/_])v?[Nn]\.(md|txt|json|yml|ps1|py|js|mjs)$/;
const isPlaceholder = (s) => s.includes('<') || s.includes('>') || s.includes('*') || s.includes('\u2026') || s.endsWith('/')
  || SEQ_PLACEHOLDER.test(s);

// ── 规则 4：围栏代码块（第 5 类 in-code）───────────────────────────
// 开围栏 = 行首 ``` 或 ~~~（可带语言名）；关围栏 = 同种符号再次出现。
// 围栏里的引用多是命令行示例（`grep -o '`[^`]*\.md`' …`），**单列不判死**。
const FENCE_RE = /^\s{0,3}(```+|~~~+)/;

// ── 规则 5：白名单附录（第 6 类 appendix）─────────────────────────
// 文件里出现以 `## 附` 开头的标题后，其后内容视为白名单附录（03-规范汇编.md 就有一节），
// 里面本身列着上百条不可解析引用，**不计入死链**，只计数。
const APPENDIX_RE = /^\s{0,3}#{1,6}\s*附[\s\u00b7\u3001：:]/;

// ── 规则 6：解析（第 1/2/4 类）─────────────────────────────────────
// 归一：反斜杠→斜杠、去 ./ 前缀、展开 ~。
// 绝对路径（X:/ 或 / 开头）直接判；相对路径先按「本文件所在目录」解析，
// 解析不到再按「合订根」解析（合订把文件搬过家，两种基准都试才不会误判死）。
//   解析到的绝对路径不在 ROOT 之下 ⇒ external（第 4 类，仓外引用）；
//   在 ROOT 之下但文件不存在   ⇒ dead（第 2 类，真死链）；
//   存在                       ⇒ ok（第 1 类，可解析）。
// 规则 6b：仓外前缀表（启发式，明确列出、可维护）。
// 为什么需要它：合订根里大量引用写的是**别的仓**里的相对路径（`astr-pulse/pulse_text.py`、
// `_shared/core/fixed-checks.mjs`、`Projects/*/package.json`），它们在根内当然不存在。
// 只要首段命中本表 ⇒ 判 external（仓外引用），不再算死链；表外的相对路径才算 dead。
// 维护口径：新出现一类外部仓目录，就往这里加一行，并在报告里记一笔。
const OUT_SEGS = new Set(['astr-pulse', 'astr-tools', 'astr-core', 'astr-memory', 'astrbot', 'dev',
  'dsh-plugins', 'DSH-Plugins', 'maid-agent-team-dsh', 'sister-mode-dsh', 'dsh-inbox', 'dsh-stream',
  'dsh-guards', 'dsh-obs', 'dsh-everything', 'liang-mode-dsh', 'core-skills-dsh', '_shared', '_logs',
  'src', '_gen', 'sop', '_check', '_review', '_work', '_archive', '_scripts', 'projects', 'Projects',
  'templates', 'dev-standards', 'Lane-DSH-TUI', 'lane-dsh-tui', 'spec', 'pools', 'tools', 'Tools',
  'scripts', 'skills', 'profiles', '.dsh', '.astrbot', 'Cache', 'Mirror', '女仆团', '软件工作',
  'REA', 'PSE', 'pc-registry', 'stop-that-shit', 'Lane-DSH-Cost', 'ablations']);
const outOfTreeBySeg = (s) => { const first = s.split('/')[0]; return OUT_SEGS.has(first); };
const norm = (s) => s.split(BS).join('/');
function expandHome(p) {
  if (p === '~') return norm(os.homedir());
  if (p.startsWith('~/')) return norm(os.homedir()) + p.slice(1);
  return p;
}
const isAbs = (p) => /^[A-Za-z]:/.test(p) || p.startsWith('/');
const underRoot = (p) => norm(p).toLowerCase().startsWith(norm(ROOT).toLowerCase() + '/');
const isFile = (p) => { try { return statSync(p).isFile(); } catch { return false; } };
function classify(fromFile, raw) {
  const s = expandHome(norm(raw).replace(/^[.][/]/, ''));
  if (isAbs(s)) {
    if (!underRoot(s)) return { kind: 'external', at: s };
    return isFile(s) ? { kind: 'ok', at: s } : { kind: 'dead', at: s };
  }
  const byFile = resolve(dirname(fromFile), s);
  if (isFile(byFile)) return { kind: 'ok', at: byFile };
  const byRoot = resolve(ROOT, s);
  if (isFile(byRoot)) return { kind: 'ok', at: byRoot };
  if (outOfTreeBySeg(s)) return { kind: 'external', at: s };   // 规则 6b：首段是外部仓/外部目录
  return { kind: 'dead', at: byFile };
}

// ── 抽取 ───────────────────────────────────────────────────────────
function scanFile(file) {
  const text = readFileSync(file, 'utf8');
  const lines = text.split('\n');
  let inFence = false, inAppendix = false;
  const hits = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = FENCE_RE.exec(line);
    if (fence) { inFence = !inFence; continue; }
    if (APPENDIX_RE.test(line)) inAppendix = true;
    // 反引号 span：成对切，逐对判定
    let k = 0;
    while (true) {
      const a = line.indexOf(BT, k); if (a < 0) break;
      const b = line.indexOf(BT, a + 1); if (b < 0) break;
      const tok = line.slice(a + 1, b).trim();
      k = b + 1;
      if (looksLikePath(tok) && acceptToken(tok)) hits.push({ line: i + 1, where: 'code', tok, inFence, inAppendix });
    }
    // markdown 链接 [x](path)
    let q = 0;
    while (true) {
      const c = line.indexOf('](', q); if (c < 0) break;
      const e = line.indexOf(')', c); if (e < 0) break;
      const tok = line.slice(c + 2, e).trim();
      q = e + 1;
      if (looksLikePath(tok) && acceptToken(tok)) hits.push({ line: i + 1, where: 'mdlink', tok, inFence, inAppendix });
    }
  }
  return hits;
}

// ── 主流程 ─────────────────────────────────────────────────────────
const files = walk(BASE);
const rows = [];
const totals = { ok: 0, dead: 0, placeholder: 0, external: 0, inCode: 0, appendix: 0, total: 0 };
let deadBare = 0;   // 死链里「纯文件名、无目录段」的条数：多半在仓外，但按规则仍记 dead，单列出来供归因
const deadByFile = new Map();
for (const f of files) {
  for (const h of scanFile(f)) {
    totals.total++;
    let kind;
    if (h.inAppendix) kind = 'appendix';            // 附录内：只计数，不判死
    else if (h.inFence) kind = 'inCode';            // 围栏内：只计数，不判死
    else if (isPlaceholder(h.tok)) kind = 'placeholder';
    else kind = classify(f, h.tok).kind;
    totals[kind]++;
    const rel = f.slice(ROOT.length + 1).split(BS).join('/');
    rows.push({ file: rel, line: h.line, where: h.where, token: h.tok, kind });
    if (kind === 'dead') { deadByFile.set(rel, (deadByFile.get(rel) || 0) + 1); if (!h.tok.includes('/') && !h.tok.includes(BS)) deadBare++; }
  }
}

const byExt = new Map();
for (const r of rows) { const e = extname(r.token).toLowerCase(); byExt.set(e, (byExt.get(e) || 0) + 1); }
const judged = totals.ok + totals.dead;   // 只有这两类要判死活
const resolvablePct = judged ? ((totals.ok / judged) * 100).toFixed(1) : '100.0';
console.log('docscan  root=' + ROOT + (SCOPE ? '  scope=' + SCOPE : ''));
console.log('  文件 ' + files.length + ' 件｜引用 ' + totals.total + ' 条');
console.log('  ① 可解析 ok        ' + totals.ok);
console.log('  ② 真死链 dead      ' + totals.dead);
console.log('  ③ 模板/占位        ' + totals.placeholder);
console.log('  ④ 仓外引用 external ' + totals.external);
console.log('  ⑤ 围栏内（不判）    ' + totals.inCode);
console.log('  ⑥ 附录内（不判）    ' + totals.appendix);
console.log('  可判死活 ' + judged + ' 条 → 可解析率 ' + resolvablePct + '%');
console.log('  死链构成：带目录段 ' + (totals.dead - deadBare) + ' 条｜纯文件名 ' + deadBare + ' 条（多半在仓外，按规则仍记 dead）');
console.log('  按扩展名：' + [...byExt.entries()].sort((a, b) => b[1] - a[1]).map(([e, n]) => e + ' ' + n).join('｜'));

const listKind = val('--list', '');
if (listKind) {
  const picked = rows.filter((r) => r.kind === listKind);
  for (const r of picked) console.log('  ' + r.file + ':' + r.line + '  [' + r.where + ']  ' + r.token);
  console.log('  （--list ' + listKind + ' 共 ' + picked.length + ' 条）');
}
if (flag('--verbose') && deadByFile.size) {
  console.log('  死链按件：');
  for (const [f, n] of [...deadByFile.entries()].sort((a, b) => b[1] - a[1])) console.log('    ' + n + '  ' + f);
}
if (flag('--json')) console.log(JSON.stringify({ root: ROOT, scope: SCOPE || null, files: files.length, totals, rows }, null, 1));

// 退出码：有死链即 1（可挂进固定件）；--soft 恒 0。
process.exit(totals.dead > 0 && !flag('--soft') ? 1 : 0);
