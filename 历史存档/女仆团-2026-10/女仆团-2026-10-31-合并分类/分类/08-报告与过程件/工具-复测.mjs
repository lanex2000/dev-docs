#!/usr/bin/env node
// 工具-复测.mjs —— 精简本读数复测（口径写死在本文件，谁跑都一样）
//
// 口径：
//   行数  = 换行符计数（等同 wc -l；不用 split，避免末行无换行时多算 1）
//   字节  = stat.size
//   数字  = 正则 \d[\d,.]* 去重，去掉尾部连续的 , .
//   锚点  = 反引号内、含 / 或 : 或 7 位以上 hex 的 token，去重
//   未结项 = 14 个词命中，按行计数
//   附录B = 前＝该册原件里出现过的不同数字；后＝这些数字在六册全文里还能找到的个数；缺口＝前−后（构造上恒等）
//
// 用法：node 核对/工具-复测.mjs [--json]
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const JSON_OUT = process.argv.includes('--json');
const BT = String.fromCharCode(96);
const KW = ['未核','待办','待裁','待验','挂起','风险','未做','未成','不成立','未收口','未落','没做','未验','待查'];
const DELIM = new Set((BT + ' \t\r\n"\'（）()【】「」<>|，。、；：!?！？').split(''));

const wc = (file) => { const t = readFileSync(file, 'utf8'); let n = 0; for (let i = 0; i < t.length; i++) if (t.charCodeAt(i) === 10) n++; return n; };
const size = (file) => statSync(file).size;
const read = (p) => readFileSync(p, 'utf8');
const numsOf = (text) => { const out = new Set(); const re = /\d[\d,.]*/g; let m; while ((m = re.exec(text)) !== null) { const v = m[0].replace(/[.,]+$/, ''); if (v.replace(/[^\d]/g, '').length > 0) out.add(v); } return out; };
const anchorsOf = (text) => {
  const out = new Set();
  for (const line of text.split('\n')) {
    let i = 0;
    while ((i = line.indexOf(BT, i)) >= 0) {
      const j = line.indexOf(BT, i + 1);
      if (j < 0) break;
      const v = line.slice(i + 1, j).trim();
      if (v && v.length <= 200 && (v.includes('/') || v.includes(':') || /[0-9a-f]{7,40}/.test(v))) out.add(v);
      i = j + 1;
    }
  }
  return out;
};
const walk = (dir, out) => {
  out = out || [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (e.name === '.git' || e.name === 'node_modules') continue; walk(p, out); }
    else out.push(p);
  }
  return out;
};
const unionOf = (sets) => { const u = new Set(); for (const s of sets) for (const x of s) u.add(x); return u; };
const fail = [];
const check = (ok, label, detail) => { if (!ok) fail.push(label + (detail ? '：' + detail : '')); };

// 1 规模
// 底本（原件）2026-10-30 已移出读本树：先认 --orig 参数，再认环境变量，再认相邻目录，最后才回落到树内 原件/
const ORIG_IDX = process.argv.indexOf('--orig');
const yuanDir = (() => {
  const cands = [];
  if (ORIG_IDX >= 0 && process.argv[ORIG_IDX + 1]) cands.push(resolve(process.argv[ORIG_IDX + 1]));
  if (process.env.DSH_YUAN_DIR) cands.push(resolve(process.env.DSH_YUAN_DIR));
  cands.push(join(ROOT, '原件'));
  cands.push(resolve(ROOT, '..', '文档底本-20261029'));
  cands.push('C:/Users/LANE/Documents/文档底本-20261029');
  const hit = cands.find((p) => existsSync(p));
  if (!hit) { console.error('找不到底本目录，请用 --orig <路径> 指定'); process.exit(2); }
  return hit;
})();
// 读本树里的 原件/xxx 引用一律等价于 底本根/xxx（00-从这里开始.md:31 的映射口径）
const resolveRef = (tok) => {
  const t = tok.split('/').join('\\');
  if (tok.startsWith('原件/')) return join(yuanDir, t.slice('原件/'.length));
  return join(ROOT, t);
};
const yuanMd = walk(yuanDir).filter((f) => extname(f).toLowerCase() === '.md');
const yuan = {
  files: yuanMd.length,
  bytes: yuanMd.reduce((s, f) => s + size(f), 0),
  lines: yuanMd.reduce((s, f) => s + wc(f), 0),
  nums: numsOf(yuanMd.map(read).join('\n')).size,
  anchors: anchorsOf(yuanMd.map(read).join('\n')).size,
};

