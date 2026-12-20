import fs from 'node:fs'
const src = 'E:/移动端软件工作区/_work/_tmp-b2/cache-files.tsv'
const lines = fs.readFileSync(src, 'utf8').split('\n')
const now = new Date('2026-09-30T01:00:00')
const H = 3600e3, D = 24 * H
const top = new Map()
const ext = new Map()
const bucket = { '≤7天': 0, '8-30天': 0, '31-90天': 0, '>90天': 0, '未知': 0 }
const bucketB = { '≤7天': 0, '8-30天': 0, '31-90天': 0, '>90天': 0, '未知': 0 }
const hand = new Map() // 手写件（.md/.ps1/.mjs/.cjs/.java/.py）按顶层夹
let n = 0, b = 0
for (let i = 1; i < lines.length; i++) {
  const l = lines[i]
  if (!l) continue
  const [p, bs, mt] = l.split('\t')
  const size = +bs || 0
  n++; b += size
  const rel = p.slice('E:\\Dev\\Cache\\'.length)
  const seg = rel.split('\\')
  const t = seg.length === 1 ? '（根散件）' : seg[0]
  const rec = top.get(t) ?? { n: 0, b: 0, min: null, max: null, recent: 0, hand: 0 }
  rec.n++; rec.b += size
  const e = (seg[seg.length - 1].match(/\.[A-Za-z0-9_]+$/) || ['(无扩展名)'])[0].toLowerCase()
  ext.set(e, (ext.get(e) ?? { n: 0, b: 0 }))
  const x = ext.get(e); x.n++; x.b += size
  if (/\.(md|ps1|mjs|cjs|java|py|ts|json|txt|log)$/.test(e)) {
    rec.hand++
    hand.set(t, (hand.get(t) ?? 0) + 1)
  }
  if (mt && mt.length >= 10) {
    const d = new Date(mt.replace(' ', 'T') + ':00Z')
    const age = (now - d) / D
    const k = age <= 7 ? '≤7天' : age <= 30 ? '8-30天' : age <= 90 ? '31-90天' : '>90天'
    bucket[k]++; bucketB[k] += size
    if (age <= 3) rec.recent++
    if (!rec.min || mt < rec.min) rec.min = mt
    if (!rec.max || mt > rec.max) rec.max = mt
  } else bucket['未知']++
  top.set(t, rec)
}
const tv = [...top.entries()].map(([k, v]) => ({ k, ...v })).sort((a, c) => c.b - a.b)
const ev = [...ext.entries()].map(([k, v]) => ({ k, ...v }))
const out = []
out.push(`总件=${n} 总字节=${b} 总MiB=${(b / 1048576).toFixed(1)}`)
out.push('== 顶层夹（按 MiB 降序） ==')
tv.forEach((x, i) => out.push(`${String(i + 1).padStart(2)}. ${x.k} | ${x.n} 件 | ${(x.b / 1048576).toFixed(1)} MiB | ${(100 * x.b / b).toFixed(2)}% | mtime ${x.min} → ${x.max} | 近3天件=${x.recent} | 文档/文本类=${x.hand}`))
out.push('== mtime 分层 ==')
Object.keys(bucket).forEach((k) => out.push(`${k}: ${bucket[k]} 件 / ${(bucketB[k] / 1048576).toFixed(1)} MiB`))
out.push('== 扩展名 top20（按字节） ==')
ev.sort((a, c) => c.b - a.b).slice(0, 20).forEach((x) => out.push(`${x.k} | ${x.n} 件 | ${(x.b / 1048576).toFixed(1)} MiB`))
out.push('== 扩展名 top20（按件数） ==')
ev.sort((a, c) => c.n - a.n).slice(0, 20).forEach((x) => out.push(`${x.k} | ${x.n} 件 | ${(x.b / 1048576).toFixed(1)} MiB`))
fs.writeFileSync('E:/移动端软件工作区/_work/_tmp-b2/agg.txt', out.join('\n'), 'utf8')
console.log(out.join('\n'))
