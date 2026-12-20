# 丙下 · 代码面（Python／AB 侧）——可执行条目

> 只收能机械核的；本机真出过的错写进「本机反例」。行数口径一律用 wc -l。

| 编号 | 规则 | 判据（跑什么／看到什么算过） | 本机反例 | 出处 |
| --- | --- | --- | --- | --- |
| PY-01 | 域件按 ≤400 行切，超了先拆再改 | `wc -l *.py` 逐件；除数据件（pulse_pools／pulse_tables）外最大值 ≤400 | 现盘（2026-10-29 12:2x 现跑）pulse_compose 1028／pulse_pools 870／pulse_engine 1134 三件仍超 | v3 §2；S-fixed-03 |
| PY-02 | 行数一律用 wc -l 报，别用 PowerShell 口径 | 同一件两次读数差 0；跨工具差 0 | assemble.js 的 PS 口径报 642、wc -l 报 678，差 36 行正好跨阈值 | v3:64 |
| PY-03 | 拆件按四条硬判据收口：≤300 行／导出名逐字不变／子件头注「依赖谁·被谁用」／拆后双绿 | 拆完 py_compile RC=0 ＋ sim.py RC=0，且导出名集合差集为空 | 拆表 commit 只写「跑通／出读数」，把基线 1175 行数值一起换了 | v3:63；补充-02 P1 |
| PY-04 | 动刀前先提交现状，工作区必须干净 | git status --porcelain 为空才开始；非空先 add 并 commit | T10 三个新件曾以 untracked 躺盘上，git restore 清不掉 | 补充-02 G9 |
| PY-05 | 拆完同步锚清单，锚要覆盖全部 py 件 | code_anchor_sha16 的键数等于 ls *.py 的件数；缺一件即红 | 拆表后锚只有 6 件，pulse_tick／pulse_arbiter／pulse_text_guards／pulse_pools_scene 全不在锚里 | 补充-02 G1 |
| PY-06 | 增删件后同步行尾快照 | line-endings.snapshot.json 的件数等于现盘 py 件数 | 加四件后快照未重记，工作区长期挂 M | 补充-02 G2 |
| PY-07 | re-export shim 只有在「有 __all__ 且与公开名逐名相等」时才许留 | AST 对账：len(__all__) 等于公开名数，且 set(__all__) 等于公开名集合 | pulse_const.py:6 写「154 名（见 __all__）」而全文件 0 处 __all__；修后 158 对 158 | 补充-02 P1；_check/A 表16；commit 73e2d60 |
| PY-08 | 撤 shim 按「新件→老件→main.py 最后」顺序，每步双绿 | 每步 py_compile RC=0 ＋ sim RC=0；grep 计数的 pulse_const 导入数递减，归 0 才许删 | 消费方共 9 件；py_compile 不解析相对导入目标，一次改完炸了查不出 | 补充-02 §2.3 |
| PY-09 | 常量一值一处定义，别处只能 import | 全仓按名字 grep 赋值语句计数等于 1（from import 不计） | TASTE_SWALLOW_STRESS 被外部从 33.0 改成 33.1，同处注释还写 33.0；DEFAULTS 在 pulse 与 core 各一处、同名不同义 | 交接-pulse；补充-02 P5 |
| PY-10 | 维度集合只从 DEFAULTS 或 DRIVE_KEYS 派生，禁止手写维度元组 | 硬编码维度元组计数为 0；DRIVE_KEYS 等于 tuple(DEFAULTS) | main.py 曾有 18 维硬编码元组，加维时漏项，靠 import 期 raise 才拦住 | 补充-02 §2.5 |
| PY-11 | 结构自检用 import 期 raise，不用 assert | 关键件里 assert 计数为 0；用 py -3 -O 起一次仍能拦住坏表 | 自检曾写成 assert，在 -O 下整段被剥，坏表照样 import 成功 | pulse_engine.py:329 注释 |
| PY-12 | 动态注入（bind 关键字／globals 更新）必须登记进 .flake8 的 per-file-ignores，并写明注入名与注入方 | .flake8 的 per-file-ignores 件数等于使用 bind 的件数；每件头注列出注入名 | memory_store.py:346 用 _similar 而静态无定义，只能整文件忽略 F821 | AB 仓根 .flake8（2026-10-28 立） |
| PY-13 | 上述忽略必须配补偿判据，否则该件真漏导入也是绿 | 该三件被 ab:acceptance 或 sim.py 实际 import 过，不只看 flake8 | 忽略是整文件级，memory_store.py 真要漏一个导入，F821 仍是 0 行 | 同上（风险项） |
| PY-14 | 每次改动跑 F821 固定闸 | node _shared/core/fixed-checks.mjs --only=ab:namecheck 为 PASS；等价手工 py -3 -m flake8 四件输出 0 行 | 今晚两次静默回归都是漏导入 NameError 被 except 吞；现盘四件 F821 均 0 行 | fixed-checks.json:116；sop-20:61 |
| PY-15 | 行尾按件声明、按件核：tools 四件纯 CRLF，pulse／core／memory 纯 LF | 数 CRLF 与 LF：纯 CRLF 时两者相等，纯 LF 时 CRLF 为 0，其余即混行判红 | tools_napcat.py CRLF=401／LF=401；pulse_engine.py LF=1134／CRLF=0；memory_store.py LF=445／CRLF=0 | _check/A 表14；sop-40:28 |
| PY-16 | 编辑不得顺手规范化行尾或编码 | git diff --stat 的增删行数约等于改动意图；整文件翻红即违规 | 文件头已写「混行会让 diff 整文件翻红」，仍只能靠人守 | tools_napcat.py:8 |
| PY-17 | 改名后先清 pycache 再热替 | 按旧名 grep 现盘 pycache 目录为空 | pools_ext 改成 pools_scene 后盘上仍留三份旧名 pyc | 补充-02 G8 |
| PY-18 | pycache 与 pyc 永不入库 | git ls-files 里 pyc 与 pycache 计数为 0；ls-files 与 data 目录交集为空 | .gitignore 已含，但一次 git add -f 就能把 pyc 或 pulse.db 塞进历史 | 补充-12 S-AB-05；sop-20:58 |
| PY-19 | 跑 sim.py 必须用 out-prefix 指到 scratch | 跑完 git status --porcelain spec/ 为空 | 默认前缀已实测覆写 spec/baseline-20261028 两个件（当天踩过） | 补充-12 §2.1、④-2 |
| PY-20 | 拆件的「行为不变」用基线 sha 证，不许拿「跑通」顶 | 同 seed 同天数下 values 的 sha16 与拆前逐字节相同；若要变，基线单独一次提交并在正文写原因 | 88ebc14 把基线 1175 行数值混进拆表提交（afterglow 的 p95 从 29.103 变 27.9986），判据退化成同义反复 | 补充-02 P1 |
| PY-21 | 拆 compose 前先钉依赖方向，禁止逆向 import 成环 | pulse_text.py 里不出现 from .pulse_tick；现方向是 arbiter→tick→text→const | pulse_tick 已 import pulse_text 的 boost_factor，反向即环 | 补充-02 §2.5 |
| PY-22 | 判据读数写「命令加读数」，不写「已通过」 | 报告与 commit message 每条判据都带命令与 RC／行数／sha | commit-msg 钩子因正文缺「判据：」行把一次提交挡回 | 本机实测（73e2d60 首提交被拒） |
| PY-23 | 交付前自己复跑一遍判据，先前「已验证」不算 | 贴提交后的复跑读数，且与提交前一致 | 首刀粘 __all__ 时读的是分页后半截、丢收尾括号，py_compile 报 never closed | 本机实测（T09） |
| X-01 | 不再收：命名风格／注释质量／docstring 长度 | 无法机械核，一律不入本表（要核就变成人情判断） | 无 | 本表口径 |

