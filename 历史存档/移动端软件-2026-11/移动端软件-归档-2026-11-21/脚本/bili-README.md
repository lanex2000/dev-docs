# 50-脚本/bili · B站线脚本(自旧库迁入)

> 来源：`E:\Dev\软件工作\00-旧库\工具\脚本\`（**旧库原件不动**，本夹为只读副本）。
> 迁入：2026-10-26 · B-P3 优化落地批（task-45）。共 12 个 ps1，108 KB。
> 纪律：脚本只读不改库；跑之前按下表改工具路径（旧库原版硬编码了已迁走的 `E:\Dev\Tools\android-sdk`）。

## 一、路径漂移（**跑前必改 3 处**）

旧库原件里写死：

```
E:\Dev\Tools\android-sdk\build-tools\36.0.0   → 现位 E:\Dev\Tools\_toolchains\android-sdk\build-tools\36.0.0
E:\Dev\Tools\android-sdk\platform-tools        → 现位 E:\Dev\Tools\_toolchains\android-sdk\platform-tools
E:\Dev\Tools\apk-re\jdk21                       → 现位 E:\Dev\Tools\_toolchains\apk-re\jdk21
```

一键改（只改副本，不动旧库）：

```bash
cd 'E:/Dev/软件工作/50-脚本/bili'
sed -i 's|E:\\Dev\\Tools\\android-sdk|E:\\Dev\\Tools\\_toolchains\\android-sdk|g; s|E:\\Dev\\Tools\\apk-re|E:\\Dev\\Tools\\_toolchains\\apk-re|g' *.ps1
```

> 本批实测：改前 `manifest-exported-audit.ps1` 直接报 "aapt2.exe 不是可识别的命令"；改后 O-2 正常出数（tv 60 / intl 52）。

## 二、件清单（用途 / 输入 / 输出）

| 脚本 | 用途 | 输入 | 输出/判据 |
|---|---|---|---|
| `三包体检.ps1` | O-1 三包 38 项体检 | `-OutDir <夹>` | `三包体检.tsv`；PASS/FAIL 计数 |
| `manifest-exported-audit.ps1` | O-2 导出面审计（A/B/C/D 四型） | `-Apk <件> [-OutCsv]` | A 型数（tv 60 / intl 52 / QQ 壳 26）、C=0 |
| `apk-manifest-exported.ps1` | 同上（旧版，build-tools 35 口径） | `-Apk` | 组件清单 |
| `脚本判雷.ps1` | O-3 脚本判雷（A1–A8 规则） | `-Root <旧库根>` | 命中行；期望 0 |
| `脚本判雷-自检.ps1` | O-3 判雷器自检（正/负对照） | 无 | `SELFTEST: PASS(pass=5 fail=0)` |
| `dry-run-两刀.ps1` | O-5 两刀干跑（只读） | `-Base <底包>` | 方案A/B 条目数与 MiB |
| `验-BILI03改动.ps1` | O-6 BILI-03 改动件复验 | `-Src`(源码树) `-Tsv`(改前锚) | exit 0（5 件哈希逐位一致） |
| `anchor-report.ps1` | O-7 报锚固化 | `-Path <件.md>`（多件逗号分隔） | 件名/字节/mtime/整件锚 + SELF-CHECK |
| `bili-backnav-sweep.ps1` | D-2 返回回归 12 轮 | `-Pkg tv|intl -Rounds 12 [-Adb]` | exit 0；无效返回/超时/致命命中 0 |
| `bili-config-entry-probe.ps1` | D-5 BRX 设置入口 probe | `-Package <pkg> -Entry '哔哩漫游X'` | exit 0（入口在 / 模块页≥5 分组 / 停留宿主） |
| `dex-zero-ref.ps1` | dex 零引用类统计 | `-Apk` | 零引用类数/占比 |
| `anim-perf-diff.ps1` | 动画面帧差对比 | 抽帧目录 | 帧差读数 |

## 三、判据集（文档，不在此夹）

- `E:\Dev\软件工作\00-旧库\工具\回归判据集-三包优化件-20261012.md`（离线 8 门 O-1…O-8／设备 8 门 D-1…D-8）。
- 本批实测结果见 `10-线/B站/B-P3-优化落地-20261026.md`。

## 四、注意

1. `脚本判雷.ps1` 吃 `-Root` 找 `<Root>\开发工具\脚本`；本批跑出「0 个脚本」＝扫描件数为 0（自检仍 PASS），口径待查（见 B-P3 §二 O-3）。
2. `三包体检.ps1` 的「STORED.so 16KB 对齐」项在本会话环境读数为空（`失配 / 共 `），三件全 FAIL ⇒ 属**判据读数缺失**，不是三件真失配，修好前别当结论。
