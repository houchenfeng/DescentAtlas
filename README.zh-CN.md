# DescentAtlas

**月球下降、火星着陆与小行星采样进近的影像、深度和相机位姿**

[中文官网](https://houchenfeng.github.io/DescentAtlas/?lang=zh) · [下降序列](https://houchenfeng.github.io/DescentAtlas/sequences.html?lang=zh) · [逐帧目录](https://houchenfeng.github.io/DescentAtlas/catalogue.html?lang=zh) · [中文图解指南](paper/DescentAtlas-Guide-zh.pdf) · [英文论文与附录](paper/DescentAtlas.pdf) · [英文说明](README.md)

![嫦娥六号降落相机 0416 帧的月面局部起伏与任务概览](assets/overview.jpg)

从[嫦娥六号接近月背](https://houchenfeng.github.io/DescentAtlas/sequences.html?clip=CE6_M1_0401-0415&lang=zh)到[毅力号进入杰泽罗撞击坑](https://houchenfeng.github.io/DescentAtlas/sequences.html?clip=M20_RDC_02990-03971&lang=zh)，使用原始观测标识 `uid` 关联每帧的相机、深度、位姿、时标和来源。全库保留原始记录，另建专用于连续下降评测的子集。

| 来源 | 全部影像 | 独立评测片段 | 片段内影像 |
| --- | ---: | ---: | ---: |
| 月球 · 嫦娥三至六号、SLIM、蓝色幽灵一号 | 13,458 | 57 | 3,927 |
| 火星 · 毅力号、好奇号 | 5,358 | 31 | 3,486 |
| 小天体 · 隼鸟二号、OSIRIS-REx | 934 | 7 | 181 |
| 仿真 · 月球、火星、丝川和爱神星 | 4,754 | 52 | 4,754 |
| **总计** | **24,504** | **147** | **12,348** |

115 条源相机流包含多种阶段。19,750 帧实拍中，15,693 帧位于进近窗口，14,800 帧具有位姿和至少一个有效深度像素。经过连续性与下降趋势筛选，7,594 帧实拍可用于逐段比较。39 次仿真飞行对应 3,506 个时刻，含 1,248 对同步双目观测。划分数据时保持原分组。

## 如何看不同天体

- **月球**。缺少大气散射，光照方向对坑缘和阴影反差影响显著。嫦娥六号近景位姿和局部地形可能共享控制信息。首页从 0416 帧开始，局部起伏默认垂直放大 4 倍。
- **火星**。大气尘埃会影响远处纹理的对比度。毅力号 RDC 与好奇号 MARDI 使用不同的相机模型和时标。首页可切换到 RDC 03240 帧，局部起伏默认放大 8 倍。下载的米制深度保持原尺度。
- **小天体**。局部岩块、表面曲率和触地后的回升会影响接近判断。相机到天体中心的距离不能用作单个像素的深度。

[9 条动图](https://houchenfeng.github.io/DescentAtlas/?lang=zh#clips)左侧为全画幅影像，同段采用固定显示范围。右侧为光轴深度，每帧色标采用有效值的第 1 至 99 百分位。播放速度已调整，原编号和取样位置见[动图取帧表](downloads/gif-frames.json)。下载整个网站后，可在支持 JavaScript 和 DecompressionStream 的浏览器中离线打开 index.html。

## 公开下载

| 文件 | 内容 | MB |
| --- | --- | ---: |
| [逐帧目录](downloads/DescentAtlas-v1.0-catalog.zip) | 全部 24,504 帧、41 列、相机流与来源、离线核验和检索 | 3.00 |
| [下降序列评测工具包](downloads/DescentAtlas-SequenceKit.zip) | 147 段的逐帧表、全部观测的选取与排除记录、文件夹生成与单段和批量评测代码 | 1.95 |
| [嫦娥六号实拍](downloads/DescentAtlas-Real-CE6.zip) | LCAM-1 0416，2,352 × 1,728 单色图、参考深度、掩码、标定、位姿与原始产品号 | 13.97 |
| [月球仿真](downloads/DescentAtlas-Sim-L17b.zip) | 阿波罗 17 号着陆区地形，L17b 左目连续 032–034，测试集 | 11.74 |
| [火星 2020 实拍](downloads/DescentAtlas-Real-M20.zip) | RDC 03240，RGB、参考深度、掩码、标定、位姿与原始产品号 | 6.29 |
| [火星仿真](downloads/DescentAtlas-Sim-MPHX.zip) | 凤凰号着陆区地形，MPHX 左目连续 024–026，训练集 | 11.46 |

当前公开目录覆盖全部记录。四组样例共 8 帧，附带对应几何。可单独下载[分段表](downloads/sequences.csv)。生成 147 个实图目录及评测模型需要本地完整科学库。实拍样例只保留完整几何包的部分字段，按样例的摘要校验，再通过 uid 回查原件摘要。

将 ZIP、[SHA256SUMS](downloads/SHA256SUMS) 与 [verify_downloads.py](downloads/verify_downloads.py) 放在同一目录。Python 3.10 以上运行 `python verify_downloads.py` 只校验已有包，加 `--all` 要求六包齐全。各包解压到独立文件夹。目录包运行 `python verify.py --uid CE6/1_0416`，工具包运行 `python verify_kit.py`。在任一样例的 example.py 所在目录运行以下命令。

~~~sh
python -m pip install numpy pillow
python example.py
python example.py --cloud view.ply
~~~

## 每段单独评测

只连接同一源相机流的原始相邻观测。阶段、参考、相机模式、尺寸或时间条件发生变化时切段。每帧至少一半像素有效，整幅有效光轴深度的中位数和相机接近指标须逐帧下降。片段至少 5 帧，总降幅至少 5%。此规则偏向参考覆盖较好、下降平稳的片段，完整库保留所有未入选帧。工具包内的 tables/validation.csv 逐段列出相机类型、像素位深、有效像素总数与文件校验数量。

进入工具包目录，把示例中的 ../DescentAtlas 换成完整库的路径。默认使用同盘硬链接，请只读加载原件。将单段完整复制到其他设备即可独立使用。

~~~sh
python build_folders.py --root ../DescentAtlas --clip CE6_M1_0401-0415
cd ../DescentAtlas/Sequences/01_Moon/04_CE6/CE6_M1_0401-0415
python evaluate.py --check
python evaluate.py --pred ./predictions --out ./result.json
python evaluate.py --poses ./predicted_poses.npz
~~~

每段从 000000.npy 开始，深度预测为与相机同尺寸的 H × W 米制光轴 Z，也支持带 z_m 字段的 NPZ。位姿预测包含同序 uid 和世界到相机的 T_cw。按参考有效区域计算，段与段之间重置状态。工具包中的 evaluate_sequences.py 支持按任务或片段批量评测，每段输出一行，详见 BATCH.md。

实拍的 20 段有仪器时标，75 段只支持按帧序对照，不能据此推断速度。52 段仿真保留相对时间。实拍地形与导航可能共享控制信息，结果只说明与参考几何的一致性。仿真结果相对于渲染几何独立报告。

## 来源与引用

[实拍来源](downloads/sources.csv) · [仿真地形](downloads/terrains.csv) · [署名与获取说明](https://houchenfeng.github.io/DescentAtlas/sources.html?lang=zh)

嫦娥三至六号的降落相机影像来自[月球与行星科学数据发布系统](https://moon.bao.ac.cn/mall/moonDATA)。科学数据由国家国防科技工业局提供。请按[数据管理办法](https://www.cnsa.gov.cn/n6758823/n6758839/c6805196/content.html)履行对应署名和报备要求。来源表分列归档中的 dataLevel 和 dataCatalogueId，例如嫦娥六号分别是 394 与 513。

嫦娥六号近景使用[着陆区地形成果](https://zenodo.org/records/14934337)。月球仿真的 L17b 地形来自 [LROC 阿波罗 17 号数字地形](https://pds.lroc.im-ldi.com/data/LRO-L-LROC-5-RDR-V1.0/LROLRC_2001/DATA/SDP/NAC_DTM/APOLLO17/NAC_DTM_APOLLO17.TIF)。

毅力号影像由 NASA/JPL-Caltech 提供，参见 [NASA PDS](https://doi.org/10.17189/ccya-fk09) 与 [USGS 杰泽罗地形](https://doi.org/10.5066/P9REJ9JN)。火星仿真场景的上游地形来自 NASA/JPL-Caltech/UArizona 和[美国地质调查局](https://stac.astrogeology.usgs.gov/docs/data/mars/hirise_dtms/)。MPHX 的轨迹和影像为模拟生成。

引用 [DescentAtlas](paper/DescentAtlas.bib) 时请一并注明实际使用的任务和产品。各来源沿用各自条款。Manrope 字体使用 [SIL 开放字体许可](assets/Manrope-LICENSE.txt)。
