import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const SRC = 'E:\\Dev\\Python\\uv\\cpython-3.12-windows-x86_64-none'
const ARCH = 'E:\\Dev\\Cache\\90-归档\\B5-uv解释器-3.12-20260930'
const DST = path.join(ARCH, 'cpython-3.12-windows-x86_64-none')
const APPLY = process.argv.includes('--apply')
const sha16 = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 16)

const manifest = []
let bytes = 0
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) { walk(p); continue }
    const st = fs.statSync(p)
    bytes += st.size
    manifest.push({ rel: path.relative(SRC, p), size: st.size, sha16: sha16(p) })
  }
}
walk(SRC)
manifest.sort((a, b) => a.rel.localeCompare(b.rel))
console.log(`APPLY=${APPLY} 件=${manifest.length} 字节=${bytes} MiB=${(bytes / 1048576).toFixed(2)}`)
if (!APPLY) process.exit(0)

fs.mkdirSync(ARCH, { recursive: true })
if (fs.existsSync(DST)) throw new Error('目标已存在，拒绝覆盖：' + DST)
fs.renameSync(SRC, DST)
const srcGone = !fs.existsSync(SRC)
const dstFiles = []
let dstBytes = 0
const walk2 = (dir) => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isDirectory()) { walk2(p); continue } dstFiles.push(path.relative(DST, p)); dstBytes += fs.statSync(p).size } }
walk2(DST)
const note = `# B5-uv解释器-3.12-20260930 · 归档说明 · 2026-09-30

> 来源：\`E:\\Dev\\Python\\uv\\cpython-3.12-windows-x86_64-none\`（**未在役**的 uv 托管解释器副本）
> 手法：**移动不删**（\`fs.renameSync\`，同盘原子重命名）｜留痕：\`留痕-B5-DevNodeDevPython-20260930.md\`
> 判据：① 无进程引用（实测仅 \`cpython-3.11\` 在跑）② 无 \`.python-version\`／\`pyproject.toml\`／\`uv.lock\` 引用 ③ **可再生**＝\`uv python install 3.12\`
> 回退：Move-Item 回 'E:\\Dev\\Python\\uv\\'（原路径）即可复原。
`
fs.writeFileSync(path.join(ARCH, '_归档说明.md'), note, 'utf8')
fs.writeFileSync('E:/移动端软件工作区/_work/_tmp-b5/move-records.json', JSON.stringify({ src: SRC, dst: DST, files: manifest.length, bytes, srcGone, dstCount: dstFiles.length, dstBytes, manifest }, null, 1), 'utf8')
console.log(`DONE srcGone=${srcGone} dstCount=${dstFiles.length} dstMiB=${(dstBytes / 1048576).toFixed(2)} 一致=${dstFiles.length === manifest.length && dstBytes === bytes}`)
