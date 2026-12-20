# QQ操作手册 · 打壳 / 模块 / 文档维护 · 2026-10-25

> 本件是四份件的合集:打壳SOP、模块功能面、模块瘦身、整理方案。**命令块一字未改**(仅`模块功能面` §八的单反引号围栏修为三反引号,命令正文未动),表格全量保留。
> 四份源件仍在盘、**未合并未删除**;源件章节 → 新件章节的逐条对照见归档件 §六。
> 口径:旧库 `E:\Dev\软件工作\00-旧库` 只读;正文只留操作手册(§〇、§一、§二、§五、§七);**过程记录与实测读数(§三/§四/§六/§八/§九)在 `90-归档/QQ/QQ-操作-实测记录-20261026.md`**;设备现况以 `README §八` 为准;未 commit。

## 章节目录(一句话)

| 节 | 内容 | 一句话 |
|---|---|---|
| §〇 | 怎么用 | 四条读法:打壳看 §1.2+§1.1;认模块看 §2;瘦身看归档 §3;查模块报错看归档 §9 |
| §一 | 打壳 SOP | 前置件逐件实测＋22 秒出件命令＋复跑判据(只认载荷不认 sha16) |
| §二 | 模块结构(基准面) | 模块是谁:dex/类/方法、Manifest、233 开关、钩子目标类、版本适配面 |
| §三 | 模块瘦身 | **已归档**:可删项清单与 manager 路线(实验报告) |
| §四 | 文档整理执行记录 | **已归档**:2026-10-25 的 18→12 合并过程 |
| §五 | 对照与速查 | 命令块索引、关键件字节/哈希、阈值判据、收工五检 |
| §六 | 源件对照表 | **已归档**:四份源件→新件的逐条章节对照 |
| §七 | 本件口径声明 | 本件能说什么、不能说什么 |
| 归档 | 实测记录(§三/§四/§六/§八/§九) | 过程记录与设备侧读数,见 `90-归档/QQ/QQ-操作-实测记录-20261026.md` |

## 〇、怎么用(四条路线)

| 我要… | 读哪节 | 前置 | 需设备 |
|---|---|---|---|
| 从底包打出一个可装机壳 | §1.2命令 ＋ §1.1前置件 | JDK21、lspatch b5、keystore、底包、三模块 | 出件否;装机与五门要 |
| 改模块前先认清它是谁 | §2.1–§2.9 | 无(读盘上件) | 否 |
| 给模块瘦身 / 换 manager 模式 | 归档 §3.1–§3.8 | 卷 1.2 GB、scratch 目录 | 试打否;生效面要 |
| 看文档整合到哪一步 | 归档 §4.1 ＋ §4.7 | 无 | 否 |
| 查模块报错与这轮修了什么 | 归档 §9 | 无 | 否 |

## 一、打壳 SOP(从件到壳)

> 源件:`打壳SOP.md`(照搬;件头口径原文见下)
> 源件标题:「QQ 打壳 SOP(LSPatch · B类适配)」

> 一页可照抄。全部路径/哈希为 2026-10-25 本机实测;旧库只读,产物只落 scratch。
> 注(2026-10-25 22:45,大人令):本件引用的 scratch 产物已清空进回收站;复跑按 §一 从 b59 壳内重抽模块件,§二 命令 22 秒出件,不依赖旧产物。
> 一句话判据:出件 572,036,781 B,内嵌三模块与 loader 哈希全符 b59 ⇒ 打壳链可复现;与 b59 不是逐位同字节(差异＝重写条目的时间戳＋签名块),故 sha16 不同属正常。

### 1.1 前置件(逐件实测)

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

### 1.2 命令(照抄;开关形式来源＝`开发工具\脚本\module-b-repack.ps1` 第 19 行)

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

### 1.3 实测结果(2026-10-25 22:15,本机)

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

### 1.4 命令行/参数来源(旧库只读,只引不改)

`QQ\工作\产物\B类适配\lspatch.log`(57,647 B,mtime 2026-10-06 17:01:21＝b59 出件后 1 秒,即 b59 那次运行的 stdout):

- **L1**:`Processing <底包> -> <输出>`
- **L3**:`Register apk signer with custom keystore...` ⇒ 用自定义 keystore
- **L5**:`Override versionCode: 15900`
- **L983–L986**:`Adding config... / Adding metaloader dex... / Adding loader dex... / Adding native lib...`
- **L987–L990**:`Embedding modules...` ＋ `io.github.qauxv` / `me.teble.xposed.autodaily` / `com.fankes.tsbattery`
- **L992**:`Done. Output APK: …`

两点如实记:①该日志是重定向的 stdout,**不记录 jar 版本与命令行开关** ⇒ jar 版本靠 loader 哈希反判(见一),开关原文取自 `module-b-repack.ps1` L19;②日志里的中文路径已是乱码(写入时编码错),参数行仍可读,不影响判读。

### 1.5 已知坑

