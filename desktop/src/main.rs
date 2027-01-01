#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{ipc, AppHandle, Url, WebviewUrl, WebviewWindowBuilder};
use tauri_plugin_dialog::{DialogExt, MessageDialogKind};

const NAME: &str = "Quoin D";

fn safe_name(name: &str) -> String {
    let cleaned: String = name
        .chars()
        .map(|c| {
            if c.is_control() || "\\/:*?\"<>|".contains(c) {
                '_'
            } else {
                c
            }
        })
        .collect();
    let trimmed = cleaned.trim_matches(|c| c == ' ' || c == '.');
    if trimmed.is_empty() {
        "quoin-export".into()
    } else {
        trimmed.chars().take(120).collect()
    }
}

fn decode_name(encoded: &str) -> String {
    let bytes = encoded.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        let hex = (bytes[i] == b'%')
            .then(|| encoded.get(i + 1..i + 3))
            .flatten()
            .and_then(|h| u8::from_str_radix(h, 16).ok());
        match hex {
            Some(byte) => {
                out.push(byte);
                i += 3;
            }
            None => {
                out.push(bytes[i]);
                i += 1;
            }
        }
    }
    safe_name(&String::from_utf8_lossy(&out))
}

#[tauri::command]
async fn save_file(app: AppHandle, request: ipc::Request<'_>) -> Result<(), String> {
    let ipc::InvokeBody::Raw(bytes) = request.body() else {
        return Err("Expected file bytes".into());
    };
    let name = decode_name(
        request
            .headers()
            .get("x-name")
            .and_then(|v| v.to_str().ok())
            .unwrap_or_default(),
    );
    let Some(target) = app.dialog().file().set_file_name(name).blocking_save_file() else {
        return Ok(());
    };
    let written = target
        .into_path()
        .map_err(|e| e.to_string())
        .and_then(|path| std::fs::write(path, bytes).map_err(|e| e.to_string()));
    if let Err(error) = &written {
        app.dialog()
            .message(format!("Could not save the file: {error}"))
            .title(NAME)
            .kind(MessageDialogKind::Error)
            .show(|_| {});
    }
    written
}

fn internal(url: &Url) -> bool {
    url.scheme() == "tauri" || url.scheme() == "blob" || url.host_str() == Some("tauri.localhost")
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![save_file])
        .setup(|app| {
            WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()))
                .title(NAME)
                .inner_size(1280.0, 800.0)
                .min_inner_size(720.0, 520.0)
                .disable_drag_drop_handler()
                .initialization_script(include_str!("bridge.js"))
                .on_navigation(internal)
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("the app could not start");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn export_names_cannot_leave_the_chosen_folder() {
        assert_eq!(safe_name("../../etc/passwd"), "_.._etc_passwd");
        assert_eq!(safe_name("..."), "quoin-export");
        assert_eq!(decode_name("%D8%A7%D9%84.csv"), "ال.csv");
        assert_eq!(decode_name("100%.csv"), "100%.csv");
    }
}
