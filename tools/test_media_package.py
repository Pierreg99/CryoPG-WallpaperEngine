import json
from pathlib import Path
import tempfile
import unittest
import zipfile
from media_package import create, validate, digest, safe_name

class MediaPackageTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.out = self.root / "sample.zip"
        self.media = self.root / "image.png"
        self.media.write_bytes(b"fixture bytes")
    def tearDown(self):
        self.temp.cleanup()
    def archive(self, name, data, manifest, compression=zipfile.ZIP_STORED):
        with zipfile.ZipFile(self.out, "w", compression=compression) as z:
            z.writestr("manifest.json", json.dumps(manifest))
            z.writestr(name, data)
    def test_roundtrip(self):
        m = create(self.out, [self.media])
        self.assertEqual(validate(self.out), m)
        self.assertEqual(m["files"][0]["sha256"], digest(self.media.read_bytes()))
    def test_no_overwrite(self):
        self.out.write_bytes(b"keep")
        with self.assertRaises(FileExistsError): create(self.out, [self.media])
        self.assertEqual(self.out.read_bytes(), b"keep")
    def test_traversal(self):
        for name in ["../bad.png", "media/../bad.png", "media/a.exe", "media/a\\b.png", "/media/a.png"]:
            self.assertFalse(safe_name(name))
        self.archive("../bad.png", b"a", {"version":1,"files":[]})
        with self.assertRaises(ValueError): validate(self.out)
    def test_tampering(self):
        self.archive("media/a.png", b"changed", {"version":1,"files":[{"path":"media/a.png","size":7,"sha256":digest(b"original")}]})
        with self.assertRaises(ValueError): validate(self.out)
    def test_compression_rejected(self):
        self.archive("media/a.png", b"a", {"version":1,"files":[]}, zipfile.ZIP_DEFLATED)
        with self.assertRaises(ValueError): validate(self.out)
    def test_duplicate_sources(self):
        with self.assertRaises(ValueError): create(self.out, [self.media,self.media])
    def test_missing_coverage(self):
        self.archive("media/a.png", b"a", {"version":1,"files":[]})
        with self.assertRaises(ValueError): validate(self.out)

if __name__ == "__main__":
    unittest.main()
