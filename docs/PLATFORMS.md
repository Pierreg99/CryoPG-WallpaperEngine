# Platform matrix / Plattformmatrix
| Platform | Preview | Native static | Native live | Evidence required |
|---|---|---|---|---|
| Windows | Tauri source | C++ optional BMP setter | OPEN | Windows build + desktop test |
| Linux | Tauri source | GNOME helper only | OPEN | GNOME/X11/Wayland separate |
| macOS | Tauri source | OPEN | OPEN | macOS runner and real desktop |
| Android | browser only | OPEN | OPEN | Kotlin WallpaperService and physical device |
| Web | Vite/Three.js source | not applicable | not applicable | browser smoke test |
No desktop integration runs automatically. GNOME changes user settings only by explicit invocation; Windows accepts an absolute BMP path. No claims of compatibility with all compositors.
