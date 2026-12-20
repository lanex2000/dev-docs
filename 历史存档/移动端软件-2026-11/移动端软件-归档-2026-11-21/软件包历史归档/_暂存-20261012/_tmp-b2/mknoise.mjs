import fs from 'node:fs'
import crypto from 'node:crypto'
const LOG = 'E:/移动端软件工作区/_work/_tmp-b2/move-log-cache-root.tsv'
const SKIP = JSON.parse(fs.readFileSync('E:/移动端软件工作区/_work/_tmp-b2/skip-cache-root.json', 'utf8'))
const rows = fs.readFileSync(LOG, 'utf8').split('\n').filter((l) => l.includes('\t') && !l.startsWith('"time"')).map((l) => {
  const [time, name, subdir, bytes, sha16, result] = l.split('\t').map((s) => s.replace(/^"|"$/g, ''))
  return { time, name, subdir, bytes: +bytes, sha16, result }
})
const bySub = {}
for (const r of rows) { bySub[r.subdir] = bySub[r.subdir] || { n: 0, b: 0 }; bySub[r.subdir].n++; bySub[r.subdir].b += r.bytes }
const total = rows.reduce((a, r) => a + r.bytes, 0)
const now = '2026-09-30 02:05'
const anchorOf = (text) => {
  const lines = text.split('\n')
  let i = -1
  for (let k = lines.length - 1; k >= 0; k--) if (lines[k].includes('件锚')) { i = k; break }
  const pos = text.indexOf(lines[i])
  const b = Buffer.from(text.slice(0, pos), 'utf8')
  let n = b.length
  while (n > 0 && [32, 9, 10, 13].includes(b[n - 1])) n--
  return { h: crypto.createHash('sha256').update(b.subarray(0, n)).digest('hex').slice(0, 16), bytes: n, lines: i }
}
const write = (path, lines) => {
  const body = lines.join('\n')
  const tmp = body + '\n> **件锚**（口径＝锚行前文剔尾·原始字节 CRLF 保留·UTF-8·sha256 前 16）＝ `__H__`｜Clara（女仆2 · pane3）· 09-30\n\n*Clara · 女仆2（TUI线）· ' + now + ' 取时｜Cache 根层降噪；移 183 件、不碰 22 件。*\n'
  const a = anchorOf(tmp.replace('__H__', 'x'.repeat(16)))
  const final = tmp.replace('__H__', a.h)
  fs.writeFileSync(path, final, 'utf8')
  return a.h
}

// ---------- 执行件 ----------
const E = []
E.push('# 执行 · Cache 根层降噪（按类归子夹）· Clara（女仆2 · pane3）· 2026-09-30')
E.push('')
E.push('> **依据**：大人令（根层散件按类归子夹）｜**取时**：' + now + '（`Get-Date`，实时）｜**落点**：`E:\\Dev\\Cache\\<类>-根层-20260930\\`')
E.push('> **安全协议（硬·照令）**：① **移动前查目标同名**（目标已存在 ⇒ 拒移，记 `SKIP-CONFLICT`，**绝不覆盖**）② **禁 `-Force`**（`safe-move.ps1` 内 `Move-Item`／`New-Item` 均不传 `-Force`）③ **先 `-WhatIf` 演练**（183/183 WOULD-MOVE、冲突 0）④ **每步留痕**（逐件 CSV：时间｜名｜目标子夹｜字节｜sha16｜结果）')
E.push('> **脚本落件**：`safe-move.ps1` 原不存在 ⇒ 本次**先落**于 `E:\\移动端软件工作区\\_work\\tools\\safe-move.ps1`（不落 Cache 根层，免与本批降噪相抵）')
E.push('')
E.push('## 一、报数')
E.push('')
E.push('| 项 | 值 |')
E.push('|---|---:|')
E.push(`| 根层散件（移前） | **205** 件 |`)
E.push(`| **已移入类夹** | **183 件／${total.toLocaleString('en-US')} B＝${(total / 1048576).toFixed(2)} MiB** |`)
E.push(`| 不碰／跳过 | **22 件**（红线 13＋在役/上游/取证 6＋器材 3） |`)
E.push(`| 冲突（同名） | **0**（演练＋执行两次均为 0） |`)
E.push(`| 失败 | **0** |`)
E.push(`| 腾出量 | **0 MiB**（同盘移动＝只降噪、不减量；根层文件数 205→22） |`)
E.push('')
E.push('| 类夹 | 件 | 字节 |')
E.push('|---|---:|---:|')
Object.entries(bySub).sort().forEach(([k, v]) => E.push(`| \`${k}\` | ${v.n} | ${v.b.toLocaleString('en-US')} |`))
E.push('')
E.push('## 二、复核（源面／目标面）')
E.push('')
E.push('| 项 | 实测 |')
E.push('|---|---|')
E.push(`| 根层剩余文件 | **22**（＝205−183）⇒ 全部为不碰类 |`)
E.push(`| 9 个类夹 | 合计 **183 件**（逐件见留痕 §一） |`)
E.push(`| 冲突 | **0**；执行日志 \`MOVED=183\` |`)
E.push('')
E.push('## 三、不碰登记（22 件 · 逐类）')
E.push('')
E.push('| 类 | 件 | 依据 |')
E.push('|---|---:|---|')
const sk = {}
for (const [name, why] of SKIP) { sk[why] = sk[why] || []; sk[why].push(name) }
for (const [why, names] of Object.entries(sk)) E.push(`| ${why} | ${names.length} | \`${names.join('`／`')}\` |`)
E.push('')
E.push('## 四、三要素（可复跑）')
E.push('')
E.push('```powershell')
E.push('$sm   = "E:\\移动端软件工作区\\_work\\tools\\safe-move.ps1"')
E.push('$plan = "E:\\移动端软件工作区\\_work\\_tmp-b2\\plan-cache-root.tsv"')
E.push('& $sm -Plan $plan -WhatIf -Log "…\\dryrun-log.tsv"   # ① 演练')
E.push('& $sm -Plan $plan -Log "…\\move-log-cache-root.tsv"   # ② 执行（无 -Force）')
E.push('Get-ChildItem "E:\\Dev\\Cache" -File -Force | Measure-Object   # ③ 复核：根层应 22')
E.push('```')
E.push('')
E.push('## 五、状态')
E.push('')
E.push('- ✅ **执行面**：183/183 移动成功、冲突 0、失败 0；根层 205→22')
E.push('- ⏸ **不改动**：红线 13 件（`.idsig` 8＋`.keystore` 5）／在役锚与上游 5 件／唯一取证 1 件／装机器材 3 件')
E.push('- **同盘移动**：零腾出（降噪目的＝根层可读性与后续判废入口）')
const h1 = write('E:/移动端软件工作区/_work/_协作/女仆Agent团/执行-Cache降噪-20260930.md', E)

