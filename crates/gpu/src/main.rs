fn main() -> std::process::ExitCode {
    match pollster::block_on(cryo_wallpaper_gpu::probe()) {
        Ok(name) => { println!("Offscreen clear submitted on {name}"); std::process::ExitCode::SUCCESS }
        Err(e) => { eprintln!("{e}"); std::process::ExitCode::FAILURE }
    }
}
