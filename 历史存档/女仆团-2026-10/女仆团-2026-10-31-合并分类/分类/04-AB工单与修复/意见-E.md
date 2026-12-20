# 意见-E：三项放弃项的立场（判据覆盖率视角）

> 代号 E｜第一轮·立场｜依据：现盘 `astr-pulse`（2026-10-28 02:3x 读数）＋ 女仆长底稿（当靶子）。**未读**其他意见件。不改代码。

## 0. 三句立场

1. **拆 `_beat`：降级做**——先补「拍级决策/副作用 trace」，再只抽「档位段」；判罚段与 `BeatCtx` 本轮不做。
2. **删 legacy：做**——但先把「表≡legacy」的对照从**代码注释**变成**仓内可复跑判据**，再删。
3. **规则显式化：降级做**——只做「决策快照＋黄金用例」，**表化不做**（本轮与后续都不建议）。

## 1. 理由（现盘证据）

### 1.0 先看判据覆盖率（这是我这票的核心）

| 判据件 | 执行 `_beat` | 覆盖发送/写库 | 覆盖档位 | 覆盖 legacy | 实测读数 |
| --- | --- | --- | --- | --- | --- |
| `spec/sim.py` | **否**（`_beat` 0 命中） | **否**（`_send(` 0、`_save(` 0） | 部分（`tier_table`，`deep_ok` 恒 False） | **否**（`_legacy` 0） | 3 seed×20 天＝17,280 拍聚合 |
| `spec/baseline-20261028.json` | — | — | — | — | 16,039 字符，**只有聚合**：每 seed `dims` 分位／`sends`／`tier_share`／`ticks`，无逐拍序列（`"drives"` 0 命中） |
| `scratch/spec/diff-harness.py` | **否**（`_beat` 0 命中） | 否 | 部分（`_tier_by_state` 全网格） | **是**（`_tick_drives`／`_over_hits`） | 350 行·草案·默认 3 天·**不在插件 `spec/`**；头注明写 `_resolve_overdrive`「不在本次切片」 |
| 真聊抽样 | 是 | 是 | 是 | 否 | 不可复现，不能当判据 |

一句话：**现有三套夹具没有一套执行 `_beat`**。底稿说「P0 让这三项从不敢动变成可验证」——这句话只对第 2 项（legacy）成立，对 ①③ 不成立。

### 1.1 P0 夹具不跑 `_beat`（可复跑）

- `spec/sim.py` 直接调 6 个纯函数：`_now`／`tick_table`／`balance_table`／`over_hits_table`／`resolve_table`／`tier_table`（`sim.py:181-215`，其中 `185-186` 是每拍主链、`203` 超限命中、`215` 档位）；全文 `_beat` **0** 次、`_send(` **0** 次、`_save(` **0** 次。
- 夹具头注自己写了边界：「每拍 = tick_table -> balance_table（不跑 aftermath）」「`deep_ok` 恒 False：夹具不模拟索取与深档放行」「`sends` 是粗口径，不含模型二关与被晾降频」（`sim.py:10-22`、`:306`）。
- 基线只有聚合（见 1.0 表），**没有逐拍 drives 序列** ⇒ 拿它做「拆 `_beat` 前后逐字节相同」的判据，等于用「月报表没变」证明「每笔账没变」。

### 1.2 `_beat` 的「行为面」比底稿估的宽

- 行数 **304**（`pulse_engine.py:1304-1607`；底稿写 303，按现盘 304）。
- 隐式状态：`_last_tier`／`_last_line`／`_last_over`／`_last_reason_src`／`_last_thr_all`／`_over_pending`／`_quota`／`_overdrive`／`_deep_ready`／`_noreply` 共 **10 个 self 字段、24 处读写**（`grep -n 'self\._\(last\|over\|quota\)'` 于该区段）。
- 外部调用 **30 个方法、53 次**；其中会改盘/发消息的：`_save`×7、`_send`×3（1378／1580／1605）、`_write_memory`、`_mark_ask`、`_note_safety`、`_scan_reminder`、`_apply_aftermath`、`_log_peaks`。
⇒ 抽任何一段，只要早退或顺序变，就可能改「何时写库、何时发」——现有夹具一条都测不到。底稿「最小档抽判罚段（1321-1364）＋档位段」里，**判罚段恰恰是覆盖 0 的那段**（它改 `_noreply`/`_pending` 的写入时机）。

