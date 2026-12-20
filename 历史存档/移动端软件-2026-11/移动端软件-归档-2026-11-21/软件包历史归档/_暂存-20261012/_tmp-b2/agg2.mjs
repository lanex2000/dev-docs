import fs from 'node:fs'
const lines = fs.readFileSync('E:/移动端软件工作区/_work/_tmp-b2/cache-files.tsv', 'utf8').split('\n')
const root = [], idsig = [], byTop = new Map()
const P = 'E:\\Dev\\Cache\\'
for (let i = 1; i < lines.length; i++) {
  const l = lines[i]; if (!l) continue
  const [p, bs, mt] = l.split('\t')
  const size = +bs || 0
  const rel = p.slice(P.length)
  const seg = rel.split('\\')
  const rec = { rel, size, mt }
  if (seg.length === 1) root.push(rec)
  else { const t = seg[0]; if (!byTop.has(t)) byTop.set(t, []); byTop.get(t).push(rec) }
  if (/\.idsig$/i.test(rel)) idsig.push(rec)
}
const out = []
out.push('== 根散件 top30（按 MiB） ==')
root.sort((a, b) => b.size - a.size).slice(0, 30).forEach((x, i) => out.push(`${String(i + 1).padStart(2)}. ${x.rel} | ${(x.size / 1048576).toFixed(2)} MiB | ${x.mt}`))
out.push(`根散件：${root.length} 件 / ${(root.reduce((a, b) => a + b.size, 0) / 1048576).toFixed(1)} MiB`)
out.push('== .idsig 全量 ==')
idsig.forEach((x) => out.push(`${x.rel} | ${(x.size / 1048576).toFixed(3)} MiB | ${x.mt}`))
out.push(`idsig 合计 ${idsig.length} 件 / ${(idsig.reduce((a, b) => a + b.size, 0) / 1048576).toFixed(2)} MiB`)
out.push('== 各顶层夹·最大 3 件 ==')
for (const [t, arr] of [...byTop.entries()].sort((a, b) => b[1].reduce((x, y) => x + y.size, 0) - a[1].reduce((x, y) => x + y.size, 0))) {
  arr.sort((a, b) => b.size - a.size)
  out.push(`-- ${t}（${arr.length} 件）`)
  arr.slice(0, 3).forEach((x) => out.push(`   ${x.rel} | ${(x.size / 1048576).toFixed(2)} MiB | ${x.mt}`))
}
fs.writeFileSync('E:/移动端软件工作区/_work/_tmp-b2/agg2.txt', out.join('\n'), 'utf8')
console.log(out.join('\n'))
