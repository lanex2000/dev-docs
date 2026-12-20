# QQ 打壳 SOP(LSPatch · B类适配)

> 一页可照抄。全部路径/哈希为 2026-10-25 本机实测;旧库只读,产物只落 scratch。
> 注(2026-10-25 22:45,大人令):本件引用的 scratch 产物已清空进回收站;复跑按 §一 从 b59 壳内重抽模块件,§二 命令 22 秒出件,不依赖旧产物。
> 一句话判据:出件 572,036,781 B,内嵌三模块与 loader 哈希全符 b59 ⇒ 打壳链可复现;与 b59 不是逐位同字节(差异＝重写条目的时间戳＋签名块),故 sha16 不同属正常。

## 一、前置件(逐件实测)

| 角色 | 路径 | 字节 | sha256 前16 |
|---|---|---|---|
| JDK | `E:\Dev\Tools\_toolchains\apk-re\jdk21\bin\java.exe` | — | Temurin 21.0.12.1 |
| 打壳器 | `E:\Dev\软件工作\00-旧库\依赖\上游与源码\upstream\lspatch-v1.2-487-release-b5.jar` | 12,181,843 | `d66fbedb66b58cf6` |
| 底包 | `E:\Dev\软件工作\00-旧库\基线\打壳工具链\origin-base-b54-542399539.apk` | 542,399,539 | `5da57b0e9dff4e8c` |
| 模块①QAux | 本次由 b59 壳内抽出→`E:\Dev\Cache\dsh-scratch\qq-repack-20261025\modules\io.github.qauxv-b59-7994dfcd.apk` | 21,533,759 | `7994dfcd1cc84128` |
| 模块②XAD | `E:\Dev\软件工作\00-旧库\基线\打壳工具链\modules\me.teble.xposed.autodaily.apk` | 7,619,562 | `5ad96bed6eebaf90` |
| 模块③TSB | `E:\Dev\软件工作\00-旧库\基线\打壳工具链\modules\com.fankes.tsbattery.apk` | 4,009,525 | `960ab69ff1a821de` |
| keystore | `E:\Dev\软件工作\00-旧库\基线\签名\lspatch-builtin-keystore.bin`(库口令 123456 / 别名 key0 / 别名口令 123456) | 2,195 | — |

**jar 版本怎么定的**:b59 壳内 `assets/lspatch/loader.dex` 的 sha16＝`e54dcdd6cfabb935`,与 b5 jar 内同名件逐一相同;其余版本各不同(原版 `16f544f449bb75e3`｜b1 `bed834b8516b7744`｜b2 `53a4e89c77c16e8d`｜b3 `fc945fc2d3c126ca`｜b4 `5e630a9c9ef6949f`)⇒ b55–b59 用 **b5**。

## 二、命令(照抄;开关形式来源＝`开发工具\脚本\module-b-repack.ps1` 第 19 行)

~~~bash
JAVA='/e/Dev/Tools/_toolchains/apk-re/jdk21/bin/java.exe'
JAR='/e/Dev/软件工作/00-旧库/依赖/上游与源码/upstream/lspatch-v1.2-487-release-b5.jar'
BASE='/e/Dev/软件工作/00-旧库/基线/打壳工具链/origin-base-b54-542399539.apk'
QA='/e/Dev/Cache/dsh-scratch/qq-repack-20261025/modules/io.github.qauxv-b59-7994dfcd.apk'
MODS='/e/Dev/软件工作/00-旧库/基线/打壳工具链/modules'
KS='/e/Dev/软件工作/00-旧库/基线/签名/lspatch-builtin-keystore.bin'
OUT='/e/Dev/Cache/dsh-scratch/qq-repack-20261025/out'

"$JAVA" -jar "$JAR" "$BASE" \
  -m "$QA" -m "$MODS/me.teble.xposed.autodaily.apk" -m "$MODS/com.fankes.tsbattery.apk" \
  -l 2 -k "$KS" 123456 key0 123456 --version-code 15900 -o "$OUT" --force
~~~

参数含义:

| 参数 | 含义 | 本案取值理由 |
|---|---|---|
| 位置参数 | 待打壳底包 | `origin-base-b54-542399539.apk`,与 b54/b55 同基底 |
| `-m` | 内嵌模块,可重复 | 顺序＝qauxv→xad→tsbattery,与 lspatch.log L988–L990 一致 |
| `-l 2` | 签名绕过级别(0 关/1 pm/2 pm+openat/3 ＋svc 改 native) | 2,与在役链一致;3 会改 native 代码 |
| `-k` | 自定义签名,后接 4 参:路径 库口令 别名 别名口令 | builtin keystore,顺序不能换 |
| `--version-code 15900` | 覆写 versionCode | QQ 9.3.55 对应 vc;日志 L5 有据 |
| `-o` / `--force` | 输出目录 / 覆盖同名 | 只写 scratch,不碰旧库 |

输出名固定为「底包名＋`-487-lspatched.apk`」,本次＝`origin-base-b54-542399539-487-lspatched.apk`;要别的名字只能事后改名(旧脚本就是这么做的)。

## 三、实测结果(2026-10-25 22:15,本机)

