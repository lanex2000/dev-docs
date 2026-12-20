import fs from 'node:fs'
import crypto from 'node:crypto'
const dir = 'E:/移动端软件工作区/_work/_协作/女仆Agent团/评审/20260928-批注/'
const rec = JSON.parse(fs.readFileSync('E:/移动端软件工作区/_work/_tmp-片5/cleanup-records.json', 'utf8'))
const sha16 = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex').slice(0, 16)
const norm = (t) => t.replace(/\r\n/g, '\n')
const hashA = (t) => sha16(norm(t).replace(/\s+$/, ''))
const findAnchor = (lines, tailOnly) => {
  const from = tailOnly ? Math.max(0, lines.length - 12) : 0
  for (let k = lines.length - 1; k >= from; k--) if (/锚/.test(lines[k]) && /[0-9a-fA-F]{16}/.test(lines[k])) return k
  return -1
}
const hashB = (t, tailOnly) => {
  const lines = norm(t).split('\n')
  const i = findAnchor(lines, tailOnly)
  if (i < 0) return { v: '无锚行', at: null }
  return { v: sha16(lines.slice(0, i).join('\n').replace(/\s+$/, '')), at: i + 1 }
}
const rows = []
for (const r of rec) {
  const p = dir + r.name
  const now = fs.readFileSync(p, 'utf8')
  const eol = now.includes('\r\n') ? '\r\n' : '\n'
  const cur = norm(now).split('\n')
  const pi = cur.findIndex((l) => l.includes('本条已归并至 总账-C-全任务-定稿v2'))
  const before = [...cur.slice(0, pi), ...r.seg, ...cur.slice(pi + 1)].join(eol)
  const m = fs.statSync(p).mtime.toLocaleString('sv-SE').slice(11, 19)
  rows.push({
    name: r.name, seg: `L${r.start}-${r.end}`, n: r.segLines, b: r.bytes,
    aB: hashA(before), aBok: hashA(before) === r.before, dBefore: r.before,
    aA: hashA(now), aAok: hashA(now) === r.after, dAfter: r.after,
    b1B: hashB(before, false), b1A: hashB(now, false),
    b2B: hashB(before, true), b2A: hashB(now, true),
    pointer: `L${pi + 1}`, mtime: m,
  })
}
const bad = rows.filter((x) => !x.aBok || !x.aAok)
const o = []
o.push('# 复扫 · Clara（女仆2 · pane3）· **片2 清理件·锚口径复算** · 2026-09-30')
o.push('')
o.push('> **触发**：长令（片3 事故处理中，暂不解冻）——①自查清理脚本「单元素数组展平」缺陷 ②按**锚行前文剔尾**口径复扫本片清理件，**改前锚逐字符比对** ③结果报助理。')
o.push('> **对象**：`清理留痕-Clara-片2-20260930.md` 所列 **15 件**（指针已替换者）。')
o.push('> **只读**：本次未改任何被清理件（停手令）；仅读＋重算。')
o.push('')
o.push('## 一、脚本自查（单元素数组展平）')
o.push('')
o.push('| 检查点 | 结论 |')
o.push('|---|---|')
o.push('| 写入路径数组操作 | `lines.slice(start-1, end)` ⇒ 单元素段返回**长度 1 的数组**（不展平）；回填用 `[...A, pointer, ...B]` **spread**，单元素安全 |')
o.push('| 读取/回填路径 | 全程 **node**（`cleanup.mjs`／`mkrecord.mjs`／`rescan.mjs`）；**未用** PowerShell `ConvertFrom-Json` 回写（该处单元素会退化为标量——本次避开了） |')
o.push('| 实测样本 | 本次 15 段最小 **5 行**／最大 11 行，**无单元素段**；单元素行为另做隔离实测：`@(\'x\')[0..0]` ⇒ `Object[]`、`.Count=1`、`foreach` 一次（PS7） |')
o.push('| 结论 | **未发现展平缺陷**；对**单元素段**亦安全（slice＋spread 语义），但**未在本片实跑单元素样本** ⇒ 标「未实证」 |')
o.push('')
o.push('## 二、锚口径复算（15 件 · 逐字符比对）')
o.push('')
o.push('**口径说明**：A＝本次清理用（CRLF→LF 归一＋**全文** TrimEnd）｜B1＝**任意末条锚行**前文剔尾｜B2＝**件尾 12 行内**末条锚行前文剔尾（v2 口径）。')
o.push('')
o.push('| # | 件名 | 段位 | 段规模 | **A 改前** | A 改前比对 | **A 改后** | A 改后比对 | B1 改前 | B1 改后 | B2 改前 | B2 改后 | 现盘 mtime |')
o.push('|---:|---|---|---|---|---|---|---|---|---|---|---|---|')
rows.forEach((x, i) => {
  o.push(`| ${i + 1} | \`${x.name}\` | ${x.seg} | ${x.n} 行／${x.b} B | \`${x.aB}\` | ${x.aBok ? '✅ 逐字符一致' : '❌ **不一致**'} | \`${x.aA}\` | ${x.aAok ? '✅' : '❌ **不一致**'} | \`${x.b1B.v}\`@${x.b1B.at} | \`${x.b1A.v}\`@${x.b1A.at} | ${x.b2B.v === '无锚行' ? '**无锚行**' : '`' + x.b2B.v + '`@' + x.b2B.at} | ${x.b2A.v === '无锚行' ? '**无锚行**' : '`' + x.b2A.v + '`@' + x.b2A.at} | ${x.mtime} |`)
})
o.push('')
o.push(`**比对结果**：15 件中 **${rows.length - bad.length} 件 A 口径改前锚逐字符一致**；**${bad.length} 件不一致** ⇒ ${bad.map((x) => '`' + x.name + '`').join('／') || '—'}`)
o.push('')
o.push('## 三、异常定位（1 件 · 并发写入）')
o.push('')
o.push('| 项 | 证据 |')
o.push('|---|---|')
o.push('| 件名 | `收口-C-第12轮-本班汇整-20260929.md` |')
o.push('| 我侧写入 | 2026-09-30 **00:32:23**（15 件同批；当时逐件复核锚一致＝异常 0） |')
o.push('| **现盘 mtime** | **00:43:00**（另 14 件仍为 00:32:23）⇒ **我完成后被他方写入** |')
o.push('| 现盘状态 | 指针仍在 **L77**（`本条已归并至 … L66`）；行数 100＝我改后应然行数（104−5＋1） |')
o.push('| 影响 | 该件**改前锚／改后锚对现盘均不复算**（A 口径：改前 `7c323c372bb64888`、改后 `d7f69ae1ed232aab`）⇒ 对表须以**现盘**为准，并记「二次写入」 |')
o.push('| 我侧处置 | **零动作**（停手令）：不复写、不改锚，交助理统一复算裁定 |')
o.push('')
o.push('## 四、三要素（可复跑 · 只读）')
o.push('')
o.push('```powershell')
o.push('# 口径 B2（件尾 12 行内末条锚行前文剔尾）')
o.push('$p="E:\\移动端软件工作区\\_work\\_协作\\女仆Agent团\\评审\\20260928-批注\\交接卡-D-收尾-20260929.md"')
o.push('$L=(Get-Content $p -Raw -Encoding UTF8) -replace "`r`n","`n"; $a=$L.Split("`n")')
o.push('$i=-1; for($k=$a.Count-1;$k -ge [Math]::Max(0,$a.Count-12);$k--){ if($a[$k] -match "锚" -and $a[$k] -match "[0-9a-fA-F]{16}"){ $i=$k; break } }')
o.push('$base=($a[0..($i-1)] -join "`n"); ([System.Text.Encoding]::UTF8.GetBytes($base.TrimEnd()) | Out-Null)')
o.push('# ⇒ 复算脚本：_work\\_tmp-片5\\rescan.mjs；结果 _work\\_tmp-片5\\rescan.json')
o.push('```')
o.push('')
o.push('## 五、状态')
o.push('')
o.push('- ✅ 脚本自查（无展平缺陷·单元素未实证）｜✅ 复算表 15 件双口径齐｜✅ 异常 1 件已定位（并发写入·证据在 mtime）')
o.push('- 🖦 我侧**零动作**：不动被清理件、不改锚行；等片3 并入后冻结与助理统一复算。')
o.push('')
o.push('> **件锚**（口径＝对本行之前全文剔除尾部空白·UTF-8·sha256 前 16）＝ `PENDING`｜Clara（女仆2 · pane3）· 09-30')
o.push('')
o.push('*Clara · 女仆2（TUI线）· 2026-09-30 00:46 取时｜复扫（只读）；结果报助理。*')
fs.writeFileSync('E:/移动端软件工作区/_work/_协作/女仆Agent团/复扫-Clara-片2-锚口径-20260930.md', o.join('\n') + '\n', 'utf8')
console.log('rows=' + rows.length + ' bad=' + rows.filter((x) => !x.aBok || !x.aAok).map((x) => x.name).join(','))
