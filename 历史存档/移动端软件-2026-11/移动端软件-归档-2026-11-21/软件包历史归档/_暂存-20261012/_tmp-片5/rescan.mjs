import fs from 'node:fs'
import crypto from 'node:crypto'

const dir = 'E:/移动端软件工作区/_work/_协作/女仆Agent团/评审/20260928-批注/'
const rec = JSON.parse(fs.readFileSync('E:/移动端软件工作区/_work/_tmp-片5/cleanup-records.json', 'utf8'))
const sha16 = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex').slice(0, 16)
// 口径A（本次清理用）：CRLF→LF 归一 + 全文 TrimEnd
const hashA = (text) => sha16(text.replace(/\r\n/g, '\n').replace(/\s+$/, ''))
// 口径B（团队件锚）：末条锚行「之前」全文剔尾；无锚行 ⇒ 退化为全文剔尾
function hashB(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  let i = -1
  for (let k = lines.length - 1; k >= 0; k--) { if (/锚/.test(lines[k]) && /[0-9a-fA-F]{16}/.test(lines[k])) { i = k; break } }
  const base = i > 0 ? lines.slice(0, i).join('\n') : lines.join('\n')
  return { v: sha16(base.replace(/\s+$/, '')), anchorLine: i >= 0 ? i + 1 : null }
}
const rows = []
for (const r of rec) {
  const now = fs.readFileSync(dir + r.name, 'utf8')
  const eol = now.includes('\r\n') ? '\r\n' : '\n'
  const cur = now.split(/\r?\n/)
  const pi = cur.findIndex((l) => l.includes('本条已归并至 总账-C-全任务-定稿v2'))
  const before = [...cur.slice(0, pi), ...r.seg, ...cur.slice(pi + 1)].join(eol)
  const aBefore = hashA(before)
  const aAfter = hashA(now)
  const bBefore = hashB(before)
  const bAfter = hashB(now)
  rows.push({
    name: r.name, seg: `L${r.start}-${r.end}`, segLines: r.segLines,
    declaredBefore: r.before, calcABefore: aBefore, matchA: aBefore === r.before,
    declaredAfter: r.after, calcAAfter: aAfter, matchAfter: aAfter === r.after,
    bBefore: bBefore.v, bBeforeAnchor: bBefore.anchorLine, bAfter: bAfter.v, bAfterAnchor: bAfter.anchorLine,
    pointerAt: pi + 1,
  })
}
fs.writeFileSync('E:/移动端软件工作区/_work/_tmp-片5/rescan.json', JSON.stringify(rows, null, 1), 'utf8')
let bad = 0
for (const x of rows) {
  if (!x.matchA || !x.matchAfter) bad++
  console.log(`${x.name} | ${x.seg} | A改前 ${x.matchA ? '✓' : '✗'} ${x.calcABefore} | A改后 ${x.matchAfter ? '✓' : '✗'} ${x.calcAAfter} | B改前 ${x.bBefore}@${x.bBeforeAnchor} | B改后 ${x.bAfter}@${x.bAfterAnchor} | 指针L${x.pointerAt}`)
}
console.log('比对数=15 不一致=' + bad)