const volFiles = readdirSync(join(ROOT, '正文')).filter((f) => f.toLowerCase().endsWith('.md')).sort();
const extras = ['00-从这里开始.md', '核对/90-核对与变更对照.md', '核对/91-未结项清单.md', '核对/92-非文本件与原件归档.md'].filter((f) => existsSync(join(ROOT, f)));
const volInfo = [];
for (const f of volFiles) {
  const p = join(ROOT, '正文', f);
  volInfo.push({ name: f.replace(/\.md$/, ''), file: '正文/' + f, lines: wc(p), bytes: size(p), text: read(p) });
}
const totalVolLines = volInfo.reduce((s, v) => s + v.lines, 0);
const totalVolBytes = volInfo.reduce((s, v) => s + v.bytes, 0);
const extraLines = extras.reduce((s, f) => s + wc(join(ROOT, f)), 0);

// 2 每册原件清单（解析本册附录A）
const section = (text, head) => {
  const i = text.indexOf(head);
  if (i < 0) return '';
  const rest = text.slice(i + head.length);
  const j = rest.search(/\n## /);
  return j < 0 ? rest : rest.slice(0, j);
};
for (const v of volInfo) {
  const body = section(v.text, '## 附录A');
  const list = [];
  for (const line of body.split('\n')) {
    const t = line.trim();
    if (!t.startsWith('|')) continue;
    const a = t.indexOf(BT);
    if (a < 0) continue;
    const b = t.indexOf(BT, a + 1);
    if (b < 0) continue;
    const p = t.slice(a + 1, b).trim();
    if (p.endsWith('.md')) list.push(p);
  }
  v.sources = list;
  v.srcResolved = list.map((s) => join(yuanDir, s.split('/').join('\\')));
  v.srcMissing = v.srcResolved.filter((p) => !existsSync(p));
  v.srcText = v.srcResolved.filter((p) => existsSync(p)).map(read).join('\n');
  v.srcNums = numsOf(v.srcText);
  v.srcAnchors = anchorsOf(v.srcText);
  const bodyOnly = (x) => { const k = x.indexOf('## 附录A'); return k < 0 ? x : x.slice(0, k); };
  v.txtNums = numsOf(bodyOnly(v.text));
  v.txtAnchors = anchorsOf(bodyOnly(v.text));
  v.srcLines = v.srcResolved.filter((p) => existsSync(p)).reduce((s, p) => s + wc(p), 0);
  v.srcBytes = v.srcResolved.filter((p) => existsSync(p)).reduce((s, p) => s + size(p), 0);
  v.unresolved = v.text.split('\n').filter((l) => KW.some((k) => l.includes(k))).length;
  v.trunc = 0; v.emptyHead = 0;
  let inFence = false;
  for (const line of v.text.split('\n')) {
    if (line.startsWith(BT + BT + BT)) { inFence = !inFence; continue; }
    if (inFence) continue;
    const t = line.trim();
    if (/^([-*]|\d+\.)\s/.test(t) && /[，、（]$/.test(t)) v.trunc++;
    if (/^#{2,6}\s*$/.test(line)) v.emptyHead++;
  }
}
const allTxtNums = unionOf(volInfo.map((v) => v.txtNums));
const allTxtAnchors = unionOf(volInfo.map((v) => v.txtAnchors));
let gapNums = 0, gapAnchors = 0;
for (const v of volInfo) {
  v.gapNums = [...v.srcNums].filter((n) => !allTxtNums.has(n)).length;
  v.gapAnchors = [...v.srcAnchors].filter((a) => !allTxtAnchors.has(a)).length;
  gapNums += v.gapNums; gapAnchors += v.gapAnchors;
}

// 3 内部引用
const allDocs = volInfo.map((v) => v.file).concat(extras);
let refOk = 0; const refBad = [];
for (const f of allDocs) {
  if (!existsSync(join(ROOT, f))) { refBad.push(f + '（文件不存在）'); continue; }
  const lines = read(join(ROOT, f)).split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const pre of ['原件/', '正文/', '核对/']) {
      let idx = line.indexOf(pre);
      while (idx >= 0) {
        const prev = idx > 0 ? line[idx - 1] : '';
        const boundary = prev && /[\p{L}\p{N}_\-\/]/u.test(prev);
        if (!boundary) {
          let j = idx;
          while (j < line.length && !DELIM.has(line[j])) j++;
          const tok = line.slice(idx, j).replace(/[.,;:]+$/, '');
          if (/\.(md|txt)$/.test(tok) && !tok.includes('*') && !tok.includes('..') && !tok.includes('…')) {
            if (existsSync(resolveRef(tok))) refOk++;
            else refBad.push(f + ':' + (i + 1) + ' → ' + tok);
          }
        }
        idx = line.indexOf(pre, idx + 1);
      }
    }
  }
}

