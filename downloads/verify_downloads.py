"""Verify DescentAtlas downloads against SHA256SUMS, offline (Python 3.10+).

Save this file beside SHA256SUMS and any of the original ZIP files.
Run 'python verify_downloads.py' to check the archives present, or add
'--all' to require all eight. To check a different directory, pass its path.
The script neither downloads nor extracts files. Use a trusted manifest.
"""
import argparse
import hashlib
from pathlib import Path
import re
import sys

ARCHIVES = (
    "DescentAtlas-StartHere.zip",
    "DescentAtlas-Pilot-Sample.zip",
    "DescentAtlas-v1.0-catalog.zip",
    "DescentAtlas-Real-CE6.zip",
    "DescentAtlas-Sim-L17b.zip",
    "DescentAtlas-SequenceKit.zip",
    "DescentAtlas-Real-M20.zip",
    "DescentAtlas-Sim-MPHX.zip",
)


def read_checksums(file):
    checksums = {}
    for n, line in enumerate(file.read_text(encoding="utf-8-sig").splitlines(), 1):
        if not line.strip() or line.startswith("#"):
            continue
        match = re.fullmatch(r"([0-9a-fA-F]{64})[ \t]+\*?(.+)", line)
        if not match:
            raise ValueError(f"Invalid SHA256SUMS line {n}")
        digest, name = match.groups()
        if name not in ARCHIVES:
            continue
        if name in checksums:
            raise ValueError(f"Duplicate checksum for {name}")
        checksums[name] = digest.lower()
    return checksums


def sha256(path):
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", nargs="?", type=Path,
                        default=Path(__file__).resolve().parent,
                        help="Directory containing SHA256SUMS and ZIP files")
    parser.add_argument("--all", action="store_true", help="Require all website ZIP files in ARCHIVES")
    args = parser.parse_args()
    try:
        sums = read_checksums(args.directory / "SHA256SUMS")
        passed = failed = 0
        for name in ARCHIVES:
            path = args.directory / name
            if not path.exists() and not args.all:
                continue
            if not path.is_file():
                problem = "file missing or not a regular file"
            elif name not in sums:
                problem = "missing checksum"
            elif sha256(path) != sums[name]:
                problem = "SHA-256 mismatch"
            else:
                print(f"OK    {name}")
                passed += 1
                continue
            print(f"FAIL  {name} ({problem})", file=sys.stderr)
            failed += 1
        if not (passed or failed):
            raise ValueError("No DescentAtlas ZIP found. Keep the original ZIP names.")
        print(f"DescentAtlas: {passed} verified, {failed} failed.")
        return 1 if failed else 0
    except (OSError, ValueError) as error:
        print(f"ERROR {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
