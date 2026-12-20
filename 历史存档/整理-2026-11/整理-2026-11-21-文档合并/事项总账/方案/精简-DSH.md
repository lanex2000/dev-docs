# 精简-DSH（2026-11-02 · 只读评估）

> 范围：E:/Dev/DSH-Plugins 下 11 个插件；_shared 与 node_modules 不计。
> 口径：收益＝可删行数/体积；风险＝改动面与回退难度；每条带文件:行号、重叠对象、重叠量、谁吸收谁、影响链路、回退一步。
> 未改任何插件源码、未重启宿主、未写仓内文件。

## 〇、体量读数（find 排除 node_modules）

| 插件 | 文件 | KB | 计行(js/mjs/json/md) | profile 装载 |
| --- | ---: | ---: | ---: | --- |
| maid-agent-team-dsh | 151 | 1951 | 22130 | 是（cordis.yml:1228） |
| sister-mode-dsh | 12 | 217 | 2279 | 是（:1254） |
| dsh-guards | 19 | 110 | 1355 | 是（:1332） |
| dsh-inbox | 8 | 41 | 607 | 是（:1434 与 :1440 各一次） |
| dsh-stream | 8 | 65 | 749 | 是（:1257） |
| dsh-obs | 6 | 40 | 505 | 是（:1339） |
| dsh-everything | 4 | 33 | 419 | 是（:1346） |
| core-skills-dsh | 24 | 189 | 1726 | 是（:1351） |
| maid-flow-dsh | 12 | 65 | 668 | 否（CLI 件，bin 指 lib/cli.mjs） |
| liang-mode-dsh | 7 | 425 | 552 | 否（profile 0 命中） |
| bmpt-preset | 2 | 9 | 12(yml 另计) | 预设定义（profile:1353） |

**liang-mode 的 425KB 拆解**：lib/assets/feng.jpg 199,785B ＋ gu.jpg 198,102B ＝ 397,887B（≈398KB，占 94%）；lib/index.js 11,828B、lib/client.js 7,791B，JS 合计 19,619B（497 行）。⇒ 精简收益是「497 行 JS ＋ 398KB 图片」，不是「410KB 代码」。

## 一、三条先做（收益/风险排序）

1. **J-01 dsh-inbox 重复注册删一条**：收益＝消除二次绑定告警与配置噪声，风险＝极低，5 分钟。
2. **J-02 liang-mode-dsh 整件归档**：收益＝497 行 JS＋398KB 图片，风险＝中（动插件根，需大人点头；sister 文本有一处引用）。
3. **J-03 dsh-obs 的 compaction-tune 组件删除**：收益＝154 行＋1 处挂载，风险＝低（默认关、宿主无 compaction 服务）。

## 二、精简单（壳／死码／纯转发）

| id | 位置（文件:行号） | 重叠对象 | 重叠量 | 谁吸收谁 | 影响链路 | 回退一步 |
| --- | --- | --- | --- | --- | --- | --- |
| J-01 | `~/.dsh/profiles/desktop/cordis.yml:1440-1444`（第二条 id: dsh-inbox） | 同文件 :1434-1438 第一条，配置逐字相同（enabled/port 8799/sessionId 空） | 1 个 profile 条目，100% 重复 | 第一条吸收第二条；删 :1440 段 | 若两条都装载则第二次 `server.listen(8799)` 必失败（代码如此），error 只 warn（dsh-inbox/lib/index.js:259）；但现盘日志无 EADDRINUSE 告警，可能按 id 去重，需重启验 | 把 :1440-1444 四行贴回，重启即复原 |
| J-02 | `liang-mode-dsh/lib/index.js:1-269`、`lib/client.js:1-228`、`lib/assets/*.jpg` | sister-mode 的 persona.js:52 只留一句「模式切换由 liang-mode 每轮给」，无实现重叠 | 497 行 JS ＋ 398KB 图片；profile 0 命中，registry 有 2 条元数据 | 无插件吸收；其「梁神峰/正常」提示面当前无人提供，归档后需把 persona.js:52 改成「本机未装，不生效」 | 三档 profile 均未装载 ⇒ 现在就是死码；client 注入面永不执行；删后唯一影响是那句 persona 文本失指 | 目录移回 + 恢复 registry 两条即回 |
| J-03 | `dsh-obs/lib/index.js:21、:37`；`lib/components/compaction-tune.js:15-30` | 预设里的静态 compaction 配置（bmpt-preset/cordis.patch.yml 的 compaction 块；profile 同） | 154 行组件 ＋ 1 处 mount ＋ 配置键 compactionTune | 静态 preset 配置吸收；运行时调参通路删除 | 组件默认 enabled:false，且全仓无 `provide('compaction')`，装上也不改参数（注释自证三证）；删后行为零变化，只是少一个永不生效的开关 | 还原 component 文件与 :21/:37 两行 |
| J-04 | `maid-agent-team-dsh/lib/chain.js:44-45`（EFFORT_PHASE 与 setEffortPhase） | effort.js 的档位面；effortTargetOf 已改「全档 max」 | 2 行状态＋1 个 setter；全仓零读点（注释自认） | effortTargetOf 吸收；但导出面 16 名有它，删会破 check-entry-uniqueness 的导出断言 | 无行为影响；删或留都不改档位 | 留变量不动，等下一轮改导出面再删；回退＝补两行 |
| J-05 | `sister-mode-dsh/lib/index.js:14-21、:159、:235、:309` | E/F 两张停用卡与 `s=e` 兼容分支 | 约 10 行注释＋1 个 deprecated 分支 | 现行 s 档吸收；e 档只留弃用日志 | 仅影响旧 env 值 DSH_TUI_SISTER=e 的兼容；现役无人用 | 恢复该分支即回 |
| J-06 | `dsh-stream/lib/index.js:1-49`、`dsh-obs/lib/index.js:1-40` | 两件都是「单入口挂两组件」的壳 | 89 行壳；不同业务 | 不合并（见 N-01）；壳可复用模板，不值得动 | 合并包只省一个 profile 条目，失败隔离会变差 | 不动 |

