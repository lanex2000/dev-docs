# T10 · C8 compose 拆分方案（generate／guard／deliver 三件）

> 只出方案，不动码。现状读数取自 pulse_compose.py（当前 HEAD 662adba 之后）
> 现状：ComposeMixin 25 个方法；_gen_sync :292-498（约 207 行）、_send :850-1020（约 171 行）
> 相关：_compose :688-742 编排；_guard_prior :767-796；_ensure_diversity :562-629；_ensure_scene_shape :646-687；_apply_reply_guard :831-849；_send_via_napcat :797-824
> 入口调用方：pulse_engine / pulse_beat 调 _compose 与 _send（burst、reminder、boot 直调 _send）

## 一、三件边界

**generate（生成）**：拿到「说什么」，不判能不能发、不碰网络与库。
- 归属：_gen_sync / _gen_with / _gen_via_provider / _pool_fallback / 档位选择（_tier_by_state 调用处）
- 入口：`generate(reason, drives, quiet_hours, ctx) -> (text, why)`；ctx 带 recent、recent_chat、topic、form、ban_prior
- 不碰：_send / _load / _save / 归档 / 发网络
- 失败语义：返回 (None, 原因码)，不抛

**guard（改口）**：拿到「这句能不能这么说」，只改写或否决，不决定发不发、不落库。
- 归属：_guard_prior / _ensure_diversity / _ensure_scene_shape / _apply_reply_guard / _banned_imagery
- 入口：`guard(text, reason, drives, st, ctx) -> (text, verdict)`，verdict ∈ ok／rewritten／rejected
- 不碰：写库、发网络、调模型以外的副作用（_guard_prior 会回查 24h 语料，属读）
- 失败语义：rejected 交回编排层决定是丢还是回池

**deliver（出手）**：拿到「发不发、怎么发、发完记什么」。
- 归属：_send / _send_via_napcat / 配额与最小间隔 / 回执与归档（pulse_archive.write_direct）/ 决策日志
- 入口：`deliver(text, reason, drives, respect_quota=True) -> bool`
- 不碰：生成文案、改口规则（只调用 guard 的最终结果）
- 失败语义：False + skip_reason，绝不抛；发送失败不写归档

**编排留在 _compose**：ctx 收集 → generate → guard → deliver，早退码原样保留（band／over／保底／静默）。

## 二、各自入口与依赖方向

```
pulse_compose（编排，薄）
  ├─ pulse_generate.generate(ctx)    依赖：pulse_text、pulse_pools、pulse_memory、provider
  ├─ pulse_guard.guard(text, ctx)    依赖：pulse_text、pulse_pools、pulse_memory（只读语料）
  └─ pulse_deliver.deliver(text, ctx) 依赖：pulse_archive、abshared.napcat_send、pulse_store（只经 self 的 save_fields）
```
单向：三件互不 import；共用状态一律走 self（ComposeMixin 的 _load／save_fields／_umo），不新建全局。

## 三、迁移顺序（每步一 commit，每步跑同一组判据）

1. **抽 guard**（最小面）：_apply_reply_guard 先挪（纯函数、无 self 依赖），再挪 _ensure_scene_shape、_ensure_diversity、_guard_prior，compose 内保留同名薄壳转调。判据：harness-5s 200 拍输出 sha 不变、c2 SELF 不变。
2. **抽 generate**：_gen_sync 整段挪到 pulse_generate.py，签名不变（返回 (text, why)）；_gen_with／_gen_via_provider／_pool_fallback 随迁；compose 留薄壳。判据同上 + spec/run.py 全绿。
3. **抽 deliver**：_send 整段挪到 pulse_deliver.py，_send_via_napcat 随迁；写档与回执逻辑不动，只换文件。判据：test-send-bookkeeping 全绿、harness 200 拍 sha 不变、c2 SELF 不变。
4. **收编排**：_compose 只留 ctx 收集与三段调用，删薄壳（调用方改指新入口），行数目标 compose < 250 行。

## 四、怎么保证 spec 全绿

- 每步前后各跑一次：`spec/harness-5s.py --ticks 200`（输出逐字节 sha 比对）、`c2_golden.py --check`（SELF f1ad789a7e9aeef1）、`spec/run.py`、`spec/test-send-bookkeeping.py`
- 打桩口不变：sim 只换 `pulse_text._now` 与 `pulse_engine._now`；新模块取时间一律 `pulse_text._now()`，禁自己 import datetime 取 now
- 类属性访问不变：三件都挂在 ComposeMixin 上（mixin 拆文件、类不变），self._load／save_fields／_umo 语义不动
- 判据能红：任何一步把 200 拍输出 sha 改动即视为语义漂移，回退该步

## 五、风险与回退

- 风险①：直调 _send 的三条旁路（burst／reminder／boot）在拆分后仍要能走到 deliver，且不重复过 guard（现状如此，拆后必须保持）
- 风险②：_guard_prior 读 24h 语料，抽件后别把只读变成每拍全表扫（加缓存键由编排层传）
- 回退：每步一 commit，出红 `git revert <commit>` 即回；三件互不重叠，单件回退不影响另两件
