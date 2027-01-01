use crate::commands::playback::{normalize_path, save_current_resume};
use crate::state::AppState;
use lumen_core::error::LumenError;
use lumen_core::models::MediaSource;
use lumen_library::{Bookmark, HistoryItem, LibraryItem};
use lumen_playback::MediaBackend;
use std::path::Path;
use std::time::Duration;
use tauri::State;

#[tauri::command]
pub async fn get_recent_history(
    limit: Option<usize>,
    state: State<'_, AppState>,
) -> Result<Vec<HistoryItem>, LumenError> {
    state.library.get_recent_history(limit.unwrap_or(50))
}

#[tauri::command]
pub async fn get_library_items(state: State<'_, AppState>) -> Result<Vec<LibraryItem>, LumenError> {
    state.library.get_all_library_items()
}

#[tauri::command]
pub async fn scan_library_folder(
    path: String,
    state: State<'_, AppState>,
) -> Result<Vec<LibraryItem>, LumenError> {
    state.library.scan_folder(Path::new(&path))
}

#[tauri::command]
pub async fn search_library(
    query: String,
    state: State<'_, AppState>,
) -> Result<Vec<LibraryItem>, LumenError> {
    state.library.search_library(&query)
}

#[tauri::command]
pub async fn remove_library_item(id: i64, state: State<'_, AppState>) -> Result<(), LumenError> {
    state.library.remove_library_item(id)
}

#[tauri::command]
pub async fn get_continue_watching(
    state: State<'_, AppState>,
) -> Result<Vec<HistoryItem>, LumenError> {
    state.library.get_continue_watching()
}

#[tauri::command]
pub async fn add_bookmark(state: State<'_, AppState>) -> Result<Bookmark, LumenError> {
    let st = state.backend.get_status().await;
    let path = st.path.ok_or_else(|| {
        LumenError::InvalidOperation("Open a local file before adding a bookmark".to_string())
    })?;
    let clean = normalize_path(&path);
    if MediaSource::is_network_location(&clean) {
        return Err(LumenError::InvalidOperation(
            "Network and online media are disabled".to_string(),
        ));
    }
    let title = st.title.unwrap_or_else(|| clean.clone());
    state.library.add_bookmark(&clean, &title, st.position)
}

#[tauri::command]
pub async fn list_bookmarks(state: State<'_, AppState>) -> Result<Vec<Bookmark>, LumenError> {
    state.library.list_bookmarks()
}

#[tauri::command]
pub async fn remove_bookmark(id: i64, state: State<'_, AppState>) -> Result<(), LumenError> {
    state.library.remove_bookmark(id)
}

#[tauri::command]
pub async fn jump_to_bookmark(id: i64, state: State<'_, AppState>) -> Result<(), LumenError> {
    let bookmark = state.library.get_bookmark(id)?;
    let clean = normalize_path(&bookmark.path);
    if MediaSource::is_network_location(&clean) {
        return Err(LumenError::InvalidOperation(
            "Network and online media are disabled".to_string(),
        ));
    }

    let current = state.backend.get_status().await.path;
    if current.as_deref() != Some(clean.as_str()) {
        save_current_resume(&state).await;
        let source = MediaSource::from_path_or_url(&clean);
        state.backend.load(&source).await?;
        state.backend.play().await?;
    }
    state
        .backend
        .seek(Duration::from_secs_f64(bookmark.position))
        .await?;
    Ok(())
}