| 项 | 值 |
|---|---|
| 耗时 | **30 秒**(整个脚本,含启动/写盘) |
| 产物 | `E:\Dev\Cache\dsh-scratch\qq-repack-20261025\out\origin-base-b54-542399539-487-lspatched.apk` |
| 字节 | **572,036,781**(与 b59 相同) |
| sha16 | `a184a5bb24a7cbf3`(b59＝`0e107ebe5614b562`,**不同**) |
| 内嵌 QAux | `7994dfcd1cc84128` ＝ b59 ✔ |
| 内嵌 XAD / TSB | `5ad96bed6eebaf90` / `960ab69ff1a821de` ＝ b59 ✔ |
| 内嵌 loader | `e54dcdd6cfabb935` ＝ b5 jar ✔ |
| 条目对账 | 39,354 条,name/长度/压缩方式/CRC-32 **逐条全同**;仅 12 条被重写(AndroidManifest.xml、classes.dex、assets/lspatch 下 config.json/loader.dex/origin.apk/三个模块/4 个 so)日期改为打壳时刻 ⇒ **载荷一致,差异＝时间戳＋随之重算的签名块**,非逐位复现 |

两次独立跑,整包 sha16 各不相同:第一次 `a184a5bb24a7cbf3`,第二次**照抄本件第二节命令块原件**(仅把 `OUT` 指向 `out2/`)得 `f89fcfeadda8b36f`;字节、内嵌三模块、loader、39,354 条 CRC 全部一致 ⇒ 差异只在时间戳,再次坐实「整包 sha16 不能当判据」。

## 四、命令行/参数来源(旧库只读,只引不改)

`QQ\工作\产物\B类适配\lspatch.log`(57,647 B,mtime 2026-10-06 17:01:21＝b59 出件后 1 秒,即 b59 那次运行的 stdout):

- **L1**:`Processing <底包> -> <输出>`
- **L3**:`Register apk signer with custom keystore...` ⇒ 用自定义 keystore
- **L5**:`Override versionCode: 15900`
- **L983–L986**:`Adding config... / Adding metaloader dex... / Adding loader dex... / Adding native lib...`
- **L987–L990**:`Embedding modules...` ＋ `io.github.qauxv` / `me.teble.xposed.autodaily` / `com.fankes.tsbattery`
- **L992**:`Done. Output APK: …`

两点如实记:①该日志是重定向的 stdout,**不记录 jar 版本与命令行开关** ⇒ jar 版本靠 loader 哈希反判(见一),开关原文取自 `module-b-repack.ps1` L19;②日志里的中文路径已是乱码(写入时编码错),参数行仍可读,不影响判读。

## 五、已知坑

1. **java 路径已迁**:旧文档与 `upstream\lspatch.cmd` 写的是 `E:\Dev\Tools\apk-re\jdk21`,现盘实际在 `E:\Dev\Tools\_toolchains\apk-re\jdk21`;照旧路径直接 No such file,别用那个 .cmd。
2. `-k` 后必须紧跟 4 个参数,少一个会被当成底包路径解析而报错。
3. 输出名不能指定,固定「底包名-487-lspatched.apk」;脚本靠读日志 `Output APK:` 行再改名。
4. 空间:底包 542 MB＋产物 572 MB,另加抽模块 21 MB;本次 scratch 合计 **574 MB**,留 1.2 GB 以上稳妥。
5. `-m` 顺序固定,别换 —— 换顺序会改 zip 布局,失去「一次一变量」。
6. 工具链 `modules\io.github.qauxv.apk`(12,645,867 B / `68434136b2a9011b`)是**旧件**,不是 b55–b59 用的自建模块;当前盘上唯一在档的 b59 版只能从 b59 壳内抽出。
7. 未验项:签名与在役同 keystore,理论上可 `install -r` 覆盖旧壳,但**设备离线(2026-10-25 `adb devices` 空),本 SOP 不含任何设备侧结论**。

## 六、复跑判据(不认 sha16,认载荷)

~~~bash
OUT='/e/Dev/Cache/dsh-scratch/qq-repack-20261025/out/origin-base-b54-542399539-487-lspatched.apk'
stat -c %s "$OUT"                                                                            # 572036781
unzip -p "$OUT" assets/lspatch/modules/io.github.qauxv.apk | sha256sum | cut -c1-16          # 7994dfcd1cc84128
unzip -p "$OUT" assets/lspatch/loader.dex | sha256sum | cut -c1-16                           # e54dcdd6cfabb935
unzip -v "$OUT" | tail -n +4 | awk 'NF>=8 {print $8"\t"$1"\t"$2"\t"$7}' | sort               # 与 b59 同表逐条比,应零差异
~~~

**不要**用整包 sha16 当判据:每次重打包都写入当时时间戳,sha16 必然变。

## 七、产物与边界

- scratch 目录:`E:\Dev\Cache\dsh-scratch\qq-repack-20261025\`(`out/` 产物、`modules/` 抽出的 QAux、`lspatch-repro.log` 本次 stdout、`repro.entries.tsv`/`b59.entries.tsv` 对账表)
- **不入库**:scratch 区内任何文件都不进 `软件工作` 仓;本 SOP 是唯一入库件。第二次照抄验证的 `out2/` 已清理(572 MB,不占盘)。
- 旧库全程只读:未覆盖、未移动任何 apk;b53–b59 原样未动。
