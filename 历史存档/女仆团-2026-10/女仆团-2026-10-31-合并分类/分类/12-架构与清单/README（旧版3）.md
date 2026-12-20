# 07 · 日志入口（快捷方式，不放日志本体）

> 这里只放 `.lnk` 指针，日志本体留在原处——日志天天涨（今天 AB 侧 492M、NC 侧 364K），复制进仓只会把仓撑爆，也不再是真源。

| 快捷方式 | 指向 | 体量 | 看什么 |
| --- | --- | --- | --- |
| `astrbot_debug.log.lnk` | `C:/Users/LANE/.astrbot/data/logs/astrbot_debug.log` | 492M（含轮转） | 管线与模型原文：`AstrBot started`／`Plugin AstrXxx (…)`／`hook(OnLLMRequestEvent) -> …`／`The message is empty`／`Persist provider stats failed` |
| `2901266793.log.lnk` | `C:/ProgramData/NapCatQQ Desktop/logs/bots/bots/2901266793.log` | 364K | 收发的实物证据：`接收 <- 私聊`＝到了；`发送 ->`＝出去了；`正在快速登录`＝掉线重连 |

## 四条判据怎么读这两份

1. **重启是否生效**（J1–J4）：AB 日志里要同时出现 `Loading model …`／`Selected … as default chat model provider`／`AstrBot started`／四个 `Plugin Astr…` 各一行；`6185` 回 200。
2. **消息到没到**：先翻 NC 日志找 `接收 <- 私聊`；**没有这行就是没到**，不是"我这边没发出去"。
3. **回没回**：AB 日志找对应轮次的 `respond.stage` 与插件钩子行；空回复会留 `The message is empty; skipping the respond stage.`
4. **统计/历史有没有落库**：AB 日志里 `Persist provider stats failed` 出现＝插入失败；一次都没有而库里仍无新行，则是**那段代码没跑到**（`B-24` 就是这种）。

## 为什么不用复制

- 日志不是真源：真源是 `data_v4.db` 与 `聊天记录.db`；日志只是过程证据。
- 已归档的那两份（12:00 前的原始件）在 `C:/Users/LANE/Documents/AB存档/01-日志/`，需要历史就翻那里。
