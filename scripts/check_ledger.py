import json
from pathlib import Path
import xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[1]
rows=json.loads((root/"docs/phases.json").read_text())
assert [r["id"] for r in rows]==list(range(1,101))
assert all(r["status"] in {"OPEN","PARTIAL","IMPLEMENTED_UNVERIFIED","VERIFIED"} for r in rows)
for name in ["MASTERCLASS-DE.md","MASTERCLASS-EN.md","ROADMAP.md","ARCHITECTURE.md","PLATFORMS.md"]:
    assert (root/"docs"/name).is_file()
for icon in (root/"assets/icons").glob("*.svg"):
    ET.parse(icon)
print("100 unique ordered phases; required docs and SVG XML checked")
