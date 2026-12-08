/* =============================================================================
   storage.js — 本地持久化适配层
   ---------------------------------------------------------------------------
   音量、模式、播放状态三个键的读写收敛在这里，通过 read/write/clearState 方法访问。
   后续要换成 IndexedDB 或 sessionStorage，只改这一层。
   ============================================================================= */
(function (global) {
  'use strict';

  const KEYS = {
    state:  'lyrumu:music-player:state-v1',
    mode:   'lyrumu:music-player:mode-v1',
    volume: 'lyrumu:music-player:volume-v1'
  };

  function safeGet(key) {
    try { return localStorage.getItem(key); } catch (_err) { return null; }
  }
  function safeSet(key, value) {
    try { localStorage.setItem(key, value); } catch (_err) { /* 隐私模式忽略写入 */ }
  }
  function safeRemove(key) {
    try { localStorage.removeItem(key); } catch (_err) { /* 隐私模式忽略删除 */ }
  }

  function readMode() {
    const v = safeGet(KEYS.mode);
    // 只接受三种合法值；storage 被外部污染或旧版本残留 → 退回默认 list
    return v === 'list' || v === 'one' || v === 'shuffle' ? v : 'list';
  }
  function writeMode(mode) { safeSet(KEYS.mode, mode); }

  function readVolume(defaults) {
    const raw = safeGet(KEYS.volume);
    const v = parseFloat(raw);
    if (!Number.isFinite(v)) return defaults;
    return Math.max(0, Math.min(1, v));
  }
  function writeVolume(v) { safeSet(KEYS.volume, String(v)); }

  function readState() {
    const raw = safeGet(KEYS.state);
    if (!raw) return null;
    try {
      const s = JSON.parse(raw);
      if (!s || typeof s !== 'object') return null;
      return s;
    } catch (_err) { return null; }
  }
  function writeState(snapshot) {
    if (!snapshot || !snapshot.src) return;
    safeSet(KEYS.state, JSON.stringify(snapshot));
  }
  function clearState() { safeRemove(KEYS.state); }

  global.MusicPlayer = global.MusicPlayer || {};
  global.MusicPlayer.storage = {
    KEYS: KEYS,
    readMode: readMode, writeMode: writeMode,
    readVolume: readVolume, writeVolume: writeVolume,
    readState: readState, writeState: writeState,
    clearState: clearState
  };
})(window);
