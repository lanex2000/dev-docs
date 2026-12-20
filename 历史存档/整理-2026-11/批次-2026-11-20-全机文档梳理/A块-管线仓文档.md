# A块·管线仓(DSH-Plugins)文档梳理与最小更新

> 状态:存档｜最后核对:2026-11-21｜口径来源:00-索引.md

> 任务 task-4 / 执行 maid-a-docs / 时间 2026-11-20 19:1x-20:xx(北京时间) ｜ 作用域 E:\Dev\DSH-Plugins 下 .md；基线 HEAD 8344497(exec-20261101 分支)；改动未提交(交付链路不推 commit)，回退一步 = git restore 后列四条文件 ｜ 判据：跑仓内固定集 node _shared/core/fixed-checks.mjs 与 node _shared/tools/plugin-lint.mjs，读数见第四节

## 一、盘点·文档清单

口径：git ls-files 跟踪件，排除 dsh-ops(外部 vendored 件)与 _logs(运行时数据)

- 跟踪 .md 共 191 件；其中 SKILL.md 16 个文件(15 个真技能＋spec/s02-反例/bad-skill 1 个反例样本)
- 技能载体 3 处：core-skills-dsh(10 件技能＋dev-workflow references 7 册)、maid-agent-team-dsh(5 件)、spec(反例)
- dev-workflow references 7 件：01/02/04/05/06、lessons、dev-workflow-史录
- 最近修改分布(dsh_find 按 mtime 取值，本轮改动前)：2026-11-19 一天内 13 件(README/CONTRIBUTING/文档索引/注册表/dev-workflow 首屏/code-quality/maid-inventory/maid-ledger/sisters-persona 与 sisters-scenes 等)；2026-11-20 为 0 件；2026-11-06/07 约 6 件；2026-11-04/05 约 15 件；2026-11-02/03 约 10 件；2026-10-30/31 约 20 件；其余为 2026-10 早中期与 docs/_archive 归档件
- dsh-ops\docs 下 104 件 md 的 mtime 全为 1985-10-26 16:15(上游打包口径)，不参与过期判断

## 二、发现的过期条目

### 2.1 与今晚 QQ 技术栈事实相关(NapCat/SnowLuma/SnowCatQQ/AstrBot/WebUI)

- 结论：**管线仓内 0 命中**。证据：dsh_find 以 content:NapCat / content:SnowLuma 搜 E:\Dev\DSH-Plugins 各得 0 条；content:AstrBot 的 100+ 命中全在 _logs 运行时日志与回件台账(历史记录，不改)
- 现役活文档里 AstrBot 只在两处出现且均为元件专属描述、不含版本号与仓址：_shared/README.md:21 与 _shared/core/README.md:21(均为 flake8 配置路径)；maid-ab-restart 技能件全文只讲 AB 侧重启流程，未提版本
- 由此判：今晚五条改动(NapCat 原仓清空、SnowLuma 原仓 404、SnowCatQQ archived、AstrBot 4.29.3/WebUI 换版、AstrBot-WebUI.lnk 走 ab-ensure-hidden.vbs)**在管线仓文档里没有对应过时表述可改**，行号无从给起；这些事实该落的落点是工作账与 D 块，不是本仓

### 2.2 技能指针悬空(与本轮任务书所引技能一致)

- core-skills-dsh/skills/dev-workflow/SKILL.md:56-64 原句摘录：``| 叫起/开局 | `maid-hatch` |``、``| 派单/转达/不越级 | `maid-relay` |``、``| 巡检/读数 | `maid-probe` |``、``| 交接/换格 | `maid-handoff` |``、``| 散班/道别 | `maid-disband` |``。实际值：maid-agent-team-dsh/skills 下只有 maid-ab-restart / maid-brief / maid-inventory / maid-ledger / maid-review 五件，上述五件全盘无(dsh_find 0 命中)，而本格注入段仍写着「maid-hatch／maid-ab-restart」⇒ 读者按表去读必扑空。建议改法：在表内标注未打包，或补齐技能件(补件属新增技能，本轮不做)
- core-skills-dsh/skills/dev-workflow/SKILL.md:63 原句摘录：``**工作区**：`E:\Dev\女仆团\工作区\<项目>` ``。实际值：E:\Dev 下已无「女仆团」目录，全盘仅在 E:\Dev\_attic\20261101\女仆团\技术手册 下留有归档件。建议改法：改指向现存落点

### 2.3 册内互指指向已并入的旧册

