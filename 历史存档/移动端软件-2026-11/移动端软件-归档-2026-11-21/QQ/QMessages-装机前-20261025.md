# QMessages 装机前准备(主力机)· 2026-10-25

> 任务:B2(大人纠正后版本)· **只写步骤与判据,不装任何设备、不执行 install/uninstall**。
> 对象:主力机上的官方 QMessages(9.1.20/vc8198/腾讯签名) vs 本席出件的精简件(lane 签名,259,766,791 B/sha16 c31f372aef218783)。
> 备用机已核清(192.168.137.82:42803,PKS110/OPPO K12 Plus 雪峰白,Android 16):装的是 b59 壳(vc15900/vn9.3.55,CN=xiawanli)。**本任务不在备用机上做任何装机动作**;本轮只对备用机做过只读查询与 base.apk 拉取。
> 时点:2026-10-26 00:02-00:10(北京时间)。

## 〇、四行结论

1. **install -r 必失败**:官方腾讯证书(ea6e97ad…)与精简件 lane 证书(6af122ca…)不同,同包名升级要求同签名 ⇒ 报 INSTALL_FAILED_UPDATE_INCOMPATIBLE;-r、-d、-t 都解不了签名冲突。
2. **只能卸载再装**:卸载会清 /data/data/com.tencent.mobileqq ⇒ 本地聊天记录库、图片/文件缓存、登录票据、本地设置一并丢失,不可逆(除非卸载前用 QQ 自带备份/迁移)。
3. **前置硬门槛**:先在主力机上接 adb(无线 pair/connect 或 USB 授权),**先 pull 备份 base.apk 并记录 vc/vn**,再谈卸载;顺序不许倒。
4. **pull 可行性有实证(备用机)**:Android 16 上 /data/app 下 base.apk 可被 shell 直接 pull(25.5 MB/s、572,036,781 B、sha16 0e107ebe＝b59);主力机若同 ROM 应同样可拉,未验。

## 一、事实基线(不依赖设备)

| 项 | 官方 QMessages(主力机上应有) | 精简件(本席出件) | 备用机 b59(仅作对照) |
|---|---|---|---|
| 字节 | 321,943,323 | 259,766,791 | 572,036,781 |
| sha256 前16 | 7111fbbb3cd38b47 | c31f372aef218783 | 0e107ebe5614b562 |
| 包名 | com.tencent.mobileqq | 同 | 同 |
| versionCode / Name | 8198 / 9.1.20 | 8198 / 9.1.20(未改) | 15900 / 9.3.55 |
| 签名 CN | QQ(腾讯) | Lane Repack | xiawanli |
| 证书 SHA-256 | ea6e97ad6c34f7039a9c6daba732c97d0e098e83ede2b4d52c76eb0184ac7a38 | 6af122ca2b6896fe8198a2e1ec5021933af34f89f1e5e624e3f4f1b6f7c57efd | c081890cf2a1adf13e56d7b50a4f3d8edb35b7c46d6ccc732dd997b7e433be1d |

## 二、为什么 install -r 会失败(逐条判据)

| # | 判据 | 结论 |
|---|---|---|
| 1 | 同包名升级必须同签名(Android 平台规则;v3 轮换 lineage 本件没有) | 腾讯证书 ≠ lane 证书 ⇒ INSTALL_FAILED_UPDATE_INCOMPATIBLE |
| 2 | 版本:精简件 vc8198;若主力机 QQ 已被商店升到 >8198 | 叠加 INSTALL_FAILED_VERSION_DOWNGRADE(-d 只解降级,不解签名) |
| 3 | 若主力机 QQ 仍是官方 9.1.20/vc8198 | 版本相同,但签名仍冲突 ⇒ 依旧失败 |
| 4 | pm install -r / 各覆盖安装变体 | 同失败;-t(test-only)、-g(授权)都不涉签名 |
| 5 | 唯一可行路径 | 卸载 → 新装;或在有 root 的机器上换签名重签(不属本任务) |

## 三、卸载会丢什么(逐项)

| 数据 | 典型位置 | 卸载后 |
|---|---|---|
| 聊天记录(消息库 SQLite) | /data/data/com.tencent.mobileqq/databases | **丢**(除非卸载前用 QQ 内置「聊天记录备份/迁移到电脑或另一台手机」) |
| 图片/视频/文件缓存 | /data/data/…/files、/sdcard/Android/data/com.tencent.mobileqq | **丢** |
| 登录态/票据、设备指纹 | /data/data/…/shared_prefs、files | **丢**(需重新登录,可能触发二次验证) |
| 本地设置、插件/小程序缓存 | 同上 | **丢** |
| 云端漫游消息 | 服务器 | 不丢(取决于账号是否开通漫游;本地未备份的部分仍不可回) |

- 「保留数据卸载」pm uninstall -k 能留下 /data/data,但跨签名新装后旧数据不可用,且有安装失败风险,不作为方案。
- 结论口径:**卸载＝清数据**,要保记录必须先做 QQ 自带迁移(本席未验该入口在 9.1.20 的位置)。

## 四、主力机接入后的完整步骤(判据齐全,照抄前先看 §五)

