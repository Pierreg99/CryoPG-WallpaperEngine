# CryoPG Wallpaper Engineering Masterclass (DE)
1. **Grundlagen:** Starte `cargo run -p cryo-wallpaper-cli -- demo`. Vergleiche 30 Ticks mit der Framezeit; ein Tick ist noch kein gemessener Frame.
2. **Rust:** Ändere das FPS-Limit in Policy und ergänze einen negativen Test. Führe `cargo test -p cryo-wallpaper-core` aus.
3. **GPU:** Bearbeite assets/shaders/aurora.wgsl; teste den Naga-Validator. Der GPU-Probe-Befehl benötigt einen Adapter; Fehler sind kein GPU-Benchmark.
4. **Studio:** Installiere Node-Abhängigkeiten im Studio und starte Vite. Probiere Aurora, Grid, 3D, lokale Bilder/Videos.
5. **Shader:** Bearbeite die GLSL-Farbausdruck-Vorschau. Teste einen Syntaxfehler. Fremde Shader nicht ungeprüft ausführen.
6. **Audio:** Wähle eine lokale Audiodatei, starte sie explizit und beobachte den RMS-Wert.
7. **SDK:** Erstelle ein Manifest nach sdk/example.wallpaper.json, teste ungültige Pfade und FPS. Der Export enthält keine Mediendatei.
8. **Native:** Baue die C++-Diagnose. Windows-BMP-Setter und GNOME-Helfer sind statische Adapter, kein Live-Wallpaper.
9. **Sicherheit:** Prüfe CSP und Pfadvalidierung. Entwirf eine Sandbox, bevor Plugins ausführbar werden.
10. **Release:** Prüfe den 100-Phasen-Status und CI. Erst nach realen Hardwaretests Performancewerte veröffentlichen.
