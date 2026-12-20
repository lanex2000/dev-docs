# 待裁 · A（jia-plan · task-17）：D-01 群聊 persona 补【名字】＋ D-06 热重载注释纠正

> 时间：2026-10-29 12:30–12:45（北京）｜规矩：R-12（不用 .bak，旧值进 git）／R-13（bash ＞ 脚本文件 ＞ cmd ＞ pwsh）｜未重启 AB、未装依赖、未叫子代理。

## 一、改了什么

### D-01：`personas` 表 · `女仆E-群聊` 补【名字】一节

- **做法**：从单聊 `女仆E` 原样取出【名字】段，插进群聊那份的【来历】与【本身】之间（与单聊同相对位置）；其余一字未动。
- **动到的行**：`update personas set system_prompt=?, updated_at=datetime('now') where persona_id='女仆E-群聊'`（脚本 `d01_persona_name.py`，dry-run 先跑、`--apply` 才写）。
- **两段原文并排**（`py -3 verify_persona.py` 现读）：

```text
单聊·女仆E   : 【名字】群里挂着「烟青」，头衔一个字「屿」；说话时不必自报，被问到就说这两个字。
群聊·女仆E-群聊: 【名字】群里挂着「烟青」，头衔一个字「屿」；说话时不必自报，被问到就说这两个字。
→ 逐字一致：True
```

- **有意不补的三节**（按裁定）：【样子】无、【私聊】无；【穿的】本来就有（派单说「缺四节」，实测缺三节——见 §三-1）。
- **旧值留痕**：`05-梳理-20261029/待裁-A/D-01-旧值-女仆E-群聊-20261029.md`（改前 89 行／2,091 字符／20 节，逐字，随本次提交入库；没有 .bak）。

### D-06：`astr-core/main.py` 末尾「热重载」注释纠正

- 旧文（三行）断言「热重载**已死**／改任何模块都只有重启才生效」；实测 12:04 那条链是**真重载**：

```text
[12:04:07.314] Detected file changes: {(Change.modified, '...\astr-tools\tools_recall.py')}
[12:04:07.314] Detected file changes for plugin AstrTools; reloading.
[12:04:07.314] Terminating plugin AstrTools ...
[12:04:07.348] Loading plugin astr-tools ...
[12:04:13.851] [ERRO] Plugin hot-reload watcher failed: Paths don't have the same drive
```

- 新文（六行）：拆成「**会捡起**（①，附上面实例）／**会挂**（②，跨盘 ERRO，之后盯不盯不确定）」，并写死口径：「**不许靠热重载判已生效，一律以重启为准**」；明确「旧说法作废——它把『watcher 挂了』错推成『改动不会被捡起』」。

## 二、怎么验

```
$ py -3 d01_persona_name.py            # dry-run
  before: len=2091 sections=20
  after : len=2132 sections=21
  新增行数=1 -> ['【名字】群里挂着「烟青」，头衔一个字「屿」；说话时不必自报，被问到就说这两个字。']
  DRY-RUN：未写库（加 --apply 生效）

$ py -3 d01_persona_name.py --export <旧值件> --apply
  APPLIED ok=True 回读 len=2132 sections=21 含名字=True

$ py -3 verify_persona.py              # 改后现读
  新增行 1｜删除行 0｜长度 2091→2132｜小节 20→21
  单聊【名字】== 群聊【名字】 → True
  群聊余下：样子=无  穿的=有  私聊=无

$ py -3 -m py_compile astr-core/main.py → COMPILE_OK

$ git -C ~/.astrbot/data/plugins status --porcelain
  M astr-core/main.py            ← 本次提交的只有这一件
  M astr-memory/memory_select.py ← 别人在改，我没碰、也没提交
$ git -C ~/Desktop/文档合订-20261029 status --porcelain
  ?? 05-梳理-20261029/待裁-A/   ← 旧值导出（随本次提交入库）
```

## 三、没验什么

1. **「缺四节」实为缺三节**：派单说群聊缺【样子】【穿的】【私聊】【名字】，实测只有【样子】【私聊】【名字】缺，【穿的】本就在（小节列表 20 项里第 1 项就是它）。我按裁定只补【名字】，另两节仍有意不补。
2. **群聊 persona 的真机效果未验**：改的是 DB 行，AB 每次请求现读（`personas` 表），理论上下一轮即生效——但**没在群里真发过一句话**（不许重启、也不便打扰会话），故「群里自称烟青/头衔屿」只到「库里读得对」这一层。
3. **热重载的「之后还盯不盯」未验**：12:04:13 那条 ERRO 之后 watcher 是否复活，日志里看不出来（之后只有 `all changes filtered out` 这类过滤行，说明它**还在跑**，但没再见到一次真实 reload 来证明「捡起能力仍在」）。注释里我按「不确定」写，没有替它下结论。
4. **没跑 AB 的 acceptance／fixed-checks**：那两条属重启窗口内的判据，按边界未动。

## 四、风险

1. **DB 改动没有仓**：`data_v4.db` 不在任何 git 仓里，所以 R-12 的「靠 git 留痕」只能做到「旧值导出进合订根仓 + 本次提交 + 报告贴原文」。真要回滚，得手工把导出件里的旧正文写回 `system_prompt`（导出件是逐字全文，可直接用）。
2. **`updated_at` 被我改成当前时间**：这是 UPDATE 的副作用；若 AB 有「按 updated_at 排序」的逻辑，群聊那份会排到最前（未核，见下）。
3. **并发写风险**：写库时用的是 `begin immediate`＋短事务，AB 同时在读库；若那一刻正好有请求在读，SQLite 会让人一端等 5 秒超时。实测写入瞬间完成、未见异常。
4. **注释改了但行为没改**：D-06 纯注释，没有一行业务逻辑变动；不过它会影响后来人对「改完要不要重启」的判断——新文把口径写死成「以重启为准」，比旧文更严，不放松。
5. **待您核一件**：`memory_select.py` 在插件仓里是脏的（不是我改的），提交时我只 `git add astr-core/main.py`，没夹带。

