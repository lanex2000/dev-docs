# QMessages.apk 两方案(只优化软件包 / 补模块)· 2026-10-25

> 性质:本件是 旧版QQ分析-20261025.md 的**补充件**;403/542 那套结论(旧版QQ分析-20261025.md)保持原样不动,本件只针对 QMessages.apk 一件。
> 任务来源:大人 2026-10-25 23:1x 澄清——旧 QQ 对象改为 E:\Dev\软件工作\00-旧库\Waiting\QMessages.apk(321,943,323 B),要两条路(只优化软件包 / 补模块)。
> 口径:字节一律取 zip 中央目录实测(unzip -v / zipfile 的 Length 与 Compressed 两列),收益＝条目的 **Compressed 字节**;件身份用 aapt2 dump badging / dump xmltree,签名用 apksigner;不估算、不造数。设备已通(实测 adb devices:192.168.137.82:42803 device),但本件**未装机**。
> 边界:未改/未删/未移任何原包;产物只落 E:\Dev\Cache\dsh-scratch\qmsg-20261025\;未 commit;旧库只读。
> 时点:2026-10-25 23:10-23:30(北京时间)。

## 〇、五条结论

1. **对象核对全部成立**:QMessages.apk = com.tencent.mobileqq / versionCode 8198 / versionName 9.1.20 / compileSdk 31 / minSdk 23 / targetSdk 31,渠道 YYB(assets/qua.ini 为 V1_AND_SQ_9.1.20_8198_YYB_D,revision 9.1.20.fa404fa6),腾讯原签(CN=QQ),38,750 条条目、解压 738,091,155 B、压缩 317,805,154 B、文件 321,943,323 B;包内**无 assets/lspatch、无 xposed 条目** ⇒ 不是 LSPatch 壳、没有模块。
2. **路A(只优化软件包)可算收益 63,189,352 B(占文件 19.63%)**:大 so/资产 62,174,237＋残留小件 7,242(不动资源表)＋密度裁剪 239,630＋同 CRC 去重 768,243(两者要改 resources.arsc)。按记录口径相减推算产物 **258,753,971 B**。
3. **路B(补模块)已实测跑通**:lspatch b5(QMessages.apk → QAux)37.3 秒出件 **343,580,819 B(+21,637,496 B)**;模块 sha16 7994dfcd、loader e54dcdd6、别名结构 38,709/38,709 全等;versionCode/versionName 保持 8198/9.1.20,minSdk 23→28;签名 CN=xiawanli。
4. **兼容性口径纠正(实测)**:模块 QQVersion 枚举里**有 QQ_9_1_20**(另有 QQ_9_1_0/5/10/15/16/20/25…序列),"9.1.20 不在列表"这一前提本件未能复现;字符串级类名覆盖 9.1.20 命中 427/622(68.6%),在役 9.2.75 底包命中 407/622(65.4%)⇒ 属"部分覆盖",不是"不支持"。运行时生效面仍须设备验。
5. **推荐一条:路A**。目标若改为"要 QAux 功能",则走 A→B 组合(先裁后打壳),推算 280,391,467 B。

## 一、对象实测(件身份与结构)

