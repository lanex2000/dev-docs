import fs from 'node:fs'
import crypto from 'node:crypto'
const files = [
  ['E:/移动端软件工作区/_work/_协作/女仆Agent团/执行-B2-DevCache-20260930.md', 'f85ff5e86391cb21', '48efe49af46bdab1', '5b45ccb683433a42', '0fb068716aa88184'],
  ['E:/移动端软件工作区/_work/_协作/女仆Agent团/留痕-B2-DevCache-20260930.md', 'c447195339f82d7c', '4fa5d98551af41e7', 'af4160e369bcf293', '2c9cb7b40f84de82'],
]
const H = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16)
const dir = 'E:/移动端软件工作区/_work/_协作/外部AI-收件/'
for (const [f, mine, declared, wholeTrim, wholeRaw] of files) {
  let t = fs.readFileSync(f, 'utf8')
  const lines = t.split('\n')
  const ai = lines.findIndex((l, i) => l.includes('件锚') && i > 0)
  const keep = lines.filter((l) => !l.includes('补注 · 双口径'))
  const note = `> **补注 · 双口径**（2026-09-30 · 照助理收口口径补注；**原值不改、不重算**）：**① 件内声明值** \`${declared}\`（＝本件锚行现值，第 ${lines[ai] ? ai + 1 : '?'} 行）｜**② 原始字节现算值** \`${mine}\`（口径＝锚行前文 · 剔尾 · **原始字节（CRLF 按盘上原样）** · UTF-8 · sha256 前 16）｜**③ 旁参**：全文剔尾 \`${wholeTrim}\`／全文原样 \`${wholeRaw}\`（诊断用）。**①②不等 ⇒ 差异归因待口径收口（参 `故障台账` F-2／F-3）**；本注位于锚行之后，不影响①的口径前文。`
  const outText = [...keep.filter((l, i) => !(i === keep.length - 1 && l === '')), note, ''].join('\n')
  fs.writeFileSync(f, outText, 'utf8')
  const newLines = fs.readFileSync(f, 'utf8').split('\n')
  console.log(`${f.split('/').pop()} | 行=${newLines.length - 1} | ①声明=${declared} | ②现算=${mine} | ③旁参=${wholeTrim}/${wholeRaw}`)
  fs.copyFileSync(f, dir + f.split('/').pop())
}
console.log('已补后重投收件目录')
