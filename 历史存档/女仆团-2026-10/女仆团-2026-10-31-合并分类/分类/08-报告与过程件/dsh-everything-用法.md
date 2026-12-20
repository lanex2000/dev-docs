# dsh_find · 用法（给姊妹们）

> 插件 `E:\Dev\DSH-Plugins\dsh-everything`（0.1.0，只读）。工具名 **`dsh_find`**。
> 一句话：Everything 索引里查文件，几十毫秒一次；**别再用 glob 一层层 walk**，尤其盘大、目录深的场合。

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `query` | string | 搜索词，支持 Everything 语法：`ext:py`、空格＝与、`|`＝或、`!`＝非、`path:`、`size:>10mb` |
| `path` | string | 限定目录，例如 `E:/Dev/DSH-Plugins`；留空＝全盘（反斜杠也行，内部会转正斜杠） |
| `max` | number | 返回条数，默认 20，上限 200 |
| `mode` | string | `name`（默认，按名字）／`path`（匹配全路径）／`regex`（正则） |
| `dirs` | string／bool | `no`（默认，只要文件）／`only`（只要文件夹）／`both`（都要）；也可直接传 `true`＝只要目录、`false`＝只要文件（23:2x 才修好，之前传 `true` 会落进「排除目录」分支全回文件） |
| `sort` | string | `path`（默认）／`date`（按修改时间）／`size`（按大小） |
| `desc` | boolean | `sort` 是 date／size 时倒序 |

返回：`ok`／`count`／`lines`（每行「路径 (大小 · 修改时间)」）／`note`（`es=` 路径或失败原因）。

## 常用四句

```
找某类文件：        query="ext:md" path="E:/Dev/DSH-Plugins" max=30
看某目录里有什么：  query="*" path="C:/Users/LANE/Desktop/文档合订-20261029/原件/01-大更新" sort="date" desc=true
按正则找：          query="^scan-.*\\.jsonl$" mode="regex" path="E:/Dev"
看文件夹：          query="node_modules" dirs="only" max=10
```

## 四条注意

1. **只在 Everything 已索引的盘有效**；查不到就回 0 条，别换个词反复试（真没有就是没有）。
2. 只读：不删、不改、不打开、不起 GUI。查询失败只回错误。
3. es.exe 输出是「JSON 骨架 ASCII ＋ 文件名 GBK」——插件里已做过 BOM/UTF-8/GBK 三级兜底；**2026-10-28 23:10 前的老代码会出中文乱码**（`40-�������`），现已修（`bb80234`），但**要重启宿主才生效**。
4. 关掉：config `enabled:false` 或环境变量 `DSH_EVERYTHING_DISABLED=1`；es 路径可用 config `esPath` 或 `DSH_EVERYTHING_ES` 指定。

## 给女仆长自己的规矩

派活时**必须**把这三样写进任务书：可用的工具清单（含 `dsh_find`）、已知坑、现成判据。本轮就是漏了这条，三格都在用 glob 逐层翻。
