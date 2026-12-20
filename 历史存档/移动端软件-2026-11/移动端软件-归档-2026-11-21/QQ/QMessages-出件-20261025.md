# QMessages 路A 出件(只优化软件包)· 2026-10-25

> 任务:大人令「按优化点逐条复核并推进」·本席范围＝QMessages 路A 真出件。
> 清单依据:[QMessages-两方案-20261025.md](../../90-归档/QQ/QMessages-两方案-20261025.md) §2.1-§2.2(A1-A7);命令依据:重签工单-20261025.md §二.B。
> 边界:源包 E:\Dev\软件工作\00-旧库\Waiting\QMessages.apk **只读**,未改未移;产物只落 E:\Dev\Cache\dsh-scratch\qmsg-out-20261025\;未 commit;未装机。设备已通(192.168.137.82:42803),本轮未用。
> 时点:2026-10-25 23:30-23:40(北京时间)。

## 〇、四行结论

1. **出件成立**:QMessages-slim-v2-lane-signed.apk **259,766,791 B**,比源包 321,943,323 B **少 62,176,532 B(−19.31%)**;条目 38,750 → **38,468**。
2. **删的是 A1-A7 六组**(按令不动 arsc):282 条、压缩 **62,181,479 B**、解压 114,760,342 B;逐组数字与方案表**逐条相等**(见 §二)。
3. **判据全过**:apksigner **Verifies**(v1/v2/v3 全 true);zipalign -c -P 16 4 通过;unzip -t **零错**;badging 仍 com.tencent.mobileqq / 8198 / 9.1.20;CN=**Lane Repack**(证书 6af122ca…,与在役链同)。
4. **A8/A9 未做**(改 resources.arsc 的密度裁剪与同 CRC 去重,1,007,873 B),已如实留空;装机与功能回归未做。

## 一、产物(scratch,不占库)

| # | 件 | 字节 | sha256 前16 | 用途/状态 |
|---|---|---:|---|---|
| 1 | QMessages-slim-v2-unsigned.apk | 259,703,429 | — | 删件后未对齐未签(v2 构建:源中央目录记录直通,仅改偏移) |
| 2 | QMessages-slim-v2-aligned.apk | 259,703,444 | — | zipalign -P 16 -f 4 后(16 KB 页对齐) |
| 3 | **QMessages-slim-v2-lane-signed.apk** | **259,766,791** | **c31f372aef218783** | **交付候选**:lane 签名,v1+v2+v3 |

> 另有 v1 试件 QMessages-slim-lane-signed.apk(同字节数 259,766,791,sha16 df15762a…):它由「本地头直通＋重建中央目录」生成,sign 日志出现大量 WARNING: header mismatch(v2 为 **0 条**),**已弃用**,保留只为对照。

## 二、删除清单(A1-A7,实测压缩字节)

