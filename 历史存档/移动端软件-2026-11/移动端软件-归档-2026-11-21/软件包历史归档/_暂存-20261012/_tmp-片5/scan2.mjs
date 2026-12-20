import fs from 'node:fs'
const src = 'E:/移动端软件工作区/_work/_tmp-片5/conversations-content.json'
const arr = JSON.parse(fs.readFileSync(src, 'utf8'))
const kw = /待批|待办|挂起|未完成|待大人|四问|结构方案|归类|整理|_work/
const out = []
arr.forEach((m, i) => {
  const t = typeof m.content === 'string' ? m.content : JSON.stringify(m.content)
  if (!kw.test(t)) return
  const lines = t.split(/\r?\n/)
  const hits = []
  lines.forEach((l, j) => { if (kw.test(l)) hits.push(`  ${j + 1}| ${l.trim().slice(0, 240)}`) })
  if (hits.length) out.push(`=== content[${i}] role=${m.role} chars=${t.length} hits=${hits.length}\n` + hits.slice(0, 25).join('\n'))
})
fs.writeFileSync('E:/移动端软件工作区/_work/_tmp-片5/scan2.txt', out.join('\n'), 'utf8')
console.log('blocks=' + out.length)