### 1.3 legacy 的「零风险」目前只有注释级证据

- 开关：`_TABLE_ON = os.environ.get("AB_PULSE_TABLE", "1") != "0"`（`pulse_engine.py:90`）；只有两处分发：`611`→`_legacy_tick_drives`、`818`→`_legacy_balance`。
- 两个函数：`614`（142 行）、`821`（49 行），合计 **191 行**（底稿写 189，按现盘 191）。
- 「51840 拍 diff 为空」只写在代码注释（`pulse_engine.py:79`、`:81`）；**AB 文档全仓 grep 51840＝0**；对照件 `diff-harness.py` 在 `E:/Dev/Cache/dsh-scratch/spec/`（草案、默认 3 天、只比三个纯函数）。
⇒ 结论不变（该删），但「零行为风险」要靠**入仓后的对照**证明，不能靠注释。

## 2. 我的方案与每步判据

### 2.1 先建「拍级 trace」（1 天，三项共用）

- 落点：`_beat` 入口/出口各一行 → `spec/decisions-<date>.jsonl`；env `AB_PULSE_TRACE=1` 才开，默认关。
- 字段（够证明「行为没变」的最小集）：`tick／dt_s／quiet／drives(18)／over_key／tier／line／reason_src／worth／composed_hash／sent／save_calls／target`。
- 判据三条：
  a) 同 seed 连跑两次，jsonl **sha256 相同**；
  b) **开/关** trace 时 `spec/sim.py` 基线 JSON 逐字节相同（证明 trace 不改行为）；
  c) 3 seed×20 天 ≥17,280 行，且 `sent=true` 行数与该 seed 的 `sends` 计数偏差 ≤10%（超出即口径错，不是代码错）。
- 回退：删 jsonl 与 trace 分支（不进生产路径）。

### 2.2 抽 `_beat`（0.5 天，只抽档位段）

- 只把 `1442`／`1463` 两处 `_tier_by_state(...)` 组装抽成 `_decide_tier(st, over, line, drives, deep_ok)`，输入输出全显式、不读 self。
- 判据：trace 的 `tier`/`line` 两列**逐拍全同** ＋ `py -3 -m compileall` 绿 ＋ 基线 JSON 逐字节同。
- **不做**：判罚段（1321-1364）、`BeatCtx`、全 11 段拆分。理由见 1.2——判罚段是「行为最敏感＋覆盖 0」的一段，trace 建好之前抽它＝不可验证。

### 2.3 删 legacy（0.5 天，含把对照件入仓 0.2 天）

1. 把 `diff-harness.py` 复制进 `spec/`（只读工具，不动 pulse）；
2. 跑 `py -3 spec/diff-harness.py --days 20` 确认 `_tick_drives`／`_over_hits`／`_tier_by_state` 三函数 diff 空；
3. 再跑 `AB_PULSE_TABLE=0/1` × 3 seed × 20 天 drives 序列对照（给 harness 加 `--legacy`，或临时脚本）；
4. 删 `614-756`、`821-870` 与 `90/611/818` 的开关分支；
5. 判据：`compileall` 绿 ＋ 基线 JSON 逐字节同 ＋ `grep -c AB_PULSE_TABLE` 只剩注释 0（或全 0）。
- 若 2/3 出现分叉：**先不删**，把「回退开关已失效（分叉 N 拍／哪几维）」写进报告；此时「更该删」的结论仍成立，但理由从「零风险」改成「假退路」。

### 2.4 规则显式化（0.5 天，仅 trace 复用；表化不做）

