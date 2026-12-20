# 修 · 缓存未命中 D 条（memory／core，不碰 pulse）· 2026-10-28

> 范围：`astr-memory/memory_select.py`（改）＋`astr-core/core_inject.py`（**判定为不动**）。pulse 三件归 B，未碰。未 commit。

## 0. 结论

| 处 | 判定 | 依据（读数） |
|---|---|---|
| 记忆块（`memory_select.apply_inject`） | **挪到当轮消息末尾**（`push_turn`） | 改前两轮 `system_prompt` sha 变了（`28434ab8`→`48465e4b`，长 1013→1064）；改后两轮**同一个 sha**（`9f4a6e66`，长恒 938），只有消息尾巴变 |
| 世界书（`core_inject.inject_detail`，【场景设定】） | **留原位**（多数轮不入） | 5 张卡、只在私聊、300s 窗口复用；群样本 200 条实测注入 **0 次**（0.0%） |
| 运营口径（`inject_rules_tail`，每轮必注入） | **不动** | 属 E 条（运营口径），大人明令留在 `system_prompt` |

## 1. 改了什么

1. `memory_select.apply_inject` 的记忆块从 `_push_system(req, block)` 改为 **`push_turn(req, block)`**（append 到 `req.prompt`）；幂等守卫（`block in cur` 即跳过）在 `abshared.push_turn` 里，工具轮重复派发不会重复追加。
2. 删掉随之变成死引用的 `push_system as _push_system`（改后全文件只此一处引用，**已 0 命中**）。

**归属说明（如实记）**：我接手时第 1 步已在盘、不是我做的（`git diff` 显示 `_push_turn` 已接好，注释标「缓存 A」）。我这条实际做的是：复核该改动 → 删死 import → 为三条判据取证 → 判 core_inject 不动。

## 2. 三条判据

### 2.1 ③ 稳定段逐字节不变（单独取证）

探针：同一套装配顺序（运营口径 → 场景设定 → 记忆），`system_prompt` 起始为固定 `BASE-SYSTEM`；把「记忆块之前的部分」定义为稳定段，前后两版取 sha16。

| 版本 | 第1轮系统 sha | 第2轮系统 sha | **稳定段 sha** |
|---|---|---|---|
| 改前（git HEAD） | `28434ab840413023`（长 1013，含记忆块） | `48465e4b65675989`（长 1064） | **`9f4a6e66feb4703d`** |
| 改后（现盘） | `9f4a6e66feb4703d`（长 938） | `9f4a6e66feb4703d`（长 938） | **`9f4a6e66feb4703d`** |

⇒ 人设＋运营口径＋场景区分＋防串台那一段**逐字节相同**；改的只是「记忆块挂哪」和它有没有混进 system 段。

### 2.2 ① 同会话连续两轮：系统段不再逐轮变

| 版本 | 两轮系统同？ | 两轮稳定段同？ | 消息尾（`req.prompt`） |
|---|---|---|---|
| 改前 | **否**（1013 vs 1064 字符） | 是 | 无记忆块，长 24／24 |
| 改后 | **是**（恒 938） | 是 | 含记忆块，长 99／149 |

改前的形态正是缓存不命中的根因：记忆块 append 在 `system_prompt` 最末，一旦命中/换窗口就整段前缀作废。

### 2.3 ② 新话题第一发：系统段与话题无关

改后两条**不同话题**的消息（各自命中不同记忆条目）产出的 `system_prompt` **同 sha、同长 938**；话题差异全部落在消息尾巴。⇒ 新会话第一发的 cached 可以只靠「系统＋历史」命中，接近历史长度。

## 3. 为什么世界书不动（读数支撑「多数轮不入」）

| 项 | 读数 |
|---|---|
| 世界书条目数 | **5**（`astr-core/data/persona_detail.json`：house／downstairs／market／machine／daily） |
| 注入条件 | 只在私聊、按关键词命中、每 300s 窗口复用同段 |
| 群样本 200 条实测注入率 | **0/200 = 0.0%** |
| 同批记忆注入率（对照） | 8/200 = **4.0%** |

两条都远达不到「每轮必注入」，但记忆块是**命中后随窗口/关键词变**的那一块（一变就把末尾之后的前缀作废），世界书命中后同窗口内是**死的**。所以只挪记忆块，世界书留在原位。

## 4. 判据汇总

| 判据 | 读数 |
|---|---|
| `compileall`（astr-memory／astr-core） | **RC=0** |
| 常量面（AST 抽取 vs `git HEAD`） | `core_const` `5c533060148a8bbd` SAME；`memory_const` `b4267c3e3bfa74ff` SAME |
| CR | `memory_select.py` **CR=0／LF=168**（纯 LF，未变）；`core_inject.py` 未动 `9eaf69b17d4a004d` |
| 锚 | `memory_select` 改前 `bedb03d55e94f736` → 改后 **`f68f34948b689779`** |
| 死引用 | `_push_system` 在 `memory_select.py` 命中 **0** |

## 5. 未验项

1. **线上 cached 数字未取**：判据①／②的最终形态要看 `provider_stats`（`token_input_cached`），要重启后端后才有新样本；本轮只给到结构读数（系统段 sha 稳定、长度恒定）。
2. **私聊样本为 0**：`platform_message_history` 只有群消息，`conversations` 无可用正文 ⇒ 记忆／世界书在私聊的真实注入率无法离线量，上面 4.0%／0.0% 是群样本口径。
3. **`abshared.push_turn` 的幂等守卫未做变异打红**（该函数是共享件，改动归 B 侧范围）；本轮只依赖其现盘实现，未验证「prompt 里已含块时不再追加」的反证用例。

## 6. 复现

```sh
py -3 E:/Dev/Cache/dsh-scratch/t107/probe.py before BEFORE   # 改前（git HEAD 副本）三条读数
py -3 E:/Dev/Cache/dsh-scratch/t107/probe.py after  AFTER    # 改后三条读数
py -3 E:/Dev/Cache/dsh-scratch/t107-rate3.py                 # 注入率：记忆 4.0%／世界书 0.0%（群样本 200）
```

> 探针与 before／after 副本在 `E:\Dev\Cache\dsh-scratch\t107*`（一次性件）。未 commit。
