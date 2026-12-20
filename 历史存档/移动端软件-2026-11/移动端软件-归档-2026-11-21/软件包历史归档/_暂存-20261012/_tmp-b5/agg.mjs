import fs from 'node:fs'
const roots = [['E:\\Dev\\Node', 'E:/移动端软件工作区/_work/_tmp-b5/node-files.tsv'], ['E:\\Dev\\Python', 'E:/移动端软件工作区/_work/_tmp-b5/python-files.tsv']]
const out = []
for (const [root, tsv] of roots) {
  const lines = fs.readFileSync(tsv, 'utf8').split('\n')
  const P = root + '\\'
  const d1 = new Map(), d2 = new Map(), d3 = new Map()
  let n = 0, b = 0
  for (let i = 1; i < lines.length; i++) {
    const l = lines[i]; if (!l) continue
    const [p, bs, mt] = l.split('\t'); const s = +bs || 0; n++; b += s
    const seg = p.slice(P.length).split('\\')
    const k = (d, key) => { if (!d.has(key)) d.set(key, { n: 0, b: 0, min: null, max: null }); return d.get(key) }
    const add = (d, key, mt) => { const x = k(d, key); x.n++; x.b += s; if (mt && mt !== '-') { if (!x.min || mt < x.min) x.min = mt; if (!x.max || mt > x.max) x.max = mt } }
    add(d1, seg[0], mt)
    if (seg.length > 1) add(d2, seg.slice(0, 2).join('\\'), mt)
    if (seg.length > 2) add(d3, seg.slice(0, 3).join('\\'), mt)
  }
  out.push(`== ${root} | ${n} 件 | ${(b / 1048576).toFixed(2)} MiB ==`)
  for (const [label, d] of [['d1', d1], ['d2', d2], ['d3', d3]]) {
    out.push(`-- ${label} --`)
    ;[...d.entries()].sort((a, c) => c[1].b - a[1].b).slice(0, 24).forEach(([k, v]) =>
      out.push(`${k} | ${v.n} 件 | ${(v.b / 1048576).toFixed(2)} MiB | ${v.min ?? '-'} → ${v.max ?? '-'}`))
  }
}
fs.writeFileSync('E:/移动端软件工作区/_work/_tmp-b5/agg.txt', out.join('\n'), 'utf8')
console.log(out.join('\n'))
