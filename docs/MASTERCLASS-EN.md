# CryoPG Wallpaper Engineering Masterclass (EN)
1. **Foundation:** Run the CLI demo and compare tick count with the frame interval; a tick is not a measured frame.
2. **Rust:** Modify the FPS policy, add a negative test and run cargo test -p cryo-wallpaper-core.
3. **GPU:** Edit the sample WGSL and test validation. The offscreen probe needs an adapter; it is not a benchmark.
4. **Studio:** Install dependencies, run Vite, try Aurora, Grid, 3D, local images and videos.
5. **Shader:** Edit the GLSL color expression and test a syntax error. Never auto-run untrusted shaders.
6. **Audio:** Explicitly play a local audio file and observe RMS.
7. **SDK:** Use the sample manifest, test invalid paths and FPS. JSON export does not include media.
8. **Native:** Build the C++ platform probe. Windows BMP and GNOME helpers are static adapters, not live wallpaper.
9. **Security:** Review CSP and lexical path validation; design a sandbox before executable plugins.
10. **Release:** Check the phase ledger and CI. Report measured performance only after real hardware tests.
