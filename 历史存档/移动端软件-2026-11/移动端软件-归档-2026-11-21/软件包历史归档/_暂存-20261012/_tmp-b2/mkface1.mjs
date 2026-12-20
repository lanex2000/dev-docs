import fs from 'node:fs'
import crypto from 'node:crypto'
const R = JSON.parse(fs.readFileSync('E:/移动端软件工作区/_work/_tmp-b2/face1-result.json', 'utf8'))
const ROOT = 'E:\\移动端软件工作区\\_work\\_协作\\'
const now = '2026-09-30 02:09'
const anchorOf = (text) => {
  const lines = text.split('\n')
  let i = -1
  for (let k = lines.length - 1; k >= 0; k--) if (lines[k].includes('件锚')) { i = k; break }
  const pos = i >= 0 ? text.indexOf(lines[i]) : text.length
  const b = Buffer.from(text.slice(0, pos), 'utf8')
  let n = b.length
  while (n > 0 && [32, 9, 10, 13].includes(b[n - 1])) n--
  return crypto.createHash('sha256').update(b.subarray(0, n)).digest('hex').slice(0, 16)
}
const write = (path, lines) => {
  const body = lines.join('\n')
  const tmp = body + '\n> **件锚**（口径＝锚行前文剔尾·原始字节 CRLF 保留·UTF-8·sha256 前 16）＝ `__H__`｜Clara（女仆2 · pane3）· 09-30\n\n*Clara · 女仆2（TUI线）· ' + now + ' 取时｜引用面①销项；改注 35 行、改路径 1 行、仅登记 1 行。*\n'
  const h = anchorOf(tmp.replace('__H__', 'x'.repeat(16)))
  fs.writeFileSync(path, tmp.replace('__H__', h), 'utf8')
  return h
}
const live = R.recs.filter((r) => !r.error)
const rowsAll = []
for (const r of live) {
  const cur = fs.readFileSync(ROOT + r.file, 'utf8')
  const nowHex = anchorOf(cur)
  const lines = cur.split('\n')
  for (const p of r.per) rowsAll.push({ file: r.file, line: p.line, action: p.action, basis: r.basis, before: r.before, after: nowHex, text: (lines[p.line - 1] || '').trim().slice(0, 110) })
}
const o = []
o.push('# 销项 · 引用面 **①规范与指令面（49 行派单）** · Clara（女仆2 · pane3）· 2026-09-30')
o.push('')
o.push('> **依据**：`分组-引用面-结构v2-20260930.md`（Dora 分组·`6c1054cc011b1990`）面①＝规范与指令面（30 件／报 49 行）｜动作口径照其 §四.1：**改注**＝原行**追加**「现位＝`_work\\签名\\`」（不删原文）；**改路径**＝打壳/复签命令的路径常量替换；**仅登记**＝历史/红线件不动。')
o.push('> **取时**：' + now + '（`Get-Date`，实时）｜**三步留痕**：改前锚 → 改动 → 改后锚（逐件）｜**口径**：锚＝锚行前文剔尾·原始字节 CRLF 保留·UTF-8·sha256 前 16；无锚行者记「全文（无锚行）」基准')
o.push('> **零删零移**：本批只追加注与替换命令路径常量，**未删一字、未移一件**。')
o.push('')
o.push('## 一、报数')
o.push('')
o.push('| 项 | 值 |')
o.push('|---|---:|')
o.push(`| 派单面① 文件数 | **30**（含 1 件红线，见 §三） |`)
o.push(`| 我侧复扫命中行 | **36**（同 5 模式、同 30 文件） |`)
o.push(`| **已处置行** | **36**（改注 **35**／改路径 **1**） |`)
o.push('| 仅登记（不改） | **1** 件 1 行（红线：既有 90-归档 内件） |')
o.push(`| 口径差（派单 49 vs 复扫 36） | **13 行** ⇒ 采两报并列，见 §四·① |`)
o.push('')
o.push('## 二、逐件销项（29 件 · 三步双锚）')
o.push('')
o.push('| # | 文件 | 命中行 | 动作 | 改前锚 | 改后锚 | 锚基准 |')
o.push('|---:|---|---:|---|---|---|---|')
live.forEach((r, i) => {
  const acts = r.per.map((p) => `L${p.line} ${p.action}`).join('／')
  const cur = anchorOf(fs.readFileSync(ROOT + r.file, 'utf8'))
  o.push(`| ${i + 1} | \`${r.file}\` | ${r.per.map((p) => p.line).join(',')} | ${acts} | \`${r.before}\` | \`${cur}\` | ${r.basis} |`)
})
o.push('')
o.push('**注文样本（3 例）**：')
o.push('')
rowsAll.filter((x) => x.action === '改注').slice(0, 3).forEach((x) => {
  o.push(`- \`${x.file}\` L${x.line}：${x.text.slice(0, 90)}…（已追加「（现位＝\`_work\\签名\\\`）」）`)
})
const pathRow = rowsAll.find((x) => x.action === '改路径')
o.push(`- \`${pathRow.file}\` L${pathRow.line}（**改路径**）：命令内两处路径常量已替换 ⇒ \`$r\\_work\\签名\\lane-repack.jks\`／\`$r\\_work\\签名\\BiliBili-patched.keystore\``)
o.push('')
o.push('## 三、仅登记（1 行 · 不改）')
o.push('')
o.push('| 文件 | 行 | 原因 |')
o.push('|---|---:|---|')
o.push('| `女仆Agent团\\90-归档\\结构方案-v1-20260930\\工作区结构方案-待批-20260929.md` | 161 | 该件位于**既有 `90-归档`**（红线：只进不出·不碰）⇒ 按红线**仅登记不改**；如需加注请长一句开禁 |')
o.push('')
o.push('## 四、差异与提示（3 条 · 报长）')
o.push('')
o.push('1. **口径差 13 行**：Dora 分组件报面① **49 行**；我按同 5 模式、同 30 文件复扫得 **36 行**（改注 35＋改路径 1）⇒ 差 13 行**待对表**（疑＝keystore 反斜杠前缀裸词行、或含「keystore 族」字样行）。')
o.push('2. **板-任务-三扇.md L41 动作差**：Dora 表记「改路径·中（打壳命令链 module-b-repack.ps1）」，**实测该行＝约束句**「④打壳只认 lane-repack.jks」**无路径常量** ⇒ 我按实测处置＝**改注**（低）。')
o.push('3. **锚行转陈旧（6 件 ⇒ 请助理单写者复算）**：`拆解-C-清理-四类边界与抽核`（L77 锚行）／`开工令-A-第12轮`（L41）／`派单-A-第13轮`（L50）／`派单-A-总账`（L63）／`清理总方案-A-四根全量`（L77）／`规程-D-结构迁移`（L89）——本批在其**锚行之前**追加了注 ⇒ 件内锚行值需重算（照 `故障台账` F-2 整改：锚行之后追加内容必须重算；本批为**之前**追注，同理需重算）。')
o.push('')
o.push('## 五、复跑（只读）')
o.push('')
o.push('```powershell')
o.push('# ① 面① 复扫（5 模式）')
o.push("Get-ChildItem 'E:\\移动端软件工作区\\_work\\_协作\\女仆Agent团' -Recurse -File -Force -Include '*.md' |")
o.push("  Select-String -Pattern 'lane-repack\\.jks|BiliBili-patched\\.keystore|lspatch-builtin-keystore\\.bin|lspatch-new_keystore\\.bin|keystore\\\\lane' | Select-Object Path,LineNumber,Line")
o.push('# ② 注在位核')
o.push("Get-ChildItem 'E:\\移动端软件工作区\\_work\\_协作' -Recurse -File -Force -Include '*.md' | Select-String -Pattern '现位＝`_work\\\\签名\\\\`' | Measure-Object")
o.push('# ③ 执行体')
o.push('# node "E:\\移动端软件工作区\\_work\\_tmp-b2\\face1.mjs" [--apply]；结果 face1-result.json')
o.push('```')
o.push('')
o.push('## 六、状态')
o.push('')
o.push('- ✅ **销项面**：36 行处置完（改注 35／改路径 1）＋1 行红线仅登记；逐件双锚齐（29 件）。')
o.push('- 🖦 **待长**：口径差 13 行对表｜`板-任务-三扇` L41 动作差｜6 件锚行复算（助理单写者）。')
o.push('- **零删零移**：本批只有追加注与命令路径常量替换。')
const h = write('E:/移动端软件工作区/_work/_协作/女仆Agent团/销项-引用面-Clara-20260930.md', o)
fs.copyFileSync('E:/移动端软件工作区/_work/_协作/女仆Agent团/销项-引用面-Clara-20260930.md', 'E:/移动端软件工作区/_work/_协作/外部AI-收件/销项-引用面-Clara-20260930.md')
console.log('销项锚=' + h + ' | 处置行=' + rowsAll.length + ' | 文件=' + live.length)