1. **java 路径已迁**:旧文档与 `upstream\lspatch.cmd` 写的是 `E:\Dev\Tools\apk-re\jdk21`,现盘实际在 `E:\Dev\Tools\_toolchains\apk-re\jdk21`;照旧路径直接 No such file,别用那个 .cmd。
2. `-k` 后必须紧跟 4 个参数,少一个会被当成底包路径解析而报错。
3. 输出名不能指定,固定「底包名-487-lspatched.apk」;脚本靠读日志 `Output APK:` 行再改名。
4. 空间:底包 542 MB＋产物 572 MB,另加抽模块 21 MB;本次 scratch 合计 **574 MB**,留 1.2 GB 以上稳妥。
5. `-m` 顺序固定,别换 —— 换顺序会改 zip 布局,失去「一次一变量」。
6. 工具链 `modules\io.github.qauxv.apk`(12,645,867 B / `68434136b2a9011b`)是**旧件**,不是 b55–b59 用的自建模块;当前盘上唯一在档的 b59 版只能从 b59 壳内抽出。
7. 未验项:签名与在役同 keystore,理论上可 `install -r` 覆盖旧壳,但**设备离线(2026-10-25 `adb devices` 空),本 SOP 不含任何设备侧结论**。

### 1.6 复跑判据(不认 sha16,认载荷)

~~~bash
OUT='/e/Dev/Cache/dsh-scratch/qq-repack-20261025/out/origin-base-b54-542399539-487-lspatched.apk'
stat -c %s "$OUT"                                                                            # 572036781
unzip -p "$OUT" assets/lspatch/modules/io.github.qauxv.apk | sha256sum | cut -c1-16          # 7994dfcd1cc84128
unzip -p "$OUT" assets/lspatch/loader.dex | sha256sum | cut -c1-16                           # e54dcdd6cfabb935
unzip -v "$OUT" | tail -n +4 | awk 'NF>=8 {print $8"\t"$1"\t"$2"\t"$7}' | sort               # 与 b59 同表逐条比,应零差异
~~~

**不要**用整包 sha16 当判据:每次重打包都写入当时时间戳,sha16 必然变。

### 1.7 产物与边界

