"""Bounded portable wallpaper ZIP packages; never extract to a filesystem."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import stat
import zipfile

MAX_FILE = 16 * 1024 * 1024
MAX_TOTAL = 32 * 1024 * 1024
MAX_FILES = 32
MAX_MANIFEST = 64 * 1024
ALLOWED = {".png", ".jpg", ".jpeg", ".webp", ".mp4", ".webm", ".ogg", ".wav", ".mp3"}

def safe_name(name):
    if not isinstance(name, str) or len(name) > 160:
        return False
    parts = name.split("/")
    return len(parts) == 2 and parts[0] == "media" and bool(re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]{0,127}", parts[1])) and Path(parts[1]).suffix.lower() in ALLOWED and not parts[1].endswith(".")

def digest(data):
    return hashlib.sha256(data).hexdigest()

def validate(package):
    if Path(package).stat().st_size > MAX_TOTAL + 1024 * 1024:
        raise ValueError("archive size limit")
    with zipfile.ZipFile(package) as z:
        infos = z.infolist()
        if not 2 <= len(infos) <= MAX_FILES + 1:
            raise ValueError("entry count limit")
        names = [i.filename for i in infos]
        if len(set(n.lower() for n in names)) != len(names) or "manifest.json" not in names:
            raise ValueError("duplicate or missing manifest")
        if sum(i.file_size for i in infos) > MAX_TOTAL + MAX_MANIFEST:
            raise ValueError("expanded size limit")
        for i in infos:
            if i.flag_bits & 1 or i.is_dir() or stat.S_ISLNK(i.external_attr >> 16):
                raise ValueError("unsupported archive entry")
            if i.compress_type != zipfile.ZIP_STORED:
                raise ValueError("only stored ZIP entries supported")
            if i.filename == "manifest.json":
                if i.file_size > MAX_MANIFEST:
                    raise ValueError("manifest size limit")
            elif not safe_name(i.filename) or not 1 <= i.file_size <= MAX_FILE:
                raise ValueError("invalid media entry")
        m = json.loads(z.read("manifest.json"))
        if not isinstance(m, dict) or set(m) != {"version", "files"} or type(m["version"]) is not int or m["version"] != 1 or not isinstance(m["files"], list):
            raise ValueError("invalid manifest")
        expected = set(names) - {"manifest.json"}
        if len(m["files"]) != len(expected):
            raise ValueError("manifest coverage")
        for entry in m["files"]:
            if not isinstance(entry, dict) or set(entry) != {"path", "size", "sha256"}:
                raise ValueError("invalid record")
            name = entry["path"]
            if not isinstance(name, str) or name not in expected:
                raise ValueError("unexpected record")
            expected.remove(name)
            data = z.read(name)
            if type(entry["size"]) is not int or entry["size"] != len(data) or entry["sha256"] != digest(data):
                raise ValueError("integrity mismatch")
        if expected:
            raise ValueError("unlisted media")
        return m

def create(output, inputs):
    if not 1 <= len(inputs) <= MAX_FILES:
        raise ValueError("file count limit")
    files = {}
    total = 0
    for source in map(Path, inputs):
        name = "media/" + source.name
        if not safe_name(name) or source.is_symlink() or not source.is_file() or name.lower() in {n.lower() for n in files}:
            raise ValueError("invalid or duplicate source")
        with source.open("rb") as stream:
            data = stream.read(MAX_FILE + 1)
        total += len(data)
        if not 1 <= len(data) <= MAX_FILE or total > MAX_TOTAL:
            raise ValueError("media size limit")
        files[name] = data
    m = {"version": 1, "files": [{"path": n, "size": len(d), "sha256": digest(d)} for n,d in sorted(files.items())]}
    # Exclusive creation prevents overwriting an existing file.
    with Path(output).open("xb") as stream:
        try:
            with zipfile.ZipFile(stream, "w", compression=zipfile.ZIP_STORED) as z:
                z.writestr("manifest.json", json.dumps(m, sort_keys=True))
                for name, data in sorted(files.items()):
                    z.writestr(name, data)
        except Exception:
            stream.close()
            Path(output).unlink(missing_ok=True)
            raise
    return validate(output)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    pack = sub.add_parser("pack")
    pack.add_argument("output")
    pack.add_argument("inputs", nargs="+")
    check = sub.add_parser("verify")
    check.add_argument("package")
    args = parser.parse_args()
    try:
        result = create(args.output, args.inputs) if args.command == "pack" else validate(args.package)
        print(json.dumps(result, indent=2))
    except (ValueError, OSError, zipfile.BadZipFile, RuntimeError) as e:
        parser.exit(2, f"package rejected: {e}\n")

if __name__ == "__main__":
    main()
