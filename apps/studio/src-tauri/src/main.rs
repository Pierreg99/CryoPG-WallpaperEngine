#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
#[tauri::command]
fn runtime_info() -> String {
    format!("Native shell · {} · {} FPS default", std::env::consts::OS, cryo_wallpaper_core::Policy::default().fps)
}
fn main() {
    tauri::Builder::default().invoke_handler(tauri::generate_handler![runtime_info])
        .run(tauri::generate_context!()).expect("studio runtime");
}
