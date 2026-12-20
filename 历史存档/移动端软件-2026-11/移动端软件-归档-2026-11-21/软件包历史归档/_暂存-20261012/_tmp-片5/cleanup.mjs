import fs from 'node:fs'
import crypto from 'node:crypto'

const dir = 'E:/移动端软件工作区/_work/_协作/女仆Agent团/评审/20260928-批注/'
const LEDGER = '总账-C-全任务-定稿v2-20260930.md'
const JOBS = [
  ['交接卡-C-停手-峰段-20260929.md', 30, 36, 120],
  ['交接卡-D-收尾-20260929.md', 19, 27, 87],
  ['拆解-C-第11轮-七桩小件与派单-20260929.md', 74, 80, 54],
  ['拆解-C-第12轮-本班四列拆解与三问-20260929.md', 104, 109, 85],
  ['拆解-C-时间感知v2-极小插件-20260929.md', 95, 101, 55],
  ['拆解-C-制度入插件-20260929.md', 94, 104, 56],
  ['拆解-C-Cache按需清理-20260929.md', 43, 50, 57],
  ['拆解-C-Cache清理与文档去重-20260929.md', 36, 43, 58],
  ['拆解-C-TUI四项取证-20260929.md', 53, 63, 117],
  ['精简-D-执行清单-四类与四条落点-20260929.md', 150, 159, 89],
  ['排期-C-放行项与产物大件逐族清单-20260929.md', 74, 79, 91],
  ['收口-C-第12轮-本班汇整-20260929.md', 77, 81, 66],
  ['结构方案-v2-草案-C-20260929.md', 75, 82, 88],
  ['不像女仆清单-R2-基线补量-20260929.md', 78, 83, 84],
  ['核对-D-七类归位全覆盖-20260929.md', 148, 155, 62],
]
const hash = (s) => crypto.createHash('sha256').update(s.replace(/\r\n/g, '\n').replace(/\s+$/, ''), 'utf8').digest('hex').slice(0, 16)
const records = []
let ok = true
for (const [name, start, end, line] of JOBS) {
  const p = dir + name
  const raw = fs.readFileSync(p, 'utf8')
  const eol = raw.includes('\r\n') ? '\r\n' : '\n'
  const lines = raw.split(/\r?\n/)
  const head = lines[start - 1] ?? ''
  if (!/^#{2,4}\s/.test(head)) { ok = false; records.push({ name, error: 'HEAD_NOT_HEADING', head }); continue }
  const before = hash(raw)
  const seg = lines.slice(start - 1, end)
  const bytes = Buffer.byteLength(seg.join('\n'), 'utf8')
  const pointer = `> 本条已归并至 ${LEDGER.replace('.md', '')} L${line}；原段全文见 清理留痕-Clara-片2-20260930.md §附·${name.replace('.md', '')}`
  const next = [...lines.slice(0, start - 1), pointer, ...lines.slice(end)].join(eol)
  const after = hash(next)
  fs.writeFileSync(p, next, 'utf8')
  records.push({ name, ledgerLine: line, start, end, segLines: seg.length, bytes, before, after, pointer, head: head.trim(), seg })
  console.log(`${name} | L${line} | 段 ${start}-${end} | ${seg.length} 行/${bytes} B | ${before} -> ${after}`)
}
fs.writeFileSync('E:/移动端软件工作区/_work/_tmp-片5/cleanup-records.json', JSON.stringify(records, null, 1), 'utf8')
console.log('ALL_OK=' + ok + ' jobs=' + records.length)
