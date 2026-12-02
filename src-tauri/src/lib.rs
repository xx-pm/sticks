use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Duration;

use tauri::menu::{Menu, MenuItem, PredefinedMenuItem, Submenu};
use tauri::{AppHandle, Emitter, Manager, RunEvent, WindowEvent};
use tauri_plugin_autostart::MacosLauncher;
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

#[derive(Default)]
struct Quitting(AtomicBool);

fn note_windows_left(app: &AppHandle) -> usize {
    app.webview_windows()
        .keys()
        .filter(|label| label.starts_with("note-"))
        .count()
}

// Raises every note to the foreground; if all notes were closed, asks the coordinator to reopen one.
fn bring_to_front(app: &AppHandle) {
    let notes: Vec<_> = app
        .webview_windows()
        .into_iter()
        .filter(|(label, _)| label.starts_with("note-"))
        .map(|(_, window)| window)
        .collect();
    if notes.is_empty() {
        let _ = app.emit("reopen-notes", ());
        return;
    }
    #[cfg(target_os = "macos")]
    let _ = app.show();
    for window in &notes {
        let _ = window.unminimize();
        let _ = window.show();
    }
    // Focusing one window activates the app, which raises all of its windows.
    if let Some(window) = notes.last() {
        let _ = window.set_focus();
    }
}

fn build_menu(app: &AppHandle) -> tauri::Result<Menu<tauri::Wry>> {
    let new_note = MenuItem::with_id(app, "new-note", "New Note", true, Some("CmdOrCtrl+N"))?;

    let app_menu = Submenu::with_items(
        app,
        "sticks",
        true,
        &[
            &PredefinedMenuItem::about(app, None, None)?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::services(app, None)?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::hide(app, None)?,
            &PredefinedMenuItem::hide_others(app, None)?,
            &PredefinedMenuItem::show_all(app, None)?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::quit(app, None)?,
        ],
    )?;
    let file_menu = Submenu::with_items(
        app,
        "File",
        true,
        &[
            &new_note,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::close_window(app, None)?,
        ],
    )?;
    // Without these predefined items, copy/paste shortcuts do not reach the webview on macOS.
    let edit_menu = Submenu::with_items(
        app,
        "Edit",
        true,
        &[
            &PredefinedMenuItem::undo(app, None)?,
            &PredefinedMenuItem::redo(app, None)?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::cut(app, None)?,
            &PredefinedMenuItem::copy(app, None)?,
            &PredefinedMenuItem::paste(app, None)?,
            &PredefinedMenuItem::select_all(app, None)?,
        ],
    )?;
    let window_menu = Submenu::with_items(
        app,
        "Window",
        true,
        &[
            &PredefinedMenuItem::minimize(app, None)?,
            &PredefinedMenuItem::maximize(app, None)?,
        ],
    )?;

    Menu::with_items(app, &[&app_menu, &file_menu, &edit_menu, &window_menu])
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, None))
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, _shortcut, event| {
                    if event.state() == ShortcutState::Pressed {
                        bring_to_front(app);
                    }
                })
                .build(),
        )
        .setup(|app| {
            let shortcut = Shortcut::new(Some(Modifiers::SUPER | Modifiers::ALT), Code::KeyQ);
            if let Err(error) = app.global_shortcut().register(shortcut) {
                eprintln!("Could not register Cmd+Opt+Q: {error}");
            }
            Ok(())
        })
        .manage(Quitting::default())
        .menu(|app| build_menu(app))
        .on_menu_event(|app, event| {
            if event.id().as_ref() == "new-note" {
                let _ = app.emit("menu-new-note", ());
            }
        })
        .build(tauri::generate_context!())
        .expect("error while building tauri application")
        .run(|app, event| match event {
            // Let every note window save before the process exits.
            RunEvent::ExitRequested { api, .. } => {
                let already_quitting = app.state::<Quitting>().0.swap(true, Ordering::SeqCst);
                if already_quitting || note_windows_left(app) == 0 {
                    return;
                }
                api.prevent_exit();
                let _ = app.emit("app-quit", ());
                let handle = app.clone();
                std::thread::spawn(move || {
                    std::thread::sleep(Duration::from_secs(3));
                    handle.exit(0);
                });
            }
            RunEvent::WindowEvent {
                event: WindowEvent::Destroyed,
                ..
            } => {
                if app.state::<Quitting>().0.load(Ordering::SeqCst) && note_windows_left(app) == 0 {
                    app.exit(0);
                }
            }
            _ => {}
        });
}
