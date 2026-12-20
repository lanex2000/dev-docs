# 女仆流程 maid-flow 落地记录（女仆长）

- 时点：2026-10-29 17:0x｜形态：node CLI＋git 钩子（未做 cordis 插件面，理由见 §4）

## 0 三行结论

1. 建了 `E:/Dev/DSH-Plugins/maid-flow-dsh`：任务流记录（open）／裁决（review）／改动卡（card）／两道钩子（pre-commit 拦越界、commit-msg 拦信息）。
2. 三仓钩子已装（合订根、AB 插件仓、DSH-Plugins 仓）；**J1–J7 七条判据在临时仓全绿**，其中 J4/J5 是"真被拒"的读数，不是声明。
3. 只搬了 GitHub 三个真实价值（入口字段、改动可见、独立裁决）；PR／全量 CI／CODEOWNERS／分支**明确不做**——两仓无远端、无 staging。

## 1 判据读数（2026-10-29 17:0x，临时仓 flowtest2）

| 号 | 判据 | 读数 |
| --- | --- | --- |
| J1 | `node lib/scopes.test.mjs` | `scopes.test OK`（含 `e:/dev/a` 与 `e:/dev/ab` 不算重叠的边界例） |
| J2 | `node lib/store.test.mjs` | `store.test OK`（空判据／空作用域／退回缺行号三条都抛） |
| J3 | `open` → `status` | `verdict=in_review`，acceptance 可读 |
| J4 | 越界提交（b/ 内文件，scope 只有 a/） | pre-commit 拒：`这些文件超出 task-902 声明的作用域` ＋ 打印声明范围 |
| J5 | 范围内但缺「判据：」行 | commit-msg 拒：`正文必须有一行「判据：…」` |
| J6 | 合规提交 | 通过；`card` → `ok=true, files_in_scope=1, files_out_of_scope=[]` |
| J7 | 退回意见不带行号 | `review` 退出码 2：`退回意见必须带 文件:行号` |

## 2 设计取舍

- **不装"有任务流才拦"之外的强制**：没有 current 时 pre-commit 只提示，避免打断既有习惯；有了才硬拦。逃生口 `MAID_FLOW_SKIP=1`，会打印提醒。
- **钩子幂等**：已有别人钩子时改名 `*.pre-maidflow` 保留，不覆盖。
- **路径归一**：`/e/dev/x`（bash 侧）→ `e:/dev/x`（git 侧），否则 bash 传来的 scope 与 git 输出的路径永远对不上——这条是实测踩出来的（首版 card 报"全部越界"）。
- 数据在 `~/.dsh/flow/`（`MAID_FLOW_DIR` 可覆盖）。

## 3 还没做

1. cordis 插件面（`maid_flow_open`／`maid_review`／`maid_change_scope` 三个工具）——需要一次 DSH 重启，本会话不能重启。
2. 与 `team_task_*` 任务板合并（现在两边各记一份）。
3. 注入一行「Review 通过才 complete」——要同步 `inject-snapshot` 基线，等重启窗口。

## 3.5 上线当天就被自己拦了一次（真机证据）

第一次提交 `maid-flow-dsh` 时我把 `.githooks/pre-commit` 也暂存了，钩子当场拒：

```
maid-flow: 这些文件超出 task-33 声明的作用域，拒绝提交
  - E:/Dev/DSH-Plugins/.githooks/pre-commit
  声明范围: E:/Dev/DSH-Plugins/maid-flow-dsh, C:/Users/LANE/Desktop/文档合订-20261029/原件/05-梳理-20261029
```

处置：没有用 `MAID_FLOW_SKIP` 绕过，而是重新 `open` 把 `.githooks` 加进声明范围，再提交成功（`3f694cc`，改动卡 11 件全在范围内）。**这是 J4 的真机读数，不是桩测。**

另记：`E:/Dev/DSH-Plugins` 用的是 `core.hooksPath=.githooks`（六仓同源的那份成熟钩子），所以我把 maid-flow 挂在它**末尾链式调用**，而不是另写一份 `.git/hooks`——两份并存会各拦一次，且修改会分叉。

## 4 为什么暂不做成插件

插件要重启 DSH 才生效，重启会掐掉当前会话；而钩子是**立刻生效**的。先用 CLI 把流程跑顺、把判据跑绿，等重启窗口再把同一批纯函数包成工具面——逻辑只有一份（`lib/*.mjs`），不会出现两种实现。
