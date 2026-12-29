# DescentAtlas

**面向多天体下降深度与相机位姿估计的真实与仿真数据集**

[English](README.md) · [论文与附录](paper/DescentAtlas.pdf) · [逐帧目录](downloads/DescentAtlas-v1.0-catalog.zip) · [实拍样例](downloads/DescentAtlas-Real-M20.zip) · [仿真样例](downloads/DescentAtlas-Sim-MPHX.zip) · [引用条目](paper/DescentAtlas.bib)

![DescentAtlas 1.0 项目页和火星 2020 第 03240 帧的杰泽罗陨石坑三维起伏图](assets/overview.jpg)

DescentAtlas 以观测编号 `uid` 关联影像、相机、下降阶段、几何参考和来源记录。全库有 24,504 幅影像，来自 115 条相机序列。同步双目按左右相机分别计数。实拍参考和仿真几何分别评价。

| 子集 | 影像 | 相机序列 | 进近窗口内 | 窗口内配对 | 评价候选 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 10 项真实任务 | 19,750 | 63 | 15,693 | 14,800 | 13,321 |
| 39 次仿真飞行 | 4,754 | 52 | 4,754 | 4,754 | 4,754 |

十项真实任务包括嫦娥三号、四号、五号、六号、SLIM、蓝色幽灵一号、火星 2020、火星科学实验室（好奇号）、隼鸟二号和 OSIRIS-REx。仿真场景使用月球、火星、丝川和爱神星地形，共 3,506 个时刻，包含 1,248 对同步双目。

## 浏览和下载

解压网站仓库后，双击 [index.html](index.html) 并切换为中文。桌面端可拖动或用方向键旋转三维地形。切换实拍和仿真样例后，可在原视场影像与深度图上查询同一像素。还可以用[逐帧查询页](catalogue.html)按任务、配对、来源或有效覆盖率筛选和导出 CSV。交互功能需要支持 JavaScript 与 `DecompressionStream` 的现代浏览器。

| 下载内容 | 用途 | 大小 |
| --- | --- | ---: |
| [全部观测的元数据](downloads/DescentAtlas-v1.0-catalog.zip) | 24,504 条记录、41 列字段、序列表、来源表和查询程序 | 3.00 MB |
| [毅力号下视相机](downloads/DescentAtlas-Real-M20.zip) | 第 03240 帧原分辨率 RGB、主层深度、掩码、相机参数和估计位姿 | 6.29 MB |
| [火星仿真连续三帧](downloads/DescentAtlas-Sim-MPHX.zip) | MPHX 第 024–026 帧，含时间、相机模型、掩码和米制深度 | 11.46 MB |

公开包提供全量索引和四幅带几何的示例影像。各任务的影像、测绘产品及再分发条件不同，本站未镜像完整影像与深度库。请查看[实拍来源表](downloads/sources.csv)、[仿真地形表](downloads/terrains.csv)及[使用说明](sources.html)。

## 校验与读取

将下载的 ZIP、[SHA256SUMS](downloads/SHA256SUMS) 和 [verify_downloads.py](downloads/verify_downloads.py) 放在同一文件夹，保留原文件名。通过 Python 3.10 及以上版本运行 `python verify_downloads.py` 校验已有包，或运行 `python verify_downloads.py --all` 检查三个包是否齐全。

将元数据目录包单独解压，在含 `verify.py` 的文件夹执行以下命令。

```sh
python verify.py
python verify.py --uid CE6/1_0416
```

两个样例各自解压。在含 `example.py` 的 `DescentAtlas-Real-M20` 或 `DescentAtlas-Sim-MPHX` 文件夹内运行以下命令。

```sh
python -m pip install numpy pillow
python example.py
python example.py --cloud view.ply
```

深度为相机光轴方向的 Z 值，单位为米，须结合有效掩码读取。位姿矩阵 `T_cw` 将世界坐标变换至相机坐标。实拍样例从完整几何包无损提取九个字段，按样例清单校验，并按 `uid` 与目录关联。目录和 `source.json` 还记录了完整几何包的摘要。

## 如何解释深度结果

配对记录须处于进近窗口，同时具有位姿和至少一个有效主深度像素。在 14,800 幅配对实拍中，10,063 幅的主深度覆盖至少半幅，5,017 幅覆盖至少 90%。实拍位姿与建图、地形和影像间可能共享约束。本版实拍深度用于几何参考，尚无独立、同步、全幅的实测深度真值。

[论文](paper/DescentAtlas.pdf)为英文工作稿。图一使用 RDC 03230，网站与样例使用 RDC 03240。首页模型显示相对拟合平面的局部起伏，默认垂直放大 8 倍。下载的深度数值保持原尺度。

## 来源与引用

嫦娥三至六号的降落相机影像来自[月球与行星科学数据发布系统](https://moon.bao.ac.cn/mall/moonDATA)。科学数据由国家国防科技工业局提供。请按[数据管理办法](https://www.cnsa.gov.cn/n6758823/n6758839/c6805196/content.html)履行对应署名和报备要求。

毅力号影像由 NASA/JPL-Caltech 提供，参见 [NASA PDS](https://doi.org/10.17189/ccya-fk09) 与 [USGS 杰泽罗地形](https://doi.org/10.5066/P9REJ9JN)。火星仿真场景的上游地形来自 NASA/JPL-Caltech/UArizona 和[美国地质调查局](https://stac.astrogeology.usgs.gov/docs/data/mars/hirise_dtms/)。MPHX 的轨迹和影像为模拟生成。

引用 [DescentAtlas](paper/DescentAtlas.bib) 时请一并注明实际使用的任务和产品。各来源沿用各自条款。Manrope 字体使用 [SIL 开放字体许可](assets/Manrope-LICENSE.txt)。
