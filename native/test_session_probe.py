import unittest
from session_probe import classify

class SessionTests(unittest.TestCase):
    def test_wayland_over_xwayland(self):
        self.assertEqual(classify({"WAYLAND_DISPLAY":"wayland-0","DISPLAY":":0"})["live_adapter"],"unsupported")
    def test_x11(self):
        self.assertEqual(classify({"DISPLAY":":0"})["live_adapter"],"experimental")
    def test_unknown(self):
        self.assertEqual(classify({})["session"],"unknown")

if __name__=="__main__":
    unittest.main()