0. **确认目标机**:adb devices -l;备用机＝192.168.137.82:42803(serial ae32d628,PKS110);主力机 serial 不同。**所有命令一律带 -s**,两机同包名,裸 adb 会误动备用机。
1. **备份**(先做):adb -s <S> shell pm path com.tencent.mobileqq → adb -s <S> pull <上述路径> E:\Dev\Cache\dsh-scratch\qmsg-backup-20261025\main-qmsg-base.apk;再 sha256sum 记前16、stat 记字节。
2. **记录版本**:adb -s <S> shell dumpsys package com.tencent.mobileqq | grep -E "versionCode|versionName|firstInstallTime|lastUpdateTime"
3. **核签名(判据)**:java -jar apksigner.jar verify --print-certs main-qmsg-base.apk → 期望 CN=QQ(腾讯)、证书 ea6e97ad…;不符即停,先查清再动。
4. **卸载**:adb -s <S> uninstall com.tencent.mobileqq(**此步起数据不可逆**)。
5. **装精简件**:adb -s <S> install E:\Dev\Cache\dsh-scratch\qmsg-out-20261025\QMessages-slim-v2-lane-signed.apk(不加 -r,属新装)。
6. **验证**:dumpsys package 得 vc8198/vn9.1.20;apksigner verify --print-certs 得 CN=Lane Repack;adb -s <S> shell am start -n com.tencent.mobileqq/com.tencent.mobileqq.activity.SplashActivity;看能否进登录页、能否登录;adb logcat -d | grep -iE "FATAL|AndroidRuntime" 零崩溃。
7. **回滚(失败即走)**:adb -s <S> uninstall com.tencent.mobileqq → adb -s <S> install main-qmsg-base.apk(官方签名)→ 冷启;注意:聊天记录只能靠 §三 的备份/漫游,卸载已清的数据回不来。

## 五、接主力机需要什么

| 项 | 要求 | 备注 |
|---|---|---|
| 网络 | 与电脑同一无线网络,手机开「无线调试」 | 或 USB 直连并在手机点「允许调试」 |
| 配对 | adb pair <手机IP:配对端口> <6 位配对码> → adb connect <手机IP:调试端口> | 配对端口与调试端口不同,手机界面分别显示 |
| 识别 | adb devices -l 看 model/serial | 备用机 ae32d628/PKS110;主力机序列号必须不同,命令带 -s |
| 权限 | 手机端「USB 调试/无线调试」授权;首次连接会弹窗 | 厂商机可能要求"允许 USB 安装" |
| 未验项 | 主力机型号/ROM、/data/app 可读性、厂商安装校验、是否已被商店升版本 | 逐项在接入当天核,别预设 |

## 六、本轮已做/未做

- **已做(只读,均在备用机)**:识别设备为 b59(vc15900/vn9.3.55,CN=xiawanli);拉取 base.apk 到 scratch(572,036,781 B,sha16 0e107ebe)演练 pull 流程;确认 Android 16 上 /data/app/base.apk 可被 shell 直接 pull。
- **未做**:未在主力机上做任何查询/备份/卸载/安装;未执行任何 install/uninstall;未改备用机任何数据。
- **风险提示**:两机同包名;若误对备用机执行卸载,会丢 b59 壳及其内 QQ 数据 ⇒ 所有命令必须 -s。

## 七、命令速查(勿裸跑)

    ADB=/e/Dev/Tools/_toolchains/android-sdk/platform-tools/adb.exe
    JAVA=/e/Dev/Tools/_toolchains/apk-re/jdk21/bin/java.exe
    AS=/e/Dev/Tools/_toolchains/android-sdk/build-tools/36.0.0/lib/apksigner.jar
    S=<主力机 serial,由 adb devices -l 读出>

    "$ADB" devices -l
    "$ADB" -s "$S" shell pm path com.tencent.mobileqq
    "$ADB" -s "$S" pull "<pm path 输出>" /e/Dev/Cache/dsh-scratch/qmsg-backup-20261025/main-qmsg-base.apk
    sha256sum /e/Dev/Cache/dsh-scratch/qmsg-backup-20261025/main-qmsg-base.apk | cut -c1-16
    "$JAVA" -jar "$AS" verify --print-certs /e/Dev/Cache/dsh-scratch/qmsg-backup-20261025/main-qmsg-base.apk
    "$ADB" -s "$S" shell dumpsys package com.tencent.mobileqq | grep -E "versionCode|versionName|lastUpdateTime"
    # —— 以下三步破坏性,须大人点头后执行 ——
    "$ADB" -s "$S" uninstall com.tencent.mobileqq
    "$ADB" -s "$S" install /e/Dev/Cache/dsh-scratch/qmsg-out-20261025/QMessages-slim-v2-lane-signed.apk
    "$ADB" -s "$S" shell am start -n com.tencent.mobileqq/com.tencent.mobileqq.activity.SplashActivity

## 八、存疑与未验

1. 主力机型号/ROM、/data/app 是否可读、厂商安装校验:未验(接入当天核)。
2. 主力机 QQ 是否仍 vc8198:未验;若已被商店升级,先走 §四 步骤 2 记录,再决定是否装更旧的 8198。
3. 卸载重装后的登录可能触发腾讯风控/二次验证:未验。
4. 精简件删了 3D/厘米秀、小程序、春节活动、语音/支付/地图/皮肤大件(A1-A7,282 条/62,181,479 B):登录后相关界面可能缺图或崩,未验。
5. QQ 自带聊天记录备份入口(9.1.20)本席未验,卸载前须由人确认已备份。
6. 备用机备份件(base.apk,b59)与本任务无关,只作 pull 可行性证据;不得用它当主力机回滚件。
