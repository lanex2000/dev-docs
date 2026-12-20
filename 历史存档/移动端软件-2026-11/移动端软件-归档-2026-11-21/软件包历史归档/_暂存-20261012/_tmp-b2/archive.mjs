import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const ROOT = 'E:\\Dev\\Cache'
const ARCH = path.join(ROOT, '90-归档')
const STAMP = '20260930'
const APPLY = process.argv.includes('--apply')
const sha16 = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 16)

// 红线 / 不碰（硬排除）
const REDLINE_RE = /\.idsig$/i
const ANCHORS = new Set(['_b54_mod.apk', '_b8-embedded-qauxv.apk', '_b10-embedded-qauxv.apk', '_b8-embedded-module.apk', 'bili9130-in.apk', '_logcat-取证.txt'])
const TOOL_RE = /^(w64devkit|rustup-init)|^revanced-cli.*\.jar$|PortableGit/
const KEYSTORE_RE = /\.keystore$/i
const PRODUCT_RE = /\.(apk|aligned|dex)$/i

const FAM = [
  { dir: `B2-dex与dump-${STAMP}`, test: (rel, top) => top === '_dex27' || top === '_dex3' || (top === '(root)' && /\.dex$/i.test(rel)) },
  { dir: `B2-scan产物-${STAMP}`, test: (rel, top) => top === '_scan' },
  { dir: `B2-QQ-APK产物与中间物-${STAMP}`, test: (rel, top) => top === '(root)' && /^(.*_qq|_qq)/i.test(rel) && PRODUCT_RE.test(rel) },
  { dir: `B2-B站-中间物-${STAMP}`, test: (rel, top) => top === '(root)' && PRODUCT_RE.test(rel) },
]

const plan = []
const skipped = []
function walk(dir, _unused, _d) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) { walk(p, null, 0); continue }
    const relFromRoot = path.relative(ROOT, p)
    const parts = relFromRoot.split(path.sep)
    const top = parts.length === 1 ? '(root)' : parts[0]
    if (REDLINE_RE.test(e.name)) { skipped.push([relFromRoot, '红线·成对 .idsig']); continue }
    if (KEYSTORE_RE.test(e.name)) { skipped.push([relFromRoot, '红线·keystore 族']); continue }
    if (ANCHORS.has(e.name)) { skipped.push([relFromRoot, '在役/回退锚或唯一取证或判据链上游']); continue }
    if (TOOL_RE.test(e.name)) { skipped.push([relFromRoot, '装机器材·类别保护']); continue }
    if (top === '_termwiztest') { skipped.push([relFromRoot, '挂起（长令④）']); continue }
    if (top === 'upstream-archive' || top === 'QAuxiliary-build' || top === 'npm' || top === '_v3_tmp' || top === '_v311' || top === '_loader_v3_smali' || top === '_dexprobe' || top === '_hostdex' || top === '_qqnotif' || top === 'scripts') { skipped.push([relFromRoot, '本批不含（需查改动/不可动）']); continue }
    const fam = FAM.find((f) => f.test(relFromRoot, top))
    if (!fam) { skipped.push([relFromRoot, '非产物面（文档/脚本/未知）⇒ 挂起']); continue }
    plan.push({ src: p, rel: relFromRoot, fam: fam.dir, size: fs.statSync(p).size })
  }
}
walk(ROOT, null, 0)

const tot = plan.reduce((a, r) => a + r.size, 0)
console.log(`APPLY=${APPLY} 归档计划=${plan.length} 件 / ${(tot / 1048576).toFixed(2)} MiB`)
const byFam = {}
for (const r of plan) { byFam[r.fam] = byFam[r.fam] || { n: 0, b: 0 }; byFam[r.fam].n++; byFam[r.fam].b += r.size }
for (const [k, v] of Object.entries(byFam)) console.log(`  ${k} | ${v.n} 件 | ${(v.b / 1048576).toFixed(2)} MiB`)
console.log(`跳过/挂起=${skipped.length} 件`)
const skipBy = {}
for (const [, why] of skipped) skipBy[why] = (skipBy[why] ?? 0) + 1
for (const [k, v] of Object.entries(skipBy)) console.log(`  [${k}] ${v} 件`)
console.log('plan-json -> ' + (APPLY ? 'will write' : 'dry-run only'))
if (!APPLY) { fs.writeFileSync('E:/移动端软件工作区/_work/_tmp-b2/plan.json', JSON.stringify({ plan: plan.map(({ src, rel, fam, size }) => ({ rel, fam, size })), skipped }, null, 1), 'utf8'); process.exit(0) }

// ---- APPLY ----
const rec = []
for (const r of plan) {
  const dstDir = path.join(ARCH, r.fam)
  fs.mkdirSync(dstDir, { recursive: true })
  const dst = path.join(dstDir, path.basename(r.src))
  const h = sha16(r.src)
  fs.renameSync(r.src, dst)
  rec.push({ rel: r.rel, fam: r.fam, size: r.size, sha16: h, dst: path.relative(ROOT, dst), dstExists: fs.existsSync(dst), srcGone: !fs.existsSync(r.src) })
  console.log(`${r.rel} | ${(r.size / 1048576).toFixed(2)} MiB | ${h} -> ${path.relative(ROOT, dst)}`)
}
const NOTES = {
  [`B2-QQ-APK产物与中间物-${STAMP}`]: 'QQ 侧 APK 产物／中间物（signed＝成品、aligned/built＝中间物）。**移动不删**：成品按「每族留最新＋在役/回退锚」原则，本批仅归位待长裁定去留；`.aligned` 可由 `.apk` 重对齐再生。',
  [`B2-B站-中间物-${STAMP}`]: 'B站（bili/哔哩哔哩）侧 APK 中间物与成品（含 `_b8_pilot_out.apk` 配方产物）。**移动不删**；配方件＝`_work\\tools\\patchdev\\B8PilotPatch.java`＋输入包 `bili9130-in.apk`（在盘）。',
  [`B2-dex与dump-${STAMP}`]: 'dex 与 dump 文本（`_dex27`／`_dex3`／根 .dex）。**移动不删**；dump 由工具重跑可得（源 `classes*.dex` 随件）。',
  [`B2-scan产物-${STAMP}`]: '扫描产物 `_scan\\A|B|C.jsonl`。**移动不删**；可由源重跑。',
}
for (const [d, txt] of Object.entries(NOTES)) {
  const p = path.join(ARCH, d, '_归档说明.md')
  const body = `# ${d} · 归档说明 · 2026-09-30\n\n> 来源：\`E:\\Dev\\Cache\`（B2 批·Clara/女仆2）｜手法：**移动不删**（\`fs.renameSync\`，同盘原子重命名）｜留痕：\`留痕-B2-DevCache-20260930.md\`。\n\n${txt}\n\n**红线零接触**：\`90-归档\` 既有子夹／\`_b54_mod.apk\`／装机器材类／成对 \`.idsig\`／\`keystore\` 族 **均未动**。\n`
  fs.writeFileSync(p, body, 'utf8')
  console.log('note -> ' + path.relative(ROOT, p))
}
fs.writeFileSync('E:/移动端软件工作区/_work/_tmp-b2/move-records.json', JSON.stringify(rec, null, 1), 'utf8')
console.log(`DONE moved=${rec.length} fail=${rec.filter((x) => !x.dstExists || !x.srcGone).length}`)
