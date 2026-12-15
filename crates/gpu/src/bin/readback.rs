fn main() -> std::process::ExitCode {
    match pollster::block_on(cryo_wallpaper_gpu::readback_benchmark(16)) {
        Ok(r) => {
            println!("adapter={} type={} frames={} elapsed_ms={:.3} (submission + readback)",r.adapter,r.device_type,r.frames,r.elapsed_ms);
            std::process::ExitCode::SUCCESS
        }
        Err(e) => { eprintln!("{e}"); std::process::ExitCode::FAILURE }
    }
}
