use lumen_core::playlist::Playlist;
use lumen_core::settings::AppSettings;
use lumen_library::MediaLibrary;
use lumen_playback::{MpvBackend, MpvEventLoop};
use std::sync::atomic::AtomicBool;
use std::sync::Arc;
use tokio::sync::RwLock;

pub struct AppState {
    pub backend: Arc<MpvBackend>,
    pub library: Arc<MediaLibrary>,
    pub playlist: Arc<RwLock<Playlist>>,
    pub settings: Arc<RwLock<AppSettings>>,
    pub event_loop: MpvEventLoop,
    pub always_on_top_pref: AtomicBool,
    pub mini_player: AtomicBool,
}

impl AppState {
    pub fn new(
        backend: Arc<MpvBackend>,
        library: Arc<MediaLibrary>,
        settings: AppSettings,
        event_loop: MpvEventLoop,
    ) -> Self {
        Self {
            backend,
            library,
            playlist: Arc::new(RwLock::new(Playlist::new())),
            settings: Arc::new(RwLock::new(settings)),
            event_loop,
            always_on_top_pref: AtomicBool::new(false),
            mini_player: AtomicBool::new(false),
        }
    }
}
