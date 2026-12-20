import fs from 'node:fs'
const src = 'E:/移动端软件工作区/_work/_tmp-片5/conversations-content.json'
const arr = JSON.parse(fs.readFileSync(src, 'utf8'))
const out = []
out.push(`messages=${arr.length}`)
const roles = {}
arr.forEach((m) => { roles[m.role] = (roles[m.role] || 0) + 1 })
out.push('roles=' + JSON.stringify(roles))
const kw = /待批|待办|挂起|未完成|待大人|四问|结构方案|归类|整理/
arr.forEach((m, i) => {
  const t = typeof m.content === 'string' ? m.content : JSON.stringify(m.content)
  const dates = [...new Set((t.match(/2026-09-\d\d|09-\d\d(?=\s|日|与|\/)/g) || []))]
  const hits = (t.match(/待批|待办|挂起|未完成|待大人|四问|结构方案|归类|整理/g) || []).length
  if (hits > 0 || dates.length) {
    out.push(`msg[${i}] role=${m.role} chars=${t.length} kw=${hits} dates=${dates.slice(0, 12).join(',')}`)
  }
})
fs.writeFileSync('E:/移动端软件工作区/_work/_tmp-片5/scan1.txt', out.join('\n'), 'utf8')
console.log('done lines=' + out.length)
