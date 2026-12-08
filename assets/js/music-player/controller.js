/* =============================================================================
   controller.js — 播放控制器
   ---------------------------------------------------------------------------
   把 store / view / storage / audio 串起来：
   - 接收 UI 事件 → 推进 store → 渲染 view → 写 storage
   - 不再同时直接读写 DOM 与 localStorage
   优化：事件委托 + 分页加载
   ============================================================================= */
(function (global) {
  'use strict';

  function createController(opts) {
    const dom = opts.dom;
    const store = opts.store;
    const view = opts.view;
    const storage = opts.storage;
    const audio = dom.audio;

    let volume = storage.readVolume(0.8);
    let isMuted = false;
    let prevVol = volume;

    // 预取用的隐藏 audio：浏览器对 src 的 Range 请求会进磁盘缓存，
    // 切到对应曲目时直接从缓存读，几乎瞬时
    const prebuffer = document.createElement('audio');
    prebuffer.preload = 'auto';
    prebuffer.hidden = true;
    // 放进 player 根节点外（避免被 view 的 class 操作影响）
    document.body.appendChild(prebuffer);

    // ========== 分页加载逻辑 ==========
    const pageSize = parseInt(dom.playlistRoot.dataset.pageSize, 10) || 7;
    const total = parseInt(dom.playlistRoot.dataset.total, 10) || dom.items.length;
    let currentLoaded = pageSize;
    const loadMoreBtn = dom.playlistRoot.querySelector('[data-role="load-more"]');
    const loadMoreCount = dom.playlistRoot.querySelector('[data-role="load-more-count"]');

    function updateLoadMoreBtn() {
      if (!loadMoreBtn || !loadMoreCount) return;
      const remaining = total - currentLoaded;
      if (remaining <= 0) {
        loadMoreBtn.hidden = true;
        return;
      }
      loadMoreBtn.hidden = false;
      loadMoreCount.textContent = '(' + remaining + ')';
    }

    function loadMore() {
      let count = 0;
      for (let i = currentLoaded; i < Math.min(currentLoaded + pageSize, total); i++) {
        dom.items[i].classList.add('is-revealed');
        dom.items[i].hidden = false;
        count++;
      }
      currentLoaded += count;
      updateLoadMoreBtn();
    }

    function prefetchNext() {
      // 用 peekNext 只读不写，避免破坏 store 状态
      const idx = store.peekNext();
      if (idx < 0) return;
      const src = dom.items[idx].dataset.src;
      if (!src) return;
      let abs = src;
      try { abs = new URL(src, window.location.href).href; } catch (_err) { /* 非法 URL 时回退原始 src */ }
      if (prebuffer.src !== abs) prebuffer.src = abs;
    }

    function snapshotForStorage() {
      const cur = store.current();
      return {
        index: cur ? cur.index : -1,
        time:  audio.currentTime || 0,
        src:   audio.currentSrc || (cur ? cur.src : ''),
        playing: !audio.paused
      };
    }

    function saveState() {
      const cur = store.current();
      if (!cur) return;
      storage.writeState(snapshotForStorage());
    }

    function loadIndex(i, autoplay) {
      if (!store.select(i)) return;
      const track = store.current();
      view.renderTrack(track, track.duration);
      view.show();
      view.highlight(store.snapshot().index);

      // 切歌期间 UI 给个"加载中"反馈，避免按钮看上去像卡死
      view.showLoading(true);
      audio.src = track.src;
      audio.addEventListener('loadedmetadata', function once() {
        audio.removeEventListener('loadedmetadata', once);
        if (Number.isFinite(audio.duration)) {
          view.setProgress(audio.currentTime, audio.duration, track.duration);
        }
      });
      audio.addEventListener('canplay', function onceC() {
        audio.removeEventListener('canplay', onceC);
        view.showLoading(false);
      });
      // error 事件到达时解除 loading；当前没有独立的超时兜底。
      audio.addEventListener('error', function onceE() {
        audio.removeEventListener('error', onceE);
        view.showLoading(false);
      });

      if (autoplay) {
        audio.play().then(function () {
          view.setPlaying(true);
          saveState();
          // 播放开始 1s 后再预取，给当前歌曲的 canplay 留出带宽
          setTimeout(prefetchNext, 1000);
        }).catch(function () {
          view.setPlaying(false);
        });
      } else {
        audio.pause();
        view.setPlaying(false);
      }
    }

    function play() {
      const snap = store.snapshot();
      if (snap.index < 0 && dom.items.length) {
        loadIndex(store.next(), true);
        return;
      }
      audio.play().then(function () {
        view.setPlaying(true);
        saveState();
      }).catch(function () { /* 浏览器拦截自动播放时保持暂停状态 */ });
    }

    function pause() {
      audio.pause();
      view.setPlaying(false);
    }

    function toggle() { audio.paused ? play() : pause(); }

    function next() {
      const i = store.next();
      if (i >= 0) loadIndex(i, true);
    }

    // prev() 的二次点击语义：当前曲已播 > 3s 时回到开头（不切曲）
    // —— 这条规则与 macOS Music / Spotify 的"上一首"一致，区分"重听本曲"和"切到上一首"
    function prev() {
      if (audio.currentTime > 3) { audio.currentTime = 0; return; }
      const i = store.prev();
      if (i >= 0) loadIndex(i, true);
    }

    // 拖动 slider 始终取消静音（因为用户主动调整音量 = 解除静音意图）
    function setVolume(v, persist) {
      v = Math.max(0, Math.min(1, v));
      volume = v;
      isMuted = false;
      view.renderVolume(volume, false);
      if (persist !== false) storage.writeVolume(v);
    }

    // 静音切换：记住当前音量，恢复时用 prevVol 而非直接置 0
    function toggleMute() {
      if (isMuted) {
        setVolume(prevVol || 0.8);
      } else {
        prevVol = volume;
        isMuted = true;
        view.renderVolume(0, true);
      }
    }

    function cycleMode() {
      const mode = store.cycleMode();
      view.renderMode(mode);
      storage.writeMode(mode);
    }

    function onProgressInput() {
      if (!Number.isFinite(audio.duration)) return;
      audio.currentTime = (dom.sliders.progress.value / 1000) * audio.duration;
      view.setProgress(audio.currentTime, audio.duration);
    }

    function onTimeUpdate() {
      view.setProgress(audio.currentTime, audio.duration);
      saveState();
    }

    // 'one' 模式由 audio.ended 自行回放（不调 next()），其它模式交给 next() 切下一首
    function onEnded() {
      if (store.mode() === 'one') {
        audio.currentTime = 0;
        audio.play().catch(function () { /* 忽略自动重播被拦截 */ });
      } else {
        next();
      }
    }

    // MEDIA_ERR_ABORTED (code=1) = 用户主动 abort（切歌、暂停触发的取消请求），不是真错误
    // 其他错误尝试下一曲；当前没有连续失败次数上限。
    function onAudioError() {
      const code = audio.error && audio.error.code;
      if (code === 1) return;
      console.warn('[music-player] audio load error (code=' + code + '), skipping to next');
      next();
    }

    function onItemClick(i, e) {
      // 点击下载按钮 / 音乐外链时不切歌（事件冒泡时拦截，让 a 标签默认行为触发新标签页）
      if (e && e.target && e.target.closest('.music-item-download, .music-item-link')) return;
      // 没有 src 的占位项不响应
      const el = dom.items[i];
      if (el && el.classList.contains('is-disabled')) return;
      // 点击当前曲 = 切换播放/暂停（而不是重新从头开始）
      if (i === store.snapshot().index) { toggle(); return; }
      loadIndex(i, true);
    }

    function close() {
      audio.pause();
      view.hide();
      storage.clearState();
    }

    // 键盘快捷键：Space 切播放、Shift+← / Shift+→ 切歌。
    // 在 INPUT/TEXTAREA/contenteditable 里输入时放行，避免吞掉用户输入。
    // 故意不限制焦点必须在播放器内 —— 与原行为一致（用户已习惯全站快捷键）。
    function onKey(e) {
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (e.code === 'Space') { e.preventDefault(); toggle(); }
      else if (e.key === 'ArrowRight' && e.shiftKey) { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft'  && e.shiftKey) { e.preventDefault(); prev(); }
    }

    function bind() {
      dom.buttons.prev.addEventListener('click', prev);
      dom.buttons.next.addEventListener('click', next);
      dom.buttons.toggle.addEventListener('click', toggle);
      if (dom.buttons.close) dom.buttons.close.addEventListener('click', function (e) { e.preventDefault(); close(); });
      if (dom.buttons.mode) dom.buttons.mode.addEventListener('click', cycleMode);
      if (dom.buttons.mute) dom.buttons.mute.addEventListener('click', toggleMute);
      if (dom.sliders.volume) {
        dom.sliders.volume.addEventListener('input', function () {
          setVolume(parseInt(dom.sliders.volume.value, 10) / 100);
        });
      }
      dom.sliders.progress.addEventListener('input', onProgressInput);

      audio.addEventListener('timeupdate', onTimeUpdate);
      audio.addEventListener('ended', onEnded);
      audio.addEventListener('error', onAudioError);

      // ========== 事件委托（替代 forEach 监听器）==========
      dom.playlistRoot.addEventListener('click', function (e) {
        // 加载更多按钮
        if (e.target.closest('[data-role="load-more"]')) {
          loadMore();
          return;
        }
        // 歌曲项点击
        const item = e.target.closest('[data-track]');
        if (item) {
          const idx = parseInt(item.dataset.index, 10);
          if (!Number.isNaN(idx)) onItemClick(idx, e);
        }
      });

      document.addEventListener('keydown', onKey);
    }

    function init() {
      view.renderMode(store.mode());
      view.renderVolume(volume, false);
      bind();

      // ========== 初始化分页状态 ==========
      // 初始只显示第一页
      for (let i = 0; i < dom.items.length; i++) {
        dom.items[i].classList.add('is-revealed');
        dom.items[i].hidden = i >= pageSize;
      }
      updateLoadMoreBtn();
    }

    // 恢复上次播放位置：按 src 匹配（而不是按 index）—— 歌单顺序变了也不会错播。
    // loadedmetadata 事件分两段：loadIndex() 自己监听一次拿真实时长；restore 也可能
    // 监听一次恢复 currentTime。两段互不冲突，因为 once() 会自摘除。
    function restore() {
      const saved = storage.readState();
      if (!saved || !saved.src) return false;
      const savedSrc = global.MusicPlayer.dom.normSrc(saved.src);
      const items = dom.items;

      function applySavedState() {
        if (Number.isFinite(saved.time)) audio.currentTime = saved.time;
        view.setProgress(audio.currentTime, audio.duration);
        if (saved.playing) {
          audio.play().then(function () {
            view.setPlaying(true);
            saveState();
          }).catch(function () { /* 恢复自动播放被拦截时保持暂停 */ });
        }
      }

      for (let i = 0; i < items.length; i++) {
        if (global.MusicPlayer.dom.normSrc(items[i].dataset.src) === savedSrc) {
          loadIndex(i, false);
          if (audio.readyState >= 1) applySavedState();
          else {
            audio.addEventListener('loadedmetadata', function onceR() {
              audio.removeEventListener('loadedmetadata', onceR);
              applySavedState();
            });
          }
          return true;
        }
      }
      return false;
    }

    return {
      init: init,
      restore: restore,
      // 暴露给测试或外部扩展
      _internal: { loadIndex: loadIndex, setVolume: setVolume, next: next, prev: prev, cycleMode: cycleMode }
    };
  }

  global.MusicPlayer = global.MusicPlayer || {};
  global.MusicPlayer.controller = { create: createController };
})(window);
