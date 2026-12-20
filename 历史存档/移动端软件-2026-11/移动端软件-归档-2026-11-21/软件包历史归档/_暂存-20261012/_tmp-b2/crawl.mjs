import fs from 'node:fs'
import path from 'node:path'

const root = 'E:\\Dev\\Cache'
const outDir = 'E:/移动端软件工作区/_work/_tmp-b2'
fs.mkdirSync(outDir, { recursive: true })
const out = fs.createWriteStream(outDir + '/cache-files.tsv', { encoding: 'utf8' })
out.write('path\tbytes\tmtime\tkind\n')
let files = 0, bytes = 0, dirs = 0, links = 0, errs = 0
const t0 = Date.now()
const stack = [root]
while (stack.length) {
  const cur = stack.pop()
  let ents
  try { ents = fs.readdirSync(cur, { withFileTypes: true }) } catch (e) { errs++; continue }
  for (const e of ents) {
    const p = path.join(cur, e.name)
    let st
    try { st = fs.lstatSync(p) } catch (err) { errs++; continue }
    if (st.isSymbolicLink()) { links++; out.write(`${p}\t0\t-\tlink\n`); continue }
    if (st.isDirectory()) { dirs++; stack.push(p); continue }
    if (st.isFile()) {
      files++; bytes += st.size
      out.write(`${p}\t${st.size}\t${st.mtime.toISOString().slice(0, 16).replace('T', ' ')}\tfile\n`)
    }
  }
}
out.end()
console.log(JSON.stringify({ root, files, dirs, links, errs, bytes, mib: +(bytes / 1048576).toFixed(1), sec: +((Date.now() - t0) / 1000).toFixed(1) }))
