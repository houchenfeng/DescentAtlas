# DescentAtlas 单帧读取示例

用 Python 3.10 或更高版本，在 `inspect_descent.py` 所在目录运行下列命令。路径参数指向已解压的数据目录，可替换为实际路径。脚本按需读取一帧，只打印结果，不生成副本或修改数据。数组形状按高、宽、可选通道数排列。

```sh
python -m pip install numpy pillow
```

## 小样例

按需下载和解压实拍或仿真样例。实拍样例仅含一帧，省略 `--frame`。仿真样例选第 1 号记录，便于查看非空事件流。

```sh
python inspect_descent.py DescentAtlas-Real-CE6
python inspect_descent.py DescentAtlas-Pilot-Sample/CE6_replay --frame 1
```

## 完整库实拍

将 `00_COMMON` 和目标任务各卷解压至同一目录。下面假设该目录名为 `v1`，包含 `release/events/tables/frames.csv` 和 `data/`。按已下载任务选择一条命令。

```sh
python inspect_descent.py v1 --event CE6 --frame 498
python inspect_descent.py v1 --event SLIM --frame 0
```

已有独立序列目录时，可用 `python inspect_descent.py v1/Sequences/01_Moon/04_CE6 --frame 498`。在索引根目录运行时可把 `v1` 换成 `.`，并相应调整脚本路径。

- `--frame` 使用下降序列从零开始的 `frame_idx`。嫦娥六号第 498 号记录对应 `CE6/1_0416`。图像与 `z_m` 均为 1728 × 2352，有效深度中位数约 20.7014 米。
- 用 `valid`、有限值和正值联合筛选深度。实拍深度来自参考地形。地形与位姿可能共享控制信息，无法据此验证独立测距精度。
- `K` 是内参矩阵，`dist` 是畸变参数，`T_cw` 从世界坐标变换到相机坐标。仅在 `pose_valid=1` 时使用位姿。SLIM 第 3 号记录只有图像。两项实拍数据的 `order_only` 时间标签只用于排序。

## 完整航次仿真

从 `12_Simulation_Pilot` 取 `DescentAtlas-Pilot-00-Toolkit.zip` 和 `DescentAtlas-Pilot-CE6-01-replay.zip`，一起解压至单独目录。

```sh
python inspect_descent.py DescentAtlas-MissionSim/Sequences/CE6_replay --frame 1
```

- 输出是任务光照下的模拟传感器数据。单目、双目左、双目右、鱼眼和运动相机各用自己的 `<cam>_z_m` 和 `<cam>_T_cw`。深度是光轴 Z，单位米。用 `(<cam>_mask & 1) != 0` 取有效区。运动相机逐行使用 `action_T_cw_rows` 和 `action_time_s_rows`。
- 第 1 号记录的鱼眼为 448 × 448，事件相机为 144 × 192。区间内有 38,784 条事件，`t_us` 为微秒，`polarity` 的 +1 表示变亮，−1 表示变暗。第 0 帧无前一时刻，事件流为空。`events_z_m` 对应区间末端。
- 激光雷达记录沿光束的斜距。用 `valid` 筛选参考值 `range_m`，用 `returned` 筛选模拟测量 `range_measured_m` 和点云 `xyz_measured_m`。第 1 号记录的 12,288 束中有 12,156 个模拟回波。