- 把 2.1 的 trace 固化成 `spec/golden-<date>.jsonl` ＋ 比对脚本；以后任何改动跑同输入比同输出。
- 追加判据 d) **变异验证**：故意把 `CLOSE_LIGHT` 42→43，trace 必须变红（证明用例不是恒真）。
- 表化（由头→档位→动作一张表）不做：它要动 `_over_hits`／`_resolve_overdrive`／`_tier_by_state`／`_deep_ready`／`_intimacy_line` 五处仲裁顺序，而 `resolve_table` 之外的包装（`_resolve_overdrive` 读 `_over_pending`）在现有夹具里**完全未覆盖**（diff-harness 头注也明说不含它）。

## 3. 工时

| 项 | 工时 | 备注 |
| --- | --- | --- |
| trace（2.1） | 1 天 | 三项共用，必须先做 |
| 删 legacy（2.3） | 0.5 天 | 含对照件入仓 0.2 天 |
| 抽档位段（2.2） | 0.5 天 | 依赖 trace |
| 规则表化 | 2–3 天 | 我反对本轮做 |
| **本轮建议合计** | **1.5 天**（trace＋删 legacy） | 抽档位段可并入下一轮 |

## 4. 风险与回退

- trace：只在 env 开关下写 `spec/`，默认关、热路径不写；回退＝删文件＋删分支。体量：17,280 行×约 400B ≈ 7MB（放 scratch 或 `spec/` 均可）。
- 抽 `_beat`：`git checkout -- pulse_engine.py` 一步回退；判据是 trace 全同，回退可验证。
- 删 legacy：`git revert` 单 commit；删后默认路径不变，回退只恢复「开关」这条假路。
- **共同风险（最该先说）**：pulse 正在被并发工单改（我 02:0x 体检时 `pulse_compose.py` 784→881 行）。trace 必须与改动**同批落**，否则基线一漂，三项都失去比对基准——这比任何一项的技术风险都大。

## 5. 我预计别人会怎么反对我（及我的回答）

1. **「P0 已证同 seed 逐字节，你在重复造轮子」** → `spec/sim.py` 全文 `_beat` 0 命中（可复跑），它测的是 6 个纯函数；基线只有聚合，没有逐拍序列。P0 证的是「表路径没动」，不是「`_beat` 没动」。
2. **「拆代码只是搬，diff 空就够」** → `_beat` 内 7 次 `_save`、3 次 `_send`、30 个方法调用；搬动改的是「何时写/何时发」，纯函数 diff 抓不到。
3. **「删 legacy 零风险，直接删」** → 零风险的前提是「表≡legacy」有可复现证据；现在证据只在注释（51840），文档 0 命中，对照件在 scratch。先入仓再删，只多 0.2 天。
4. **「黄金 trace 太贵，不如先拆」** → trace 1 天，同时是三项的共同判据；省掉它省下的是「不可验证的 0.5 天」。
5. **「判罚段最该抽，你反着来」** → 判罚段（1321-1364）改 `_noreply`/`_pending` 的写入时机，恰是夹具覆盖 0 的一段；先抽它＝在无判据下改行为。
6. **「规则表化才是真收益，你只做 trace 是偷懒」** → 表化的前提也是「改完能证明只变了这条规则」；trace＋黄金用例正是那个前提。本轮先建判据、下轮再表化，不是不做，是排顺序。

## 6. 复现命令（读数为 2026-10-28 02:3x）

```text
# 1) 夹具不跑 _beat
grep -c '_beat' C:/Users/LANE/.astrbot/data/plugins/astr-pulse/spec/sim.py          # 0
grep -c '_send(\|_save(' C:/Users/LANE/.astrbot/data/plugins/astr-pulse/spec/sim.py # 0
# 2) _beat 规模与依赖
grep -n 'async def _beat' C:/Users/LANE/.astrbot/data/plugins/astr-pulse/pulse_engine.py   # 1304
# 3) legacy 开关与定义
grep -n 'AB_PULSE_TABLE\|_legacy_' C:/Users/LANE/.astrbot/data/plugins/astr-pulse/pulse_engine.py
# 4) 51840 只在注释
grep -rn '51840' C:/Users/LANE/Desktop/文档合订-20261029/原件/02-AB侧文档 --include='*.md' | wc -l                # 0
```