- core-skills-dsh/skills/dev-workflow/references/01-流程与体例.md:246 / :252 / :258 原句摘录：``见`references\code-workflow-非写码面.md` ``(三处)。实际值：该文件不存在(全盘 0 命中)，非写码面正文 2026-11-19 已并入同一册末尾「附二：非写码面」(本册 295-320 行)。建议改法：改指本册附二
- core-skills-dsh/skills/dev-workflow/references/06-骨架落地.md:40 原句摘录：``| `.ai/handoffs/`目录 | `maid-handoff`交接卡＋台账＋回件(落`E:\Dev\女仆团`/) |``。实际值：maid-handoff 无此件(E:\Dev\女仆团 也已归档)。未动，理由见第三节

### 2.4 技能件里对已删技能的指认

- maid-agent-team-dsh/skills/maid-brief/SKILL.md:11、:43、:56、:57 原句摘录：``走`maid-handoff` ``、``细则见`maid-relay`「通道分工」节``、``按`maid-relay`零提问纪律办``、``两件冲突时以`maid-relay`的零提问纪律为准``。实际值：maid-relay 与 maid-handoff 均已不存在。未动，理由见第三节
- maid-agent-team-dsh/skills/maid-ledger/SKILL.md:48、:50 原句摘录：``一律以`maid-relay`为准——见其 §「传递口径」/§「收发前缀」``。实际值同上，真源段落已无处可查。未动，理由见第三节
- core-skills-dsh/skills/dev-workflow/references/01-流程与体例.md:53 原句摘录：``**短提示规格**(≤60字/字头/三段式/件名只写名·禁路径/禁过程话/禁分号/单锚)：**真源＝`maid-relay` §短提示规格(2026-10-09)**(本件不复制规格，只留指针——2026-10-09裁D1/E2/N1)``。实际值：该节随 maid-relay 一并消失，现行短提示体例挂在 maid-agent-team-dsh/lib/core/text-blocks.js「女仆 · 技能路由」段。未动(属体例口径，需长侧定真源)

### 2.5 仓级说明件里的旧组件残留

- CONTRIBUTING.md:6 原句摘录：``插件名(如`maid-agent-team-dsh` / `code-master-dsh` / `dev-sop-dsh`)``。实际值：两个包均不在册(2026-10-28 并入 lane-rules-dsh，后者 2026-11-19 又并入 core-skills-dsh)
- _shared/README.md:66-71 原句摘录：``**仓内3处`core/persona/`引用都在记录件里**：`maid-agent-team-dsh/docs/ghp/50-规范化与精简-20261028.md:30`…``。实际值：那批记录件 2026-11-19 已迁入 maid-agent-team-dsh/docs/_archive/ghp-work-2026-11-03/_review/，原路径不存在(属历史记录，不追改)
- docs/插件规范.md:4 原句摘录：`判据统一由 _shared/tools/plugin-lint.mjs 执行，编号对应 S1..S12`。实际值：plugin-lint 现行输出码只有 S4/S5/S6/S7/S8/S11 六个，S9(文档不写死数字)在规则正文里有，脚本无对应判据

### 2.6 查过但不算过期(仅记录)

- _shared/README.md:3、:13 与第二节的行数表「6件41行」：2026-11-20 逐件实测 5/5/6/10/11/4 = 41 行，**正确**。第一版我误按「文件末尾换行」多算 1 行，改了行数表，复核后已整段还原(见第五节自述)
- _shared/README.md:80 仍提「八个插件的代码」，实为 7 个带 package.json 的包＋_shared 共用件，属 N 件类写法，本轮不扩改
- _shared/core/README.md:32-40 列 5 处仓外 import，其中 dsh-obs/dsh-stream 已并入 dsh-toolbox；是否仍成立未查(见第三节)
- dsh-ops 内 104 件文档：外部 vendored 件，按「随上游发版整体替换」规矩不审不改

## 三、已做的最小改动

全部为单行定点替换，未加章节、未重排、未改风格；改后 git diff --numstat：CONTRIBUTING.md 1/1、_shared/README.md 1/1、SKILL.md 6/6、01-流程与体例.md 3/3、docs/插件规范.md 1/1

