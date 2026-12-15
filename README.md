<div align="center">
<img src="assets/icons/cryo.svg" width="116" alt="Cryo wallpaper logo">
<h1>CRYOPG • WALLPAPER ENGINE</h1>
<p><b>Creative Studio · GPU Lab · Cross-platform Runtime</b></p>
<a href="docs/MASTERCLASS-DE.md"><img alt="Deutsch" src="https://img.shields.io/badge/MASTERCLASS-DE-06b6d4?style=for-the-badge"></a>
<a href="docs/MASTERCLASS-EN.md"><img alt="English" src="https://img.shields.io/badge/MASTERCLASS-EN-8b5cf6?style=for-the-badge"></a>
<a href="docs/ROADMAP.md"><img alt="Roadmap" src="https://img.shields.io/badge/ROADMAP-100_PHASES-475569?style=for-the-badge"></a>
</div>

> Experimental foundation, not a released desktop wallpaper replacement. Experimental X11 live and Android WallpaperService source added; Windows/macOS/Wayland live attachment, device validation and signed releases remain open.

| Engine | Studio |
|---|---|
| <img src="assets/icons/engine.svg" width="45" alt="Engine"> Rust lifecycle, CLI, WGSL/wgpu probe | <img src="assets/icons/studio.svg" width="45" alt="Studio"> React, Three.js, local video/audio, GLSL preview |

## Launch / Starten
```sh
cargo test --workspace
cargo run -p cryo-wallpaper-cli -- demo
cargo run -p cryo-wallpaper-gpu
cmake -S native -B build
cmake --build build --config Release
ctest --test-dir build -C Release --output-on-failure
cd apps/studio
npm install
npm test
npm run dev
```
For a native preview shell, install Tauri 2 prerequisites and run `npm run tauri -- icon ../../assets/icons/cryo.svg` then `npm run tauri -- dev`. This opens a normal window; it does not attach it to the desktop.
## Engineering Cockpit
| # | Area | Baseline |
|---|---|---|
| 1 | Wallpaper Core | Rust lifecycle and policy |
| 2 | Video | Local browser playback |
| 3 | Rendering | wgpu offscreen probe + WebGL |
| 4 | Shader Lab | WGSL validator + local GLSL preview |
| 5 | 3D | Three.js demo |
| 6 | Audio | Local audio RMS |
| 7 | Interactive | Pointer uniform |
| 8 | Dynamic | Time preset helper only |
| 9 | Studio | React preview |
| 10 | Node Editor | Bounded linear graph and preview |
| 11 | AI Lab | Open |
| 12 | Assets | Local file selection + manifest validation |
| 13 | Hub | Local searchable built-in catalog |
| 14 | Multi-monitor | Native enumeration + assignment metadata |
| 15 | Performance | FPS/visibility controls, no measured benchmarks |
| 16 | SDK | JS manifest API and Rust CLI |
| 17 | Plugins | Allowlisted graph compiler; general execution sandbox open |
| 18 | Security | Path validation/CSP baseline |
| 19 | Masterclass | DE/EN starter guides |
| 20 | Release | CI definitions; results must be verified |

[Architecture](docs/ARCHITECTURE.md) · [Platform matrix](docs/PLATFORMS.md) · [SDK example](sdk/example.wallpaper.json) · [Agents](AGENTS.md) · [Phase ledger](docs/ROADMAP.md) · [Security](SECURITY.md)

## Wave 2 / Erweiterung
- [Android app](android/app/build.gradle.kts) · [Native adapter notes](native/README.md) · [Project SDK](sdk/project.mjs) · [Evidence](docs/WAVE2.md)
- Studio: graph preview, time-based presets, local project settings, searchable local Hub, monitor detection. No remote marketplace or plugin execution.
- Browser battery policy is best-effort; status may be unavailable.

## Wave 3 / Entwicklungswelle 3
[CI evidence and limitations](docs/WAVE3.md) · [Android and X11](native/README.md) · [Declarative plugin example](sdk/example.plugin.json)

Studio now includes portable project settings, graph reorder, geometry-based monitor discovery, local hub and an offline rule-based preset assistant. No external AI calls or marketplace uploads. Native live desktop support remains experimental.

## Wave 04
[Media package CLI, platform diagnostics and release evidence](docs/WAVE4.md). Debug APK available via historical CI; not a production signed release.
