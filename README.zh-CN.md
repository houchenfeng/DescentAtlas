# DescentAtlas

[下载与使用指南](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh) · [直接下载多传感器样例](downloads/DescentAtlas-Pilot-Sample.zip)

**月球下降、火星着陆与小行星进近的影像、深度和相机位姿**

[中文官网](https://houchenfeng.github.io/DescentAtlas/?lang=zh) · [主库 120 个 GIF](https://houchenfeng.github.io/DescentAtlas/gifs.html?lang=zh) · [59 次下降事件](https://houchenfeng.github.io/DescentAtlas/sequences.html?event=CE6&lang=zh) · [逐帧目录](https://houchenfeng.github.io/DescentAtlas/catalogue.html?lang=zh) · [中文图解指南](paper/DescentAtlas-Guide-zh.pdf) · [英文论文与附录](paper/DescentAtlas.pdf) · [BibTeX](paper/DescentAtlas.bib) · [英文说明](README.md)

[多传感器仿真 · 9 条航迹，54 个独立 GIF](https://houchenfeng.github.io/DescentAtlas/simulation.html?lang=zh)以嫦娥六号、毅力号和 OSIRIS-REx 三处任务区域的地形为基础。每处包含轨迹回放、垂直下降、侧向机动。单目、双目左右、鱼眼、运动相机和事件相机各保留全部 72 个时刻。预览采用任务光照。试验数据与 v1.0 的 59 次下降分开统计。仿真深度不能作为实拍的独立测距真值。可下载[逐帧清单](downloads/pilot-gif-frames.json)。

![嫦娥六号降落相机拍摄的月面](assets/overview.jpg)

从[嫦娥六号接近月背](https://houchenfeng.github.io/DescentAtlas/sequences.html?event=CE6&lang=zh)到[毅力号降落火星](https://houchenfeng.github.io/DescentAtlas/sequences.html?event=M20&lang=zh)，DescentAtlas 按实际飞行作业组织影像。用 `uid` 回查原始观测、相机、时标、来源和可用的几何参考。

| 来源 | 下降事件 | 事件内影像 | 深度与位姿配对 | 默认评测 |
| --- | ---: | ---: | ---: | ---: |
| 月球 · 嫦娥三至六号、SLIM、蓝色幽灵一号 | 6 | 9,661 | 9,201 | 8,549 |
| 火星 · 毅力号、好奇号 | 2 | 5,351 | 4,956 | 4,324 |
| 龙宫与本努 · 隼鸟二号、MASCOT、OSIRIS-REx | 12 | 681 | 643 | 448 |
| 仿真 · 月球、火星、丝川与爱神星 | 39 | 4,754 | 4,754 | 4,754 |
| **合计** | **59** | **20,447** | **19,554** | **18,075** |

[完整目录](https://houchenfeng.github.io/DescentAtlas/catalogue.html?lang=zh)共 24,504 张，含[事件内影像](https://houchenfeng.github.io/DescentAtlas/catalogue.html?event=all&lang=zh)及 4,057 张进近区间外的实拍记录。

- **20 次实拍进近**共 15,693 张。其中 14,800 张配有深度与位姿，13,321 张进入默认评测。嫦娥三至六号各计一次着陆，悬停和相机模式切换保留在同一次作业中。MASCOT 仅有四张自由落体影像。
- **39 次仿真飞行**覆盖 13 个地点、52 路相机流和 3,506 个时刻，含 1,248 对同步双目观测。划分数据时请保留原分组。
- **147 个可选严格窗口**标记了 51 次事件中的 12,348 张影像。每个窗口至少五张，要求有效深度中位数和相机接近指标逐帧下降，深度总降幅至少 5%。窗口数不计入事件总数。

## 浏览影像和深度

首页可旋转查看嫦娥六号 0416 与火星 2020 RDC 03240 的三维地形，保持 **1:1 等比例**。主库的 [120 个 GIF](https://houchenfeng.github.io/DescentAtlas/sources.html?lang=zh#gifs-zh) 按相机、模式、分辨率和波段分别生成，每个 GIF 只显示一次下降中的一路影像。左右目独立显示各自深度。114 条保留全部帧。嫦娥三至六号、火星 2020、好奇号的主镜头按序抽帧，覆盖各自首尾。播放节奏只用于预览，色标对应本帧有效光轴深度的第 1 至第 99 百分位。详见[动图取帧表](downloads/gif-frames.json)。

## 完整库与选卷指南

**[下载与使用指南](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh)** · [全部文件清单](downloads/DescentAtlas-archives.csv) · [双语速查表](paper/DescentAtlas-Quickstart.pdf) · [离线说明](downloads/Guide.zh-CN.md) · [Python 读取脚本](downloads/inspect_descent.py)

[北航云盘 · 打开公开目录按需下载](https://bhpan.buaa.edu.cn/link/AAEF7D7CC3FD3E47609810A041CF8A5479) · 永久有效，免登录、免提取码，仅浏览和下载。

进入 **DescentAtlas数据集**，按[任务目录](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh#by-mission)或[下降序列](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh#plan)选择所需分卷。在北航云盘勾选 ZIP，点击上方的「下载」。保留原文件名和子目录。公共卷只需下载一次。

完整库共 **130 个 ZIP，184.82 GB**。含主库 119 卷、Pilot 10 卷和 1 个指南 ZIP，另有 27 个小文件。保留压缩包与解压结果约需 370 GB。先选 [SLIM 实拍两卷，1.06 GB](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&p=slim#plan)、[嫦娥六号下降，13.32 GB](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&event=CE6#plan) 或 [9 条多传感器仿真，4.06 GB](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&p=pilot#plan)。[选取所有 68 条下降](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&p=events#plan)共 112 卷，另有 17 卷上下文或配套资料和 1 个指南卷属于完整库。请保留所有文件的原名，主库与 Pilot 分开还原。

<details>
<summary>按网盘目录选择完整任务，含公共卷</summary>

| 任务 | 网盘目录 | 下降序列 | 含公共卷 | 下载量 |
|---|---|---:|---:|---:|
| [嫦娥三号](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&mission=CE3#plan) | `01_Moon_CE3` | 1 | 13 | 19.54 GB |
| [嫦娥四号](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&mission=CE4#plan) | `02_Moon_CE4` | 1 | 14 | 20.35 GB |
| [嫦娥五号](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&mission=CE5#plan) | `03_Moon_CE5` | 1 | 10 | 14.33 GB |
| [嫦娥六号](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&mission=CE6#plan) | `04_Moon_CE6` | 1 | 15 | 21.37 GB |
| [SLIM](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&mission=SLIM#plan) | `05_Moon_SLIM` | 1 | 3 | 2.67 GB |
| [蓝色幽灵一号](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&mission=BG1#plan) | `06_Moon_BG1` | 1 | 6 | 8.49 GB |
| [火星 2020 · 毅力号](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&mission=M20#plan) | `07_Mars_M20` | 1 | 42 | 65.67 GB |
| [火星科学实验室 · 好奇号](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&mission=MSL#plan) | `08_Mars_MSL` | 1 | 8 | 10.89 GB |
| [隼鸟二号与 MASCOT](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&mission=H2#plan) | `09_Asteroid_H2` | 9 | 6 | 7.75 GB |
| [OSIRIS-REx](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&mission=OREX#plan) | `10_Asteroid_OREX` | 3 | 5 | 6.37 GB |
| [主库 39 条仿真](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&mission=SIM#plan) | `11_Simulation` | 39 | 17 | 24.50 GB |
| [月球 · 3 条](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&mission=pilot-CE6#plan) | `12_Simulation_Pilot/01_Moon_CE6` | 3 | 4 | 1.49 GB |
| [火星 · 3 条](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&mission=pilot-M20#plan) | `12_Simulation_Pilot/02_Mars_M20` | 3 | 4 | 1.55 GB |
| [贝努 · 3 条](https://houchenfeng.github.io/DescentAtlas/download.html?lang=zh&mission=pilot-OREX#plan) | `12_Simulation_Pilot/03_Bennu_OREX` | 3 | 4 | 1.31 GB |

跨任务合并时，主库和 Pilot 各自的公共卷只下载一次。

</details>

## 官网直接下载

| 文件 | 内容 | MB |
| --- | --- | ---: |
| [逐帧目录](downloads/DescentAtlas-v1.0-catalog.zip) | 全部 24,504 帧、41 列、相机流与来源、离线核验和检索 | 3.00 |
| [下降序列评测工具包](downloads/DescentAtlas-SequenceKit.zip) | 59 次事件、逐帧顺序、可选窗口、目录生成与评测脚本 | 3.51 |
| [嫦娥六号实拍](downloads/DescentAtlas-Real-CE6.zip) | LCAM-1 0416，2,352 × 1,728 单色图、参考深度、掩码、标定、位姿与原始产品号 | 13.97 |
| [月球仿真](downloads/DescentAtlas-Sim-L17b.zip) | 阿波罗 17 号着陆区地形，L17b 左目连续 032–034，测试集 | 11.74 |
| [火星 2020 实拍](downloads/DescentAtlas-Real-M20.zip) | RDC 03240，RGB、参考深度、掩码、标定、位姿与原始产品号 | 6.29 |
| [火星仿真](downloads/DescentAtlas-Sim-MPHX.zip) | 凤凰号着陆区地形，MPHX 左目连续 024–026，训练集 | 11.46 |
| [接收工具包](downloads/DescentAtlas-StartHere.zip) | 接收脚本、清单与双语指南 | 5.26 |
| [多传感器仿真样例](downloads/DescentAtlas-Pilot-Sample.zip) | 月面连续两个时刻，含双目、鱼眼、卷帘快门、事件流与激光点云 | 17.90 |

多传感器样例解压后，在 `DescentAtlas-Pilot-Sample` 目录执行 `python -m pip install numpy pillow` 和 `python inspect_descent.py CE6_replay --frame 1`。第 0 号记录没有前一时刻，事件包为空。主库[事件索引](downloads/sequences.csv)与 [Pilot 取帧表](downloads/pilot-gif-frames.json)分开。

将 ZIP、[SHA256SUMS](downloads/SHA256SUMS) 与 [verify_downloads.py](downloads/verify_downloads.py) 放在同一目录。用 Python 3.10 或以上运行 `python verify_downloads.py` 校验已下载的包。分别解压后，在样例的 `example.py` 所在目录运行以下命令。

~~~sh
python -m pip install numpy pillow
python example.py
python example.py --cloud view.ply
~~~

## 单次事件评测

在解压后的工具包目录中运行以下命令，假定完整科学库位于 `../DescentAtlas`。生成的硬链接请只读使用。预测和结果存放在事件目录之外。

~~~sh
python build_folders.py --root ../DescentAtlas --event CE6
cd ../DescentAtlas
python Sequences/01_Moon/04_CE6/evaluate.py --check
python Sequences/01_Moon/04_CE6/evaluate.py --pred ../pred/CE6 --out ../results/CE6.json
~~~

按事件内原始 `frame_idx` 从零开始用六位数字命名，如 `000000.npy`，也支持含 `z_m` 的 NPZ。深度为米制光轴 Z，形状与各帧参考网格一致。可加 `--poses ../poses/CE6.npz` 提交 `uid` 和世界到相机的 `T_cw`。默认按 `score_candidate` 评测，另可选 `--subset strict_window`。批量评测见工具包内 `BATCH.md`。

十次实拍事件支持仪器时标间隔，另十次只支持帧序。跨帧分析前请核对相机与时标。实拍位姿与地形可能共享控制信息，分数表示与参考几何的一致性。仿真误差请相对渲染场景单独报告。

## 来源与引用

[实拍来源](downloads/sources.csv) · [仿真地形](downloads/terrains.csv) · [署名与获取说明](https://houchenfeng.github.io/DescentAtlas/sources.html?lang=zh)

嫦娥三至六号的降落相机影像来自[月球与行星科学数据发布系统](https://moon.bao.ac.cn/mall/moonDATA)。科学数据由国家国防科技工业局提供。请按[数据管理办法](https://www.cnsa.gov.cn/n6758823/n6758839/c6805196/content.html)履行对应署名和报备要求。来源表分列归档中的 dataLevel 和 dataCatalogueId，例如嫦娥六号分别是 394 与 513。

嫦娥六号近景使用[着陆区地形成果](https://zenodo.org/records/14934337)。月球仿真的 L17b 地形来自 [LROC 阿波罗 17 号数字地形](https://pds.lroc.im-ldi.com/data/LRO-L-LROC-5-RDR-V1.0/LROLRC_2001/DATA/SDP/NAC_DTM/APOLLO17/NAC_DTM_APOLLO17.TIF)。

毅力号影像由 NASA/JPL-Caltech 提供，参见 [NASA PDS](https://doi.org/10.17189/ccya-fk09) 与 [USGS 杰泽罗地形](https://doi.org/10.5066/P9REJ9JN)。火星仿真场景的上游地形来自 NASA/JPL-Caltech/UArizona 和[美国地质调查局](https://stac.astrogeology.usgs.gov/docs/data/mars/hirise_dtms/)。MPHX 的轨迹和影像为模拟生成。

引用 [DescentAtlas](paper/DescentAtlas.bib) 时请一并注明实际使用的任务和产品。各来源沿用各自条款。Manrope 字体使用 [SIL 开放字体许可](assets/Manrope-LICENSE.txt)。
