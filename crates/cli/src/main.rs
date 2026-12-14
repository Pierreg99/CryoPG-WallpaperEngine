use cryo_wallpaper_core::{Policy, Runtime, Scene, validate_asset_path};
fn main() -> std::process::ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    match args.first().map(String::as_str) {
        Some("demo") => {
            let mut r = Runtime::new(Scene::Shader, Policy::default()).expect("valid default");
            r.play(); for _ in 0..30 { r.tick(false,false); }
            println!("ticks={} frame_budget_ms={:.2}",r.ticks,r.policy.frame_budget_ms()); std::process::ExitCode::SUCCESS
        }
        Some("validate") if args.len()==2 => {
            if validate_asset_path(&args[1]) { println!("valid"); std::process::ExitCode::SUCCESS }
            else { eprintln!("invalid asset path"); std::process::ExitCode::FAILURE }
        }
        _ => { eprintln!("Usage: cryo-wallpaper-cli demo | validate <relative-path>"); std::process::ExitCode::from(2) }
    }
}