// 4 残留前缀与卷首
let stalePrefix = 0;
for (const f of allDocs) if (existsSync(join(ROOT, f))) stalePrefix += (read(join(ROOT, f)).match(/精简本\//g) || []).length;
const headBad = [];
for (const v of volInfo) {
  const line = v.text.split('\n').find((l) => l.includes('原件在'));
  if (!line) { headBad.push(v.name + '：无「原件在」行'); continue; }
  const m = line.match(/[A-Za-z]:[^\s]+/);
  if (!m) { headBad.push(v.name + '：卷首无绝对路径'); continue; }
  const p = m[0].split(BT)[0].replace(/[，。、；]+$/, '');
  if (!existsSync(p)) headBad.push(v.name + '：' + p + ' MISS');
}

// 5 登记表对账
let regInfo = null;
// 90 号件已并进 归档-20261029.md（§件：90 段）；单件在盘时用单件，否则切合并件那一段
const regMerged = join(ROOT, '核对/归档-20261029.md');
const regText = (() => {
  const single = join(ROOT, '核对/90-核对与变更对照.md');
  if (existsSync(single)) return read(single);
  if (existsSync(regMerged)) {
    const all = read(regMerged).split('\n');
    const s = all.findIndex((l) => /^## 件：90/.test(l));
    if (s >= 0) { let e = all.length; for (let i = s + 1; i < all.length; i++) if (/^## 件：/.test(all[i])) { e = i; break; } return all.slice(s, e).join('\n'); }
  }
  return null;
})();
if (regText) {
  const diskSet = new Set(yuanMd.map((p) => '原件/' + p.slice(yuanDir.length + 1).split('\\').join('/')));
  const regSet = new Set(); let rows = 0;
  for (const line of regText.split('\n')) {
    const t = line.trim();
    if (!t.startsWith('|') || !t.includes('原件/')) continue;
    const a = t.indexOf('原件/');
    const b = t.indexOf(BT, a);
    const seg = b < 0 ? t.slice(a) : t.slice(a, b);
    const p = seg.replace(/[\s|]+$/, '').trim();
    if (p.endsWith('.md')) { rows++; regSet.add(p); }
  }
  regInfo = { rows, unique: regSet.size, disk: diskSet.size,
    missingOnDisk: [...regSet].filter((p) => !diskSet.has(p)),
    diskNotReg: [...diskSet].filter((p) => !regSet.has(p)) };
}

// 5b 缺口明细（--gaps <册名前缀>：只打印该册的缺口，带 原件路径:行号 与上下文）
const GAPS = (() => { const i = process.argv.indexOf('--gaps'); return i >= 0 ? (process.argv[i + 1] || '') : ''; })();
if (GAPS) {
  const vols = volInfo.filter((v) => v.name.startsWith(GAPS));
  for (const v of vols) {
    const missNum = new Map(); const missAnchor = new Map();
    for (const p of v.srcResolved) {
      if (!existsSync(p)) continue;
      const relp = '原件/' + p.slice(yuanDir.length + 1).split('\\').join('/');
      const lines = read(p).split('\n');
      for (let i = 0; i < lines.length; i++) {
        for (const n of numsOf(lines[i])) {
          if (!allTxtNums.has(n) && !missNum.has(n)) {
            const ctx = lines[i].trim().slice(0, 60);
            missNum.set(n, relp + ':' + (i + 1) + '\t' + ctx);
          }
        }
        for (const a of anchorsOf(lines[i])) {
          if (!allTxtAnchors.has(a) && !missAnchor.has(a)) {
            const ctx = lines[i].trim().slice(0, 60);
            missAnchor.set(a, relp + ':' + (i + 1) + '\t' + ctx);
          }
        }
      }
    }
    console.log('# 缺口-' + v.name + ' · 数字 ' + missNum.size + ' 条 / 锚点 ' + missAnchor.size + ' 条');
    console.log('## 数字（值\t原件路径:行号\t上下文）');
    for (const [k, val] of missNum) console.log(k + '\t' + val);
    console.log('## 锚点（token\t原件路径:行号\t上下文）');
    for (const [k, val] of missAnchor) console.log(k + '\t' + val);
  }
  process.exit(0);
}

// 5d 回填附录A 的「行数／字节」两列（口径＝本文件，与附录B 同源；--dry 只打印）
if (process.argv.includes('--write-appendix-a')) {
  const { writeFileSync } = await import('node:fs');
  const DRY = process.argv.includes('--dry');
  const only = (() => { const i = process.argv.indexOf('--write-appendix-a'); return process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : ''; })();
  for (const v of volInfo) {
    if (only && !v.name.startsWith(only)) continue;
    const p = join(ROOT, v.file.split('/').join('\\'));
    const lines = read(p).split('\n');
    const start = lines.findIndex((l) => l.startsWith('## 附录A'));
    if (start < 0) { console.log('SKIP 无附录A: ' + v.name); continue; }
    let end = lines.length;
    for (let i = start + 1; i < lines.length; i++) if (lines[i].startsWith('## ')) { end = i; break; }
    let changed = 0;
    for (let i = start; i < end; i++) {
      const l = lines[i];
      if (!l.startsWith('|')) continue;
      const cells = l.split('|');
      if (cells.length < 6) continue;
      const m = (cells[1] || '').match(/\`([^\`]+\.md)\`/);
      if (!m) continue;
      const sp = join(yuanDir, m[1].split('/').join('\\'));
      if (!existsSync(sp)) continue;
      const L = wc(sp), B2 = size(sp);
      if (String(cells[2]).trim() === String(L) && String(cells[3]).trim() === String(B2)) continue;
      if (DRY) { console.log('DRY ' + v.name + ':' + (i + 1) + ' ' + cells[2].trim() + '→' + L + ' / ' + cells[3].trim() + '→' + B2); changed++; continue; }
      cells[2] = ' ' + L + ' ';
      cells[3] = ' ' + B2 + ' ';
      lines[i] = cells.join('|');
      changed++;
    }
    if (DRY) { console.log('DRY ' + v.name + '：将改 ' + changed + ' 行'); continue; }
    if (changed) { writeFileSync(p, lines.join('\n'), 'utf8'); console.log('UPDATED A ' + v.name + '：' + changed + ' 行'); }
    else console.log('UNCHANGED A ' + v.name);
  }
  process.exit(0);
}

// 5c 回填附录B（--write-appendix-b：把算出来的数字写回每册附录B 表，label 不动）
if (process.argv.includes('--write-appendix-b')) {
  const { writeFileSync } = await import('node:fs');
  for (const v of volInfo) {
    const p = join(ROOT, v.file.split('/').join('\\'));
    const lines = read(p).split('\n');
    const start = lines.findIndex((l) => l.startsWith('## 附录B'));
    if (start < 0) { console.log('SKIP 无附录B: ' + v.name); continue; }
    let end = lines.length;
    for (let i = start + 1; i < lines.length; i++) if (lines[i].startsWith('## ')) { end = i; break; }
    let changed = 0;
    for (let i = start; i < end; i++) {
      const l = lines[i];
      if (!l.startsWith('|') || /^\|\s*-/.test(l)) continue;
      const m = l.match(/^\|\s*([^|]*?)\s*\|/);
      if (!m) continue;
      const label = m[1];
      const cells = l.split('|');
      if (cells.length < 6) continue;
      const setTop = (nums) => {
        const row = '| ' + label + ' | ' + nums + ' |';
        if (row !== l) { lines[i] = row; changed++; }
      };
      if (/不同数字/.test(label)) setTop(v.srcNums.size + ' | ' + (v.srcNums.size - v.gapNums) + ' | ' + v.gapNums);
      else if (/不同锚点/.test(label)) setTop(v.srcAnchors.size + ' | ' + (v.srcAnchors.size - v.gapAnchors) + ' | ' + v.gapAnchors);
      else if (/原件行数/.test(label)) setTop(v.srcLines + ' | — | —');
      else if (/原件字节/.test(label)) setTop(v.srcBytes + ' | — | —');
    }
    if (changed) { writeFileSync(p, lines.join('\n'), 'utf8'); console.log('UPDATED ' + v.name + '：' + changed + ' 行'); }
    else console.log('UNCHANGED ' + v.name);
  }
  process.exit(0);
}

// 输出
console.log('== 精简本复测 ==  root=' + ROOT);
console.log('[1] 原件 md ' + yuan.files + ' 件 / ' + yuan.lines + ' 行 / ' + yuan.bytes + ' B / 不同数字 ' + yuan.nums + ' / 不同锚点 ' + yuan.anchors);
console.log('    六册 ' + volInfo.length + ' 件 / ' + totalVolLines + ' 行 / ' + totalVolBytes + ' B；入口与核对四件 ' + extraLines + ' 行');
console.log('[2] 各册');
for (const v of volInfo) {
  console.log('    ' + v.name + '：' + v.lines + ' 行 / ' + v.bytes + ' B / 附录A ' + v.sources.length + ' 件' +
    (v.srcMissing.length ? ' / 缺原件 ' + v.srcMissing.length : '') +
    ' / 原件 ' + v.srcLines + ' 行 ' + v.srcBytes + ' B' +
    ' / 未结项行 ' + v.unresolved + ' / 截断 ' + v.trunc + ' / 空标题 ' + v.emptyHead);
}
console.log('[3] 附录B 口径：前=原件不同数 后=全库命中 缺口=前-后');
for (const v of volInfo) {
  console.log('    ' + v.name + '：数字 前 ' + v.srcNums.size + ' / 后 ' + (v.srcNums.size - v.gapNums) + ' / 缺口 ' + v.gapNums +
    '；锚点 前 ' + v.srcAnchors.size + ' / 后 ' + (v.srcAnchors.size - v.gapAnchors) + ' / 缺口 ' + v.gapAnchors);
}
console.log('[4] 全库：数字 原件 ' + yuan.nums + ' / 六册 ' + allTxtNums.size + '（' + (allTxtNums.size / yuan.nums * 100).toFixed(1) + '%）缺口合计 ' + gapNums + '；锚点 原件 ' + yuan.anchors + ' / 六册 ' + allTxtAnchors.size + '（' + (allTxtAnchors.size / yuan.anchors * 100).toFixed(1) + '%）缺口合计 ' + gapAnchors);
console.log('[5] 内部引用：可解析 ' + refOk + ' / 断链 ' + refBad.length);
refBad.slice(0, 10).forEach((x) => console.log('    · ' + x));
console.log('[6] 失效前缀：旧目录名残留 ' + stalePrefix + ' 处');
console.log('[7] 卷首路径：异常 ' + headBad.length);
headBad.forEach((x) => console.log('    · ' + x));
if (regInfo) {
  console.log('[8] 登记对账：行 ' + regInfo.rows + ' / 唯一 ' + regInfo.unique + ' / 盘上 ' + regInfo.disk +
    ' / 登记了盘上没有 ' + regInfo.missingOnDisk.length + ' / 盘上有但没登记 ' + regInfo.diskNotReg.length);
  regInfo.missingOnDisk.forEach((x) => console.log('    · MISS ' + x));
  regInfo.diskNotReg.slice(0, 8).forEach((x) => console.log('    · 未登 ' + x));
}
check(refBad.length === 0, '内部引用断链', refBad.length + ' 条');
check(stalePrefix === 0, '旧目录名残留', stalePrefix + ' 处');
check(headBad.length === 0, '卷首路径', headBad.length + ' 条');
if (regInfo) check(regInfo.missingOnDisk.length === 0, '登记表路径', regInfo.missingOnDisk.join(','));
console.log(fail.length ? '[FAIL] ' + fail.length + ' 项：' + fail.join('｜') : '[OK] 全部通过');

if (JSON_OUT) {
  const data = {
    yuan: { files: yuan.files, bytes: yuan.bytes, lines: yuan.lines, nums: yuan.nums },
    volumes: volInfo.map((v) => ({ name: v.name, lines: v.lines, bytes: v.bytes, sources: v.sources.length, srcLines: v.srcLines, srcBytes: v.srcBytes, nums: v.srcNums.size, gapNums: v.gapNums, anchors: v.srcAnchors.size, gapAnchors: v.gapAnchors, unresolved: v.unresolved, trunc: v.trunc, emptyHead: v.emptyHead })),
    totalVolLines, totalVolBytes, extraLines, gapNums, gapAnchors,
    txtNums: allTxtNums.size, refOk, refBad: refBad.length, refBadList: refBad, stalePrefix, headBad, reg: regInfo, fail,
  };
  console.log('JSON ' + JSON.stringify(data));
}