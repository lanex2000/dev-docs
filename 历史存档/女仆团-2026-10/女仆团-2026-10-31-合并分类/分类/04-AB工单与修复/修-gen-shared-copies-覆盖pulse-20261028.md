# 修 · `gen-shared-copies.py` 覆盖 astr-pulse（消灭手拷）· 2026-10-28

> task-130。只改 `astr-core/tools/gen-shared-copies.py` 一处（默认目标清单＋去重），未 commit。

## 0. 结论（三条判据）

| 判据 | 读数 |
|---|---|
| ① 改真源一处 → `--write` → 四份全等 | 真源加一行注释 → `--write` **COPIED 3 次** → 四份全 **`6eaf10820e6edf6b`**，`check-shared-copies.py` **RC=0**；还原后再 `--write` → 四份回 **`80dbae179068ea23`**，RC=0 |
| ② 故意改坏 pulse → `--write` 能修好 | 给 `astr-pulse/abshared.py` 追加一行垃圾 ⇒ pulse 变 **`23ab60d2afa8b151`**（其余三份仍 `80dbae17…`）→ `--write` → pulse 回 **`80dbae179068ea23`**，四份全等、RC=0 |
| ③ 不动文件跑 `--write` 幂等 | **COPIED 次数 = 0**（六条全 `SKIP 已相同`），sha 不变、RC=0 |
| 附加 | `--with-pulse` 保留兼容：现在与默认清单重叠 ⇒ **去重后不重复拷**（六条全 SKIP）；`compileall` RC=0 |

## 1. 改了什么

```python
DEFAULT_TARGETS = ('astr-memory', 'astr-tools', 'astr-pulse')   # 原为前两项
...
targets = list(dict.fromkeys(targets))   # 去重：--with-pulse 与默认清单重叠时不重复拷
```

- 文件头那四行说明同步改：入口的 `[--with-pulse]` 去掉、判据补「不动文件跑 --write 全是 SKIP（幂等）」、`不改什么` 里删掉「不碰 pulse」、变更段记 task-130 与其原因。
- `--with-pulse` 仍可用但不必要（幂等去重）。

## 2. 为什么这条要落盘（原来错在哪）

此前 pulse **不在写入清单**，`--write` 只同步 memory／tools ⇒ 每次真源改 `abshared.py`，pulse 那份都得靠 A 手拷一次；今晚 `napcat_send` 就漏过一次——pulse 拿的是旧版，里面根本没有这个函数。

## 3. 锚与回退

| 件 | 值 |
|---|---|
| `gen-shared-copies.py` | sha16 **`9d394f65b6c12db3`**，61 行、纯 LF |
| 四份 `abshared.py` | **`80dbae179068ea23`**（与改动前一致，本轮没动共享件内容） |
| 回退 | `git restore astr-core/tools/gen-shared-copies.py` |

## 4. 未验项

1. **未加 `--pulse-only` 之类的反向开关**：现在无法「只同步 pulse 不同步 memory／tools」；如将来需要，可加 `--targets astr-pulse`（现参数已支持）。
2. 判据都在本机跑；`--write` 对 pulse 写盘后是否触发重量级重载未验（写的是 `.py`，AstrBot 热重载已死，需重启才生效）。

## 5. 复现

```sh
py -3 E:/Dev/Cache/dsh-scratch/t130-test.py     # 三条判据一起跑（含基线对比与还原）
cd /c/Users/LANE/.astrbot/data/plugins
py -3 astr-core/tools/gen-shared-copies.py --write; py -3 astr-core/tools/check-shared-copies.py; echo RC=$?
```
