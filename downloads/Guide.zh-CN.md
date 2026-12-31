# DescentAtlas 下载与使用指南

[按序列选卷](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh#plan) · [立即试读多传感器样例](https://houchenfeng.github.io/DescentAtlas/downloads/DescentAtlas-Pilot-Sample.zip) · [下载接收工具](https://houchenfeng.github.io/DescentAtlas/downloads/DescentAtlas-StartHere.zip) · [全部 157 个文件](https://houchenfeng.github.io/DescentAtlas/downloads/DescentAtlas-archives.csv) · [English](https://houchenfeng.github.io/DescentAtlas/downloads/Guide.en.md)

**[北航云盘 · 按需下载](https://bhpan.buaa.edu.cn/link/AAEF7D7CC3FD3E47609810A041CF8A5479)** · 永久有效，免登录、免提取码，仅浏览和下载。

## 选择下载范围

| 想做什么 | 所需内容 | ZIP 数量 | 下载量 |
|---|---|---:|---:|
| 看懂事件、鱼眼和激光雷达 | 上方多传感器样例，两个连续时刻，含读取脚本 | 1 | 17.90 MB |
| 先做一次真实月球下降 | [SLIM 精简方案](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&p=slim#plan)，含 90 帧 | 2 | 1.06 GB |
| 跑嫦娥六号下降序列 | [按序列取卷](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&event=CE6#plan)，两卷公共数据加 CE6 第 001–007 卷 | 9 | 13.32 GB |
| 保留嫦娥六号的任务上下文 | 两卷公共数据加 CE6 全部 13 卷 | 15 | 21.37 GB |
| 只要月球、火星、贝努的多传感器仿真 | [Pilot 9 条](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&p=pilot#plan)，含仿真工具包 | 10 | 4.06 GB |
| 取主库全部数据 | [v1.0](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&p=main#plan)，20 次实拍和 39 条仿真 | 119 | 180.75 GB |
| 只取 68 条下降所需的卷 | [全部序列](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&p=events#plan)，共享卷只取一次 | 112 | 163.62 GB |
| 保留完整发布内容 | [全库](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&p=full#plan)，主库 119 卷、Pilot 10 卷、指南 1 卷，另有 27 个小文件 | 130 | 184.82 GB |

1 GB 为 10 亿字节。按序列下载会省去只含其他记录或配套资料的卷，选中一卷仍会拿到卷内其他文件。主库目录共 24,504 条记录，其中 20,447 帧属于下降事件。9 条 Pilot 航迹另计。整库若同时保留 ZIP 和解压结果约占 370 GB，建议准备 400 GB 以上可用空间。额外复制数据或保留云盘打包的外层 ZIP 还需更多空间。

## 1　先试读两个时刻

解压多传感器样例，在 `DescentAtlas-Pilot-Sample` 目录打开终端。使用 Python 3.10 或更高版本。Windows 如只提供 `py` 命令，可把下文的 `python` 换为 `py`。

~~~sh
python -m pip install numpy pillow
python inspect_descent.py CE6_replay --frame 1
~~~

输出应包含 448 × 448 等距鱼眼图、360 行快门位姿、38,784 个亮度变化事件和 12,156 个带噪激光回波。首时刻没有上一个区间，事件数组为空。这里的两个时刻来自月面仿真，正式评测须取完整航迹。

## 2　保留网盘目录结构

下载接收工具 ZIP 并解压到一个新的数据根目录。工具包复现网盘中的 `00_StartHere`、任务说明和 Pilot 的清单，同时附上本指南和读取脚本。已经拿到整库的读者可以直接使用网盘里的接收脚本。接收脚本与 `manifest.json` 放在指南 ZIP 旁边。若需要单帧示例，可单独保存 [inspect_descent.py](https://houchenfeng.github.io/DescentAtlas/downloads/inspect_descent.py) 到数据根目录。

在官网按[任务](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh#by-mission)或[下降序列](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh#plan)选卷，点击「保存文件清单」。打开清单中的北航云盘链接，点击文件夹名 `DescentAtlas数据集` 进入目录。按清单逐个打开子目录，勾选需要的 ZIP，点击上方的「下载」。例如嫦娥六号下降需要 `00_COMMON` 的 001–002 和 `04_Moon_CE6` 的 001–007，合计 9 卷。公共卷只取一次。

若浏览器额外打包了一层，先取出里面的独立 ZIP。不要拼接卷，也不要让浏览器把同名文件改成带 `(1)` 的名称。下面只是目录示意。

~~~text
00_StartHere/
    receive_descentatlas.py
    receive_pilot.py
    manifest.json
    SHA256SUMS
    DescentAtlas-00-Guide.zip
00_COMMON/
    DescentAtlas-v1.0-COMMON-002.zip
05_Moon_SLIM/
    DescentAtlas-v1.0-SLIM-001.zip
12_Simulation_Pilot/
    SHA256SUMS-Pilot.txt
    00_Toolkit/DescentAtlas-Pilot-00-Toolkit.zip
    01_Moon_CE6/DescentAtlas-Pilot-CE6-01-replay.zip
~~~

下列命令均在包含 `00_StartHere` 的数据根目录执行。选一条合适的路线即可。接收脚本离线运行，解压时会检查选定卷。每次新建序列目录或还原 Pilot 都使用新的输出目录。若多次试用不同方案，换一个空的工作目录。

### 先跑 SLIM 月面实拍

只需上图中的 COMMON-002 与 SLIM-001 两卷，再加 `00_StartHere` 中的 `receive_descentatlas.py`、`manifest.json` 和 `SHA256SUMS`。预留约 2.5 GB。

~~~sh
python 00_StartHere/receive_descentatlas.py --manifest 00_StartHere/manifest.json --archive-dir . --part DescentAtlas-v1.0-COMMON-002.zip --part DescentAtlas-v1.0-SLIM-001.zip --output Atlas
python Atlas/release/events/build_folders.py --root Atlas --event SLIM
python inspect_descent.py Atlas --event SLIM --frame 0
~~~

打开 `Atlas/Sequences/01_Moon/05_SLIM/preview.html`。90 帧中 89 帧配有参考几何，55 帧进入默认评测。只有帧序可信，播放速度不能换算成实拍帧率。

### 完整下载嫦娥六号任务

下载 `00_COMMON` 中两卷和 `04_Moon_CE6` 中全部 13 卷。若只下载事件所需的 9 卷，请改用选卷页生成的 `--part` 命令。

~~~sh
python 00_StartHere/receive_descentatlas.py --manifest 00_StartHere/manifest.json --archive-dir . --mission COMMON --mission CE6 --output Atlas
python Atlas/release/events/build_folders.py --root Atlas --event CE6
python inspect_descent.py Atlas --event CE6 --frame 498
~~~

### 单条多传感器仿真

在 `12_Simulation_Pilot` 保留 `SHA256SUMS-Pilot.txt`、`00_Toolkit` 和所选航次 ZIP。以月面任务轨迹回放为例，共 601.91 MB。使用 `00_StartHere/receive_pilot.py`。无需下载主库公共卷。

~~~sh
python 00_StartHere/receive_pilot.py --sequence CE6_replay --output Pilot
python inspect_descent.py Pilot/DescentAtlas-MissionSim/Sequences/CE6_replay --frame 1
~~~

打开 `Pilot/DescentAtlas-MissionSim/index.html`。航迹用 `CE6`、`M20` 或 `OREX` 加 `_replay`、`_vertical`、`_divert` 标识。多选时可重复 `--sequence`。

### 整库还原

从北航网盘保存全部 14 个顶层目录，或用接收工具包加 129 个科学数据卷。主库和 Pilot 分开解压，指南使用独立目录。

~~~sh
python 00_StartHere/receive_descentatlas.py --manifest 00_StartHere/manifest.json --archive-dir . --require-all --output Atlas
python Atlas/release/events/build_folders.py --root Atlas --out Atlas/AllEvents
python 00_StartHere/receive_pilot.py --all --output Pilot
python -m zipfile -e 00_StartHere/DescentAtlas-00-Guide.zip .
~~~

打开 `Atlas/AllEvents/index.html`、`Pilot/DescentAtlas-MissionSim/index.html` 和 `DescentAtlas-Guide/README.zh-CN.md`。默认建序列用同盘硬链接，源文件和链接均应只读。跨盘或不支持硬链接时在建目录命令末尾加 `--mode copy`，预留复制空间。若只需要 v1.0，执行前两条。仅需原库 39 条仿真的全部资料时，第一条用 `--mission COMMON --mission SIM` 替换 `--require-all`，建目录时按所选事件指定 `--event`。

## 3　按任务找卷

下表列出每个目录自身的 ZIP 体积。完整主库任务要另外取一次 `00_COMMON`。Pilot 按航次取卷，另取一次 `00_Toolkit`。小文件不计入表内体积。

| 网盘目录 | 内容 | ZIP | 下载量 |
|---|---|---:|---:|
| `00_StartHere` | 指南与索引 | 1 | 5.16 MB |
| `00_COMMON` | 主库公共卷 | 2 | 2.12 GB |
| `01_Moon_CE3` | 嫦娥三号 | 11 | 17.42 GB |
| `02_Moon_CE4` | 嫦娥四号 | 12 | 18.23 GB |
| `03_Moon_CE5` | 嫦娥五号 | 8 | 12.21 GB |
| `04_Moon_CE6` | 嫦娥六号 | 13 | 19.26 GB |
| `05_Moon_SLIM` | SLIM | 1 | 551.50 MB |
| `06_Moon_BG1` | 蓝色幽灵一号 | 4 | 6.37 GB |
| `07_Mars_M20` | 火星 2020 · 毅力号 | 40 | 63.55 GB |
| `08_Mars_MSL` | 火星科学实验室 · 好奇号 | 6 | 8.77 GB |
| `09_Asteroid_H2` | 隼鸟二号与 MASCOT | 4 | 5.63 GB |
| `10_Asteroid_OREX` | OSIRIS-REx | 3 | 4.25 GB |
| `11_Simulation` | 主库 39 条仿真 | 15 | 22.38 GB |
| `12_Simulation_Pilot/00_Toolkit` | Pilot 公共工具 | 1 | 144.97 MB |
| `12_Simulation_Pilot/01_Moon_CE6` | 月球 · 3 条 | 3 | 1.35 GB |
| `12_Simulation_Pilot/02_Mars_M20` | 火星 · 3 条 | 3 | 1.40 GB |
| `12_Simulation_Pilot/03_Bennu_OREX` | 贝努 · 3 条 | 3 | 1.16 GB |

## 4　读数据和评测

- **主库**　按 `frames.csv` 与原始 `uid` 关联影像、深度、相机和位姿。实拍几何可能来自地形配准或导航推算。部分位姿与使用的参考地形相关，不能将其视为独立测距真值。用 `score_candidate=1` 和 `valid` 掩码评测，跳过缺测。四幅 `H2_MASCOT` 影像仅供浏览。
- **Pilot**　每条航迹含 72 个时刻。`mission`、`grazing`、`cross` 是同一航迹的三种光照。`mono`、`left`、`right`、`fisheye`、`action` 分别为单目、双目左右、鱼眼、卷帘快门运动相机。`geometry/*.npz` 中 `*_z_m` 是米制光轴深度，有效位为 `(mask & 1) != 0`。`T_cw` 从世界坐标变换到相机坐标。运动相机精确投影要用逐行位姿。
- **事件与点云**　`events/*.npz` 在任务光照下记录 `t_us, x, y, polarity`，时间从仿真航次开始计。`lidar/*.npz` 中 `range_m` 为欧氏斜距，带噪测距使用 `range_measured_m` 和 `returned`。这些是仿真输出。网页上的 GIF 为浏览预览，旧归档中的预览抽帧可能不同。定量计算请使用原始数据。

以单独生成的 SLIM 目录为例，按 `frame_idx` 六位编号把米制光轴深度保存到 `pred/SLIM/000000.npy` 等文件中，尺寸与参考深度一致。整库模式下用 `AllEvents` 替代 `Sequences`。预测与结果均放在数据目录外。

~~~sh
python Atlas/Sequences/01_Moon/05_SLIM/evaluate.py --pred pred/SLIM --out slim-results.json
~~~

仿真评测示例使用完整的 72 个鱼眼预测文件。

~~~sh
python Pilot/DescentAtlas-MissionSim/Sequences/CE6_replay/evaluate.py --sensor fisheye --pred pred/CE6_replay
~~~

## 5　常见问题

- **报缺卷**　检查当前目录、文件原名和外层打包。`--mission` 会要求完整任务。只下了事件卷就用选卷页生成的 `--part` 命令。下载中断时只补缺失卷。
- **已存在输出目录**　主库同一接收命令可重试。序列生成器与 Pilot 接收器需要新的输出目录。请勿覆盖已有研究结果。
- **只有少量图片**　官网的小样例、目录和 GIF 用于快速了解格式。完整图像、掩码、位姿及大部分原始数据需从相应科学数据卷读取。
- **标注和引用**　保留 `sources.csv`、原始 UID 与任务署名，引用或再分发前阅读[来源说明](https://houchenfeng.github.io/DescentAtlas/sources.html?lang=zh)和库内 `docs/rights/`。[论文](https://houchenfeng.github.io/DescentAtlas/paper/DescentAtlas.pdf) · [BibTeX](https://houchenfeng.github.io/DescentAtlas/paper/DescentAtlas.bib)。
