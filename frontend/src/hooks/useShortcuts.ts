import { useEffect } from 'react';
import { usePlayerStore } from '../stores/playerStore';
import { pickMediaFiles, pickFolder } from '../utils/filePicker';

export const useShortcuts = () => {
  const {
    status,
    togglePlay,
    seekRelative,
    setVolume,
    setMuted,
    nextTrack,
    prevTrack,
    takeScreenshot,
    activeDrawer,
    setActiveDrawer,
    activeModal,
    setActiveModal,
    isFullscreen,
    toggleFullscreen,
    toggleMiniPlayer,
    toggleAlwaysOnTop,
    cycleAbLoop,
    cycleAspectRatio,
    openSettings,
    openMedia,
    openFolder,
    setSpeed,
    frameStep,
    addBookmark,
    adjustZoom,
    resetZoom,
    audioDelay,
    subtitleDelay,
    setAudioDelay,
    setSubtitleDelay,
  } = usePlayerStore();

  useEffect(() => {
    const handleKeyDown = async (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT'
      ) {
        return;
      }

      const isCtrl = e.ctrlKey || e.metaKey;

      if (isCtrl) {
        if (e.key === 'o' || e.key === 'O') {
          e.preventDefault();
          if (e.shiftKey) {
            const folder = await pickFolder();
            if (folder) openFolder(folder);
          } else {
            const paths = await pickMediaFiles();
            if (paths.length > 0) openMedia(paths);
          }
        } else if ((e.key === 'b' || e.key === 'B') && e.shiftKey) {
          e.preventDefault();
          setActiveDrawer(activeDrawer === 'bookmarks' ? null : 'bookmarks');
        } else if (e.key === 'b' || e.key === 'B') {
          e.preventDefault();
          setActiveDrawer(activeDrawer === 'library' ? null : 'library');
        } else if (e.key === 'd' || e.key === 'D') {
          e.preventDefault();
          addBookmark();
        } else if (e.key === 't' || e.key === 'T') {
          e.preventDefault();
          toggleAlwaysOnTop();
        } else if (e.key === 'm' || e.key === 'M') {
          e.preventDefault();
          toggleMiniPlayer();
        } else if (e.code === 'BracketRight') {
          e.preventDefault();
          const next = Math.round((audioDelay + 0.05) * 1000) / 1000;
          setAudioDelay(next);
          usePlayerStore.getState().showHud(`Audio delay ${Math.round(next * 1000)}ms`, 'audio');
        } else if (e.code === 'BracketLeft') {
          e.preventDefault();
          const next = Math.round((audioDelay - 0.05) * 1000) / 1000;
          setAudioDelay(next);
          usePlayerStore.getState().showHud(`Audio delay ${Math.round(next * 1000)}ms`, 'audio');
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          seekRelative(60);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          seekRelative(-60);
        }
        return;
      }

      if (e.shiftKey && e.code === 'BracketRight') {
        e.preventDefault();
        const next = Math.round((subtitleDelay + 0.05) * 1000) / 1000;
        setSubtitleDelay(next);
        usePlayerStore.getState().showHud(`Subtitle delay ${Math.round(next * 1000)}ms`, 'sub');
        return;
      }
      if (e.shiftKey && e.code === 'BracketLeft') {
        e.preventDefault();
        const next = Math.round((subtitleDelay - 0.05) * 1000) / 1000;
        setSubtitleDelay(next);
        usePlayerStore.getState().showHud(`Subtitle delay ${Math.round(next * 1000)}ms`, 'sub');
        return;
      }
      if (e.shiftKey && (e.key === 'Z' || e.key === 'z')) {
        e.preventDefault();
        adjustZoom(-0.1);
        return;
      }

      switch (e.key.toLowerCase()) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlay();
          break;

        case 'arrowright':
          e.preventDefault();
          seekRelative(5);
          break;

        case 'arrowleft':
        case 'j':
          e.preventDefault();
          seekRelative(-5);
          break;

        case 'l':
          e.preventDefault();
          cycleAbLoop();
          break;

        case 'arrowup':
          e.preventDefault();
          setVolume(Math.min(200, status.volume + 5));
          break;

        case 'arrowdown':
          e.preventDefault();
          setVolume(Math.max(0, status.volume - 5));
          break;

        case 'm':
          e.preventDefault();
          setMuted(!status.muted);
          break;

        case 'f':
          e.preventDefault();
          toggleFullscreen();
          break;

        case 'escape':
          if (isFullscreen) {
            e.preventDefault();
            toggleFullscreen();
          } else if (activeModal) {
            setActiveModal(null);
          } else if (activeDrawer) {
            setActiveDrawer(null);
          }
          break;

        case 'a':
          e.preventDefault();
          cycleAspectRatio();
          break;

        case 't':
          e.preventDefault();
          setActiveModal(activeModal === 'tracks' ? null : 'tracks');
          break;

        case 's':
          e.preventDefault();
          takeScreenshot(`screenshot_${Date.now()}.png`);
          break;

        case 'i':
          e.preventDefault();
          openSettings('diagnostics');
          break;

        case 'n':
          e.preventDefault();
          nextTrack();
          break;

        case 'p':
          e.preventDefault();
          prevTrack();
          break;

        case 'q':
          e.preventDefault();
          setActiveDrawer(activeDrawer === 'playlist' ? null : 'playlist');
          break;

        case '.':
          e.preventDefault();
          frameStep(true);
          break;

        case ',':
          e.preventDefault();
          frameStep(false);
          break;

        case ']':
          e.preventDefault();
          setSpeed(Math.min(4.0, Math.round((status.speed + 0.25) * 100) / 100));
          break;

        case '[':
          e.preventDefault();
          setSpeed(Math.max(0.25, Math.round((status.speed - 0.25) * 100) / 100));
          break;

        case '\\':
          e.preventDefault();
          setSpeed(1.0);
          break;

        case 'z':
          e.preventDefault();
          adjustZoom(0.1);
          break;

        case '=':
        case '+':
          e.preventDefault();
          adjustZoom(0.1);
          break;

        case '-':
          e.preventDefault();
          adjustZoom(-0.1);
          break;

        case '0':
          e.preventDefault();
          resetZoom();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    status,
    togglePlay,
    seekRelative,
    setVolume,
    setMuted,
    nextTrack,
    prevTrack,
    takeScreenshot,
    activeDrawer,
    setActiveDrawer,
    activeModal,
    setActiveModal,
    isFullscreen,
    toggleFullscreen,
    toggleMiniPlayer,
    toggleAlwaysOnTop,
    cycleAbLoop,
    cycleAspectRatio,
    openSettings,
    openMedia,
    openFolder,
    setSpeed,
    frameStep,
    addBookmark,
    adjustZoom,
    resetZoom,
    audioDelay,
    subtitleDelay,
    setAudioDelay,
    setSubtitleDelay,
  ]);
};
