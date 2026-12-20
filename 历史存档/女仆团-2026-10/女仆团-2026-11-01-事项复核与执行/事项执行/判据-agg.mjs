/** 执行单机械判据与汇总：校验五份分块 jsonl，生成总览、分类文件、全量明细与标复核 */
/** 入口：node agg.mjs [--check]  --check 只校验不写产物 */
import fs from "node:fs";
import path from "node:path";

const EX = "C:/Users/LANE/Documents/女仆团-工作区/事项执行-20261101";
const RC = "C:/Users/LANE/Documents/女仆团-工作区/事项复核-20261101/标复核";
const CHECK_ONLY = process.argv.includes("--check");

const BLOCKS = [
  { k: "执行-1", kind: "执行", n: 99, tail: "执行-1b" },
  { k: "执行-2", kind: "执行", n: 98 },
  { k: "执行-3", kind: "执行", n: 101, tail: "执行-3b" },
  { k: "复查-1", kind: "复查", n: 178 },
  { k: "复查-2", kind: "复查", n: 221 },
];
const EXEC_DISP = ["已修", "已落实", "需裁", "无法修", "转不做"];
const RC_DISP = ["真实已做", "半做", "未做", "落实有问题", "放弃", "其他"];

function readInput(k) {
  const p = path.join(EX, "输入", k + ".md");
  const txt = fs.readFileSync(p, "utf8");
  const rows = [];
  for (const line of txt.split(/\r?\n/)) {
    if (!line.trim() || line.startsWith("#") || line.startsWith(">") || line.startsWith("---")) continue;
    const c = line.split("\t");
    if (c.length < 5) continue;
    rows.push({ id: c[0].trim(), 节: (c[1]||"").trim(), 原状态: (c[2]||"").trim(), 原判: (c[3]||"").trim(), 原文: (c[4]||"").trim(), 复核说明: (c[5]||"").trim(), 复核证据: (c.slice(6).join("\t")||"").trim() });
  }
  return rows;
}

function readJsonl(p) {
  if (!fs.existsSync(p)) return { rows: [], err: "文件不存在" };
  const raw = fs.readFileSync(p, "utf8").replace(/^\uFEFF/, "");
  const rows = []; const errs = [];
  raw.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    try { rows.push(JSON.parse(line)); } catch (e) { errs.push("第" + (i+1) + "行 JSON 解析失败"); }
  });
  return { rows, err: errs.join("；") };
}

const problems = [];
const all = [];
const blockStat = [];

for (const b of BLOCKS) {
  const inp = readInput(b.k);
  const got = readJsonl(path.join(EX, "明细-" + b.k + ".jsonl"));
  if (b.tail) {
    const tailInp = readInput(b.k + "-尾段");
    const tail = readJsonl(path.join(EX, "明细-" + b.tail + ".jsonl"));
    const base = new Set(got.rows.map(r => r.id));
    const tailIds = new Set(tailInp.map(r => r.id));
    if (tail.err) problems.push(b.tail + " 解析：" + tail.err);
    for (const r of tail.rows) {
      if (!tailIds.has(r.id)) problems.push(b.tail + " 多出 id " + r.id + "（不在尾段表内）");
      if (!base.has(r.id)) { got.rows.push(r); base.add(r.id); }
    }
    for (const r of tailInp) if (!base.has(r.id)) problems.push(b.tail + " 漏 id " + r.id);
  }
  const st = { k: b.k, kind: b.kind, 应到: b.n, 实到: got.rows.length, 输入行: inp.length };
  if (inp.length !== b.n) problems.push(b.k + " 输入表行数 " + inp.length + " 与约定 " + b.n + " 不符");
  if (got.err) problems.push(b.k + " 解析：" + got.err);
  if (got.rows.length !== b.n) problems.push(b.k + " 实到 " + got.rows.length + " 条，应为 " + b.n + " 条");
  const inpIds = new Set(inp.map(r => r.id));
  const seen = new Set();
  for (const r of got.rows) {
    if (!r.id) { problems.push(b.k + " 有行缺 id"); continue; }
    if (!inpIds.has(r.id)) problems.push(b.k + " 多出 id " + r.id);
    if (seen.has(r.id)) problems.push(b.k + " id 重复 " + r.id);
    seen.add(r.id);
    if (r.类 !== b.kind) problems.push(r.id + " 类 字段应为 " + b.kind + "，实为 " + r.类);
    if (!r.证据 || !String(r.证据).trim()) problems.push(r.id + " 证据为空");
    if (!r.说明 || !String(r.说明).trim()) problems.push(r.id + " 说明为空");
    if (b.kind === "执行") {
      if (!EXEC_DISP.includes(r.处置)) problems.push(r.id + " 处置越界：" + r.处置);
      const noChange = !r.改动 || String(r.改动).trim() === "" || String(r.改动).trim() === "-";
      if (noChange && !["需裁","无法修","转不做"].includes(r.处置)) problems.push(r.id + " 处置 " + r.处置 + " 但缺改动");
      if (["需裁","无法修","转不做"].includes(r.处置) && String(r.说明||"").trim().length < 15) problems.push(r.id + " " + r.处置 + " 理由过短");
    } else {
      if (!RC_DISP.includes(r.复判)) problems.push(r.id + " 复判越界：" + r.复判);
      if (!r.原判) problems.push(r.id + " 原判为空");
    }
    all.push({ ...r, _block: b.k, _kind: b.kind });
  }
  for (const r of inp) if (!seen.has(r.id)) problems.push(b.k + " 漏 id " + r.id);
  st.缺漏 = inp.filter(r => !seen.has(r.id)).length;
  blockStat.push(st);
}

