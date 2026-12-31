"""Inspect one DescentAtlas record without changing any files. Requires NumPy and Pillow."""
import argparse
import csv
import json
from pathlib import Path

import numpy as np
from PIL import Image


def check(ok, message):
    if not ok:
        raise ValueError(message)


def image(path):
    with Image.open(path) as im:
        pixels = np.asarray(im)
    print(f"  {path.name} image {pixels.shape} {pixels.dtype}")
    return pixels.shape[:2]


def depth(name, z, mask, shape):
    check(z.shape == mask.shape == shape, f"{name} shape mismatch")
    keep = mask & np.isfinite(z) & (z > 0)
    n = int(keep.sum())
    median = f"{np.median(z[keep]):.4f} m" if n else "unavailable"
    print(f"  {name} {z.shape} {z.dtype}, valid {n}/{z.size}, median {median}")
    return n


def pose(name, matrix):
    check(matrix.shape == (4, 4) and np.isfinite(matrix).all(), f"invalid {name}")
    print(f"  {name} {matrix.shape} world to camera, translation (m) {matrix[:3, 3].round(5)}")


def real(root, row, local):
    print(f"Real {row['uid']}  {row['sensor']}  {row['camera_model']}  {row['world']}")
    print(f"  {row['utc']}  {row['time_basis']}  {row.get('time_gate', 'order_only')}")
    print(f"  pose_valid={row['pose_valid']}  has_depth={row.get('has_depth', '1')}  "
          f"score_candidate={row.get('score_candidate', 'n/a')}")
    suffix = "_local" if local else ""
    shape = image(root / row["image" + suffix])
    path = row["geometry" + suffix]
    if not path:
        print("  No geometry for this frame. Do not assign zero depth or an identity pose.")
        return
    with np.load(root / path, allow_pickle=False) as g:
        print(f"  K {g['K'].shape}\n{g['K']}\n  dist {g['dist'].shape} {g['dist']}")
        if row["pose_valid"] == "1":
            pose("T_cw", g["T_cw"])
        if row.get("has_depth", "1") == "1":
            print(f"  {row['ref_id']} terrain reference, not independent flight ground truth")
            n = depth("z_m", g["z_m"], g["valid"].astype(bool), shape)
            check(n == int(row["valid_px"]), "valid_px mismatch")


def pilot(root, row):
    cams = json.loads((root / "cameras.json").read_text(encoding="utf-8"))
    t = float(row["time_s"])
    print(f"Simulation {root.name}  mission light  t={t:.6f} s  AGL={float(row['agl_m']):.4f} m")
    with np.load(root / row["geometry"], allow_pickle=False) as g:
        check(int(g["frame_idx"]) == int(row["frame_idx"]) and float(g["time_s"]) == t,
              "geometry timestamp mismatch")
        for cam in ("mono", "left", "right", "fisheye", "action", "events"):
            c = cams[cam]
            hw = (c["height"], c["width"])
            print(f"{cam} {c['model']}  fx,fy,cx,cy = {c['fx']:.3f}, {c['fy']:.3f}, {c['cx']:.3f}, {c['cy']:.3f}")
            z = g[cam + "_z_m"]
            if cam != "events":
                check(image(root / row["mission_" + cam]) == hw, f"{cam} image size mismatch")
                mask = (g[cam + "_mask"] & 1) != 0
            else:
                mask = np.isfinite(z)  # Event-camera Z belongs to the interval endpoint.
            n = depth(cam + "_z_m", z, mask, hw)
            if cam != "events":
                check(n == int(row[cam + "_valid"]), f"{cam} valid count mismatch")
            pose(cam + "_T_cw", g[cam + "_T_cw"])
            if cam == "action":
                times, poses = g["action_time_s_rows"], g["action_T_cw_rows"]
                check(times.shape == (hw[0],) and poses.shape == (hw[0], 4, 4), "row data mismatch")
                print(f"  Rolling shutter uses action_T_cw_rows {poses.shape} and action_time_s_rows {times.shape}")
    with np.load(root / row["events"], allow_pickle=False) as e:
        ts, x, y, p = (e[k] for k in ("t_us", "x", "y", "polarity"))
        check(ts.shape == x.shape == y.shape == p.shape == (int(row["event_count"]),),
              "event array size mismatch")
        check(float(e["interval_s"][1]) == t and np.all((p == 1) | (p == -1)), "invalid event stream")
        check(np.all(ts[1:] >= ts[:-1]) and np.all(x < cams["events"]["width"])
              and np.all(y < cams["events"]["height"]), "invalid event time order or coordinates")
        print(f"  interval_s {e['interval_s']}, t_us/x/y/polarity each {ts.shape}")
        print(f"  +1 brighter {(p == 1).sum()}, -1 darker {(p == -1).sum()}, events_z_m at interval end")
    with np.load(root / row["lidar"], allow_pickle=False) as lidar:
        check(float(lidar["time_s"]) == t, "lidar timestamp mismatch")
        hw = (cams["lidar"]["height"], cams["lidar"]["width"])
        print(f"LiDAR {cams['lidar']['model']}  beam range in metres, not optical Z")
        depth("range_m", lidar["range_m"], lidar["valid"].astype(bool), hw)
        n = depth("range_measured_m", lidar["range_measured_m"], lidar["returned"].astype(bool), hw)
        check(n == int(row["lidar_returns"]), "lidar return count mismatch")
        print(f"  xyz_measured_m {lidar['xyz_measured_m'].shape}, use returned as mask")
        pose("lidar T_cw", lidar["T_cw"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", nargs="?", type=Path, default=Path("."))
    parser.add_argument("--event", choices=["SLIM", "CE6"], help="required at the v1.0 root")
    parser.add_argument("--frame", type=int, help="zero-based frame_idx, default 0")
    args = parser.parse_args()
    root = args.directory
    index = root / "release/events/tables/frames.csv"
    full = index.is_file()
    if full and not args.event:
        parser.error("choose --event SLIM or --event CE6")
    with (index if full else root / "frames.csv").open(encoding="utf-8-sig", newline="") as fp:
        rows = csv.DictReader(fp)
        check(rows.fieldnames, "empty frame table")
        if "frame_idx" not in rows.fieldnames and args.frame is not None:
            parser.error("omit --frame for the single-image sample")
        row = next((r for r in rows if (not args.event or r.get("event_id") == args.event)
                    and int(r.get("frame_idx", 0)) == (args.frame or 0)), None)
    check(row is not None, "event or frame_idx not found")
    print("frame_idx", row.get("frame_idx", "n/a (single-image sample)"))
    if "mission_mono" in row:
        pilot(root, row)
    else:
        check(row["mission"] in {"CE6", "SLIM"}, "choose a CE6 or SLIM real-data folder")
        real(root, row, not full and "image_local" in row)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError) as exc:
        raise SystemExit(f"Cannot read record. Check the folder and required files. {exc}") from None
