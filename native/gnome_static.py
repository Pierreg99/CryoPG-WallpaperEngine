"""Explicit GNOME static wallpaper setter; never used automatically."""
import argparse
import pathlib
import subprocess
def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("image", type=pathlib.Path)
    args = parser.parse_args()
    path = args.image.resolve(strict=True)
    if not path.is_file() or path.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"}:
        parser.error("Choose an existing supported image")
    subprocess.run(["gsettings", "set", "org.gnome.desktop.background", "picture-uri", path.as_uri()], check=True)
if __name__ == "__main__":
    main()