| # | 组 | 条目数 | 压缩字节 | 解压字节 | 说明 |
|---|---|---:|---:|---:|---|
| A1 | libUE4.so ＋ libUE4Bundle-Splittables.so | 2 | 27,392,968 | 74,636,624 | 542 底包已删同两件(先例) |
| A2 | assets/main.obb.png(Stored) | 1 | 10,491,884 | 10,491,884 | 542 已删 |
| A3 | assets/filament/(3D 资产) | 27 | 12,375,467 | 12,510,181 | 542 已删 |
| A4 | assets/mini/(小程序引擎) | 13 | 1,302,978 | 5,857,448 | 542 已删 |
| A5 | 大件资产 10 组(GCloudVoice/pag/tencentmap/qav_zplan/simpleTheme/MidasPay/fekit.key/libc++_shared/qq.key/qlink_64_deps) | 213 | 6,316,408 | 6,954,293 | 12 组中 2 组本件无(magicbrush_v2/TencentLocationComp_sapp) |
| A6 | assets/springhb/(春节素材,Stored) | 9 | 4,294,532 | 4,294,532 | 对应待办 #1 |
| A7 | 残留小件(DebugProbesKt/junit logo/LICENSE-junit/*.properties) | 17 | 7,242 | 15,380 | 低危 |
| | **合计** | **282** | **62,181,479** | **114,760,342** | 与方案表 §2.2 的 A1-A7 合计逐字节相等 |

- 逐条清单:qmsg-out-20261025/deleted.tsv(282 行:组/条目名/解压/压缩),可复跑。
- **未做**:A8(同 CRC 去重,768,243 B)与 A9(密度裁剪,239,630 B)——都要改 resources.arsc,按令「先不做」;合计 1,007,873 B 仍留在包内。

## 三、判据(逐条,均可复跑)

| # | 判据 | 结果 | 复跑 |
|---|---|---|---|
| 1 | 签名可验 | **Verifies**;v1=true、v2=true、v3=true、v3.1=false;1 个签名者 | apksigner verify --verbose |
| 2 | 签名者 | CN=Lane Repack,OU=Test,O=Lane,L=Chengdu,ST=Sichuan,C=CN;证书 SHA-256 6af122ca… | apksigner verify --print-certs |
| 3 | 对齐 | zipalign -c -P 16 4 → 通过(align_ok) | zipalign.exe -c -P 16 4 |
| 4 | 完整性 | unzip -t → exit 0,No errors detected | unzip -t |
| 5 | 身份未变 | com.tencent.mobileqq / vc 8198 / vn 9.1.20 / compileSdk 31 | aapt2 dump badging |
| 6 | 删除生效 | 六组前缀在成品里 **0 命中** | unzip -l　grep -c |
| 7 | 保留面未动 | 38,466 条保留条目 CRC/大小与源包**逐条相同**;唯一变化是 META-INF/MANIFEST.MF(v1 重签必然) | Python 逐条比对 |
| 8 | 条目数 | 38,750 − 282 = **38,468** | unzip -l 尾行 |

META-INF 新旧对照:旧 ANDROIDR.SF 3,371,352＋ANDROIDR.RSA 950＋MANIFEST.MF 3,371,225＝6,743,527;新 LANE.SF 3,337,005＋LANE.RSA 1,361＋MANIFEST.MF 3,336,878＝6,675,244(差 −68,283,即成品解压总量 623,262,530 与"源解压 − 删解压"623,330,813 的差值来源)。

## 四、字节账

| 项 | 字节 |
|---|---:|
| 源包 | 321,943,323 |
| 删件(压缩口径合计) | −62,181,479 |
| 重签后 META-INF/中央目录/签名块等净增 | +4,947(实测差额推得) |
| **成品** | **259,766,791** |
| 差额 | **−62,176,532(−19.31%)** |

## 五、未做与存疑

1. **A8/A9 未做**:需改 resources.arsc(本件资源表切成 30 个动态引用包,风险高);按令标注,合计 1,007,873 B 未取。
2. **未装机**:设备已通但本轮不装(装机会覆盖官方 QQ,需大人点头);功能回归项(3D/厘米秀、小程序、春节页、语音/支付/地图/皮肤)全部未验。
3. **9.1.20 服务端可用性未验**;签名自签 ⇒ 不能覆盖官方包,须卸载重装。
4. **v1 试件已弃用**:同字节数但 sign 日志有大量 header mismatch;v2 改为"源中央目录记录直通、仅 patch offset"后 **0 警告**。若后续重打,用 v2 脚本。
5. 逐条删除的"功能面影响"只引先例(542 底包删同批件),不等于 9.1.20 上可用。

## 六、复跑步骤(照抄)

    SRC='/e/Dev/软件工作/00-旧库/Waiting/QMessages.apk'
    W=/e/Dev/Cache/dsh-scratch/qmsg-out-20261025
    BT=/e/Dev/Tools/_toolchains/android-sdk/build-tools/36.0.0
    JAVA=/e/Dev/Tools/_toolchains/apk-re/jdk21/bin/java.exe
    KS='E:\Dev\软件工作\00-旧库\基线\签名\lane-repack.jks'
    export LANE_KS_PASS=$(grep -o 'ks-pass pass:[A-Za-z0-9]*' '/e/Dev/软件工作/00-旧库/工具/脚本/trim-bili-tv.ps1' | head -1 | cut -d: -f2)
    cd "$W"
    # 1) 删件(脚本内置断言:282 条/62,181,479 B,不符即停)
    py slim.py            # v1 构建(本地头直通)
    py slim2.py           # v2 构建(源 CD 记录直通,推荐)
    # 2) 对齐 + 签名
    "$BT/zipalign.exe" -P 16 -f 4 QMessages-slim-v2-unsigned.apk QMessages-slim-v2-aligned.apk
    "$JAVA" -jar "$BT/lib/apksigner.jar" sign --ks "$KS" --ks-key-alias lane \
      --ks-pass env:LANE_KS_PASS --key-pass env:LANE_KS_PASS --min-sdk-version 23 \
      --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true \
      --v4-signing-enabled false --v1-signer-name LANE \
      --out QMessages-slim-v2-lane-signed.apk QMessages-slim-v2-aligned.apk
    # 3) 判据
    "$JAVA" -jar "$BT/lib/apksigner.jar" verify --verbose QMessages-slim-v2-lane-signed.apk
    "$BT/zipalign.exe" -c -P 16 4 QMessages-slim-v2-lane-signed.apk
    unzip -t QMessages-slim-v2-lane-signed.apk | tail -1
    sha256sum QMessages-slim-v2-lane-signed.apk | cut -c1-16   # c31f372aef218783

## 七、scratch 清单(不占库)

E:\Dev\Cache\dsh-scratch\qmsg-out-20261025\:QMessages-slim-v2-unsigned.apk(259,703,429)、-aligned.apk(259,703,444)、-lane-signed.apk(259,766,791)、v1 试件一件(弃用)、deleted.tsv(282 行)、slim.py/slim2.py/verify_final.py、sign-v2.log、unzip-t 日志、src-copy/src-signed(基线sign用,可清)。

源包未动:321,943,323 B / sha16 7111fbbb3cd38b47;只读引用。
