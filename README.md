# DescentAtlas

[Download and user guide](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en) · [Multi-sensor sample ZIP](downloads/DescentAtlas-Pilot-Sample.zip)

**Depth and Pose for Lunar Descent, Mars Landings and Asteroid Approaches**

[Project page](https://houchenfeng.github.io/DescentAtlas/) · [120 camera GIFs](https://houchenfeng.github.io/DescentAtlas/gifs.html?lang=en) · [59 descent events](https://houchenfeng.github.io/DescentAtlas/sequences.html?event=CE6&lang=en) · [Frame catalogue](https://houchenfeng.github.io/DescentAtlas/catalogue.html) · [Data paper](paper/DescentAtlas.pdf) · [Chinese guide](paper/DescentAtlas-Guide-zh.pdf) · [BibTeX](paper/DescentAtlas.bib) · [中文说明](README.zh-CN.md)

The [multisensor pilot gallery · 9 flights, 54 camera GIFs](https://houchenfeng.github.io/DescentAtlas/simulation.html?lang=en) covers Chang’e 6, Perseverance and OSIRIS-REx terrain. Each site includes a registered pose replay, a vertical approach and a lateral divert. Each of six cameras retains all 72 instants under mission illumination. The pilot is separate from the 59 descents in v1.0. Its depth describes the simulated scene and cannot independently validate flight observations. See the [pilot frame manifest](downloads/pilot-gif-frames.json).

![Lunar surface from the Chang’e 6 landing camera](assets/overview.jpg)

Follow [Chang’e 6 on the lunar farside](https://houchenfeng.github.io/DescentAtlas/sequences.html?event=CE6&lang=en) or [Perseverance over Jezero crater](https://houchenfeng.github.io/DescentAtlas/sequences.html?event=M20&lang=en). DescentAtlas groups images by flight operation. Use `uid` to trace an observation to its camera, timing, source and available reference geometry.

| Source | Events | Event images | Depth and pose pairs | Default evaluation |
| --- | ---: | ---: | ---: | ---: |
| Moon · Chang’e 3–6, SLIM and Blue Ghost 1 | 6 | 9,661 | 9,201 | 8,549 |
| Mars · Perseverance and Curiosity | 2 | 5,351 | 4,956 | 4,324 |
| Ryugu and Bennu · Hayabusa2, MASCOT and OSIRIS-REx | 12 | 681 | 643 | 448 |
| Simulation · Moon, Mars, Itokawa and Eros | 39 | 4,754 | 4,754 | 4,754 |
| **Total** | **59** | **20,447** | **19,554** | **18,075** |

The [full catalogue](https://houchenfeng.github.io/DescentAtlas/catalogue.html) contains 24,504 images, including the [event images](https://houchenfeng.github.io/DescentAtlas/catalogue.html?event=all&lang=en) and 4,057 flight observations outside the approach intervals.

- **20 observed approaches** contain 15,693 images. Of these, 14,800 have depth and pose, and 13,321 enter the default evaluation. Each of Chang’e 3–6 contributes one landing, including hovers and camera mode changes. MASCOT supplies four free-fall images only.
- **39 simulated flights** span 13 sites, 52 camera streams and 3,506 instants, including 1,248 synchronized stereo pairs. Keep related views in the same split.
- **147 optional strict windows** mark 12,348 images within 51 events. Each window has at least five observations. Median valid depth and a camera approach proxy decline at every step, with a total depth drop of at least 5%. Windows do not add to the event count.

## Explore imagery and depth

Rotate the lunar and Martian terrain for Chang’e 6 frame 0416 and Mars 2020 RDC frame 03240 on the homepage. Both keep a **1:1 horizontal-to-vertical scale**. Each of the [120 camera GIFs](https://houchenfeng.github.io/DescentAtlas/sources.html?lang=en#gifs-en) keeps one descent, one stream, one mode, one resolution and one filter. Each stereo partner has its own depth. 114 retain every frame. The main cameras of Chang’e 3–6, Mars 2020 and Curiosity use ordered samples including both endpoints. Playback is retimed. Depth scales span the valid 1st to 99th percentiles per frame. See the [frame map](downloads/gif-frames.json).

## Archive and selection guide

**[Download and user guide](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en)** · [Complete inventory](downloads/DescentAtlas-archives.csv) · [Bilingual quick reference](paper/DescentAtlas-Quickstart.pdf) · [Offline guide](downloads/Guide.en.md) · [Python reader](downloads/inspect_descent.py)

[Beihang Drive · browse and download by folder](https://bhpan.buaa.edu.cn/link/AAEF7D7CC3FD3E47609810A041CF8A5479) · Permanent, no login or access code. View and download only.

Open **DescentAtlas数据集**. Choose a [mission](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en#by-mission) or [descent](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en#plan), tick the listed ZIPs on Beihang Drive and select **Download** (下载). Keep filenames and folders intact. Download shared volumes once.

The complete archive contains **130 ZIPs, 184.82 GB**. There are 119 main volumes, 10 Pilot ZIPs, one guide ZIP and 27 small files. Allow about 370 GB to keep both archives and extracted data. Start with [two SLIM volumes, 1.06 GB](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&p=slim#plan), [the Chang’e 6 descent, 13.32 GB](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&event=CE6#plan) or [all nine multi-sensor flights, 4.06 GB](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&p=pilot#plan). [All 68 descents](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&p=events#plan) require 112 ZIPs. The complete release adds 17 other volumes and the guide ZIP. Keep original filenames and restore v1.0 and Pilot separately.

<details>
<summary>Choose a complete mission with shared volumes</summary>

| Mission | Folder | Descents | ZIPs incl. shared | Download |
|---|---|---:|---:|---:|
| [Chang’e 3](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&mission=CE3#plan) | `01_Moon_CE3` | 1 | 13 | 19.54 GB |
| [Chang’e 4](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&mission=CE4#plan) | `02_Moon_CE4` | 1 | 14 | 20.35 GB |
| [Chang’e 5](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&mission=CE5#plan) | `03_Moon_CE5` | 1 | 10 | 14.33 GB |
| [Chang’e 6](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&mission=CE6#plan) | `04_Moon_CE6` | 1 | 15 | 21.37 GB |
| [SLIM](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&mission=SLIM#plan) | `05_Moon_SLIM` | 1 | 3 | 2.67 GB |
| [Blue Ghost 1](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&mission=BG1#plan) | `06_Moon_BG1` | 1 | 6 | 8.49 GB |
| [Mars 2020 · Perseverance](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&mission=M20#plan) | `07_Mars_M20` | 1 | 42 | 65.67 GB |
| [MSL · Curiosity](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&mission=MSL#plan) | `08_Mars_MSL` | 1 | 8 | 10.89 GB |
| [Hayabusa2 and MASCOT](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&mission=H2#plan) | `09_Asteroid_H2` | 9 | 6 | 7.75 GB |
| [OSIRIS-REx](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&mission=OREX#plan) | `10_Asteroid_OREX` | 3 | 5 | 6.37 GB |
| [39 main simulations](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&mission=SIM#plan) | `11_Simulation` | 39 | 17 | 24.50 GB |
| [Moon · 3 flights](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&mission=pilot-CE6#plan) | `12_Simulation_Pilot/01_Moon_CE6` | 3 | 4 | 1.49 GB |
| [Mars · 3 flights](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&mission=pilot-M20#plan) | `12_Simulation_Pilot/02_Mars_M20` | 3 | 4 | 1.55 GB |
| [Bennu · 3 flights](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&mission=pilot-OREX#plan) | `12_Simulation_Pilot/03_Bennu_OREX` | 3 | 4 | 1.31 GB |

When combining missions, download the shared volumes once per collection.

</details>

## Direct website downloads

| File | Contents | MB |
| --- | --- | ---: |
| [Catalogue](downloads/DescentAtlas-v1.0-catalog.zip) | 24,504 rows, 41 fields, stream and source tables, lookup and validation code | 3.00 |
| [Sequence kit](downloads/DescentAtlas-SequenceKit.zip) | 59 events, frame order, optional windows, folder builder and evaluators | 3.51 |
| [Chang’e 6](downloads/DescentAtlas-Real-CE6.zip) | LCAM-1 0416, 2,352 × 1,728 monochrome, reference depth, mask, calibration, pose and source ID | 13.97 |
| [Lunar simulation](downloads/DescentAtlas-Sim-L17b.zip) | Apollo 17 terrain, L17b port views 032–034, test split | 11.74 |
| [Mars 2020](downloads/DescentAtlas-Real-M20.zip) | RDC 03240, RGB, reference depth, mask, calibration, pose and source ID | 6.29 |
| [Mars simulation](downloads/DescentAtlas-Sim-MPHX.zip) | Phoenix terrain, MPHX port views 024–026, training split | 11.46 |
| [Starter kit](downloads/DescentAtlas-StartHere.zip) | Receivers, manifests and bilingual guides | 5.26 |
| [Multi-sensor sample](downloads/DescentAtlas-Pilot-Sample.zip) | Two lunar simulation instants with stereo, fisheye, rolling shutter, events and LiDAR | 17.90 |

For the new sample, run `python -m pip install numpy pillow` and `python inspect_descent.py CE6_replay --frame 1` inside `DescentAtlas-Pilot-Sample`. Frame zero has no preceding interval and an empty event packet. See the [main event index](downloads/sequences.csv) and [Pilot frame map](downloads/pilot-gif-frames.json).

Keep [SHA256SUMS](downloads/SHA256SUMS) and [verify_downloads.py](downloads/verify_downloads.py) beside the ZIPs. Run `python verify_downloads.py` with Python 3.10+ to check the downloaded files. Extract each ZIP separately. In any sample folder containing `example.py`, run the following commands.

~~~sh
python -m pip install numpy pillow
python example.py
python example.py --cloud view.ply
~~~

## Evaluate an event

Run these commands from the extracted kit with the complete research archive at `../DescentAtlas`. Treat the linked assets as read-only. Keep predictions and outputs outside the event folder.

~~~sh
python build_folders.py --root ../DescentAtlas --event CE6
cd ../DescentAtlas
python Sequences/01_Moon/04_CE6/evaluate.py --check
python Sequences/01_Moon/04_CE6/evaluate.py --pred ../pred/CE6 --out ../results/CE6.json
~~~

Keep each zero-based event `frame_idx` as a six-digit filename such as `000000.npy`. NPZ files with `z_m` also work. Predict optical-axis Z in metres on each frame’s reference grid. Add `--poses ../poses/CE6.npz` to supply `uid` and world-to-camera `T_cw`. The default is `score_candidate`. Use `--subset strict_window` for the optional windows. See `BATCH.md` in the kit for batch evaluation.

Ten observed events support instrument time intervals. The other ten support frame order only. Check the camera and time basis before measuring motion. Flight poses and terrain may share control information, so scores measure reference agreement. Report simulation errors against the rendered geometry separately.

## Credits

Consult [flight sources](downloads/sources.csv), [terrain sources](downloads/terrains.csv) and [reuse notes](https://houchenfeng.github.io/DescentAtlas/sources.html). Chang’e science data provided by the China National Space Administration. See the [Lunar and Planetary Data Release System](https://moon.bao.ac.cn/mall/moonDATA), [Chang’e 6 terrain](https://zenodo.org/records/14934337) and [LROC Apollo 17 DTM](https://pds.lroc.im-ldi.com/data/LRO-L-LROC-5-RDR-V1.0/LROLRC_2001/DATA/SDP/NAC_DTM/APOLLO17/NAC_DTM_APOLLO17.TIF).

Mars 2020 imagery courtesy NASA/JPL-Caltech. See the [NASA PDS camera bundle](https://doi.org/10.17189/ccya-fk09) and [USGS Jezero HiRISE terrain mosaic](https://doi.org/10.5066/P9REJ9JN). Terrain for the simulated Phoenix-area views comes from NASA/JPL-Caltech/UArizona and the [U.S. Geological Survey](https://stac.astrogeology.usgs.gov/docs/data/mars/hirise_dtms/). The MPHX poses and imagery are synthetic.

科学数据由中国国家航天局提供。Please cite each product you use alongside [DescentAtlas](paper/DescentAtlas.bib). Each source retains its own terms. Manrope is bundled under the [SIL Open Font License](assets/Manrope-LICENSE.txt).
