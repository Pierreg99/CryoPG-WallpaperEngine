# Platform matrix / Plattformmatrix
| Platform | Preview | Native static | Native live | Evidence |
|---|---|---|---|---|
| Windows | Tauri source | BMP setter | OPEN | Windows build/desktop tests NOT_RUN |
| Linux | Tauri source | GNOME helper | Experimental X11 desktop-type window | X11 C++ compile + two negative cases PASS; visual integration NOT_RUN |
| macOS | Tauri source | OPEN | OPEN | macOS tests NOT_RUN |
| Android | Native Kotlin app | OPEN | Aurora WallpaperService | Gradle/SDK build and device tests NOT_RUN |
| Web | Three.js source | not applicable | not applicable | SDK tests PASS; browser build NOT_RUN |
X11 adapter does not change root pixmap or guarantee placement beneath icons. Wayland requires compositor-specific integration. Monitor enumeration in Tauri and assignments in Studio are metadata; physical wallpapers are not automatically set. Display IDs are session/order-based, not persistent hardware IDs.
Android: build with Gradle 8.9, JDK 17, SDK 35. Install debug APK manually and choose Cryo Aurora in system picker. Test visibility/surface recreation, low-power cadence and orientation on physical devices; Redmi Note 12 Pro 5G and Xiaomi Pad 7 are proposed test targets, not verified devices.
