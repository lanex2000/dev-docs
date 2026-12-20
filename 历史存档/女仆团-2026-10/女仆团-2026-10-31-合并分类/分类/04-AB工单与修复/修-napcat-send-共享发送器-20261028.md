# 修 · 共享 NapCat 发送器（napcat_send，单一真源）· 2026-10-28

> 大人拍板：主动消息走 NapCat HTTP，不绕平台适配器。范围：四份 `abshared.py`＋`astr-tools/tools_napcat.py`。未 commit。

## 0. 结论（三条判据）

| 判据 | 读数 |
|---|---|
| ① 四份同源 | `abshared.py` 四份 **`80dbae179068ea23`**（174 行、纯 LF）；`check-shared-copies.py` **RC=0**（`abshared` 与 `pluginlog` 两条都 OK） |
| ② 假 token 抛错 | 把 token 改成 `WRONG-TOKEN-DELIBERATE-128` ⇒ NapCat 回 `HTTP 403` ⇒ `napcat_send` 抛 **`RuntimeError: napcat_send 失败：HTTPError: HTTP Error 403`**，**没有返回假成功** |
| ③ 真发一条拿 message_id | `napcat_send('771126903', …)` ⇒ **`message_id=661840397`**（`int`） |
| 附加 | `compileall` 四件 **RC=0**；空文本／坏 uid 走 `ValueError` 早拒（两条都验过） |

## 1. 接口

```python
abshared.napcat_send(user_id, text, timeout=8) -> int   # 返回 message_id
```

- 配置来源：`AB_NAPCAT_CFG`（默认＝`onebot11_2901266793.json` 真实路径）＋`AB_NAPCAT_BASE`（默认 `http://127.0.0.1:3000`）。
- 为什么用环境变量而不是 import `tools_const`：`abshared` 是四份同源件，绑某个插件的 const 会成环；默认值与 `tools_const.NAPCAT_CFG`／`API_BASE` 保持一致。
- 失败路径：`urlopen` 异常 ⇒ `logging.error` 留痕后 `raise RuntimeError`；响应里没有 `message_id` ⇒ 同样 raise。**任何情况下不返回 0／None 冒充成功**。
- 入参守卫：空文本、非数字 `user_id` ⇒ `ValueError`（系统边界）。

## 2. 消灭第二份实现

`tools_napcat.onebot_action` 里 `send_private_msg` 改成直调共享发送器：

```python
if act == "send_private_msg":
    _mid = napcat_send(payload.get("user_id"), payload.get("message"))
    return "已发送（私聊 user_id=%s，message_id=%s）" % (payload.get("user_id"), _mid)
```

- 通用 `_call` 现在只管读类/群类动作；私聊发送只有 `abshared.napcat_send` 一处实现（`grep napcat_send` 在 tools 里 2 命中：import＋调用）。
- 失败回执带真实原因（`发送失败：…`），并 `warn(name="send_private_msg", ok=0)` 留痕。

## 3. 锚与回退

| 件 | 值 |
|---|---|
| 四份 `abshared.py` | **`80dbae179068ea23`**（改前 `b0422be3a717e37d`，124 行） |
| `tools_napcat.py` | sha16 **`d80cc3142ff113f6`**，CR=605＝LF=605（纯 CRLF） |
| 回退 | `git restore astr-core/abshared.py astr-memory/abshared.py astr-tools/abshared.py astr-tools/tools_napcat.py`＋由 A 回拷 pulse 那份（未 commit） |

## 4. 同步路径（A 的提醒，记下来）

`gen-shared-copies.py --write` **只写 memory／tools，pulse 不在写入清单**——本轮 pulse 那份由 A 逐字节手拷（改前 `b0422be3…` → 改后 `80dbae17…`）。以后每次在真源改 `abshared.py`，pulse 都要跟着拷一次；漏一次 pulse 就会拿旧版跑（这次 `napcat_send` 在旧版里根本不存在）。

## 5. 未验项

1. **pulse 侧调用方未接**：B 才切发送路径；本轮只保证 `napcat_send` 可用且四份同源。
2. **群聊发送未纳入**：只做了 `send_private_msg`；`send_group_msg` 仍走通用 `_call`（S8 闸在它前面，未动）。
3. 真发依赖 NapCat 在线；离线时只验到抛错路径（403 属 token 鉴权，非离线）。

## 6. 复现

```sh
cd /c/Users/LANE/.astrbot/data/plugins
py -3 astr-core/tools/check-shared-copies.py; echo RC=$?     # 四份同源
py -3 E:/Dev/Cache/dsh-scratch/t128-test.py                  # 假 token 抛错 + 真发一条 + 入参守卫
```