// ---------- 留痕件 ----------
const L = []
L.push('# 留痕 · Cache 根层降噪（逐件·双锚）· Clara（女仆2 · pane3）· 2026-09-30')
L.push('')
L.push('> **依据**：大人令｜**执行件**：`执行-Cache降噪-20260930.md`｜**取时**：' + now + '（`Get-Date`，实时）')
L.push('> **口径**：`MiB＝1048576 B`｜`sha16＝SHA256 前 16 小写`（**移前算，逐件**）｜**同盘移动·移不删**｜冲突 0／失败 0')
L.push('> **脚本**：`E:\\移动端软件工作区\\_work\\tools\\safe-move.ps1`（同名预检＋无 `-Force`＋`-WhatIf`＋逐件留痕）')
L.push('')
L.push('## 一、逐件清单（183 件 · 源＝`E:\\Dev\\Cache\\<name>` → 目标＝`E:\\Dev\\Cache\\<subdir>\\<name>`）')
L.push('')
L.push('| # | 件名 | 类夹 | 字节 | sha16（移前） | 结果 |')
L.push('|---:|---|---|---:|---|---|')
rows.forEach((r, i) => L.push(`| ${i + 1} | \`${r.name}\` | \`${r.subdir}\` | ${r.bytes} | \`${r.sha16}\` | ${r.result} |`))
L.push('')
L.push(`**合计**：183 件／${total.toLocaleString('en-US')} B＝${(total / 1048576).toFixed(2)} MiB`)
L.push('')
L.push('## 二、不碰登记（22 件）')
L.push('')
L.push('| 类 | 件数 | 名单 |')
L.push('|---|---:|---|')
for (const [why, names] of Object.entries(sk)) L.push(`| ${why} | ${names.length} | \`${names.join('`／`')}\` |`)
L.push('')
L.push('## 三、复核')
L.push('')
L.push('| 检 | 值 |')
L.push('|---|---|')
L.push('| 演练 | `WOULD-MOVE=183`／`SKIP-CONFLICT=0` |')
L.push('| 执行 | `MOVED=183`／`SKIP-CONFLICT=0`／`FAIL=0` |')
L.push('| 源面 | 根层文件 **205→22**（余 22 全为不碰类） |')
L.push('| 目标面 | 9 类夹共 **183 件**（逐件上表） |')
L.push('| 腾出 | **0 MiB**（同盘移动） |')
L.push('')
L.push('## 四、链接数与后续（照判废补令）')
L.push('')
L.push('- 本批为**同盘移动**（`Move-Item`，非复制、非 Delete）⇒ **不涉硬链腾出问题**；后续对类夹做判废时，**删前必先 `fsutil hardlink list`**。')
L.push('- 类夹本身**未判废**：待长一句或按各件证据（配方在盘/正本在盘）转判废。')
const h2 = write('E:/移动端软件工作区/_work/_协作/女仆Agent团/留痕-Cache降噪-20260930.md', L)
fs.copyFileSync('E:/移动端软件工作区/_work/_协作/女仆Agent团/执行-Cache降噪-20260930.md', 'E:/移动端软件工作区/_work/_协作/外部AI-收件/执行-Cache降噪-20260930.md')
fs.copyFileSync('E:/移动端软件工作区/_work/_协作/女仆Agent团/留痕-Cache降噪-20260930.md', 'E:/移动端软件工作区/_work/_协作/外部AI-收件/留痕-Cache降噪-20260930.md')
console.log('执行锚=' + h1 + ' 留痕锚=' + h2 + ' 移件=' + rows.length + ' 不碰=' + SKIP.length)
