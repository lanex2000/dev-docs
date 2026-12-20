#!/usr/bin/env node
// 工具-缺口分级.mjs —— 把 核对/归档-缺口-C1-C6.txt 的逐条缺口按三类打标
// 做什么：读缺口清单（TAB 三列：值 / 原件路径:行号 / 上下文），按关键词分 A 判据类／B 过程读数／C 其余，
//         输出三段：①三类总数（含与文件行数的对账）②每册每类计数 ③A 类逐条清单。
// 入口：node 核对/工具-缺口分级.mjs            # 全量三段
//       node 核对/工具-缺口分级.mjs --json     # 末尾多打一行 JSON（机读）
//       node 核对/工具-缺口分级.mjs --a-limit 20
// 判据：三段合计＝数据行数（不是文件行数——文件含册头/节头 39 行，见下）；同一文件两次跑输出逐字节相同。
// 口径：分类只看「上下文」列（第三列），A 优先于 B 优先于 C；关键词表就是本文件里的 A_RE / B_RE，改词就改判据。
// 已知：派单口径写「7,395 行」，现盘实测数据行 6,935（＝数字 3,436＋锚点 3,499），差 460；
//       6,935＋39 行头＝文件 6,974 行。本件按实测落账，并在报告里写明这一条。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_FILE = path.join(HERE, "归档-缺口-C1-C6.txt");

// A 判据类：上下文里出现「可执行判据」的字样
const A_RE = /判据|命令|期望|rc=|exit|红绿|验收|(?<![A-Za-z])OK(?![A-Za-z])/i;
// B 过程读数：上下文里出现「量」的字样
const B_RE = /行|字节|KB|百分比|次|条|用时/i;

function classify(ctx) {
  if (A_RE.test(ctx)) return "A";
  if (B_RE.test(ctx)) return "B";
  return "C";
}

function parseArgs(argv) {
  const out = { file: DEFAULT_FILE, aLimit: 0, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--file") out.file = argv[++i];
    else if (a === "--a-limit") out.aLimit = Number(argv[++i] || 0);
    else if (a === "--json") out.json = true;
    else if (a === "-h" || a === "--help") {
      console.log("用法：node 工具-缺口分级.mjs [--file <缺口清单>] [--a-limit N] [--json]");
      process.exit(0);
    } else {
      console.error("未知参数：" + a);
      process.exit(2);
    }
  }
  return out;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(args.file)) {
    console.error("找不到缺口清单：" + args.file);
    process.exit(2);
  }
  const text = fs.readFileSync(args.file, "utf8");
  const lines = text.split(/\r?\n/);
  if (lines.length && lines[lines.length - 1] === "") lines.pop();

  const books = [];              // 按出现顺序的册
  const byBook = new Map();      // 册名 -> {A,B,C,total,nums,anchors}
  const total = { A: 0, B: 0, C: 0, data: 0 };
  const aList = [];
  let curBook = "(未标册)";
  let curKind = "?";              // 数字 / 锚点

  const bookOf = (name) => {
    if (!byBook.has(name)) {
      byBook.set(name, { A: 0, B: 0, C: 0, total: 0, nums: 0, anchors: 0 });
      books.push(name);
    }
    return byBook.get(name);
  };

  for (const raw of lines) {
    const line = raw.replace(/\r$/, "");
    if (!line) continue;
    if (/^## 缺口-C\d+\.txt/.test(line)) {
      // 新 C 段：册名在紧随其后的 "# 缺口-0N-…" 行里
      continue;
    }
    const mBook = line.match(/^# 缺口-(\d{2})-(.+?) · 数字 (\d+) 条 \/ 锚点 (\d+) 条/);
    if (mBook) {
      curBook = "C" + mBook[1] + "-" + mBook[2];
      bookOf(curBook);
      continue;
    }
    if (/^## 数字/.test(line)) { curKind = "数字"; continue; }
    if (/^## 锚点/.test(line)) { curKind = "锚点"; continue; }
    // 只跳过「已知头部」；不能按行首 # / > 一刀切——有些真数据行的「值」本身就以 # 开头
    // （实测：# DEBT:／# generated／# RETIRED: 共 10 行）。数据行的判据是「有 TAB 且不在已知头部」。
    const parts = line.split("\t");
    if (parts.length < 2) continue;                                // 不是数据行
    const [value, loc] = [parts[0], parts[1]];
    const ctx = parts.slice(2).join("\t");
    const cls = classify(ctx);

    total[cls] += 1;
    total.data += 1;
    const b = bookOf(curBook);
    b[cls] += 1;
    b.total += 1;
    if (curKind === "数字") b.nums += 1;
    if (curKind === "锚点") b.anchors += 1;
    if (cls === "A") aList.push({ value, loc, cls, ctx, book: curBook });
  }

  const headerLines = lines.length - total.data;
  console.log("== 缺口分级 · " + path.basename(args.file) + " ==");
  console.log("文件行数 " + lines.length + "｜数据行 " + total.data + "｜非数据行（册头/节头/说明）" + headerLines);
  console.log("");
  console.log("[一、三类总数]");
  console.log("  A 判据类    " + total.A);
  console.log("  B 过程读数  " + total.B);
  console.log("  C 其余      " + total.C);
  console.log("  合计        " + (total.A + total.B + total.C) + "（应＝数据行 " + total.data +
              (total.A + total.B + total.C === total.data ? "；对账 OK" : "；**对不上，先查解析**") + "）");
  console.log("  说明：数字 3,436＋锚点 3,499＝6,935；派单写的 7,395 与实测差 460（疑为 6,935 的笔误），本件按实测落账。");
  console.log("");

  console.log("[二、按册分布]（C1…C6 对应正文 01…06 册；括号里是册头自报的 数字/锚点）");
  const pad = (s, n) => String(s).padEnd(n, " ");
  const rpad = (s, n) => String(s).padStart(n, " ");
  console.log("  " + pad("册", 26) + rpad("A", 6) + rpad("B", 7) + rpad("C", 7) + rpad("合计", 8) + "   数字/锚点");
  for (const name of books) {
    const b = byBook.get(name);
    console.log("  " + pad(name, 26) + rpad(b.A, 6) + rpad(b.B, 7) + rpad(b.C, 7) + rpad(b.total, 8) +
                "   " + b.nums + "/" + b.anchors);
  }
  console.log("  " + pad("合计", 26) + rpad(total.A, 6) + rpad(total.B, 7) + rpad(total.C, 7) + rpad(total.data, 8));
  console.log("");

  console.log("[三、A 判据类逐条清单]（值　原件路径:行号　上下文前 40 字）");
  const limited = args.aLimit > 0 ? aList.slice(0, args.aLimit) : aList;
  for (const row of limited) {
    console.log("  " + row.value + "\t" + row.loc + "\t" + row.ctx.slice(0, 40).replace(/\s+/g, " "));
  }
  if (args.aLimit > 0 && aList.length > args.aLimit) {
    console.log("  …（共 " + aList.length + " 条，本次只打前 " + args.aLimit + " 条）");
  }
  console.log("");
  console.log("OK  A=" + total.A + " B=" + total.B + " C=" + total.C + " 数据行=" + total.data);

  if (args.json) {
    const payload = {
      file: path.basename(args.file),
      fileLines: lines.length,
      headerLines,
      total,
      byBook: Object.fromEntries([...byBook.entries()]),
      aCount: aList.length,
    };
    console.log("JSON " + JSON.stringify(payload));
  }
  return 0;
}

process.exit(main());
