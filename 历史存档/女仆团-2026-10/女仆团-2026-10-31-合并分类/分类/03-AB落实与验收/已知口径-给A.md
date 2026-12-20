# 已知口径（交给 A 并入自己的件，2026-10-28）

> 我（丁）只写这一页，不动 A 的件。请 A 把下面两条并入自己的口径段。

## 1. seeds 喂序：按 meta.seeds 列表，不按 dict 键序

- 现象：--slow 下 V2 恒红 VERDICT FAIL，而 V1 绿、现跑与基线 g 的数值面 sha16 相同。
- 根因（B 定位）：sim 用 sort_keys 落盘 ⇒ seeds 这个 dict 键序被排成 11,23,7；自检器原按 base["seeds"].keys() 拼 --seeds；compare-baseline 的 L1 把 seeds 当列表精确比 ⇒ 顺序一变就红，是**判据口径 bug**，不是数值漂移。
- 修法（只动验收侧）：check-acceptance.py 改成照 base["meta"]["seeds"] 的列表顺序喂；sim 与 compare-baseline 语义都没动。
- 实测：改后 V1 PASS、V2 PASS（exit=0 VERDICT PASS）。

## 2. 反证：顺序并非无关（与预期不符，如实记）

- 反证 A（--v1-seeds 23,11,7 打乱顺序）：V1 PASS，但 **V2 FAIL**。
- 原因：V1 是我方脚本按集合比、顺序无关；V2 走 compare-baseline，它的 L1 按**列表**比 ⇒ 打乱就红。根因在 compare-baseline 侧，而本轮不许动它。
- 结论：**「顺序无关」不成立**（除非改 compare-baseline 的 L1 语义）。正式验收必须照基线 meta.seeds 原序跑；--v1-seeds 只当反证开关。
- 反证 B（--v1-seeds 7,11,24 改一个 seed 值）：读数见本轮回报。