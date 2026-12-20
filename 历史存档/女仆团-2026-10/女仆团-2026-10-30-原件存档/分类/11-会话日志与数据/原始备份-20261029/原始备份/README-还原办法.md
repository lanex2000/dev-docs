# 还原办法（AB 私聊会话）

> 备份时刻：2026-10-29 09:3x（北京）｜清空后 AB 已重启（pid 114364，09:39:11 started）

## 一、这两个文件是什么

| 文件 | 内容 |
| --- | --- |
| `私聊-inner3.raw.json` | **原样备份**（`conversations.content` 字段逐字节，3,748,052 字节，sha256 `fa8f4f83…799611`），1,026 条 |
| `私聊-inner3.md` | 可读版（499KB）：逐条 role＋正文；图片记 `[图 base64 N 字节 已略]`；工具消息只留前 200 字；思考块记字数 |
| `群聊-inner2.raw.json` / `.md` | 群聊那份（48 条），**没动过**，仅作备份 |
| `_清点.txt` | 条数、字节、sha16 一行一件 |

## 二、要还原成「原来那个会话」

```powershell
# 1) 停后端
& 'D:\AstrBot\ab-service.ps1' -Stop
# 2) 把 content 写回（python 一句）
& "C:/Users/LANE/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/python/python.exe" -c "import sqlite3,io; p=r'C:/Users/LANE/Documents/AB会话备份-2026-10-29/私聊-inner3.raw.json'; s=io.open(p,encoding='utf-8').read(); c=sqlite3.connect(r'C:/Users/LANE/.astrbot/data/data_v4.db'); c.execute('update conversations set content=? where inner_conversation_id=3',(s,)); c.commit(); print('restored', len(s))"
# 3) 起后端
& 'D:\AstrBot\ab-service.ps1' -Start
```

写完自动生效（后端每次从库里读历史）；但**必须停后端再写**，否则运行中的内存副本会在下一轮整表写回、把还原冲掉。

## 三、清空时做了什么（留痕）

- 对象：`conversations` 里 `inner_conversation_id=3`（私聊 `FriendMessage:771126903`）。
- 动作：`update conversations set content='[]' where inner_conversation_id=3`；清空前 3,748,052 字节 → 清空后 2 字节。
- 群聊（inner=2，48 条）**没动**。
- 重启后复核：inner=3 仍是 `[]`（没被内存副本写回）；四条判据 provider／started 09:39:11／四插件／6185=200 全绿。
