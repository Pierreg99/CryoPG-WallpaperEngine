# Architecture / Architektur
ADR-001 — Rust policy core, C++ platform probes, React/Three.js preview, Tauri shell, isolated wgpu probe.
Chosen for separable tests and minimal host permissions. Alternative A: all-native Qt/C++ gives deeper platform access but more UI work. Alternative B: Electron offers familiar web UI but larger runtime; compare measured memory before claiming Tauri savings.
The wgpu probe clears an offscreen texture; it does not render the Studio's shader or output pixels to the desktop. Studio uses WebGL. Rust and JS policy implementations are not yet synchronized beyond the Tauri diagnostic command.
Data flow: local media -> object URL -> preview; explicit local audio playback -> analyser -> RMS; shader input -> WebGL compilation; metadata export -> JSON only (not a portable media bundle).
Boundary: no shell execution from manifests; no downloaded shader auto-execution; never treat lexical path validation as filesystem containment or a sandbox. No remote asset fetcher.
Performance budgets (targets only): 30 FPS default / 33.3 ms frame interval; cap preview pixel ratio at 1.5; pause hidden by default. Measure CPU, GPU, RAM, dropped frames and power with identical scenes on real hardware.
