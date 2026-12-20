import fs from 'node:fs'
import crypto from 'node:crypto'
const files = [
  'E:/移动端软件工作区/_work/_协作/女仆Agent团/执行-B2-DevCache-20260930.md',
  'E:/移动端软件工作区/_work/_协作/女仆Agent团/留痕-B2-DevCache-20260930.md',
]
const out = []
for (const f of files) {
  const buf = fs.readFileSync(f)
  const text = buf.toString('utf8')
  const lines = text.split(/\r?\n/)
  let anchorIdx = -1
  const re = /件锚[^\n]*`([0-9a-fA-F]{16})`/
  for (let i = lines.length - 1; i >= 0; i--) if (lines[i].includes('件锚') && re.test(lines[i])) { anchorIdx = i; break }
  const declared = (lines[anchorIdx].match(/`([0-9a-fA-F]{16})`/) || [])[1].toLowerCase()
  // 原始字节口径：锚行「之前」字节，CRLF 保留，仅剔尾空白字节
  const marker = lines[anchorIdx]
  const pos = text.indexOf(marker)
  const prefixBytes = Buffer.from(text.slice(0, pos), 'utf8')
  let end = prefixBytes.length
  while (end > 0 && [0x20, 0x09, 0x0a, 0x0d].includes(prefixBytes[end - 1])) end--
  const rawPrefix = prefixBytes.subarray(0, end)
  const rawHex = crypto.createHash('sha256').update(rawPrefix).digest('hex').slice(0, 16)
  // LF 归一 + TrimEnd（先前声明口径）复核
  const lfHex = crypto.createHash('sha256').update(text.slice(0, pos).replace(/\r\n/g, '\n').replace(/\s+$/, ''), 'utf8').digest('hex').slice(0, 16)
  if (text.includes('补注 · 双口径')) { console.log('SKIP ' + f); continue }
  const note = `> **补注 · 双口径**（照助理收口口径核 · 2026-09-30）：**件内声明值** \`${declared}\`｜**原始字节现算值** \`${rawHex}\`（口径＝锚行前文剔尾 · **原始字节 CRLF 保留** · UTF-8 · sha256 前 16）｜旁参：LF 归一口径 \`${lfHex}\`（＝先前算值，一致＝${lfHex === declared}）。**原值不改、不重算**；本行位于锚行之后，不影响锚行前文。`
  fs.appendFileSync(f, (text.endsWith('\n') ? '' : '\n') + note + '\n', 'utf8')
  out.push({ file: f.split('/').pop(), declared, raw: rawHex, lf: lfHex, match: lfHex === declared, rawBytes: rawPrefix.length })
}
for (const o of out) console.log(`${o.file} | 声明=${o.declared} | 原始字节现算=${o.raw} | LF=${o.lf} | LF一致=${o.match} | 前文字节=${o.rawBytes}`)
const dir = 'E:/移动端软件工作区/_work/_协作/外部AI-收件/'
for (const f of files) fs.copyFileSync(f, dir + f.split('/').pop())
console.log('已补后重投收件目录')
