// 只读：查转写内档位字段的真实键名与尾部样本
import { readdirSync, statSync, readFileSync } from 'node:fs'
import { zstdDecompressSync } from 'node:zlib'
import { join } from 'node:path'

const root = 'C:\\Users\\LANE\\.dsh\\sessions'
const rows = []
for (const ws of readdirSync(root)) {
  const wsDir = join(root, ws)
  let wsSt
  try { wsSt = statSync(wsDir) } catch { continue }
  if (!wsSt.isDirectory()) continue
  for (const sid of readdirSync(wsDir)) {
    const sd = join(wsDir, sid)
    let st
    try { st = statSync(sd) } catch { continue }
    if (!st.isDirectory()) continue
    if (st.mtime.getTime() < Date.now() - 35 * 60 * 1000) continue
    const files = readdirSync(sd)
    let txt = ''
    let bytes = 0
    for (const fn of files) {
      if (!fn.endsWith('.zstd')) continue
      const b = readFileSync(join(sd, fn))
      bytes += b.length
      try { txt += zstdDecompressSync(b).toString('utf8') } catch { /* skip */ }
    }
    if (!txt) { rows.push(`${sid.slice(0, 8)}｜仅压缩体${bytes}B｜dir=${files.join(',')}`); continue }
    const cEff = (txt.match(/reasoningEffort/g) || []).length
    const cLower = (txt.match(/"effort"/g) || []).length
    const i = txt.lastIndexOf('reasoningEffort')
    const ctx = i < 0 ? '' : txt.slice(Math.max(0, i - 60), i + 40).replace(/[\r\n]+/g, ' ')
    const iRole = txt.lastIndexOf('【本格职分】')
    const role = iRole < 0 ? '无' : txt.slice(iRole + 6, iRole + 16).replace(/[\r\n]+/g, '')
    rows.push(`${sid.slice(0, 8)}｜${role}｜解压${Math.round(txt.length / 1024)}KB｜reasoningEffort×${cEff}｜effort键×${cLower}｜末上下文: ${ctx}`)
  }
}
console.log(rows.join('\n') || '（无 35 分钟内更新会话）')
