# 丙上 · 代码面（JS／插件侧）—— 可执行条目

> 分工：§2 五段契约本身的可判定性见 `../02-研究/补充/05-契约可判定.md`，新增固定件的提案见 `补充/09`；本章**只管代码面「怎么写、怎么核」**，不重复那两份。
> 口径：行数一律 `wc -l`（v3:64 定了：PS 报 642、wc -l 报 678，差 36 行正好跨阈值）；判据只跑既有固定件；`▲` ＝待定（含糊，需裁定后才算条目）。

| 编号 | 规则 | 判据 | 本机反例 | 出处 |
| --- | --- | --- | --- | --- |
| R-01 | 入口件 ≤300 行，领域件 ≤400 行 | `wc -l <file>`；超一行即红。全仓扫：`find . -name '*.js' \| xargs wc -l \| sort -rn` 无入口件 >300 | `maid/lib/assemble.js` 786（现 678，仍超） | ../01-计划/大更新计划-v3.md:57、:136 |
| R-02 | 入口件 `apply` 主体 ≤120 行 | `awk` 取 `apply(` 起至文件尾行数；>120 红 | `assemble.js` 的 `apply` 从 106 行开始，占 572 行 | ../01-计划/大更新计划-v3.md:57；补充/01 §② |
| R-03 | <50 行不单独成件 | 拆出的新件 `wc -l` ≥50，否则并回父件 | `paths.js` 18 行、`session-wire.js` 19 行已临界 | ../01-计划/大更新计划-v3.md:58 |
| R-04 | 拆件判据三件套：≤300 ＋ 导出名逐字不变 ＋ 子件头注写「依赖谁／被谁用」 | ①`wc -l` ②拆前后导出名集合 diff 为空 ③头注释含「依赖」「被谁用」两行 | 拆 `sister/index.js` 时只做了行数，导出面靠人眼对 | ../01-计划/大更新计划-v3.md:63 |
| R-05 | 同一件第二次拆必须先 `git add` 现状 | 改前 `git status` 该件干净或已 stage；否则不许动手 | `index.js` 已被切坏两次（`Unexpected token '}'`） | ../01-计划/大更新计划-v3.md:200 |
| R-06 | 入口件只做装配：不含业务判断、不直接 `execFileSync`／读写业务文件 | `grep -nE 'execFileSync\|readFileSync' <入口件>` 命中 0 | `assemble.js` 拆前同时含 pane 探测、effort 读写、工具定义 | commit eae6123；补充/01 §② |
| R-07 | 工具定义按「组」成件，不一件一文件 | 新件数 ≤3、每件 ≥100 行；出现 5 个 60–80 行碎片件即红 | — | 补充/01 §② |
| R-08 | 拆件后导出面必须逐名不变 | `node -e` 或静态 grep 取 `^export` 名字集合，拆前后 `diff` 为空；**按名字不按行数**（`^export` 行数会从 11 降 8） | `assemble.js` 拆后仍 `export { defineTool }`，外部 `await import('./assemble.js')` 依赖它 | commit eae6123；toolface.js:22 |
| R-09 | 已导出的符号改名／删除必须先建基线 | 仓内导出名基线文件存在，删 `procedure.js` 的 `checkNoStall` 必红 | 导出面基线**现 0 条**，全靠手搓 | ../01-计划/大更新计划-v3.md:77 |
| R-10 | 被外部懒加载的入口不许改成静态 import | `grep -n "await import('./<entry>.js')"` 命中处保持 `await import`；改成 `import x from` 即红 | `toolface.js:22` 注释明写「别改成静态 import，会把 assemble 整件拉进启动路径」 | toolface.js:6-7、:22 |
| R-11 | 搬移函数必须整行替换，禁止只在行首插前缀 | 搬完 `node --check` 必过；旧函数名在新件里应仍是 `function f(...) {` 完整形 | 我用前缀替换把 `function selfPane() {` 截成 `export function selfPane(` ⇒ 语法坏，`node --check` 立刻红 | 2026-10-28 实测（T06） |
| R-12 | 拆出的新件必须把自己用到的 node 内置符号全导入 | `--only=dsh:namecheck`（no-undef）绿；再目视新件 import 区是否含 `node:fs`／`node:os` 等 | `sister/lib/naming.js` 搬出后漏 `node:fs`，`readFileSync` 未定义又被 `try{}catch{}` 吞 ⇒ 名号轮转静默退化 | _check/B-DSH拆分复核.md P1-1；sister-mode-dsh/lib/naming.js:11 |
| R-13 | `catch{}` 不许吞掉编程错误（未定义名／类型错） | 全仓 `catch` 空体 0；每条 catch 体要么留痕、要么注释写明「可吞：<业务原因>」 | 上条同源：两处 `可吞` 把 ReferenceError 与「文件不存在」当成一类 | _check/B P1-2；assemble.js 拆前同款 |
| R-14 | 静态 import 环必须为 0 | 环判据跑出 `0 环`；加一行 `notice.js → assemble.js` 必须报 `notice → assemble → notice` | 现 0 环，但**是人手修的**（`269d1af`／`8d00c66`），无判据 | ../01-计划/大更新计划-v3.md:78 |
| R-15 | 懒加载与字符串拼 import 属静态盲区，判据只承诺相对路径静态 import | 判据注释写明盲区；新增 `await import(...)` 不受环闸保护，须人工确认 | `await import('./assemble.js')`、`pathToFileURL(candidate)` 两处静态扫不到 | ../01-计划/大更新计划-v3.md:199 |
| R-16 | 死码判定＝「全仓零引用 + 非外部契约」双条件 | `grep -rn '<导出名>' --include=*.js` 命中数=1（仅定义处）且不在 `export {}` 契约段 ⇒ 才算死 | `LIMIT_LANE` 删前只剩注释命中；`hitStats` 去导出后 `dispatch` 只 import `CHAR_RULES` | ../01-计划/大更新计划-v3.md:97；dispatch.js:41 |
| R-17 | 删导出前必须查懒加载与字符串引用 | `grep -rn "'<name>'\|<name>"` 覆盖 `await import` 与 `.mjs` 脚本 | 只按 `import { }` 查会漏 `await import('./assemble.js').then(m => m.defineTool)` | toolface.js:22-24 |
| R-18 | 行尾按件保持：改前该件是 CRLF 就写回 CRLF | 改前后同件 `grep -c $'\r'` 相等；混行件 0 | `assemble.js` 786 行**全 CRLF**；我的搬移脚本用 `join("\n")` 落盘会把它们写成 LF | 2026-10-28 实测；assemble.js 实测 `crlf=786` |
| R-19 | 脚本生成文件后必须复核行尾分布未变 | 改完跑一次 `file`／字节计数；行尾分布与改前一致才收工 | 早前用脚本改 `session-wire.js` 把 CRLF 写成 LF，靠事后比对才发现 | 本会话实测记录 |
| R-20 | 搬移类改动一件一 commit，`判据：`行写搬移零改动与读数 | `git log -1 --stat` 只含该件＋新件；commit body 含 `判据：` | T06 一次提交三件（同一拆件动作，豁免）；跨件混提交曾返工 | commit eae6123 |
| R-21 | 拆完必跑三档：语法 → no-undef → 注入／人设指纹 | `node --check` 全件 → `--only=dsh:namecheck` → `--only=maid:inject`（sister 件用 `sister:persona,sister:chain`） | 只跑 `node --check` 会漏掉 R-12 那类静默回归 | fixed-checks.json；2026-10-28 T06 实测 |
| R-22 | 「重启前 7/8」是正常态，不许为刷绿改判据 | `--only=shared:freshness` 在改动后必红（盘上比加载新），重启后 8/8 | 每批都有人想「把 freshness 阈值调大」来变绿 | fixed-checks.mjs；../01-计划/大更新计划-v3.md:174 |
| R-26 | ESM 里 `export { x } from './y.js'` **不建本地绑定**：本文件还要用 x 时，必须 `import { x } from './y.js'` ＋ `export { x }` 两步 | 新件里 `grep -n "export .* from '"` 命中的符号，若同文件另有裸用法（`x(`／`x.`）⇒ 红；`--only=dsh:namecheck` 也抓得到未定义名 | 拆 `sister/index.js` 时第一版用 `export { … } from` 又在本件引用，靠 no-undef 才抓出（`node --check` 看不见） | sister-mode-dsh/lib/index.js:299-300（现为两步正例）；_check/B-DSH拆分复核.md |
| R-27 | 源文件一律 UTF-8 无 BOM；`.cmd`／`.bat` 只 ASCII ＋ CRLF | `grep -c $'\xef\xbb\xbf' <file>` = 0；`.cmd` 件 `grep -nP '[^\x00-\x7F]'` 命中 0 | 中文注释＋裸 LF 的 `.cmd` 会让 cmd 把相邻行读串 | AGENTS.md 三-1 |
| ▲R-23 | 「入口件」定义＝被 profile／loader 直接加载的件；其余算领域件 | 待定：`index.js` 名下还有 `assemble.js`（非入口但被懒加载） | 归类不一致会让 R-01 的阈值判错对象 | 补充/01 §② |
| ▲R-24 | 拆件后的「域」边界按职责还是按数据流 | 待定：`state.js`／`inject.js` 之外是否再拆 `persona-block` | 同一件曾被按两种口径提过 | 补充/01 §② |
| ▲R-25 | `<50 行不独立成件」是否适用于纯常量件 | 待定：`text-blocks.js` 51 行、`paths.js` 18 行 | 常量件天然短，硬并会造出大泥球 | ../01-计划/大更新计划-v3.md:58 |

**未进表的三条（因不可机械核）**：①「命名表意」②「注释写 WHY」③「单一真源」。它们需要人读，写成判据只会得到恒真；建议放评审清单，不进机械闸。