- scratch 目录:`E:\Dev\Cache\dsh-scratch\qq-repack-20261025\`(`out/` 产物、`modules/` 抽出的 QAux、`lspatch-repro.log` 本次 stdout、`repro.entries.tsv`/`b59.entries.tsv` 对账表)
- **不入库**:scratch 区内任何文件都不进 `软件工作` 仓;本 SOP 是唯一入库件。第二次照抄验证的 `out2/` 已清理(572 MB,不占盘)。
- 旧库全程只读:未覆盖、未移动任何 apk;b53–b59 原样未动。


## 二、模块结构(基准面)

> 源件:`模块功能面-20261025.md`(照搬;件头口径原文见下)
> 源件标题:「QAux 模块功能面 · 内嵌件实测(2026-10-25)」

> **整合标注(2026-10-25)**：M4：与 [模块瘦身-20261025.md](../../90-归档/QQ/模块瘦身-20261025.md) 同族（模块现状 vs 模块可删）。并入总表看 §三模块侧。
> 口径:只读盘上件。设备离线(`adb devices` 空)⇒ 本文不含任何设备侧结论;开关实际生效面、模块自报版本一律未验。
> 对象:b59 壳内 `assets/lspatch/modules/io.github.qauxv.apk`(自建 QAuxiliary,21,533,759 B,sha16 `7994dfcd1cc84128`)。
> 工具:build-tools/36.0.0 的 `dexdump.exe`、`aapt2.exe`;DEX 深读用自写 Python(脚本与中间产物在 `E:\Dev\Cache\dsh-scratch\mod-20261025\`,不入库)。
> 数字均可按 §八 复跑。所有「实测」行都有出处;查不到的写「未定位」。

### 2.1 件与来源

| 项 | 读数 | 出处 |
|---|---|---|
| 源壳 | `E:\Dev\软件工作\00-旧库\QQ\工作\产物\B类适配\qauxB-487-lspatched-b59-msfix2.apk` | README §二 |
| 源壳字节 | 572,036,781 B | `ls -l` |
| 源壳 sha16 | `0e107ebe5614b562` | README §二 + 本次 `sha256sum` 复算一致 |
| 壳内模块路径 | `assets/lspatch/modules/io.github.qauxv.apk` | `unzip -l` |
| 模块字节 | 21,533,759 B | 流式解压实测 |
| 模块 sha16 | `7994dfcd1cc84128` | `unzip -p … \| sha256sum` 与 README §二 一致 |
| 解压落点 | `E:\Dev\Cache\dsh-scratch\mod-20261025\`(临时件) | — |
| apk 条目 | 1,261 个,未压缩合计 41,001,011 B | `unzip -l` |

壳内另两模块本轮未动:`com.fankes.tsbattery.apk` 4,009,525 B、`me.teble.xposed.autodaily.apk` 7,619,562 B。

### 2.2 dex / 类 / 方法(`dexdump -f` 实测)

| 指标 | 读数 | 口径 |
|---|---|---|
| dex 文件数 | **34** | `classes.dex` + `classes2–34.dex` |
| dex 总字节 | **31,970,420** | 34 个头字段 `file_size` 逐件相加 |
| string_ids | 232,711 | `dexdump -f` 头字段逐件相加;去重后 **182,218** 条 |
| type_ids | 33,829 | 同上;去重后 24,753 |
| method_ids | **195,964** | 方法引用条目(含外部类)逐件相加 |
| class_defs | **22,140** | 逐件相加 = 去重后 22,140,**跨 dex 无重复类** |
| 定义方法 | **158,294** | `class_data` 内 encoded_method 实测(direct+virtual) |
| 定义字段 | 78,024 | 同上 |
| 最大 dex | `classes.dex` 11,891,740 B / 7,274 类 / 64,750 method_ids / 81,191 strings | `dexdump -f` |
| 次大 | `classes33.dex` 9,440,472 B / 5,835 类 / 65,068 method_ids;`classes34.dex` 3,711,588 B / 3,799 类 / 24,908 method_ids | 同上 |

类分布(前三段包名,top 10):`com/google/common` 2,240｜`com/google/android` 1,459｜`io/github/qauxv` 1,124｜`org/jf/dexlib2` 939｜`net/bytebuddy/implementation` 742｜`com/google/protobuf` 738｜`com/bumptech/glide` 662｜`com/android/dx` 554｜`cc/ioctl/hook` 521｜`net/bytebuddy/asm` 508。

——**结构判读**:核心代码 `io/github/qauxv` 1,124 类,社区作者包另有 `cc/ioctl/hook` 521、`me/hd/hook` 257、`cc/hicore/hook` 147、`xyz/nextalone/hook` 145 等;余下大头是 androidx 4,178、bytebuddy 3,061、guava 2,240、com/google/android(material 等) 1,459、dexlib2 939、protobuf 738、glide 662、dexkit 452 等依赖 ⇒ 21.5MB 里过半体积不是功能代码。

### 2.3 Manifest 与模块元数据(`aapt2 dump badging / xmltree`)

| 项 | 值 |
|---|---|
| 包名 | `io.github.qauxv` |
| versionName / versionCode | `1.6.1.standalone` / `1` |
| minSdk / targetSdk / compileSdk | 24 / 36 / 37 |
| application 类 | `io.github.qauxv.util.hookstatus.ModuleAppImpl`(debuggable=true) |
| 应用名 | `QAuxiliary` |
| Xposed 元数据 | `xposedmodule=true`;`xposedminversion=51`;`xposedscope=@array/xposedscope` |
| xposedscope 实值 | `com.tencent.mobileqq`、`com.tencent.tim`、`com.tencent.qqlite`、`com.tencent.minihd.qq`(4 个) |
| xposeddescription | 「QQ辅助性功能增强 免费软件 请勿盗卖或用于非法用途 by cinit@github」 |
| Xposed 入口类 | `assets/xposed_init` → `io.github.qauxv.loader.sbl.xp51.Xp51HookEntry`(legacy API 51 加载器;类在 dex 内可核) |
| libxposed 服务端 | `<provider io.github.libxposed.service.XposedProvider>`,authority `io.github.qauxv.XposedService`,exported=true;dex 内 `io/github/libxposed/*` 共 40 类 |
| 设置入口 | `ConfigV2Activity`(category `de.robv.android.xposed.category.MODULE_SETTINGS`)＋ `ConfigV2ActivityAlias`(LAUNCHER) |
| 权限 | 仅 `INTERNET`、`ACCESS_NETWORK_STATE` |
| queries | `com.tencent.mobileqq`、`mobileqqi`、`tim`、`qqlite`、`minihd.qq`、`me.weishu.exp`、`de.robv.android.xposed.installer`、`org.lsposed.manager`、`com.android.shell` |
| native | `lib/arm64-v8a/libqauxv-core0.so` 4,029,112 B、`lib/armeabi-v7a/libqauxv-core0.so` 2,802,524 B;`assets/native_init` 另写 `libqauxv-core1.so` ⇒ **core1 不在包内**(存疑,见 §七) |

入口判读:该件同时挂 legacy Xposed(API 51,`xp51` 包)与 libxposed 服务(provider)两条链;LSPatch 打壳走哪条取决于打壳链,本轮未验。

### 2.4 功能开关面

#### 2.4.1 计数(类继承实测,不是估)

| 类别 | 数量 | 判据 |
|---|---|---|
| 开关 | **233** | `CommonSwitchFunctionHook` 的全部子类(顶层,无抽象,无 `$` 内部类) |
| 配置项 | **32** | `CommonConfigFunctionHook` 子类(含 1 个抽象基类 `MultiItemDelayableHook`) |
| 点击项 | **3** | `CommonClickableStaticFunctionItem` 子类 |
| 合计 | **268** | 其中 **264 项取到标题**;4 项未取到(1 抽象基类 + 3 点击项) |

> 标题来源:该件 `res` 里**没有**开关标题——全包 string 资源 266 条,模块自用约 67 条(设置页标题、热更新文案、动作按钮等),**无一条是功能开关的标题/summary**。
> 实际标题硬编码在代码里:开关取 `getName()` 返回值,配置项取 `<clinit>` 首个中文常量。逐类抽出,可回查 §八 的 `switch-inventory.tsv`。

#### 2.4.2 作者包分布(233 开关,32 个包)

| 包 | 开关数 | 包 | 开关数 |
|---|---|---|---|
| `cc/ioctl/hook` | 65 | `com/alphi/qhmk` | 6 |
| `me/hd/hook` | 49 | `cc/microblock/hook` | 5 |
| `xyz/nextalone/hook` | 19 | `io/github/nakixii` | 5 |
| `com/xiaoniu/hook` | 17 | `top/linl/hook` | 3 |
| `me/ketal/hook` | 11 | `io/github/relimus` | 3 |
| `cc/hicore/hook` | 10 | 其余 21 包 | 各 1–2 |
| `io/github/duzhaokun123` | 7 | | |
| `io/github/moonleeeaf` | 7 | | |

——**判读**:这不是上游原版布局,而是把 20+ 个社区作者包(me.hd、xyz.nextalone、com.xiaoniu、me.ketal、nakixii、linl、awoo 等)合进同一个件的合众构建;功能面规模(233 开关)对得上「在役模块功能多」的观感。

#### 2.4.3 前 40 个(按类名序:标题｜类别｜类)

| # | 标题 | 类别 | 类 |
|---|---|---|---|
| 1 | 环境检测包(trpc.o3.*)拦截 | 开关 | `awoo/linwenxuan04/hook/ChannelProxyHook` |
| 2 | 禁止弹射表情 | 开关 | `cc/hicore/hook/DisablePopOutEmoticon` |
| 3 | 忽略部分通话状态 | 开关 | `cc/hicore/hook/IgnorePhoneCallState` |
| 4 | 回复带图 | 开关 | `cc/hicore/hook/ReplyMsgWithImg` |
| 5 | 被禁言剩余时间精确到秒 | 开关 | `cc/hicore/hook/ShowAccurateGaggedTime` |
| 6 | 显示隐藏表情 | 开关 | `cc/hicore/hook/ShowHideEmo` |
| 7 | 群成员退群添加灰字提示 | 开关 | `cc/hicore/hook/TroopMemberLeaveGreyTip` |
| 8 | 允许各种消息左滑回复 | 开关 | `cc/hicore/hook/UnlockLeftSlipLimit` |
| 9 | 允许群名带表情 | 开关 | `cc/hicore/hook/UnlockTroopNameLimit` |
| 10 | 允许上传透明头像和表情 | 开关 | `cc/hicore/hook/UploadTransparentAvatar` |
| 11 | 表情面板 | 开关 | `cc/hicore/hook/stickerPanel/Hooker/StickerPanelEntryHooker` |
| 12 | 拍了拍 | 开关 | `cc/ioctl/hook/bak/RemovePokeGrayTips` |
| 13 | 拦截异常体积图片加载 | 开关 | `cc/ioctl/hook/chat/BlockFluxThief` |
| 14 | 自定义聊天页面时间格式 | 配置项 | `cc/ioctl/hook/chat/CustomMsgTimeFormat` |
| 15 | 强制使用默认消息气泡 | 开关 | `cc/ioctl/hook/chat/DefaultBubbleHook` |
| 16 | 强制使用默认字体 | 开关 | `cc/ioctl/hook/chat/DefaultFont` |
| 17 | 屏蔽掉落小表情 | 开关 | `cc/ioctl/hook/chat/DisableDropSticker` |
| 18 | 屏蔽所有进场特效 | 开关 | `cc/ioctl/hook/chat/DisableEnterEffect` |
| 19 | 禁用轻互动 | 开关 | `cc/ioctl/hook/chat/DisableLightInteraction` |
| 20 | 屏蔽戳一戳动画 | 开关 | `cc/ioctl/hook/chat/DisablePokeEffect` |
| 21 | 屏蔽抖动窗口 | 开关 | `cc/ioctl/hook/chat/DisableShakeWindow` |
| 22 | 以图片方式打开表情 | 开关 | `cc/ioctl/hook/chat/EmoPicHook` |
| 23 | 非会员贴表情 | 开关 | `cc/ioctl/hook/chat/FakeVipHook` |
| 24 | 收藏更多表情 | 开关 | `cc/ioctl/hook/chat/FavMoreEmo` |
| 25 | 显示设置禁言的管理 | 开关 | `cc/ioctl/hook/chat/GagInfoDisclosure` |
| 26 | 聊天界面查看图片使用透明背景 | 开关 | `cc/ioctl/hook/chat/GalleryBgHook` |
| 27 | 隐藏送礼动画 | 开关 | `cc/ioctl/hook/chat/HideGiftAnim` |
| 28 | 简洁模式圆头像 | 开关 | `cc/ioctl/hook/chat/RoundAvatarHook` |
| 29 | 禁用$打开送礼界面 | 开关 | `cc/ioctl/hook/chat/SendGiftHook` |
| 30 | 昵称/群名片打码 | 开关 | `cc/ioctl/hook/entertainment/AutoMosaicName` |
| 31 | 去除戳一戳时间限制 | 开关 | `cc/ioctl/hook/entertainment/PokeNoCoolDown` |
| 32 | 自己的消息居左显示 | 开关 | `cc/ioctl/hook/entertainment/ShowSelfMsgByLeft` |
| 33 | 下载文件重定向 | 配置项 | `cc/ioctl/hook/experimental/FileRecvRedirect` |
| 34 | 强制平板模式 | 开关 | `cc/ioctl/hook/experimental/ForcePadMode` |
| 35 | 强制手机模式 | 开关 | `cc/ioctl/hook/experimental/ForcePhoneMode` |
| 36 | 跳过扫码风险登录五秒确认 | 开关 | `cc/ioctl/hook/experimental/QrLoginAuthSecCheckMitigation` |
| 37 | 重命名 APK | 配置项 | `cc/ioctl/hook/file/BaseApk` |
| 38 | 显示加好友来源参数 | 开关 | `cc/ioctl/hook/friend/ArbitraryFrdSourceId` |
| 39 | 查找共同群 | 开关 | `cc/ioctl/hook/friend/CheckCommonGroupMenu` |
| 40 | 频道复制卡片消息 | 开关 | `cc/ioctl/hook/guild/GuildCopyCardMsg` |

> 与旧账的关系:README §三 #9 记「QQ-04-b 开关模块自判不支持 9.3.55(15900)」。本轮只能证明**版本枚举覆盖到 9.3.55 且该开关(显示具体消息数量)在件内存在**;能否在 9.3.55 上真正打开,须设备窗口,未验。

### 2.5 钩子目标(QQ 类)

#### 2.5.1 方法口径

两种都做、分别报,避免把「引用次数」说成「命中次数」:

- **A. 代码常量引用**:扫全部 158,294 个定义方法的 `const-string` 指令,取 `com.tencent.*` 类字面量,一个指令计 1 次。这是最接近「钩子点」的读数(QAux 用 `findClass("…")` 字符串定位类)。
- **B. 字符串表扫描**(卡上口径):逐 dex 读 string_ids,同一字符串在不同 dex 各计 1 次。

#### 2.5.2 总账

| 读数 | A 代码常量 | B 字符串表 |
|---|---|---|
| `com.tencent.*` 类名(去重) | **614** | 626(token) |
| 总引用次数 | — | 811(跨 34 dex) |
| 其中整串即类名的次数 | — | 618 |
| 出现在其他串里的次数 | — | 193 |
| 类型描述符 `Lcom/tencent/…;` | — | 146 |

包域分布(去重类数,A 口径):`com.tencent.mobileqq` **370**｜`com.tencent.qqnt` 60｜`com.tencent.widget` 12｜`com.tencent.biz` 9｜`com.tencent.common` 8｜`com.tencent.imcore` 5｜`com.tencent.qphone` 4｜`com.tencent.aio` 4｜`com.tencent.tim` 3｜`com.tencent.richframework` 3。其余(qzone、vas、troopguild、structmsg 等)各 1–2。

#### 2.5.3 钩子目标 top 30(A 口径:代码常量引用)

| # | QQ 类 | 引用次数 | 整串字面量 | 嵌入他串 | 引用它的模块类数 |
|---|---|---|---|---|---|
| 1 | `com.tencent.mobileqq.aio.msg.AIOMsgItem` | 18 | 18 | 0 | 13 |
| 2 | `com.tencent.qqnt.kernel.nativeinterface.Contact` | 13 | 13 | 0 | 4 |
| 3 | `com.tencent.qqnt.kernelpublic.nativeinterface.Contact` | 13 | 13 | 0 | 4 |
| 4 | `com.tencent.mobileqq.app.QQAppInterface` | 12 | 12 | 0 | 4 |
| 5 | `com.tencent.qqnt.kernel.nativeinterface.MsgRecord` | 12 | 0 | 12 | 9 |
| 6 | `com.tencent.mobileqq.data.MessageRecord` | 10 | 9 | 1 | 8 |
| 7 | `com.tencent.mobileqq.activity.aio.SessionInfo` | 9 | 9 | 0 | 3 |
| 8 | `com.tencent.mobileqq.activity.QQBrowserDelegationActivity` | 8 | 8 | 0 | 7 |
| 9 | `com.tencent.mobileqq.activity.ChatActivityFacade` | 8 | 8 | 0 | 3 |
| 10 | `com.tencent.qqnt.kernel.nativeinterface.MsgElement` | 7 | 1 | 6 | 7 |
| 11 | `com.tencent.mobileqq.data.MessageForArkApp` | 7 | 7 | 0 | 7 |
| 12 | `com.tencent.mobileqq.activity.QQSettingMe` | 6 | 6 | 0 | 6 |
| 13 | `com.tencent.mobileqq.data.ChatMessage` | 6 | 6 | 0 | 5 |
| 14 | `com.tencent.mobileqq.activity.QQSettingMeView` | 5 | 5 | 0 | 5 |
| 15 | `com.tencent.qqnt.kernel.nativeinterface.IKernelMsgService$CppProxy` | 5 | 5 | 0 | 4 |
| 16 | `com.tencent.mobileqq.activity.BaseChatPie` | 5 | 5 | 0 | 5 |
| 17 | `com.tencent.mobileqq.service.message.MessageRecordFactory` | 5 | 5 | 0 | 2 |
| 18 | `com.tencent.mobileqq.replymsg.ReplyMsgSender` | 5 | 5 | 0 | 3 |
| 19 | `com.tencent.mobileqq.data.MessageForStructing` | 5 | 5 | 0 | 5 |
| 20 | `com.tencent.mobileqq.QQSettingMeView` | 4 | 4 | 0 | 4 |
| 21 | `com.tencent.mobileqq.data.MessageForText` | 4 | 4 | 0 | 4 |
| 22 | `com.tencent.mobileqq.aio.msglist.holder.component.avatar.AIOAvatarContentComponent` | 4 | 4 | 0 | 3 |
| 23 | `com.tencent.mobileqq.R$id` | 4 | 4 | 0 | 3 |
| 24 | `com.tencent.mobileqq.data.MessageForMixedMsg` | 4 | 4 | 0 | 3 |
| 25 | `com.tencent.mobileqq.data.Friends` | 3 | 3 | 0 | 3 |
| 26 | `com.tencent.qqnt.chats.view.MiniOldStyleHeaderNew` | 3 | 3 | 0 | 1 |
| 27 | `com.tencent.widget.PopupMenuDialog$MenuItem` | 3 | 3 | 0 | 3 |
| 28 | `com.tencent.widget.PopupMenuDialog` | 3 | 3 | 0 | 3 |
| 29 | `com.tencent.widget.PopupMenuDialog$OnClickActionListener` | 3 | 3 | 0 | 3 |
| 30 | `com.tencent.widget.PopupMenuDialog$OnDismissListener` | 3 | 3 | 0 | 3 |

> 表外的纯包名命中不算钩子目标,单列:`com.tencent.mobileqq` 24 次(模块包名判定/scope)、`com.tencent.qqlite` 12、`com.tencent.tim` 11、`com.tencent.minihd.qq` 11、`com.tencent.mobileqqi` 5 ——对应 §三 的 scope 与 queries。

#### 2.5.4 判读

- 钩子面分两代:**NT/AIO 新架构**(AIOMsgItem、AIOAvatarContentComponent、qqnt kernel 的 MsgRecord/MsgElement/Contact)+ **旧 mobileqq 数据层**(MessageRecord、MessageForText/ArkApp/Structing、BaseChatPie、SessionInfo)。
- `QQSettingMe`/`QQSettingMeView`(5–6 次)是设置入口钩子,对应模块设置页埋点。
- 结构化类型引用(类定义/方法引用表)里只有 **52** 个 `com.tencent.*` 类,基本是 MMKV(237 个方法引用)与 qqnt kernel 接口 —— 属编译期 API 依赖,不是钩子;真钩子全部走字符串。
- 命中数只说明「模块代码里点名该类的次数」,不等于运行时一定 hook 成功;9.3.55 上的实际命中仍须设备 logcat(未验)。

### 2.6 版本适配面

| 项 | 读数 |
|---|---|
| 明文 `9.3.55` 命中 | **0**(字符串表 + 代码常量 + string 资源全 0) |
| 明文 `15900` 命中 | **0** |
| `QQVersion` 枚举字段 | **198** 个,`QQ_8_2_0` … **`QQ_9_3_55`**(上限) |
| `TIMVersion` 枚举字段 | 60 个,`TIM_1_0_0` … `TIM_4_0_98`(上限) |
| 版本门槛注解 | `requireMinQQVersion` / `requireMaxQQVersion` 仅见字段名;类级注解里未检出模块自定义注解(R8 裁剪?)⇒ 逐功能版本门槛未定位 |
| 目标版本常量 | 枚举名里带版本码的只有部分 BETA 项(如 `QQ_9_0_30_BETA_15940`);`15900` 不在任何枚举名里 |

**结论**:该件把版本适配写成枚举常量(198 档 QQ + 60 档 TIM),静态上限 `QQ_9_3_55` —— 也就是在役 9.3.55 落在模块版本表内;但「9.3.55/15900」这组数字在件内**没有任何明文**,所以:

- 不能靠串命中判断某个开关支持到哪一版;
- README §三 #9「模块自判不支持 9.3.55」与本读数**不矛盾**(它说的是功能级判定,不是版本表缺失);要坐实得在设备上重开那个开关,未验。

### 2.7 存疑与未定位

| # | 项 | 现状 |
|---|---|---|
| 1 | jadx 反编译 | **未跑**:PATH 与常见安装目录未找到 `java.exe`(`E:\Dev\Tools\_toolchains\apk-re\jadx` 有 1.5.6 全量 jar,缺 JRE)⇒ 方法体/调用链未展开,标题与钩子归属只用 DEX 常量表推 |
| 2 | 4 项未取标题 | 1 个配置基类(`xyz/nextalone/base/MultiItemDelayableHook`,抽象)+ 3 个点击项(`AddAccount` / `OpenProfileCard` / `CheckCommonGroup`,标题可能在 res 或调用方) |
| 3 | `assets/native_init` 声明 2 个 so | 包内只有 `libqauxv-core0.so`(两 ABI);`core1` 不见 ⇒ 疑运行时下载/热更新,未定位 |
| 4 | 开关实际生效面 | 设备离线,未验 |
| 5 | 逐功能版本门槛 | 注解实参未解出,未定位 |
| 6 | 与 README 旧账的件差 | README §四 记的源码出件是 21,326,131 B / `ae0577771c00201e`(b55 首次入壳);b59 内为 21,533,759 B / `7994dfcd1cc84128` ⇒ 至少 2 次重编(b56–b59 的修复后代次),**两件不是同一份**,引用时别串 |

### 2.8 复跑口径

```bash
# 0) 环境
BT='E:/Dev/Tools/_toolchains/android-sdk/build-tools/36.0.0'
PY='/e/Dev/Python/Python314/python.exe'
S='E:/Dev/软件工作/00-旧库/QQ/工作/产物/B类适配/qauxB-487-lspatched-b59-msfix2.apk'
W='E:/Dev/Cache/dsh-scratch/mod-20261025'

# 1) 抽模块 + 核哈希(期望 7994dfcd1cc84128)
mkdir -p "$W"; unzip -p "$S" assets/lspatch/modules/io.github.qauxv.apk > "$W/io.github.qauxv.apk"
sha256sum "$W/io.github.qauxv.apk" | cut -c1-16
mkdir -p "$W/x"; cd "$W/x"; unzip -o -q "$W/io.github.qauxv.apk"

# 2) dex 计数(34 件逐件头字段相加;本文数:31,970,420 B / 22,140 类 / 195,964 method_ids)
for f in $(ls classes*.dex | sort -V); do "$BT/dexdump.exe" -f "$f" 2>/dev/null | sed -n '1,30p'; done

# 3) Manifest 与版本
"$BT/aapt2.exe" dump badging "$W/io.github.qauxv.apk" | head -5          # versionName 1.6.1.standalone
"$BT/aapt2.exe" dump xmltree --file AndroidManifest.xml "$W/io.github.qauxv.apk" | grep -A2 -i 'meta-data'
unzip -p "$W/io.github.qauxv.apk" assets/xposed_init                       # io.github.qauxv.loader.sbl.xp51.Xp51HookEntry

# 4) 深读(脚本在 scratch,幂等)
"$PY" "$W/dexparse.py"    # dex/类/串/QQ 类型引用
"$PY" "$W/dexcode.py"     # 类内 const-string
"$PY" "$W/hier.py"        # 类继承
"$PY" "$W/switches.py"    # 开关/配置/点击项清单 -> switch-inventory.tsv
"$PY" "$W/qqcode.py"      # 全模块 QQ 类字面量引用 -> qq-code-refs.tsv
```

中间产物(均在 `E:\Dev\Cache\dsh-scratch\mod-20261025\report\`):`dex-header.txt`、`strings-all.txt`(182,218 条去重串)、`classes-all.txt`(22,140 类)、`switch-inventory.tsv`(264 项标题)、`qq-code-refs.tsv`(614 个 QQ 类)、`manifest-tree.txt`、`resources.txt`。

### 2.9 一页结论

- 件:21,533,759 B / `7994dfcd1cc84128`,版本 `1.6.1.standalone`,minSdk 24 / targetSdk 36,Xposed 入口 `Xp51HookEntry`,scope 4 个 QQ 包。
- 规模:34 dex、22,140 类、定义方法 158,294、方法引用 195,964。
- 功能面:233 开关 + 32 配置项 + 3 点击项(264 项有标题),来自 32 个作者包 —— 合众构建。
- 钩子面:614 个 `com.tencent.*` 类被点名;最热 AIOMsgItem(18 次/13 个模块类)、qqnt Contact(13×2)、QQAppInterface(12)、MsgRecord(12)。
- 版本:枚举到 `QQ_9_3_55`,无 `9.3.55`/`15900` 明文;逐功能门槛未定位。
- 未验:设备侧一律未验;jadx 因缺 JRE 未跑。


## 三、模块瘦身(可删项与 manager 路线)· 已归档

> 原文(3.1 结论先行 / 3.2 各 ABI so 清单 / 3.3 可删资源实测 / 3.4 manager 模式 / 3.5 验证方式 / 3.6 存疑 / 3.7 复跑口径 / 3.8 一页结论)见 `90-归档/QQ/QQ-操作-实测记录-20261026.md` 同名章;章号保留,旧引用仍可对号。

## 四、文档整理执行记录(18 → 12)· 已归档

> 原文(4.1 执行状态 / 4.2 一页结论 / 4.3 盘点 / 4.4 重复段落 / 4.5 三分类处置 / 4.6 目标结构树 / 4.7 不许动清单 / 4.8 执行顺序 / 4.9 口径声明)见 `90-归档/QQ/QQ-操作-实测记录-20261026.md` 同名章;章号保留,旧引用仍可对号。

## 五、对照与速查

### 5.1命令块索引(6块·全部原样保留)

| # | 新件位置 | 源件位置 | 语言 | 行数 | 用途 | 写盘 | 需设备 |
|---|---|---|---|---:|---|---|---|
| C1 | §1.2 | 打壳SOP §二 | bash | 11 | 打壳主命令(底包＋三模块＋keystore→出件) | 写scratch | 否 |
| C2 | §1.6 | 打壳SOP §六 | bash | 5 | 出件复跑判据(认载荷、不认整包sha16) | 否 | 否 |
| C3 | §2.8 | 模块功能面 §八 | bash | 25 | 抽模块＋dex/Manifest/深读复跑 | 写scratch | 否 |
| C4 | §3.4.3 | 模块瘦身 §4.3 | bash | 8 | manager模式试打(不内嵌模块) | 写scratch | 否 |
| C5 | §3.7 | 模块瘦身 §七 | bash | 28 | 模块so表＋manager出件核对 | 写scratch | 否 |
| C6 | §4.5 | 整理方案 §四 | text | 23 | 目标结构树(示意图,非命令) | 否 | 否 |

> C3说明:源件`模块功能面` §八的围栏是**单反引号**(渲染不成块),本件改为三反引号;块内命令正文**一字未动**(见 §七声明3)。

### 5.2关键件与字节对照

| 件 | 字节 | sha256前16 | 出处 |
|---|---:|---|---|
| **在役壳(2026-10-26 起)** `qq-latest-official-9.3.55-487-lspatched.apk`(官方 9.3.55 底包+三模块) | **418,995,508** | **`c1f7037c8a1b4160`** | §9.3 |
| 前在役壳b59 `qauxB-487-lspatched-b59-msfix2.apk` | 572,036,781 | `0e107ebe5614b562` | §1.1／§1.3 |
| 打壳中间件loader v3.1.1 | 3,666,652 | `e54dcdd6cfabb935` | §1.1 |
| 底包`origin-base-b54-542399539.apk` | 542,399,539 | `5da57b0e9dff4e8c` | §1.1 |
| 模块①QAux(自b59壳内抽出) | 21,533,759 | `7994dfcd1cc84128` | §1.1／§2.1 |
| 模块①QAux(本轮源码重编) | 21,490,426 | `724c98642c5c5132` | §9.3 |
| 模块②XAD `me.teble.xposed.autodaily.apk` | 7,619,562 | `5ad96bed6eebaf90` | §1.1 |
| 模块③TSB `com.fankes.tsbattery.apk` | 4,009,525 | `960ab69ff1a821de` | §1.1 |
| 自建模块出件(源码口径,2026-10-06 首次打通) | 21,326,131 | `ae0577771c00201e` | §2.7 ／ 本表注 |
| 打壳器`lspatch-v1.2-487-release-b5.jar` | 12,181,843 | `d66fbedb66b58cf6` | §1.1 |
| keystore `lspatch-builtin-keystore.bin` | 2,195 | — | §1.1 |

> **注(2026-10-26 核:两 sha 并存,非错账)**:`ae0577771c00201e` 与 `4c7ecaa4c9a6d2b7` **两个都是真的,只是不同批次**。前者＝2026-10-06 自建首次打通件(b55 入壳),原件在旧库 `证据\QAux自建成功-20261006\qauxv-masterDebug-20261006.apk`,本日复算 sha16 **仍为 `ae057777`**、21,326,131 B、条目 1,261;后者＝2026-10-26 P0 首编件,**同源、同字节数**(21,326,131 B),仅构建批次与时戳不同 ⇒ sha 变属正常。现盘 `app-debug.apk` 已随 P5b 重编为 21,490,426 B / `724c98642c5c5132`(条目同为 1,261;未压缩合计 40,999,763→41,002,555 B,差 2,792 B 就是 P5b 那几行改动),故上表该行按「源码口径出件(10-06)」读,不指现盘件。

### 5.3阈值与判据速查

| 项 | 值 | 出处 |
|---|---|---|
| 出件字节 | 572,036,781(与b59同) | §1.3 |
| 整包sha16 | **每次不同**(时间戳＋签名块)⇒ 不作判据 | §1.3／§1.6 |
| 内嵌三模块 | QAux `7994dfcd1cc84128`／XAD `5ad96bed6eebaf90`／TSB `960ab69ff1a821de` | §1.3 |
| 内嵌loader | `e54dcdd6cfabb935`(＝b5 jar) | §1.3 |
| 条目对账 | 39,354条name/长度/压缩方式/CRC全同;仅12条被重写 | §1.3 |
| 模块件身份 | 21,533,759 B／`7994dfcd1cc84128`／`1.6.1.standalone` | §2.1／§2.9 |
| 模块规模 | 34 dex／22,140类／定义方法158,294／方法引用195,964 | §2.9 |
| 模块功能面 | 233开关＋32配置项＋3点击项＝264项有标题,32个作者包 | §2.4.1／§2.9 |
| manager试打 | 48秒／545 MB出件 | §3.4.3／§3.7 |

### 5.4收工检查(5条)

1. 出件字节＋内嵌三模块＋loader四个哈希逐项对 §5.3;任一项不符即重跑 §1.6。
2. **不要**拿整包sha16判同一个壳——时间戳每次都变。
3. scratch清理:打壳574 MB、模块抽取3件、manager试打545 MB,收工前删,别留在仓里。
4. 设备侧一律另派:本手册不含「已装机/已验证」,设备现况看`README §八`。
5. 改壳或改模块后,回`README §二`补代次行,再追加`40-台账`一行(本件不记台账)。

## 六、源件章节 → 新件章节对照表(全量)· 已归档

> 原文(四份源件 → 新件的逐条对照)见 `90-归档/QQ/QQ-操作-实测记录-20261026.md` 同名章;章号保留,旧引用仍可对号。

## 七、本件口径声明

1. 只写本件;四份源件**未合并、未删除、未改一字**(唯一例外:§2.8源件的单反引号围栏修为三反引号,命令正文未动)。
2. 旧库只读;未跑构建、未装机、未commit;未动`40-台账`/`20-产物`。
3. 命令块原样:6块逐块与源件比对通过(逐行全等,校验见收工实测输出)。
4. 表格全量:源件表格行317行(27＋151＋63＋76)全部在件,逐行比对通过。
5. 整理方案的四步状态(P0–P3)见 §4.1:仅P1完成,P2/P3待办。
6. 本件不重复登记台账;要记账回`40-台账`,要状态回`README`。

---

> **历史记录去向**:§三(瘦身实验)、§四(文档整理执行记录)、§六(源件对照表)、§八(落地实测)、§九(模块修复)已整体移入 `90-归档/QQ/QQ-操作-实测记录-20261026.md`;本手册正文只留 §〇、§一、§二、§五、§七。
> **读法**:正文里凡写「§3.x」「§4.x」「§6」「§8.x」「§9.x」的出处指引,都指归档件的同名章(章号未改);凡写「README §X」的指 `10-线/QQ/README.md`。

---

*2026-10-25 · task-29 · 女仆maid-audit · 合集只读 · 未合并/未删件/未提交*