| 项 | 值 | 依据 |
|---|---|---|
| 路径 | E:\Dev\软件工作\00-旧库\Waiting\QMessages.apk | ls |
| 字节 | 321,943,323 | stat |
| sha256 前16 | 7111fbbb3cd38b47 | sha256sum |
| mtime | 2026-09-27 15:06 | stat |
| 包名 / vc / vn | com.tencent.mobileqq / 8198 / 9.1.20 | aapt2 dump badging |
| compileSdk / minSdk / targetSdk | 31 / 23 / 31 | aapt2 dump xmltree |
| 签名 | CN=QQ,OU=移动应用系统部,O=腾讯,证书 SHA-256 ea6e97ad…(与 9.2.75、9.3.55 同一证书);v1 有 META-INF/ANDROIDR.SF/.RSA/MANIFEST.MF | apksigner verify --print-certs |
| 渠道 | YYB(qua.ini 明文 V1_AND_SQ_9.1.20_8198_YYB_D) | unzip -p |
| 条目数 | 38,750 | zipfile |
| 解压合计 / 压缩合计 | 738,091,155 / 317,805,154 | 中央目录逐条相加 |
| 结构判定 | **不是壳**:无 assets/lspatch/*、无 xposed 条目;37 个 dex 全 Deflate;173 个 so 全 arm64-v8a | unzip -v 逐条 |

分类(实测):

| 类别 | 条目数 | 解压字节 | 压缩字节 | 解压占比 |
|---|---:|---:|---:|---:|
| dex(37 个,全 Deflate) | 37 | 355,085,604 | 127,664,187 | 48.11% |
| so(173 个,全 arm64-v8a) | 173 | 243,175,892 | 86,489,890 | 32.95% |
| assets | 1,006 | 67,908,567 | 55,047,512 | 9.20% |
| 其他(其中 r/ 资源 37,477 条;余 54 条为清单/arsc/properties) | 37,531 | 65,177,565 | 45,673,038 | 8.83% |
| META-INF | 3 | 6,743,527 | 2,930,527 | 0.91% |
| **合计** | **38,750** | **738,091,155** | **317,805,154** | **100.00%** |

大件 top10(实测压缩字节):

| # | 条目 | 解压 | 压缩 |
|---:|---|---:|---:|
| 1 | lib/arm64-v8a/libUE4.so | 57,937,544 | 21,842,258 |
| 2 | lib/arm64-v8a/libkernel.so | 31,454,904 | 11,585,178 |
| 3 | lib/arm64-v8a/libv8jni.so | 23,487,896 | 7,134,794 |
| 4 | lib/arm64-v8a/libUE4Bundle-Splittables.so | 16,699,080 | 5,550,710 |
| 5 | lib/arm64-v8a/libgpro.so | 12,614,328 | 4,368,647 |
| 6 | lib/arm64-v8a/libfekit.so | 11,763,116 | 3,529,266 |
| 7 | classes18.dex | 11,675,020 | 4,000,628 |
| 8 | classes27.dex | 11,470,996 | 4,512,469 |
| 9 | classes6.dex | 11,416,928 | 4,141,050 |
| 10 | assets/main.obb.png(Stored) | 10,491,884 | 10,491,884 |

布局对账:压缩和 317,805,154＋本地头 1,765,867＋对齐填充 0＋签名块 7,091＋中央目录 2,365,189＋EOCD 22 = **321,943,323**,误差 0。
资源表特征:70,600 个资源、被切成 30 个动态引用包(0x61-0x7e 各对应一个 com.tencent.mobileqq.*_impl),文件放 r/ 混淆名下(37,477 个文件)。

## 二、路A:只优化软件包

### 2.1 步骤(命令形状,全部本机可跑;引 优化空间-20261025.md §二/§七 的判法与 重签工单-20261025.md §二.B 的签名命令)

1. **复制到 scratch,原包不动**:cp 到 qmsg-20261025/ 下并核 sha256(7111fbbb3cd38b47)。
2. **删件**(按 §2.2 清单;用 7z 删条目或 python zipfile 重写):删 so 与 assets 大件属"删条目",不需要动 resources.arsc。
3. **对齐**:zipalign -P 16 -f 4 in.apk aligned.apk(16 KB 页对齐,同 重签工单 §二.B)。
4. **重签**(自签,lane-repack.jks,alias lane;口令按 重签工单 的取法,不在文档写值):
   java -jar apksigner.jar sign --ks lane-repack.jks --ks-key-alias lane --ks-pass env:LANE_KS_PASS --key-pass env:LANE_KS_PASS --min-sdk-version 24 --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true --v1-signer-name LANE --out QMessages-slim-LANE.apk aligned.apk
   注意:签完不得再跑 zipalign(重签工单 §二 已写明会破签名)。
5. **判据**(离线可验):stat 字节;unzip -l 不见删项;aapt2 dump badging 仍为 com.tencent.mobileqq / 8198 / 9.1.20;apksigner verify 得 Verifies 且 CN=Lane Repack;zipalign -c -P 16 4 通过。

### 2.2 收益(逐项实测,压缩口径)

| # | 项 | 条目数 | 解压字节 | 压缩字节 | 先例/风险 |
|---|---|---:|---:|---:|---|
| A1 | libUE4.so ＋ libUE4Bundle-Splittables.so | 2 | 74,636,624 | **27,392,968** | 有先例:542 底包已删同两件并成为 b53-b59 底包(旧版QQ分析 §4.4.1);五门不测 3D/厘米秀 |
| A2 | assets/main.obb.png(Stored) | 1 | 10,491,884 | **10,491,884** | 有先例:542 已删(旧版QQ分析 §4.4.1) |
| A3 | assets/filament/(3D 资产) | 27 | 12,510,181 | **12,375,467** | 有先例:542 已删;但同属 3D 面,与 A1 同风险 |
| A4 | assets/mini/(小程序引擎 js/html) | 13 | 5,857,448 | **1,302,978** | 有先例:542 已删;小程序功能面缺件 |
| A5 | 大件资产 12 组(GCloudVoice 2 条 1,493,120;MidasPay.zip 1,263,107;pag 36 条 1,293,994;tencentmap 165 条 632,852;fekit.key 294,164;simpleTheme 313,611;libc++_shared.zip 304,138;qq.key 248,524;qlink_64_deps.zip 246,042;qav_zplan 4 条 226,856;magicbrush_v2、TencentLocationComp_sapp 本件无) | 213 | - | **6,316,408** | 同 优化空间 D1 判法;每组要逐项设备回归(语音/支付/地图/皮肤面) |
| A6 | assets/springhb/(春节素材,Stored) | 9 | 4,294,532 | **4,294,532** | 对应待办 #1「删/留」未决;本件只有 9 条(9.2.75 是 28 条 5,096,268,口径不同) |
| A7 | 残留小件(DebugProbesKt、junit logo、LICENSE-junit、*.properties 等) | 17 | 15,380 | **7,242** | 低危,非运行必需(同 优化空间 D8) |
| A8 | 同 CRC 去重(1,311 组,删小留大) | - | - | **768,243** | **高**:res 部分要改 resources.arsc |
| A9 | res 同资源多密度裁剪(144 组、397 个文件,留最高密度) | 397 | 240,321 | **239,630** | **高**:要改 resources.arsc;低密度机取图降采样 |
| | **合计(A1-A9)** | | | **63,189,352** | 占文件 19.63% |
| | 其中不动 arsc 的子集(A1-A7) | | | **62,181,479** | 只需删条目＋重签 |
| | 其中需改 arsc 的子集(A8＋A9) | | | 1,007,873 | 建议单列、单独验 |

**推算产物**:321,943,323 − 63,189,352 = **258,753,971 B(约 246.77 MiB)**。此数为"原字节 − 实测压缩收益",未计重打包后本地头/目录的微增,故为推算值,不是实测产物。

**不做的项(有据)**:dex 全为 Deflate,无"改 Stored→Deflate"空间;全量 level 9 重压按 优化空间 R4 实测仅 0.17%(且实现差异会让正负翻转)⇒ 不做;173 个 so 全 arm64,无 ABI 可裁。

### 2.3 风险(尤其 UE4/gpro 边界)

- **UE4 两件(A1)**:有删除先例(542 底包),但先例只到「b53-b59 在役 ＋ 10-06 五门 PASS」;五门覆盖的是启动/登录/消息面,不测厘米秀/3D 场景 ⇒ 删后对应功能可能空白或崩,须设备点验。
- **libgpro.so(12,614,328)、libkernel.so(31,454,904)、libv8jni.so(23,487,896)**:542 底包**保留**了这三件(旧版QQ分析 §4.2 的 so 逐字节比对里它们是留存项)⇒ **无删除先例**,本件不建议动;真要动须单独立项 ＋ 设备全功能回归。
- **res/arsc 侧(A8/A9)**:改 resources.arsc 是高风险动作(优化空间 D6 标注"高");且本件资源表被切成 30 个动态引用包,改表风险高于普通单表包。
- **签名**:自签后无法覆盖官方 QQ(证书不同),装机必须卸载重装 ⇒ 聊天数据迁移/备份自理;反作弊/风控未验。
- **版本面**:9.1.20 为旧版,服务端是否仍兼容未验(本件不下结论)。

### 2.4 需不需要设备

- 造包(删件/对齐/重签/离线判据):**不需要**,全部本机。
- 功能回归(A1-A6 每一组都要看对应界面):**需要**。设备已通(192.168.137.82:42803),可随时做;本件未做。

### 2.5 做完是什么状态

scratch 里一件**自签 9.1.20 精简包**(推算 258,753,971 B),无模块、无 lspatch 结构;badging 仍 8198/9.1.20;签名 CN=Lane Repack;删件清单与判据见 §2.1 第 5 步;功能面(3D/小程序/春节页/语音/支付/地图)待设备逐项点验。
## 三、路B:补模块(LSPatch b5 ＋ QAux)

### 3.1 步骤(引 打壳SOP-20261025.md §一/§二,本次已实跑)

前置件(全部在盘,哈希引 SOP §一):JDK21、打壳器 lspatch-v1.2-487-release-b5.jar(12,181,843 / d66fbedb66b58cf6)、keystore lspatch-builtin-keystore.bin、模块 QAux(由 b59 壳内抽出,21,533,759 / 7994dfcd1cc84128)。

命令(本次原样执行,输出只落 scratch):

    JAVA=/e/Dev/Tools/_toolchains/apk-re/jdk21/bin/java.exe
    JAR=/e/Dev/软件工作/00-旧库/依赖/上游与源码/upstream/lspatch-v1.2-487-release-b5.jar
    BASE=/e/Dev/软件工作/00-旧库/Waiting/QMessages.apk
    QA=/e/Dev/Cache/dsh-scratch/qmsg-20261025/qauxv.apk
    KS=/e/Dev/软件工作/00-旧库/基线/签名/lspatch-builtin-keystore.bin
    "$JAVA" -jar "$JAR" "$BASE" -m "$QA" -l 2 -k "$KS" 123456 key0 123456 -o out --force

参数口径照 SOP §二:位置参数＝待打壳底包;-m 内嵌模块;-l 2 签名绕过级别;-k 后必须紧跟 4 参;-o/--force 只写 scratch。**本次不加 --version-code**(保留 8198,不伪装 9.3.55)。

### 3.2 实测账(2026-10-25 23:15,本机)

| 项 | 值 |
|---|---|
| 耗时 | **37.3 秒**(9.1.20,322MB 输入) |
| 日志尾部 | Adding config / Adding metaloader dex / Adding loader dex / Adding native lib / Embedding modules(io.github.qauxv)/ Writing apk / Done |
| 出件 | qmsg-20261025/out/QMessages-487-lspatched.apk |
| 字节 | **343,580,819**(基 321,943,323,**＋21,637,496**) |
| 条目数 | 38,719(38,750 − 39 ＋ 8) |
| 内嵌 QAux | sha16 **7994dfcd1cc84128** ＝ b59 同件 |
| 内嵌 loader | sha16 **e54dcdd6cfabb935** ＝ b5 jar 同件 |
| config.json | useManager=false、debuggable=false、sigBypassLevel=2 |
| 别名结构 | 38,709/38,709 条"壳内偏移 − 4,096 ＝ 基底偏移"全等(与 b59 同一手法) |
| 包名/版本 | com.tencent.mobileqq / 8198 / 9.1.20(**未变**) |
| minSdk | 23 → **28**(打壳器抬升) |
| 清单改动 | appComponentFactory 换成 org.lsposed.lspatch.metaloader.LSPAppComponentFactoryStub;新增 meta-data lspatch(base64 配置) |
| 签名 | CN=xiawanli(sigBypass 用 builtin keystore) |

**增量分解**:新增 8 条 = 备份 origin.apk 321,943,323(Stored)＋QAux 21,533,759/压缩 16,186,059＋loader 3,666,652/1,220,754＋4 个 liblspatch.so 1,795,848＋config 1,605/777;除备份外的壳层增量 **19,203,438**,再加目录/本地头/签名块增量 **2,434,058** ⇒ 合计 ＋21,637,496。39 条退出条目表 = 36 个 classes*.dex ＋ META-INF 三条;2 条被重写 = classes.dex(11,191,944 → 12,020 桩)、AndroidManifest.xml(368,640 → 302,400)。

**再嵌其它模块的代价(按 b59 实测压缩值,推算)**:加 XAD 5,004,292＋TSB 2,461,240 = ＋7,465,532 ⇒ 三模块壳约 351,046,351 B。

### 3.3 兼容性(本件重点,给证据)

| 判据 | 实测 | 说明 |
|---|---|---|
| 模块版本枚举 | 模块 dex 字符串里命中 **QQ_9_1_20**;同序列还有 QQ_9_1_0/5/10/15/16/20/25/30/31/35/50/52/55/60/65/67/70;上限仍是 QQ_9_3_55 | 与"9.1.20 不在枚举内"的口径不符;静态上 9.1.20 有版本位 |
| 版本明文 | 模块内 "9.1.20" 11 处、"8198" 1 处 | 模块对 9.1.20 有代码级痕迹 |
| 类名覆盖 | 模块点名的 622 个 com.tencent 类(字符串级),9.1.20 dex 里存在 **427(68.6%)**,在役 9.2.75 底包存在 **407(65.4%)** | 9.1.20 不比在役底包差;两边都缺 195/215 个 ⇒ **部分覆盖**,不是"不支持" |
| lspatch 侧 | b5 打壳成功(37 秒),清单改写与 b59 同形;minSdk 抬到 28 | 打壳器对 9.1.20 无阻塞 |
| 未验 | 装机后模块是否加载、264 项开关哪些生效、是否黑屏/崩溃、-l 2 的签名绕过是否够 | 需设备(已通) |

**口径提醒**:枚举有 QQ_9_1_20 ≠ 该版本所有 hook 都能命中;类名覆盖 68.6% 也≠运行成功。两条都只是"静态不反对",结论必须设备验。旧账 README §三 #9 记「模块自判不支持 9.3.55」属功能级判定,与本件读法不冲突(模块功能面 §六 同此口径)。

### 3.4 风险

- 模块兼容:部分覆盖(见上),具体开关生效面未验;9.1.20 比模块主目标版本旧,个别 hook 目标类缺失(如示例里的 BaseBubbleBuilder/PlusPanel 在 9.1.20 的字符串表里未见)。
- 打壳器:minSdk 23→28,设备须 API≥28(测试机型号未记,未验)。
- 签名:CN=xiawanli 自签 ⇒ 不能覆盖官方 QQ;单机只能留一个(卸载官方或换机)。
- 运行面:sigBypass 级别 2 对 9.1.20 的 QQ 是否足够(是否有新校验)未验;反作弊/风控未验。
- 体积:＋21,637,496 B(6.72%),且壳内含 321,943,323 的备份副本(与 542 底包 94.8% 是备份同一结构问题,见 包体构成-20261025.md §2.1)。

### 3.5 需不需要设备

- 打壳/离线判据:**不需要**(本次已跑通,37 秒)。
- 装机、模块列表、开关、冷启、logcat、黑屏排查:**需要**;设备已通(192.168.137.82:42803),本件未装。

### 3.6 做完是什么状态

scratch 里已有一件**可安装候选**:343,580,819 B 的 LSPatch 壳(QAux 内嵌、b5 loader、CN=xiawanli、8198/9.1.20、minSdk 28);离线判据全过(模块/loader 哈希、别名 38,709 全等、badging 未变)。装机后预期:桌面图标名为 QQ,模块列表出现 QAuxiliary,264 项开关(标题已定位 264 项)可开;是否全部生效、是否崩,待设备验。

## 四、两方案对照与推荐

| 维度 | 路A 只优化 | 路B 补模块 | A→B 组合(推算) |
|---|---|---|---|
| 字节 | **−63,189,352**(19.63%),推算 258,753,971 | **＋21,637,496**(6.72%),实测 343,580,819 | 258,753,971＋21,637,496 ≈ 280,391,467 |
| 拿到什么 | 体积;无新运行时 | QAux 264 项功能面 | 两者 |
| 主要风险 | UE4/filament/mini 功能面缺件;res/arsc 改动;自签 | 模块部分覆盖;minSdk 28;sigBypass;自签 | 两者叠加,且壳内备份把裁掉的字节又背回来一份 |
| 设备 | 造包否/回归是 | 打壳否/装机是 | 都需 |
| 本机耗时 | 删件＋对齐＋签名,分钟级 | **37 秒已实测** | 分钟级＋37 秒 |
| 可回退 | 原包未动,随时重来 | 卸载换官方包 | 同 |
| 判据 | §2.1 第 5 步 | §3.2 表＋§3.6 | 两套判据 |

**推荐:路A(只优化软件包)。**
理由:①收益确定且已实测逐项(63,189,352 B,19.63%),其中 62,181,479 B 只是"删条目＋重签",不动 arsc;②9.2.75 底包(542)已先删过 A1-A5 同批件并支撑了 b53-b59 在役链,先例可引;③路B 要 ＋21.64MB 且把裁掉的字节以备份形式再背一遍(壳内 origin.apk),兼容性只能设备长验——9.1.20 又是旧版,投入产出不如先把包做小;④若大人的目标是"要 QAux 功能",则不要单走路B,而走 **A→B**:先按路A 裁出底包,再拿裁后件打壳,能同时拿到 −63.19MB 与模块(推算 280,391,467 B)。
## 五、存疑与未验

1. **9.1.20 运行时全未验**:设备已通,但本件未装机;模块加载、开关生效、黑屏/崩溃、风控均无结论。
2. **兼容口径冲突**:大人侧给"9.1.20 不在 QAux 枚举内";本件实测枚举含 QQ_9_1_20、9.1.20 明文 11 处、8198 1 处。若大人所指是"逐功能门槛"而非枚举,请指出出处,我按该口径改判;在拿到反证前,本件按"枚举含 9.1.20、类名覆盖 68.6%"记录。
3. **类名覆盖法是静态近似**:只说明模块点名的类在宿主 dex 字符串里有没有;R8 改名、动态加载、服务端下发都会让静态结论失真。
4. **删件功能影响只有 9.2.75 先例**:542 删 UE4/filament/mini 后 b53-b59 在役,但五门不覆盖 3D/小程序/春节页;9.1.20 上这些功能是否可删未验。
5. **A8/A9 的 arsc 改动未做可行性验证**:本件资源表有 30 个动态引用包,改表风险高于常规包;1,007,873 B 的收益是否值得动 arsc,待定。
6. **9.1.20 服务端可用性未验**(旧版是否还能登录/收发消息)。
7. 打壳件未装机 ⇒ 未验"CN=xiawanli 签名 ＋ -l 2"在 9.1.20 上够不够绕过签名校验。

## 六、实测件与 scratch 清单(可清)

目录 E:\Dev\Cache\dsh-scratch\qmsg-20261025\:

| 件 | 字节 | 用途 |
|---|---:|---|
| out/QMessages-487-lspatched.apk | 343,580,819 | 路B 实测产物(LSPatch b5＋QAux,未装机;可随时按 §3.1 重跑 37 秒) |
| patch.log | 54,711 | 打壳 stdout |
| qauxv.apk | 21,533,759 | 从 b59 抽出的 QAux 模块(sha16 7994dfcd) |
| entries.tsv | - | 38,750 条条目表(名/解压/压缩/CRC/方式) |
| res.txt | - | aapt2 dump resources(70,600 资源;算密度用) |
| man-base.txt / man-patched.txt | - | 打壳前后清单 xmltree |
| measure.py / measure_out.py / calc.py / density.py / compat.py / compat2.py | 约 15KB | 结构、产出、优化项、密度、兼容探针脚本 |

原包未动:QMessages.apk 仍 321,943,323 B / sha256 前16 7111fbbb3cd38b47,只读引用;403/542 那套文件(旧版QQ分析-20261025.md)未改一字。

## 七、复跑命令(只读/可复算)

    A2=/e/Dev/Tools/_toolchains/android-sdk/build-tools/35.0.0/aapt2.exe
    Q=/e/Dev/软件工作/00-旧库/Waiting/QMessages.apk
    "$A2" dump badging "$Q" | head -1                      # 8198 / 9.1.20
    unzip -p "$Q" assets/qua.ini                           # V1_AND_SQ_9.1.20_8198_YYB_D
    unzip -v "$Q" | tail -3                                # 738091155 317805154 43% 38750 files
    /e/Dev/Tools/_toolchains/apk-re/jdk21/bin/java.exe -jar /e/Dev/Tools/_toolchains/android-sdk/build-tools/35.0.0/lib/apksigner.jar verify --print-certs "$Q" | head -2
    # 路B 复跑(37 秒,产物只落 scratch):见 §3.1 命令块
    # 路A 收益复算:qmsg-20261025/calc.py(逐组压缩字节)、density.py(密度裁剪)
