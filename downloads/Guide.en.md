# DescentAtlas download and user guide

[Select descents](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en#plan) · [Two-instant sensor sample](https://houchenfeng.github.io/DescentAtlas/downloads/DescentAtlas-Pilot-Sample.zip) · [Starter kit](https://houchenfeng.github.io/DescentAtlas/downloads/DescentAtlas-StartHere.zip) · [All 157 files](https://houchenfeng.github.io/DescentAtlas/downloads/DescentAtlas-archives.csv) · [中文](https://houchenfeng.github.io/DescentAtlas/downloads/Guide.zh-CN.md)

**[Beihang Drive · complete archive](https://bhpan.buaa.edu.cn/link/AAEF7D7CC3FD3E47609810A041CF8A5479)** · Permanent, no login or access code. View and download only.

## Choose the right download

| Goal | Selection | ZIPs | Download |
|---|---|---:|---:|
| Inspect event, fisheye and LiDAR records | Sensor sample above with a Python reader | 1 | 17.90 MB |
| Try one real lunar descent | [SLIM starter](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&p=slim#plan), 90 frames | 2 | 1.06 GB |
| Evaluate Chang’e 6 | [Descent only](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&event=CE6#plan), both common volumes and CE6 volumes 001–007 | 9 | 13.32 GB |
| Include Chang’e 6 mission context | Both common volumes and all 13 CE6 volumes | 15 | 21.37 GB |
| Study the Moon, Mars and Bennu with multiple sensors | [All nine Pilot flights](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&p=pilot#plan), including the toolkit | 10 | 4.06 GB |
| Restore the original archive | [v1.0](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&p=main#plan), 20 real approaches and 39 simulations | 119 | 180.75 GB |
| Use only the volumes needed for 68 descents | [Every descent](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&p=events#plan), shared files counted once | 112 | 163.62 GB |
| Preserve the complete release | [All files](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en&p=full#plan), 119 main ZIPs, 10 Pilot ZIPs, one guide ZIP and 27 small files | 130 | 184.82 GB |

Sizes are decimal. A selection omits entire volumes that are unnecessary for the chosen descents. A shared ZIP can contain records from other flights. Of 24,504 v1.0 records, 20,447 belong to descent events. The nine Pilot flights are a separate collection. Keeping both the original and extracted archives takes about 370 GB. Allow 400 GB or more, plus space for extra copies or an outer ZIP added by the cloud service.

## 1. Read a pair of frames

Extract the sensor sample. Open a terminal inside `DescentAtlas-Pilot-Sample`. Use Python 3.10 or later. If your installation uses `py` or `python3`, substitute that command throughout.

~~~sh
python -m pip install numpy pillow
python inspect_descent.py CE6_replay --frame 1
~~~

Look for a 448 × 448 equidistant fisheye image, 360 row poses, 38,784 events and 12,156 simulated LiDAR returns. Frame zero has no preceding interval, so its event packet is empty. These two instants come from a lunar simulation. Use a full flight to evaluate predictions.

## 2. Keep the directory structure

Extract the starter kit into a new data directory. It includes the original `00_StartHere` folder, mission notes, Pilot manifests, a reader and this guide. If you downloaded all 14 top-level directories, use the receivers next to the guide ZIP. Save [inspect_descent.py](https://houchenfeng.github.io/DescentAtlas/downloads/inspect_descent.py) in the data directory if you want the reader.

Select a [mission](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en#by-mission) or [descent](https://houchenfeng.github.io/DescentAtlas/download.html?lang=en#plan) and click **Save file list**. Open the Beihang Drive link in the list, click the **DescentAtlas数据集** folder name and open each listed subfolder. Tick the required ZIPs and select **Download** (下载) above the list. For example, the Chang’e 6 descent uses volumes 001–002 in `00_COMMON` and 001–007 in `04_Moon_CE6`. Download shared volumes once.

If the browser wraps multiple files in an outer archive, first extract that wrapper. Leave the original volumes intact, with their exact names. Each ZIP can be opened independently. An example layout follows.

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

Run the commands for one route from the directory containing `00_StartHere`. The receivers check and extract the selected files offline. Use fresh output folders for event creation and Pilot extraction. Keep different trials in separate work directories.

### Start with a real lunar landing

The SLIM starter needs COMMON-002, SLIM-001 and three files in `00_StartHere`. Keep `receive_descentatlas.py`, `manifest.json` and `SHA256SUMS` together. Allow about 2.5 GB.

~~~sh
python 00_StartHere/receive_descentatlas.py --manifest 00_StartHere/manifest.json --archive-dir . --part DescentAtlas-v1.0-COMMON-002.zip --part DescentAtlas-v1.0-SLIM-001.zip --output Atlas
python Atlas/release/events/build_folders.py --root Atlas --event SLIM
python inspect_descent.py Atlas --event SLIM --frame 0
~~~

Open `Atlas/Sequences/01_Moon/05_SLIM/preview.html`. Of 90 frames, 89 have reference geometry and 55 enter default scoring. Only frame order is trusted. Playback speed does not recover flight timing.

### Restore the full Chang’e 6 mission

Download both ZIPs in `00_COMMON` and all 13 in `04_Moon_CE6`. For the nine-volume descent subset, use the `--part` command from the selector instead.

~~~sh
python 00_StartHere/receive_descentatlas.py --manifest 00_StartHere/manifest.json --archive-dir . --mission COMMON --mission CE6 --output Atlas
python Atlas/release/events/build_folders.py --root Atlas --event CE6
python inspect_descent.py Atlas --event CE6 --frame 498
~~~

### Restore one multi-sensor simulation

Keep `SHA256SUMS-Pilot.txt`, the `00_Toolkit` ZIP and the chosen flight ZIP under `12_Simulation_Pilot`. The two ZIPs for the lunar replay total 601.91 MB. Use `00_StartHere/receive_pilot.py`. Pilot runs independently of the main archive.

~~~sh
python 00_StartHere/receive_pilot.py --sequence CE6_replay --output Pilot
python inspect_descent.py Pilot/DescentAtlas-MissionSim/Sequences/CE6_replay --frame 1
~~~

Open `Pilot/DescentAtlas-MissionSim/index.html`. Combine `CE6`, `M20` or `OREX` with `_replay`, `_vertical` or `_divert`. Repeat `--sequence` to include more than one flight.

### Restore everything

Save all 14 top-level folders or combine the starter kit with 129 science ZIPs. Restore the two collections separately. The guide extracts to its own folder.

~~~sh
python 00_StartHere/receive_descentatlas.py --manifest 00_StartHere/manifest.json --archive-dir . --require-all --output Atlas
python Atlas/release/events/build_folders.py --root Atlas --out Atlas/AllEvents
python 00_StartHere/receive_pilot.py --all --output Pilot
python -m zipfile -e 00_StartHere/DescentAtlas-00-Guide.zip .
~~~

Open `Atlas/AllEvents/index.html`, `Pilot/DescentAtlas-MissionSim/index.html` and `DescentAtlas-Guide/README.zh-CN.md`. The event builder uses hard links on the same file system. Keep linked files and originals read-only. For another volume or a file system without hard links, add `--mode copy` to the builder and allow space for copies. Run only the first two commands for v1.0. For all original simulation assets, replace `--require-all` with `--mission COMMON --mission SIM` and pass the desired `--event` IDs to the builder.

## 3. Folder reference

The sizes below cover only the ZIPs in each directory. A full v1.0 mission needs both `00_COMMON` volumes once. The Pilot flights share one `00_Toolkit` ZIP. Text files are listed separately in the inventory.

| Drive folder | Contents | ZIPs | Download |
|---|---|---:|---:|
| `00_StartHere` | Guides and indexes | 1 | 5.16 MB |
| `00_COMMON` | Common files | 2 | 2.12 GB |
| `01_Moon_CE3` | Chang’e 3 | 11 | 17.42 GB |
| `02_Moon_CE4` | Chang’e 4 | 12 | 18.23 GB |
| `03_Moon_CE5` | Chang’e 5 | 8 | 12.21 GB |
| `04_Moon_CE6` | Chang’e 6 | 13 | 19.26 GB |
| `05_Moon_SLIM` | SLIM | 1 | 551.50 MB |
| `06_Moon_BG1` | Blue Ghost 1 | 4 | 6.37 GB |
| `07_Mars_M20` | Mars 2020 · Perseverance | 40 | 63.55 GB |
| `08_Mars_MSL` | MSL · Curiosity | 6 | 8.77 GB |
| `09_Asteroid_H2` | Hayabusa2 and MASCOT | 4 | 5.63 GB |
| `10_Asteroid_OREX` | OSIRIS-REx | 3 | 4.25 GB |
| `11_Simulation` | 39 main simulations | 15 | 22.38 GB |
| `12_Simulation_Pilot/00_Toolkit` | Pilot toolkit | 1 | 144.97 MB |
| `12_Simulation_Pilot/01_Moon_CE6` | Moon · 3 flights | 3 | 1.35 GB |
| `12_Simulation_Pilot/02_Mars_M20` | Mars · 3 flights | 3 | 1.40 GB |
| `12_Simulation_Pilot/03_Bennu_OREX` | Bennu · 3 flights | 3 | 1.16 GB |

## 4. Read and evaluate data

- **v1.0**. Use `frames.csv` and the source `uid` to connect images, geometry, cameras and poses. Terrain registration and navigation contribute to real-data references. Some poses and terrain are correlated, so treat these as derived references. Score `score_candidate=1` and use `valid` masks. Skip missing data. The four `H2_MASCOT` images are for viewing only.
- **Pilot**. Each flight has 72 instants. `mission`, `grazing` and `cross` change lighting along the same path. `mono`, `left`, `right`, `fisheye` and `action` are mono, stereo, fisheye and rolling-shutter views. In `geometry/*.npz`, `*_z_m` is optical-axis depth in metres. Use `(mask & 1) != 0` for validity. `T_cw` maps world to camera. Use row poses for precise rolling-shutter projection.
- **Events and point clouds**. Under mission light, `events/*.npz` stores `t_us, x, y, polarity` with time in microseconds since the start of the simulation. Use `range_m` in `lidar/*.npz` for radial range or `range_measured_m` with `returned` for noisy returns. These are simulated sensors. Web and archived previews can sample different frames. Compute metrics using the underlying data.

For a separate SLIM build, save predictions in metres as `pred/SLIM/000000.npy` and so on, with six-digit `frame_idx` and the reference depth shape. For the full build, replace `Sequences` with `AllEvents`. Keep predictions and results separate from the data.

~~~sh
python Atlas/Sequences/01_Moon/05_SLIM/evaluate.py --pred pred/SLIM --out slim-results.json
~~~

For a complete simulated flight, supply all 72 fisheye predictions.

~~~sh
python Pilot/DescentAtlas-MissionSim/Sequences/CE6_replay/evaluate.py --sensor fisheye --pred pred/CE6_replay
~~~

## 5. Troubleshooting and credit

- If a volume is missing, check the current directory, original filenames and any outer ZIP. `--mission` requires every mission volume. For event subsets, use the generated `--part` command. Resume interrupted downloads with the missing ZIPs only.
- The main receiver can be run again. The folder builder and Pilot receiver need new output paths. Preserve earlier results.
- The small website downloads are examples, tools and indexes. To work with entire flights, obtain the corresponding science volumes.
- Keep `sources.csv`, original UIDs and mission credits. Review the [source terms](https://houchenfeng.github.io/DescentAtlas/sources.html?lang=en) and `docs/rights/` before reuse or redistribution. [Paper](https://houchenfeng.github.io/DescentAtlas/paper/DescentAtlas.pdf) · [BibTeX](https://houchenfeng.github.io/DescentAtlas/paper/DescentAtlas.bib).
