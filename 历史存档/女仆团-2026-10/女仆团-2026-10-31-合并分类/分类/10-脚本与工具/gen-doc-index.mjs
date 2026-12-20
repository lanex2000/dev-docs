#!/usr/bin/env node
// 判据：node gen-doc-index.mjs → 无越界 rc=0；人为造一条越界 → rc=1。
// 文档索引生成器（P-076）：扫盘 → 出表。--check 比数；--write 重写「盘面清单」段。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BEG = "<!-- doc-index:begin -->";
const END = "<!-- doc-index:end -->";
function walk(d, acc = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name === ".git") continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, acc); else acc.push(path.relative(root, p).replace(/\\/g, "/"));
  }
  return acc;
}
const files = walk(root).filter((f) => f !== "00-现状-文档索引.md").sort();
const blocks = files.map((f) => "| `" + f + "` |");
const body = BEG + "\n| 文件（扫盘生成） |\n| --- |\n" + blocks.join("\n") + "\n" + END;
const idxPath = path.join(root, "00-现状-文档索引.md");
const mode = process.argv.includes("--write") ? "write" : "check";
const cur = fs.readFileSync(idxPath, "utf8");
if (mode === "write") {
  const next = cur.includes(BEG)
    ? cur.slice(0, cur.indexOf(BEG)) + body + cur.slice(cur.indexOf(END) + END.length)
    : cur.trimEnd() + "\n\n" + body + "\n";
  fs.writeFileSync(idxPath, next, "utf8");
  console.log("doc-index: 写入 " + files.length + " 行");
  process.exit(0);
}
const listed = cur.includes(BEG) ? (cur.slice(cur.indexOf(BEG), cur.indexOf(END)).match(/^\| `/gm) || []).length : 0;
console.log("doc-index: 盘上 " + files.length + "，表内 " + listed);
process.exit(listed === files.length ? 0 : 1);
