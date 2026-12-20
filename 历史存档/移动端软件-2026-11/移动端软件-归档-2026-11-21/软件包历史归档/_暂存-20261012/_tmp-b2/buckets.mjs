import fs from 'node:fs'
const lines = fs.readFileSync('E:/移动端软件工作区/_work/_tmp-b2/cache-files.tsv', 'utf8').split('\n')
const P = 'E:\\Dev\\Cache\\'
const B = (t, s) => { t.n++; t.b += s }
const buckets = { 不碰器材锚: { n: 0, b: 0 }, 不可动: { n: 0, b: 0 }, 需查改动: { n: 0, b: 0 }, 可清候选: { n: 0, b: 0 } }
const detail = {}
const add = (k, sub, s) => { B(buckets[k], s); const x = detail[k] ??= {}; x[sub] = (x[sub] ?? 0) + s }
for (let i = 1; i < lines.length; i++) {
  const l = lines[i]; if (!l) continue
  const [p, bs] = l.split('\t'); const s = +bs || 0
  const rel = p.slice(P.length); const seg = rel.split('\\'); const t0 = seg[0]; const base = seg[seg.length - 1]
  if (/^(w64devkit|rustup-init)/.test(base) || /^revanced-cli.*\.jar$/i.test(base) || /PortableGit/.test(base)) { add('不碰器材锚', '装机器材', s); continue }
  if (['_b54_mod.apk', '_b8-embedded-qauxv.apk', '_b10-embedded-qauxv.apk', '_b8-embedded-module.apk'].includes(base)) { add('不碰器材锚', '在役与回退锚', s); continue }
  if (/\.idsig$/i.test(base)) { add('不可动', '成对 .idsig', s); continue }
  if (base === '_logcat-取证.txt') { add('不可动', '唯一取证', s); continue }
  if (seg.length === 1 && base === 'bili9130-in.apk') { add('不可动', '判据链上游', s); continue }
  if (['90-归档', '_hostdex', '_qqnotif', 'scripts'].includes(t0)) { add('不可动', t0, s); continue }
  if (['upstream-archive', 'QAuxiliary-build', 'npm', '_dexprobe', '_scan', '_v3_tmp', '_v311', '_loader_v3_smali', '_termwiztest'].includes(t0)) { add('需查改动', t0, s); continue }
  add('可清候选', seg.length === 1 ? '根散件' : t0, s)
}
const row = []
let T = { n: 0, b: 0 }
for (const [k, v] of Object.entries(buckets)) { T.n += v.n; T.b += v.b; row.push(`${k} | ${v.n} 件 | ${(v.b / 1048576).toFixed(2)} MiB | ${(100 * v.b / T.b).toFixed(2)}%`) }
const out = [row.join('\n'), `合计=${T.n} 件 / ${(T.b / 1048576).toFixed(2)} MiB`, '--- 明细 ---']
for (const [k, o] of Object.entries(detail)) for (const [s, v] of Object.entries(o)) out.push(`${k} · ${s} = ${(v / 1048576).toFixed(2)} MiB`)
fs.writeFileSync('E:/移动端软件工作区/_work/_tmp-b2/buckets.txt', out.join('\n'), 'utf8')
console.log(out.join('\n'))
