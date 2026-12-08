/* =============================================================================
   dom.js — DOM 绑定与工具
   ---------------------------------------------------------------------------
   把模板契约从固定 ID 收敛为「根节点 + data-role / data-track」。
   bootstrap 阶段只拿一次引用，避免散落在函数里的 querySelector。
   ============================================================================= */
(function (global) {
  'use strict';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) {
    return Array.from((root || document).querySelectorAll(sel));
  }

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' + s : s);
  }

  function normSrc(src) {
    if (!src) return '';
    try { return new URL(src, window.location.href).pathname; }
    catch (_err) { return src; }
  }
  // normSrc 用处：localStorage 里的 src 可能是绝对 URL，
  // 而模板 dataset.src 是相对路径，比较前必须统一成 pathname。

  /**
   * 绑定播放器 DOM。返回所有视图层句柄 + 曲目列表。
   * 必要节点缺失时打印一次告警并返回 null，让 bootstrap 决定是否继续。
   */
  function bindDom(playlistRoot, playerRoot) {
    if (!playlistRoot || !playerRoot) return null;

    const items = $$('[data-track]', playlistRoot);
    if (!items.length) return null;

    const audio = $('[data-role="audio"]', playerRoot);
    const prev  = $('[data-role="prev"]', playerRoot);
    const next  = $('[data-role="next"]', playerRoot);
    const tog   = $('[data-role="toggle"]', playerRoot);
    const cls   = $('[data-role="close"]', playerRoot);

    const coverEl  = $('[data-role="cover"]', playerRoot);
    const titleEl  = $('[data-role="title"]', playerRoot);
    const artistEl = $('[data-role="artist"]', playerRoot);
    const curEl    = $('[data-role="current"]', playerRoot);
    const durEl    = $('[data-role="duration"]', playerRoot);
    const progEl   = $('[data-role="progress"]', playerRoot);

    const modeBtn   = $('[data-role="mode"]', playlistRoot);
    const modeLabel = $('[data-role="mode-label"]', playlistRoot);
    const muteBtn   = $('[data-role="mute"]', playlistRoot);
    const volSlider = $('[data-role="volume"]', playlistRoot);
    const volLabel  = $('[data-role="volume-value"]', playlistRoot);

    const required = {
      audio: audio, prev: prev, next: next, toggle: tog,
      cover: coverEl, title: titleEl, progress: progEl
    };
    const missing = Object.keys(required).filter(function (k) { return !required[k]; });
    if (missing.length) {
      console.warn('[music-player] missing nodes: ' + missing.join(', '));
      return null;
    }

    return {
      playlistRoot: playlistRoot,
      items: items,
      audio: audio,
      cover: coverEl,
      buttons: {
        prev: prev, next: next, toggle: tog, close: cls,
        mode: modeBtn, mute: muteBtn
      },
      text: {
        title: titleEl, artist: artistEl,
        current: curEl, duration: durEl,
        mode: modeLabel, volume: volLabel
      },
      sliders: {
        progress: progEl, volume: volSlider
      }
    };
  }

  global.MusicPlayer = global.MusicPlayer || {};
  global.MusicPlayer.dom = {
    bind: bindDom,
    fmtTime: fmtTime,
    normSrc: normSrc
  };
})(window);
