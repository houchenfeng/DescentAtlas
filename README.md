# DescentAtlas

**Depth and Pose for Lunar Descent, Mars Landings and Asteroid Approaches**

[Project page](https://houchenfeng.github.io/DescentAtlas/) · [147 sequences](https://houchenfeng.github.io/DescentAtlas/sequences.html) · [Frame catalogue](https://houchenfeng.github.io/DescentAtlas/catalogue.html) · [Data paper](paper/DescentAtlas.pdf) · [Chinese guide](paper/DescentAtlas-Guide-zh.pdf) · [BibTeX](paper/DescentAtlas.bib) · [中文说明](README.zh-CN.md)

![View of the Chang’e 6 lunar landing site. The homepage provides an interactive reconstruction.](assets/overview.jpg)

Follow [Chang’e 6 approaching the lunar farside](https://houchenfeng.github.io/DescentAtlas/sequences.html?clip=CE6_M1_0401-0415) and [Perseverance approaching Jezero crater](https://houchenfeng.github.io/DescentAtlas/sequences.html?clip=M20_RDC_02990-03971). DescentAtlas links each observation to its camera model, geometry, time information and source. The catalogue retains each original identifier and source stream.

| Subset | All images | Ordered clips | Images in clips |
| --- | ---: | ---: | ---: |
| Moon · Chang’e 3–6, SLIM and Blue Ghost 1 | 13,458 | 57 | 3,927 |
| Mars · Mars 2020 and Curiosity | 5,358 | 31 | 3,486 |
| Ryugu and Bennu · Hayabusa2 and OSIRIS-REx | 934 | 7 | 181 |
| Simulation · Moon, Mars, Itokawa and Eros | 4,754 | 52 | 4,754 |
| **Total** | **24,504** | **147** | **12,348** |

The 115 source streams include different phases of flight. In the designated approach windows, 14,800 of 15,693 flight frames have a pose and at least one valid primary depth pixel. The stricter sequence rules retain 7,594 of these paired images. The 39 simulated flights span 3,506 instants, including 1,248 stereo pairs. Preserve split groups across related views.

## Compare landing environments

- **Moon**. Sharp shadows and changing illumination affect crater contrast. In the Chang’e 6 close-up, the pose and local terrain can share control information. The homepage opens on LCAM-1 frame 0416, with 4× vertical exaggeration for plane-relative relief.
- **Mars**. Atmospheric dust affects distant contrast. Mars 2020 RDC and Curiosity MARDI have different projection models and time labels. The second homepage view shows RDC 03240 with 8× vertical exaggeration. The downloaded maps retain the metric scale.
- **Asteroids**. Terrain curvature, local boulders and the transition from approach to retreat complicate comparisons. Body-centric distance and pixel depth have different geometric meanings.

Open [nine full-view GIFs](https://houchenfeng.github.io/DescentAtlas/?lang=en#clips). The image at left has a fixed display range within the clip. The depth scale at right uses each frame’s valid 1st to 99th percentiles. GIF timing is adjusted, with sampling from the original order. Consult the [exact frame mapping](downloads/gif-frames.json). The homepage supports 3D rotation, photo texture and per-pixel depth inspection. For offline use, extract the whole site and open index.html in a modern browser with JavaScript and DecompressionStream.

## Public downloads

| File | Contents | MB |
| --- | --- | ---: |
| [Catalogue](downloads/DescentAtlas-v1.0-catalog.zip) | 24,504 rows, 41 fields, stream and source tables, lookup and validation code | 3.00 |
| [Sequence kit](downloads/DescentAtlas-SequenceKit.zip) | Frame order, boundaries, excluded transitions, folder builder and evaluators | 1.95 |
| [Chang’e 6](downloads/DescentAtlas-Real-CE6.zip) | LCAM-1 0416, 2,352 × 1,728 monochrome, reference depth, mask, calibration, pose and source ID | 13.97 |
| [Lunar simulation](downloads/DescentAtlas-Sim-L17b.zip) | Apollo 17 terrain, L17b port views 032–034, test split | 11.74 |
| [Mars 2020](downloads/DescentAtlas-Real-M20.zip) | RDC 03240, RGB, reference depth, mask, calibration, pose and source ID | 6.29 |
| [Mars simulation](downloads/DescentAtlas-Sim-MPHX.zip) | Phoenix terrain, MPHX port views 024–026, training split | 11.46 |

This repository hosts the full metadata, evaluation code and eight example images with geometry. Full-resolution images and geometry for all 147 clips require the separate research library. The [sequence list](downloads/sequences.csv) and online curves work without it. Each flight sample carries a subset of the original geometry fields. Use the sample checksum to check its NPZ and its uid to find the original digest in the catalogue.

Keep [SHA256SUMS](downloads/SHA256SUMS) and [verify_downloads.py](downloads/verify_downloads.py) beside the ZIPs. Run `python verify_downloads.py` with Python 3.10+ to check available files. Add `--all` to require all six. Extract each ZIP into a separate folder. In the respective folders use `python verify.py --uid CE6/1_0416` for the catalogue and `python verify_kit.py` for the kit. In a sample folder containing example.py run

~~~sh
python -m pip install numpy pillow
python example.py
python example.py --cloud view.ply
~~~

## Evaluate a sequence

Frames are consecutive in the source camera stream. We break on changes of phase, reference, projection or timing conditions. Coverage must reach 50% in every frame. Both median optical depth and a camera approach proxy must decline at each step. Retain runs of at least five frames and a total median depth drop of at least 5%. This selection favours steady approaches with good geometric coverage. The complete selection table records all exclusions. The kit also includes tables/validation.csv with per-clip camera types, bit depths and verified file counts.

Run the folder builder inside the extracted kit, with the path to the full research library. Within a sequence, each zero-based image ID has a matching geometry file. Copy the whole subfolder for standalone use. Keep linked images and geometry read-only.

~~~sh
python build_folders.py --root ../DescentAtlas --clip CE6_M1_0401-0415
cd ../DescentAtlas/Sequences/01_Moon/04_CE6/CE6_M1_0401-0415
python evaluate.py --check
python evaluate.py --pred ./predictions --out ./result.json
python evaluate.py --poses ./predicted_poses.npz
~~~

Use one H × W map of optical-axis Z in metres per frame, named 000000.npy onwards, or NPZ with z_m. Supply poses as matching uid and world-to-camera T_cw. Evaluate only valid reference pixels and reset model state between clips. The optional batch script evaluate_sequences.py writes one row per clip. The kit includes BATCH.md with examples.

Twenty flight clips use instrument time. Seventy-five support acquisition order only. The 52 simulated clips carry relative time. Flight scores measure agreement with reference geometry and can reflect shared pose and terrain constraints. Report simulation errors separately. No flight image has certified independent, dense, simultaneous depth ground truth.

## Credits

Consult [flight sources](downloads/sources.csv), [terrain sources](downloads/terrains.csv) and [reuse notes](https://houchenfeng.github.io/DescentAtlas/sources.html). Chang’e science data provided by the China National Space Administration. See the [Lunar and Planetary Data Release System](https://moon.bao.ac.cn/mall/moonDATA), [Chang’e 6 terrain](https://zenodo.org/records/14934337) and [LROC Apollo 17 DTM](https://pds.lroc.im-ldi.com/data/LRO-L-LROC-5-RDR-V1.0/LROLRC_2001/DATA/SDP/NAC_DTM/APOLLO17/NAC_DTM_APOLLO17.TIF).

Mars 2020 imagery courtesy NASA/JPL-Caltech. See the [NASA PDS camera bundle](https://doi.org/10.17189/ccya-fk09) and [USGS Jezero HiRISE terrain mosaic](https://doi.org/10.5066/P9REJ9JN). Terrain for the simulated Phoenix-area views comes from NASA/JPL-Caltech/UArizona and the [U.S. Geological Survey](https://stac.astrogeology.usgs.gov/docs/data/mars/hirise_dtms/). The MPHX poses and imagery are synthetic.

科学数据由中国国家航天局提供。Please cite each product you use alongside [DescentAtlas](paper/DescentAtlas.bib). Each source retains its own terms. Manrope is bundled under the [SIL Open Font License](assets/Manrope-LICENSE.txt).
