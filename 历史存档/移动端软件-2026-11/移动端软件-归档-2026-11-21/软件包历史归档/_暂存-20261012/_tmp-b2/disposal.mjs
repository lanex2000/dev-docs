import fs from 'node:fs'
import crypto from 'node:crypto'
const sha16 = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 16)
const freeE = () => {
  const s = fs.statfsSync('E:/')
  return s.bavail * s.bsize
}
const UVDIR = 'E:\\Dev\\Cache\\90-归档\\B5-uv解释器-3.12-20260930'
const ALIGNED = 'E:\\Dev\\Cache\\90-归档\\B2-QQ-APK产物与中间物-20260930\\_qq_noUE4.apk.aligned'
const SOURCE = 'E:\\Dev\\Cache\\90-归档\\A-APK中间件-20260929\\_qq_noUE4.apk'
const ZIPALIGN = 'E:\\Dev\\Tools\\android-sdk\\build-tools\\35.0.0\\zipalign.exe'
const APPLY = process.argv.includes('--apply')

const cnt = (d) => { let n = 0, b = 0; const walk = (x) => { for (const e of fs.readdirSync(x, { withFileTypes: true })) { const p = x + '\\' + e.name; if (e.isDirectory()) walk(p); else { n++; b += fs.statSync(p).size } } }; walk(d); return { n, b } }
const uvStat = cnt(UVDIR)
const uvManifest = []
const walkM = (x) => { for (const e of fs.readdirSync(x, { withFileTypes: true })) { const p = x + '\\' + e.name; if (e.isDirectory()) walkM(p); else uvManifest.push({ rel: p.slice(UVDIR.length + 1), size: fs.statSync(p).size, sha16: sha16(p) }) } }
walkM(UVDIR)
const uvAgg = crypto.createHash('sha256').update(uvManifest.map((x) => `${x.rel}\t${x.size}\t${x.sha16}`).join('\n'), 'utf8').digest('hex').slice(0, 16)
const aligned = { path: ALIGNED, size: fs.statSync(ALIGNED).size, sha16: sha16(ALIGNED) }
const source = { path: SOURCE, size: fs.statSync(SOURCE).size, sha16: sha16(SOURCE) }
const free0 = freeE()
console.log(`APPLY=${APPLY}`)
console.log(`uv: ${uvStat.n} 件 / ${uvStat.b} B / ${(uvStat.b / 1048576).toFixed(2)} MiB | 指纹=${uvAgg}`)
console.log(`aligned: ${aligned.size} B / ${(aligned.size / 1048576).toFixed(2)} MiB | sha16=${aligned.sha16}`)
console.log(`源(built): ${source.size} B | sha16=${source.sha16} | 差=${aligned.size - source.size} B`)
console.log(`zipalign 在盘=${fs.existsSync(ZIPALIGN)} | 可用空间(E:)=${(free0 / 1048576).toFixed(1)} MiB`)
if (!APPLY) { fs.writeFileSync('E:/移动端软件工作区/_work/_tmp-b2/disposal-plan.json', JSON.stringify({ uv: { dir: UVDIR, ...uvStat, agg: uvAgg, manifest: uvManifest }, aligned, source, zipalign: ZIPALIGN, free0 }, null, 1), 'utf8'); process.exit(0) }

fs.rmSync(UVDIR, { recursive: true, force: true })
fs.rmSync(ALIGNED, { force: true })
const free1 = freeE()
const out = {
  uv: { dir: UVDIR, n: uvStat.n, bytes: uvStat.b, agg: uvAgg, absent: !fs.existsSync(UVDIR), manifest: uvManifest },
  aligned: { ...aligned, absent: !fs.existsSync(ALIGNED), source, zipalign: ZIPALIGN },
  freed: { bytes: uvStat.b + aligned.size, mib: (uvStat.b + aligned.size) / 1048576, free0, free1, freeDeltaMiB: (free1 - free0) / 1048576 },
}
fs.writeFileSync('E:/移动端软件工作区/_work/_tmp-b2/disposal-result.json', JSON.stringify(out, null, 1), 'utf8')
console.log(`删除完成 | uv ABSENT=${out.uv.absent} | aligned ABSENT=${out.aligned.absent}`)
console.log(`腾出=${out.freed.mib.toFixed(2)} MiB | E: 可用变化=${out.freed.freeDeltaMiB.toFixed(1)} MiB`)
