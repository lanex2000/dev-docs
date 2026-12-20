import fs from 'node:fs'
import crypto from 'node:crypto'
const ROOT = 'E:\\移动端软件工作区\\_work\\_协作\\'
const DEFAULT_FILES = [
  '板-任务-三扇.md', 'README-协作区.md', '章-工作流.md',
  '女仆Agent团\\裁定-A-总账-定稿四项与复检清理-20260930.md',
  '女仆Agent团\\拆堆-Anna-upstream-archive-20260929.md',
  '女仆Agent团\\拆解-C-清理-四类边界与抽核-20260930.md',
  '女仆Agent团\\定调-A-结构方案v2七条-20260929.md',
  '女仆Agent团\\方案-A-Cache清理与文档交叉去重-20260929.md',
  '女仆Agent团\\改法-待批-A-回件线兜住-20260929.md',
  '女仆Agent团\\开工令-A-第11轮-计划与清单-20260929.md',
  '女仆Agent团\\开工令-A-第12轮-计划与清单-20260929.md',
  '女仆Agent团\\留痕-判废-Anna-20260930.md',
  '女仆Agent团\\留痕-A1-bilitmp-20260930.md',
  '女仆Agent团\\留痕-Elsie-Cache-E片执行-20260929.md',
  '女仆Agent团\\派单-A-第13轮-重启后开工-20260929.md',
  '女仆Agent团\\派单-A-总账-全任务梳理-20260930.md',
  '女仆Agent团\\判废批-A-说明-20260930.md',
  '女仆Agent团\\普查-C1-现役文档-20260930.md',
  '女仆Agent团\\清理总方案-A-四根全量-20260930.md',
  '女仆Agent团\\清尾令-A-剩余可清-20260929.md',
  '女仆Agent团\\评审\\20260928-批注\\拆解-C-第11轮-七桩小件与派单-20260929.md',
  '女仆Agent团\\评审\\20260928-批注\\断点-C-Dev摸排-20260928.md',
  '女仆Agent团\\评审\\20260928-批注\\复查-A-工作区全量-20260929.md',
  '女仆Agent团\\评审\\20260928-批注\\规程-D-结构迁移-分批与留痕-20260929.md',
  '女仆Agent团\\评审\\20260928-批注\\核对-D-七类归位全覆盖-20260929.md',
  '女仆Agent团\\评审\\20260928-批注\\建议-C-升0.2.0rc2-影子冒烟与回退-20260929.md',
  '女仆Agent团\\评审\\20260928-批注\\结构方案-v2-草案-C-20260929.md',
  '女仆Agent团\\评审\\20260928-批注\\留痕-C-Cache-B1B3-归档-20260929.md',
  '女仆Agent团\\评审\\20260928-批注\\整理-B-QQ侧映射与七类归位-20260929.md',
]
const PAT = /lane-repack\.jks|BiliBili-patched\.keystore|lspatch-builtin-keystore\.bin|lspatch-new_keystore\.bin|keystore\\lane/
const SKIP = new Set(['女仆Agent团\\90-归档\\结构方案-v1-20260930\\工作区结构方案-待批-20260929.md'])
const MARK = '（现位＝`_work\\签名\\`）'
const APPLY = process.argv.includes('--apply')
const anchorCalc = (text) => {
  const lines = text.split('\n')
  let i = -1
  for (let k = lines.length - 1; k >= 0; k--) if (lines[k].includes('件锚')) { i = k; break }
  const pos = i >= 0 ? text.indexOf(lines[i]) : text.length
  const b = Buffer.from(text.slice(0, pos), 'utf8')
  let n = b.length
  while (n > 0 && [32, 9, 10, 13].includes(b[n - 1])) n--
  return { h: crypto.createHash('sha256').update(b.subarray(0, n)).digest('hex').slice(0, 16), basis: i >= 0 ? `锚行前文（L${i + 1}）` : '全文（无锚行）' }
}
const recs = []
for (const f of DEFAULT_FILES) {
  const p = ROOT + f
  if (!fs.existsSync(p)) { recs.push({ file: f, error: 'MISSING' }); continue }
  const raw = fs.readFileSync(p, 'utf8')
  const eol = raw.includes('\r\n') ? '\r\n' : '\n'
  const lines = raw.split(/\r?\n/)
  const before = anchorCalc(raw).h
  const basis = anchorCalc(raw).basis
  const hits = []
  lines.forEach((l, i) => { if (PAT.test(l)) hits.push(i + 1) })
  if (!hits.length) { recs.push({ file: f, error: 'NO-HIT' }); continue }
  let changed = 0
  const per = []
  for (const ln of hits) {
    const idx = ln - 1
    if (lines[idx].includes(MARK)) { per.push({ line: ln, action: 'SKIP-已注' }); continue }
    if (/^Get-ChildItem/.test(lines[idx].trim()) || /\$r\\/.test(lines[idx])) {
      const old = lines[idx]
      let nl = old
        .replace(/\$r\\_work\\keystore\\lane-repack\.jks/g, '$r\\_work\\签名\\lane-repack.jks')
        .replace(/\$r\\_work\\upstream\\BiliBili-patched\.keystore/g, '$r\\_work\\签名\\BiliBili-patched.keystore')
      if (nl !== old) { lines[idx] = nl; changed++; per.push({ line: ln, action: '改路径' }); continue }
    }
    lines[idx] = lines[idx] + MARK
    changed++
    per.push({ line: ln, action: '改注' })
  }
  const next = lines.join(eol)
  if (APPLY && changed > 0) fs.writeFileSync(p, next, 'utf8')
  const after = APPLY ? anchorCalc(fs.readFileSync(p, 'utf8')).h : anchorCalc(next).h
  recs.push({ file: f, hits: hits.length, changed, per, before, after, basis, stale: APPLY && changed > 0 && anchorCalc(raw).basis !== '全文（无锚行）' })
  console.log(`${f} | 命中 ${hits.length} | 改 ${changed} | ${before} → ${after} | ${basis}${APPLY && changed > 0 && basis !== '全文（无锚行）' ? ' | ⚠锚行转陈旧' : ''}`)
}
fs.writeFileSync(`E:/移动端软件工作区/_work/_tmp-b2/face1-${APPLY ? 'result' : 'plan'}.json`, JSON.stringify({ skip: [...SKIP], recs }, null, 1), 'utf8')
const tot = recs.reduce((a, r) => a + (r.hits || 0), 0)
const chg = recs.reduce((a, r) => a + (r.changed || 0), 0)
console.log(`APPLY=${APPLY} | 文件=${recs.length} | 命中行=${tot} | 改动行=${chg}`)
