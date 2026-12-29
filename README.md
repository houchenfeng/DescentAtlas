# DescentAtlas

**A Multi-Body Dataset for Depth and Pose Estimation During Spacecraft Descent**

[简体中文](README.zh-CN.md) · [Data paper and appendix](paper/DescentAtlas.pdf) · [Frame catalogue](downloads/DescentAtlas-v1.0-catalog.zip) · [Flight sample](downloads/DescentAtlas-Real-M20.zip) · [Simulation sample](downloads/DescentAtlas-Sim-MPHX.zip) · [BibTeX](paper/DescentAtlas.bib)

![DescentAtlas 1.0 with the Jezero crater relief reconstructed for Mars 2020 RDC 03240](assets/overview.jpg)

DescentAtlas brings 24,504 images from 115 camera streams into a common frame catalogue. An observation ID (`uid`) ties each image to its camera, descent phase, available depth and pose, and source record. Stereo views count separately. The flight and simulation subsets are evaluated separately.

| Subset | Images | Streams | In approach windows | Paired in window | Evaluation candidates |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ten flight missions | 19,750 | 63 | 15,693 | 14,800 | 13,321 |
| 39 simulated flights | 4,754 | 52 | 4,754 | 4,754 | 4,754 |

The flight missions are Chang’e 3, 4, 5 and 6, SLIM, Blue Ghost 1, Mars 2020, Mars Science Laboratory, Hayabusa2 and OSIRIS-REx. The renderer uses terrain from the Moon, Mars, Itokawa and Eros. Its 4,754 views correspond to 3,506 time instants, including 1,248 stereo pairs.

## Explore the collection

Open [the project page](index.html) from an extracted copy of this repository or visit the GitHub Pages site. Drag the Jezero terrain model to rotate it, switch between photo texture and relief and inspect the same pixel in the camera and depth views. The [searchable catalogue](catalogue.html) filters records by mission, source, geometry coverage and pairing status. The result can be exported as CSV. A modern browser with JavaScript and `DecompressionStream` support enables interactive use.

| Download | Contents | Size |
| --- | --- | ---: |
| [Complete metadata](downloads/DescentAtlas-v1.0-catalog.zip) | 24,504 observations, 41 fields, stream and source tables, offline verifier | 3.00 MB |
| [Mars 2020](downloads/DescentAtlas-Real-M20.zip) | RDC 03240, full-resolution RGB, primary depth, mask, camera parameters, estimated pose and Python reader | 6.29 MB |
| [Synthetic Mars](downloads/DescentAtlas-Sim-MPHX.zip) | MPHX 024–026, three adjacent views including time, camera models, masks and depth | 11.46 MB |

The public release covers all observations in metadata and four example images with geometry. The full imagery and depth archive has separate source-specific redistribution conditions. Check the [flight sources](downloads/sources.csv), [terrain sources](downloads/terrains.csv) and [reuse notes](sources.html).

## Verify and read

Keep the original filenames. Put [SHA256SUMS](downloads/SHA256SUMS) and [verify_downloads.py](downloads/verify_downloads.py) beside the downloaded ZIPs and run `python verify_downloads.py` with Python 3.10+. Add `--all` to require all three ZIPs.

Extract the catalogue into its own folder. From that folder, run the following commands.

```sh
python verify.py
python verify.py --uid CE6/1_0416
```

Extract each sample separately. In the respective `DescentAtlas-Real-M20` or `DescentAtlas-Sim-MPHX` directory containing `example.py`, run the following commands.

```sh
python -m pip install numpy pillow
python example.py
python example.py --cloud view.ply
```

Depth is optical-axis Z in metres. Use the validity mask. The world-to-camera pose `T_cw` acts on world coordinates measured in metres. The flight example contains nine fields losslessly extracted from the full geometry package. Use its own SHA-256 digest for verification and the UID for joins. The full NPZ digest is in the catalogue and in the example’s `source.json`.

## Interpreting coverage

A paired frame has a pose and at least one valid primary depth pixel in a designated approach window. Among 14,800 paired flight frames, 10,063 have valid primary depth over at least half the image and 5,017 reach 90% coverage. Flight depth is a geometric reference. Navigation, maps and depth may share observations. None of the flight frames has verified independent, dense, contemporaneous depth ground truth.

The [data paper](paper/DescentAtlas.pdf) is a working draft. The first figure uses RDC 03230. The website and flight sample use RDC 03240. The homepage shows plane-relative relief with 8× vertical exaggeration by default. Downloaded values retain their original scale.

## Credits

Mars 2020 imagery courtesy NASA/JPL-Caltech. See the [NASA PDS camera bundle](https://doi.org/10.17189/ccya-fk09) and [USGS Jezero HiRISE terrain mosaic](https://doi.org/10.5066/P9REJ9JN). Terrain for the simulated Phoenix-area views comes from NASA/JPL-Caltech/UArizona and the [U.S. Geological Survey](https://stac.astrogeology.usgs.gov/docs/data/mars/hirise_dtms/). The MPHX poses and imagery are synthetic.

Chang’e camera observations come from the [Lunar and Planetary Data Release System](https://moon.bao.ac.cn/mall/moonDATA). 科学数据由中国国家航天局提供。Please cite each product you use alongside [DescentAtlas](paper/DescentAtlas.bib). Each source retains its own terms. Manrope is bundled under the [SIL Open Font License](assets/Manrope-LICENSE.txt).