## 三、合并单（同一件事两处实现）

| id | 两侧入口（文件:行号） | 重叠对象与口径差异 | 重叠量 | 谁吸收谁 | 影响链路 | 回退一步 |
| --- | --- | --- | --- | --- | --- | --- |
| H-01 | `maid-flow-dsh/lib/store.mjs:2-8`（flow/*.json）↔ 任务板 `team_task_*` | 都是任务进度账；flow 状态机 pending→in_review→approved/changes_requested，板上是 pending/in_progress/completed；现盘 current.json=task-6、task-6.json=in_review，而板上 task-6=completed | flow 97 行 store＋18 个 json＋CLI 81 行；两套字段 | 任务板吸收 flow：flow 降为「板外本地视图」或直接归档；hook 侧保留 precommit 判据 | 断点：`_shared/core/check-entry-uniqueness.mjs:22` 把 maid-flow 列入口；`check-hooks-sync.mjs:48` 要摘 `# >>> maid-flow` 块；各仓已装的 git hook 块还在 | 恢复 store/CLI 与 hook 块；板上不动 |
| H-02 | `dsh-inbox/lib/inbox-store.js:23-25`（sends/replies.jsonl）↔ `maid-agent-team-dsh/lib/modules/peer.js:11-17`（~/.dsh/mail 文件信箱） | 都是「投递消息→收件人读」；inbox 走 MCP over HTTP 对外，peer 走文件对内；去重/回执字段不同 | inbox 287 行＋store 65 行；peer 约 100 行 | 短期 peer 自吸收（保留）；inbox 修好 rc.2 取会话后再让 inbox 吸收 peer | peer 头注自述「桌面端进程内投递在 rc.2 拿不到会话」（peer.js:11-12）⇒ 现在合了就没投递；影响 maid_peer_* 三件与跨会话协作 | 保留两侧；回退＝恢复 peer 目录读写 |
| H-03 | `sister-mode-dsh/lib/persona.js:1-109`（运行时副本）↔ `docs/sisters-persona.md`（414 行真源） | 九段注入文本 vs 13 节文档；现为人工同步 | 109 行 vs 414 行，同源文本 | md 真源吸收：加生成器产 persona.js（或至少 CI 比对） | verify-sister-persona.mjs 已挂固定件；生成后 WANT 段要对齐（当前缺 TUI_ROLE_ASSIGNMENT，见问题 Q15） | 保留现件；生成器失败即回人工副本 |

## 四、不可动单（看似能合，实际不能）

| id | 对象 | 为什么不能合 | 依据（文件:行号） |
| --- | --- | --- | --- |
| N-01 | dsh-obs ↔ dsh-stream | 不是同一层：obs 写观测/压实日志，stream 改输出流与 messages；合成包会共享失败域，违反两件各自「互不拖垮」的设计 | dsh-obs/lib/index.js:10-18；dsh-stream/lib/index.js:9-25 |
| N-02 | dsh-guards ↔ dsh-stream 的 text-clean | 一个挂 tools/execute 管写盘（语法/范围/回滚），一个挂 llm/stream 管输出文字；对象与钩子都不同 | dsh-guards/lib/index.js:109、components/text-guard.js:111；dsh-stream/lib/components/text-clean.js:19 |
| N-03 | dsh-inbox ↔ maid peer | 方向相反：inbox 是外部→会话入站，peer 是会话↔会话；且 inbox 在 rc.2 拿不到会话，peer 是补偿 | dsh-inbox/lib/index.js:13；peer.js:11-12 |
| N-04 | dsh-everything ↔ core-skills | everything 是 es.exe 文件检索工具（dsh_find），core-skills 是技能注册表（findSkill 查 SKILL.md）；名字里都有 find，对象不同 | dsh-everything/lib/index.js:18、:288；core-skills-dsh/lib/index.js:263 |
| N-05 | maid 的 assemble.js ↔ sister 的 index.js（两个 systemPrompt 包装） | 两插件各包一次 assemble，段 order 互相咬合（-8→0→1→2）；合并要重排注入序，缓存前缀全变 | maid/lib/assemble.js:132-157；sister/lib/index.js:499-535；梳理论证见 梳理-链路与人设.md:114 |
| N-06 | dsh-guards ↔ maid call-gate | 同挂 tools/execute 但语义不同：guards 命中即 throw 且链内顺序固定，call-gate 先叫格死闸再记台账；合并等于改拦截顺序与留痕 | guards/lib/index.js:109；maid/lib/call-gate.js:20；装载序 cordis.yml:1228 < :1332 |
| N-07 | bmpt-preset ↔ sister 的 BMPT 段 | preset 是「插件清单＋压缩配置」的 bundle 定义，sister 是「人设文本段」；一个管装什么、一个管写什么，不能互换 | bmpt-preset/cordis.patch.yml:1-40；sister/lib/index.js:501-502 |
| N-08 | maid-flow ↔ 任务板（作为「删除」而非合并） | 上面 H-01 是合并方向；但「直接删」不可：hook 块、check-hooks-sync、check-entry-uniqueness 三处引用，删了先红 | check-hooks-sync.mjs:48；check-entry-uniqueness.mjs:22 |

## 五、六条线索逐条判真假

| # | 线索 | 判定 | 证据 |
| --- | --- | --- | --- |
| 1 | dsh-obs 与 dsh-stream 是同一层观测 | **假** | obs 管日志/压实（index.js:10-18），stream 管输出文字与 system 去重（index.js:9-25）；钩子分别是 obs-writer 与 llm/stream |
| 2 | dsh-everything 与 core-skills 是两套检索 | **假** | everything 是 es.exe 文件检索（index.js:18、:288），core-skills 是技能注册/查找（index.js:263 findSkill）；无重叠对象 |
| 3 | maid-flow 的 flow/*.json 与 team_task 是两套进度账 | **真** | store.mjs:2-8 自述「不动任务板」；current.json=task-6、task-6.json=in_review（2026-11-01T16:17），板上 task-6=completed |
| 4 | dsh-inbox 的 MCP 邮路与 maid 文件信箱是两条邮路 | **真** | inbox-store.js:23-25 双 jsonl；peer.js:11-17 文件信箱；peer 头注自述 rc.2 补偿 |
| 5 | dsh-guards 与 text-clean／sister 的输出归一是两处实现 | **假** | guards 的 text-guard 管写盘（components/text-guard.js:111），text-clean 管 llm/stream 输出（components/text-clean.js:19）；sister 只管人设文本，不做输出归一 |
| 6 | profile 里 dsh-inbox 注册两次 | **真** | cordis.yml:1434-1438 与 :1440-1444，id/配置逐字相同；总表 S-01 已复核 |

## 六、收益/风险总排序

| 序 | 项 | 收益 | 风险 | 是否需大人点头 |
| --- | --- | --- | --- | --- |
| 1 | J-01 删 inbox 重复条目 | 低（消噪） | 极低 | 否（只改 profile） |
| 2 | J-02 归档 liang-mode | 高（497 行＋398KB） | 中（动插件根＋persona 文本） | 是 |
| 3 | J-03 删 obs compaction-tune | 中（154 行） | 低（默认关） | 否 |
| 4 | J-04 清 EFFORT_PHASE | 低（2 行） | 低（导出面） | 否 |
| 5 | J-05 清 sister e 档 | 低（10 行） | 低 | 否 |
| 6 | H-03 persona 生成化 | 中（防漂移） | 中（要生成器） | 否 |
| 7 | H-01 flow 并入任务板 | 中（两账合一） | 高（hook/检查引用） | 是 |
| 8 | H-02 inbox 吸收 peer | 中（一条邮路） | 高（rc.2 缺陷未修） | 是 |

## 七、悬空项（本轮判不了，需运行期或大人）

1. **inbox 删一条后是否真只剩一个监听**：要重启宿主才能验 8799 的 Listen 数；本轮只读，未验。
2. **liang-mode 归档后 persona.js:52 那句怎么改**：需大人定「保留占位」还是「删句」；本轮只标出。
3. **flow 并入任务板的 hook 迁移**：各仓已装 `# >>> maid-flow` 块，迁移脚本与 reinstall 窗口未做。
4. **persona.js 生成器**：md→js 的生成器未建，先做会手写第二份，不能算合并完成。
5. **bmpt-preset 与 profile 的 compaction 配置重复度**：preset 与 profile 各有一份 compaction 块，是否真重复取决于 preset 切换时的合并规则，需一次运行期对照。

## 八、复跑命令

- 体量：`find <plugin> -type f -not -path '*/node_modules/*' | wc -l`；`du -sk <plugin>`
- liang 体积：`find liang-mode-dsh -type f -printf '%s %p\n' | sort -rn | head`
- inbox 重复：`grep -n "id: dsh-inbox" ~/.dsh/profiles/desktop/cordis.yml`
- flow 两账：`cat ~/.dsh/flow/current.json`；`cat ~/.dsh/flow/task-6.json`
- 死点：`grep -rn "EFFORT_PHASE" maid-agent-team-dsh/lib`；`grep -rn "provide('compaction')" E:/Dev/DSH-Plugins`
