# WP-3 任务书（八维调参）

> 口径：按现行 `astr-pulse/pulse_drives.py` DEFAULTS 取值，2026-11-02 裁决记录第 12 行。
> 八维取值与出处：

| 维 | base | decay | 出处 |
| --- | --- | --- | --- |
| attachment | 9.0909 | 0.0108 | pulse_drives.py:23 |
| joy | 9.5455 | 0.045 | pulse_drives.py:25 |
| fatigue | 8.4091 | 0.0132 | pulse_drives.py:27 |
| missing | 6.5909 | 0.00132 | pulse_drives.py:29 |
| sulk | 5.9091 | 0.00348 | pulse_drives.py:30 |
| desire | 6.8182 | 0.027 | pulse_drives.py:36 |
| closeness | 7.9545 | 0.036 | pulse_drives.py:37 |
| boredom | 7.2727 | 0.0036 | pulse_drives.py:41 |

## W3-1 attachment＋missing

### 判据
sim.py --seeds 7,11,23 --days 20 后，两维 p95 落各自目标带，且 over_miss gate% 在 2–8%。

### 边界
只动 `pulse_drives.py` 的 base／decay 与 `THRESHOLDS`；不动 `pulse_tables.py` 的 STAGES 顺序。

### 验收
两维各出改前／改后读数；harness 两跑 sha16 相同；`py_compile` rc=0。

## W3-2 sulk＋boredom

### 判据
over_sulk／over_bored gate% 落 2–8%，不再超发。

### 边界
只动这两维的阈值与源；不动动作表。

### 验收
3 seed 各出 gate%；超发即红。

## W3-3 joy＋fatigue

### 判据
joy p95 落带；fatigue 峰值可达其阈值（现 0 拍，需证明可达或改口径）。

### 边界
只动 joy／fatigue 的 base／decay／阈值。

### 验收
改前 0 拍、改后 ≥1 拍的读数并附命令。

## W3-4 desire＋closeness

### 判据
desire 至少 2/3 seed 可达；closeness 的 light／clear 档各有命中。

### 边界
只动这两维；不碰 `TASTE_*` 常量。

### 验收
逐 seed 出命中拍数与占比。

## W3-5 复验

### 判据
跑 `spec/harness-5s.py --ticks 200 --seed 7` 两次，SELF sha16 相同；八维读数表齐全。

### 边界
只读复跑，不改任何参数。

### 验收
两次输出与八维表同件落 _logs；缺一维即红。