const idCount = new Map();
for (const r of all) idCount.set(r.id, (idCount.get(r.id) || 0) + 1);
for (const [id, c] of idCount) if (c > 1) problems.push("跨块重复 id " + id + " 出现 " + c + " 次");

const tally = (arr, key) => arr.reduce((m, r) => (m[r[key]] = (m[r[key]] || 0) + 1, m), {});
const execAll = all.filter(r => r._kind === "执行");
const rcAll = all.filter(r => r._kind === "复查");
const wrongs = rcAll.filter(r => r.复判 !== r.原判 && !String(r.说明 || "").startsWith("证据不足"));
const weak = rcAll.filter(r => String(r.说明 || "").startsWith("证据不足"));

const summary = {
  时间: new Date().toISOString(),
  分块: blockStat,
  执行处置: tally(execAll, "处置"),
  复查复判: tally(rcAll, "复判"),
  判错: wrongs.length,
  证据不足: weak.length,
  校验问题: problems,
};
console.log(JSON.stringify(summary, null, 1));
if (CHECK_ONLY || problems.length) {
  if (problems.length) console.log("\n判据不通过，未生成产物");
  process.exit(problems.length ? 1 : 0);
}

const P = (s) => String(s == null ? "" : s).replace(/\|/g, "/").replace(/\r?\n/g, " ");
const oneLine = (r) => {
  if (r._kind === "执行") return "- " + r.id + " | 第" + (sectOf.get(r.id) || "未标") + "节 | " + r.处置 + " | " + P(r.说明) + " | " + P(r.证据) + " | " + P(r.改动);
  return "- " + r.id + " | " + r.原判 + " → " + r.复判 + " | " + P(r.说明) + " | " + P(r.证据);
};
const head = (t, note) => "# " + t + "\n\n> " + note + "\n\n";

const sectOf = new Map();
for (const b of BLOCKS) for (const row of readInput(b.k)) sectOf.set(row.id, row.节 || "未标");
const sectTally = {};
for (const r of execAll) { const s = sectOf.get(r.id) || "未标"; sectTally[s] = (sectTally[s] || 0) + 1; }

const ov = [];
ov.push("# 事项执行总览（2026-11-01）");
ov.push("");
ov.push("> 源：事项合并本-20261031.md 697 条经 事项复核-20261101 分流，执行 298 条、复查 399 条");
ov.push("> 明细见同目录 明细-全量.jsonl 与五份分块；判据与汇总脚本＝同目录 判据-agg.mjs（--check 只校验）");
ov.push("");
ov.push("## 处置计数（执行 298 条）");
ov.push("");
ov.push("| 处置 | 条数 |");
ov.push("| --- | ---: |");
for (const k of EXEC_DISP) ov.push("| " + k + " | " + (summary.执行处置[k] || 0) + " |");
ov.push("| 合计 | " + execAll.length + " |");
ov.push("");
ov.push("## 复判计数（复查 399 条）");
ov.push("");
ov.push("| 复判 | 条数 |");
ov.push("| --- | ---: |");
for (const k of RC_DISP) ov.push("| " + k + " | " + (summary.复查复判[k] || 0) + " |");
ov.push("| 合计 | " + rcAll.length + " |");
ov.push("");
ov.push("判错 " + wrongs.length + " 条（复判与原判不同且证据充分），证据不足 " + weak.length + " 条。");
ov.push("");
ov.push("## 分块计数");
ov.push("");
ov.push("| 块 | 类 | 应到 | 实到 | 缺漏 |");
ov.push("| --- | --- | ---: | ---: | ---: |");
for (const s of blockStat) ov.push("| " + s.k + " | " + s.kind + " | " + s.应到 + " | " + s.实到 + " | " + s.缺漏 + " |");
ov.push("");
ov.push("## 执行类按节分布");
ov.push("");
ov.push("| 节 | 条数 |");
ov.push("| --- | ---: |");
for (const k of Object.keys(sectTally).sort()) ov.push("| " + k + " | " + sectTally[k] + " |");
ov.push("");
ov.push("## 校验问题");
ov.push("");
ov.push(problems.length ? problems.map(p => "- " + p).join("\n") : "- 无（条数、id、枚举、证据、改动五项全过）");
ov.push("");
fs.writeFileSync(path.join(EX, "00-总览.md"), ov.join("\n"), "utf8");