1. CONTRIBUTING.md:6 —— ``code-master-dsh` / `dev-sop-dsh`` → ``core-skills-dsh` / `sister-mode-dsh``，并在句尾括注「原两例已并入 lane-rules-dsh，现无此包」
2. _shared/README.md:66 —— 标题「## 六、已核：`core/persona/`不存在」→ 同文加括注「(下述三处记录件路径自2026-11-20起已迁入`docs/_archive/`，属历史记录不改)」，防止照原路径去找扑空
3. core-skills-dsh/skills/dev-workflow/SKILL.md:56 —— 叫起/开局行由 `` | 叫起/开局 | `maid-hatch` | `` 改为追加括注后的 `` | 叫起/开局 | `maid-hatch`(未随插件打包，全盘无此件) | ``
4. core-skills-dsh/skills/dev-workflow/SKILL.md:58 —— `maid-relay` 同法加「(未随插件打包，全盘无此件)」
5. core-skills-dsh/skills/dev-workflow/SKILL.md:60 —— `maid-probe` 同法
6. core-skills-dsh/skills/dev-workflow/SKILL.md:62 —— `maid-handoff` 同法
7. core-skills-dsh/skills/dev-workflow/SKILL.md:64 —— `maid-disband` 同法
8. core-skills-dsh/skills/dev-workflow/SKILL.md:63 —— 工作区路径行括注加「**2026-11-01已归档进`E:\Dev\_attic\20261101`**」，仍保留原路径(新落点未定，不替它猜)
9. core-skills-dsh/skills/dev-workflow/references/01-流程与体例.md:246 —— `` 见`references\code-workflow-非写码面.md`； `` → `` 见本册末尾「附二：非写码面」(2026-11-19 由 08 并入)； ``
10. core-skills-dsh/skills/dev-workflow/references/01-流程与体例.md:252 —— `` 原文摘出见`references\code-workflow-非写码面.md`。 `` → `` 原文摘出见本册末尾「附二：非写码面」(2026-11-19 由 08 并入)。 ``
11. core-skills-dsh/skills/dev-workflow/references/01-流程与体例.md:258 —— `` 原文见`references\code-workflow-非写码面.md`； `` → `` 原文见本册末尾「附二：非写码面」； ``
12. docs/插件规范.md:4 —— `判据统一由 _shared/tools/plugin-lint.mjs 执行，编号对应 S1..S12` → `判据由 _shared/tools/plugin-lint.mjs 机械执行的只有 S1–S8、S11、S12；S9(文档不写死数字)未接脚本，仍按评审人工核(2026-11-20实测)`

编码与行尾：五件均 LF、无 BOM，改后未变；01-流程与体例.md 原本 CRLF 与裸 LF 混存(裸 LF 122 处)，改后仍为 122 处，未引入新混存

## 四、判据读数

- node _shared/core/fixed-checks.mjs：改前 6/6 PASS(rc=0)、改后 6/6 PASS(rc=0)；六项 maid:inject / sister:persona / sister:chain / dsh:namecheck / shared:exception-due / shared:registry-names
- node _shared/tools/plugin-lint.mjs：改前 SUMMARY pkgs=7 failed=5 violations=903(BY_CODE S11=5 S4=22 S5=3 S6=871 S7=1 S8=1)；改后同一读数，分件亦同(core-skills-dsh 1、dsh-toolbox 1、maid-agent-team-dsh 1、maid-flow-dsh 1、dsh-ops 899)
- 判读：本轮改的是文档，不改运行时与文本卫生面，故两个读数应持平；持平即证未引入新违规。存量 903 条为基线，属 dsh-ops 头注释与各包 S11 文本卫生，本轮不动

## 五、未验/不建议动的项

1. **改动未提交**：交付链路禁 prompt，长侧未定提交口径；四条文件的回退一步＝git restore 四处路径。不提交的理由写在件头
2. **maid-brief / maid-ledger 里对 maid-relay、maid-handoff 的指认未改**：改一处就要改真源口径(零提问纪律、收发前缀、短提示规格现只在 text-blocks.js 常驻段里)，改错即造第二真源；且 maid-relay 缺位本身是技能面缺口，该由长侧决定「补件还是改指针」
3. **references/06-骨架落地.md:40 与 01:53 未改**：同属「真源＝maid-relay」类，理由同上
4. **_shared/core/README.md:32-40 五处仓外 import 未核**：dsh-obs/dsh-stream 已并入 dsh-toolbox，原路径 `dsh-obs/lib/…` 是否已不存在、是否出现新增 import，需逐件读 lib 才能定，本轮不扩范围
5. **工作区新落点未定**：E:\Dev\女仆团 已整目录归档，新工作区在哪仓内无据可查，只标了归档事实，没有替它猜新路径
6. **今晚五条 QQ 栈改动在管线仓的落点**：本仓无对应文档，未落任何新件；如要让本仓也为 AB 栈留档，须先批「新增文档」这一动作
7. **_shared/README.md:80 的「八个插件」**：属 N 件类旧写法，只是数量口径偏差(实为 7 个包)，按最小改动原则未动

## 六、自述·本轮我自己的错

- 第一版把 _shared/README.md 的「6件41行」和行数表当成过期，按「split 换行计数」得 5/5/6/10/11/4 报 42 行，于是把判据行、真源表、第二节总计与三行行号全改了；复核时发现文件末尾带换行导致每件多算 1 行，41 行本来就是对的，随即把 6 处改动全部还原，git diff 里该件现在只剩第 66 行一处。
- 教训：数行数与校验行数不一致时，先看是不是末尾换行差，再动文件。

> 已过期(2026-11-21):结论按 11-20 当时事实保留，同日执行结果以 00-索引 指向的现状为准
