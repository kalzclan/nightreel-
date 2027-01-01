import React from 'react';
import { X, Bookmark, Play, Trash2, Plus } from 'lucide-react';
import { usePlayerStore } from '../stores/playerStore';

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export const BookmarkDrawer: React.FC = () => {
  const {
    bookmarks,
    status,
    activeDrawer,
    setActiveDrawer,
    addBookmark,
    removeBookmark,
    jumpToBookmark,
  } = usePlayerStore();

  if (activeDrawer !== 'bookmarks') return null;

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        width: '380px',
        height: '100%',
        zIndex: 80,
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 0,
        borderRight: 'none',
        borderTop: 'none',
        borderBottom: 'none',
      }}
      className="glass-panel"
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          borderBottom: '1px solid var(--glass-border-subtle)',
        }}
      >
        <span style={{ fontSize: '15px', fontWeight: 700 }}>
          Bookmarks ({bookmarks.length})
        </span>
        <button
          className="glass-btn glass-btn-icon"
          style={{ width: '28px', height: '28px' }}
          onClick={() => setActiveDrawer(null)}
          title="Close"
        >
          <X size={14} />
        </button>
      </div>

      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--glass-border-subtle)' }}>
        <button
          className="glass-btn glass-btn-primary"
          style={{ width: '100%', padding: '8px 10px', fontSize: '12px', gap: '8px' }}
          onClick={() => addBookmark()}
          disabled={!status.path}
          title="Add Bookmark (Ctrl+D)"
        >
          <Plus size={14} />
          <span>Bookmark Current Position</span>
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {bookmarks.length === 0 && (
          <div style={{ padding: '24px 12px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '12px' }}>
            No bookmarks yet. Press Ctrl+D while a local file is playing.
          </div>
        )}
        {bookmarks.map((item) => (
          <div
            key={item.id}
            className="glass-card"
            style={{
              padding: '10px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <Bookmark size={14} />
            <button
              onClick={() => jumpToBookmark(item.id)}
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                color: 'inherit',
                textAlign: 'left',
                cursor: 'pointer',
                minWidth: 0,
              }}
              title="Jump to bookmark"
            >
              <div style={{ fontSize: '12px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.title}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                {formatTime(item.position)}
              </div>
            </button>
            <button
              className="glass-btn glass-btn-icon"
              style={{ width: '28px', height: '28px' }}
              onClick={() => jumpToBookmark(item.id)}
              title="Play from bookmark"
            >
              <Play size={12} />
            </button>
            <button
              className="glass-btn glass-btn-icon"
              style={{ width: '28px', height: '28px' }}
              onClick={() => removeBookmark(item.id)}
              title="Remove bookmark"
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