const cat = [
  ["01-已修.md", "已修", "改了代码且判据跑过"],
  ["02-已落实.md", "已落实", "配置或文档改到位"],
  ["03-需裁.md", "需裁", "要大人拍板，两条选项见说明"],
  ["04-无法修.md", "无法修", "外部条件不允许"],
  ["05-转不做.md", "转不做", "复核后认为本就该弃"],
];
for (const [file, disp, note] of cat) {
  const rows = execAll.filter(r => r.处置 === disp);
  fs.writeFileSync(path.join(EX, file), head(file.replace(".md", "") + "（" + rows.length + " 条）", note) + rows.map(oneLine).join("\n") + "\n", "utf8");
}
const ok = rcAll.filter(r => r.复判 === r.原判);
const bad = rcAll.filter(r => r.复判 !== r.原判);
fs.writeFileSync(path.join(EX, "06-复查成立.md"), head("复查成立（" + ok.length + " 条）", "原判经二次核对成立") + ok.map(oneLine).join("\n") + "\n", "utf8");
fs.writeFileSync(path.join(EX, "07-复查不成立.md"), head("复查不成立（" + bad.length + " 条）", "复判与原判不同，含证据不足条目") + bad.map(oneLine).join("\n") + "\n", "utf8");

const order = new Map();
all.forEach((r, i) => order.set(r.id, i));
fs.writeFileSync(path.join(EX, "明细-全量.jsonl"), all.map(r => { const c = { ...r }; delete c._block; delete c._kind; return JSON.stringify(c); }).join("\n") + "\n", "utf8");

const rcOv = [];
rcOv.push("# 标复核总览（2026-11-01）");
rcOv.push("");
rcOv.push("> 只收判错条目：复判与原判不同且证据充分。" + "共 " + wrongs.length + " 条，另证据不足 " + weak.length + " 条单列。");
rcOv.push("");
rcOv.push("## 原判分布（判错条目）");
rcOv.push("");
rcOv.push("| 原判 | 条数 |");
rcOv.push("| --- | ---: |");
const wt = tally(wrongs, "原判");
for (const k of RC_DISP) if (wt[k]) rcOv.push("| " + k + " | " + wt[k] + " |");
rcOv.push("| 合计 | " + wrongs.length + " |");
rcOv.push("");
rcOv.push("## 复判分布（判错条目）");
rcOv.push("");
rcOv.push("| 复判 | 条数 |");
rcOv.push("| --- | ---: |");
const wd = tally(wrongs, "复判");
for (const k of RC_DISP) if (wd[k]) rcOv.push("| " + k + " | " + wd[k] + " |");
rcOv.push("");
if (weak.length) {
  rcOv.push("## 证据不足（不计判错）");
  rcOv.push("");
  rcOv.push(weak.map(r => "- " + r.id + " | 原判 " + r.原判 + " | " + P(r.说明)).join("\n"));
  rcOv.push("");
}
fs.writeFileSync(path.join(RC, "00-总览.md"), rcOv.join("\n"), "utf8");
fs.writeFileSync(path.join(RC, "01-判错清单.md"), head("判错清单（" + wrongs.length + " 条）", "一行一条：id、原判、复判、证据") + wrongs.map(oneLine).join("\n") + "\n", "utf8");
fs.writeFileSync(path.join(RC, "明细-全量.jsonl"), wrongs.map(r => { const c = { ...r }; delete c._block; delete c._kind; return JSON.stringify(c); }).join("\n") + "\n", "utf8");
console.log("产物已生成：" + EX + " 与 " + RC);
