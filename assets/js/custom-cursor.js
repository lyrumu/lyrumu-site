/* =============================================================================
   custom-cursor.js — 光晕圆环 + 延迟跟随光标
   ----------------------------------------------------------------------------
   仅在满足以下条件时启用：
     - 非触摸主输入设备 (pointer: fine)
     - 未开启 prefers-reduced-motion
     - 视口宽度 > 720px
   满足条件时复用 body 起始处的光标 DOM，并在真实指针事件后接管系统光标。
   ============================================================================= */

(function () {
  'use strict';

  const mq = window.matchMedia;
  const isCoarse = mq('(pointer: coarse)').matches;
  const isReduced = mq('(prefers-reduced-motion: reduce)').matches;
  const isSmall = mq('(max-width: 720px)').matches;

  if (isCoarse || isReduced || isSmall) {
    return;
  }

  const root = document.documentElement;
  let container = document.querySelector('.custom-cursor');

  // 模板通常已经输出容器；保留兜底，避免 partial 被移除后脚本直接失效。
  if (!container) {
    container = document.createElement('div');
    container.className = 'custom-cursor';
    container.setAttribute('aria-hidden', 'true');
    const wrapper = document.createElement('div');
    wrapper.className = 'cursor-ring-wrapper';
    const ring = document.createElement('div');
    ring.className = 'cursor-ring';
    wrapper.appendChild(ring);
    container.appendChild(wrapper);
    document.body.appendChild(container);
  }

  const ringWrapper = container.querySelector('.cursor-ring-wrapper');
  if (!ringWrapper) return;

  const positionStorageKey = 'lyrumu.customCursorPosition.v2';
  const restoreMaxAge = 10000;
  const followTime = 18;

  let mouseX = 0;
  let mouseY = 0;
  let ringX = 0;
  let ringY = 0;
  let hasPosition = false;
  let isPageVisible = !document.hidden;
  let restoreOnPageShow = false;
  let rafId = null;
  let lastFrameTime = 0;
  let pendingWake = null;

  const render = () => {
    ringWrapper.style.transform =
      `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
  };

  const cancelLoop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastFrameTime = 0;
  };

  const hide = () => {
    cancelLoop();
    pendingWake = null;
    container.classList.add('is-hidden');
    root.classList.add('custom-cursor-suspended');
    root.classList.remove('custom-cursor-active', 'custom-cursor-click', 'custom-cursor-hover');
  };

  const suspend = () => {
    cancelLoop();
    pendingWake = null;
    container.classList.add('is-hidden');
    root.classList.add('custom-cursor-suspended');
    root.classList.remove('custom-cursor-click', 'custom-cursor-hover');
  };

  const isFocused = () => (typeof document.hasFocus === 'function' ? document.hasFocus() : true);
  const isRootHovered = () => (typeof root.matches === 'function' ? root.matches(':hover') : true);

  const activate = () => {
    if (!hasPosition || !isPageVisible || !isFocused() || !isRootHovered()) return;
    if (!root.classList.contains('custom-cursor-active')) root.classList.add('custom-cursor-active');
    if (root.classList.contains('custom-cursor-suspended')) root.classList.remove('custom-cursor-suspended');
    if (!container.classList.contains('is-ready')) container.classList.add('is-ready');
    if (container.classList.contains('is-hidden')) container.classList.remove('is-hidden');
  };

  const tick = (time) => {
    rafId = null;
    if (!hasPosition || !isPageVisible) return;

    const elapsed = lastFrameTime ? Math.min(time - lastFrameTime, 50) : 16.67;
    const follow = 1 - Math.exp(-elapsed / followTime);
    lastFrameTime = time;
    ringX += (mouseX - ringX) * follow;
    ringY += (mouseY - ringY) * follow;

    const distanceX = mouseX - ringX;
    const distanceY = mouseY - ringY;
    const settled = distanceX * distanceX + distanceY * distanceY < 0.01;
    if (settled) {
      ringX = mouseX;
      ringY = mouseY;
    }
    render();

    if (settled) {
      lastFrameTime = 0;
    } else {
      rafId = requestAnimationFrame(tick);
    }
  };

  const scheduleTick = () => {
    if (!rafId) rafId = requestAnimationFrame(tick);
  };

  const setPosition = (x, y, snap) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const scroller = document.scrollingElement || root;
    const isScrollbarEdge =
      (scroller.scrollHeight > scroller.clientHeight && x >= scroller.clientWidth - 16) ||
      (scroller.scrollWidth > scroller.clientWidth && y >= scroller.clientHeight - 16);
    if (isScrollbarEdge) {
      hide();
      return;
    }
    mouseX = x;
    mouseY = y;

    if (snap || !hasPosition) {
      ringX = x;
      ringY = y;
      hasPosition = true;
      render();
    }

    activate();
    scheduleTick();
  };

  const savePosition = () => {
    try {
      if (!hasPosition || !root.classList.contains('custom-cursor-active')) {
        window.sessionStorage.removeItem(positionStorageKey);
        return;
      }
      window.sessionStorage.setItem(positionStorageKey, JSON.stringify({
        x: mouseX,
        y: mouseY,
        savedAt: Date.now()
      }));
    } catch (_) {
      // 存储不可用时继续等待下一次真实指针事件。
    }
  };

  const restorePosition = () => {
    try {
      const saved = JSON.parse(window.sessionStorage.getItem(positionStorageKey) || 'null');
      window.sessionStorage.removeItem(positionStorageKey);
      const age = saved && Number.isFinite(saved.savedAt) ? Date.now() - saved.savedAt : -1;
      if (age < 0 || age > restoreMaxAge) return false;
      if (!Number.isFinite(saved.x) || !Number.isFinite(saved.y)) return false;
      if (saved.x < 0 || saved.x >= window.innerWidth || saved.y < 0 || saved.y >= window.innerHeight) return false;
      setPosition(saved.x, saved.y, true);
      return true;
    } catch (_) {
      return false;
    }
  };

  // hover 检测：给常见交互元素及项目卡片加 class
  const hoverSelectors = [
    'a',
    'button',
    'input',
    'textarea',
    'select',
    '[role="button"]',
    'label',
    'summary',
    '.site-menu-group--desktop', // 菜单留白也属于悬停区，避免上下移动时圆环反复缩放。
    '.project-card',
    '.module-card',
    '.article-link',
    '.life-sub-card',
    '.resource-card',
    '.music-item',
    '.about-contact-btn',
    '.site-brand-badge'
  ].join(', ');

  const syncHoverState = (target) => {
    const interactive = target instanceof Element && target.closest(hoverSelectors);
    root.classList.toggle('custom-cursor-hover', Boolean(interactive));
  };

  // 从隐藏态唤醒时，要求 200ms 内出现至少 3px 的连续二次移动，避免浏览器书签夹等原生弹窗边界漏发单次事件导致圆环定死。
  const handleMove = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const isHidden = !hasPosition || container.classList.contains('is-hidden');
    if (isHidden) {
      const now = Date.now();
      if (!pendingWake || now - pendingWake.t > 200) {
        pendingWake = { x, y, t: now };
        return;
      }
      const dx = x - pendingWake.x;
      const dy = y - pendingWake.y;
      if (dx * dx + dy * dy < 9) return;
      pendingWake = null;
      setPosition(x, y, true);
      return;
    }
    setPosition(x, y, false);
  };

  document.addEventListener('pointermove', (event) => {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    if (!isFocused() || !isRootHovered()) {
      suspend();
      return;
    }
    const samples = typeof event.getCoalescedEvents === 'function'
      ? event.getCoalescedEvents()
      : [];
    const latest = samples.length ? samples[samples.length - 1] : event;
    handleMove(latest.clientX, latest.clientY);
  }, { passive: true });

  // 浏览器原生菜单（如书签下拉）关闭瞬间偶发不派发 pointermove，用 mousemove 兜底恢复跟随。
  document.addEventListener('mousemove', (event) => {
    if (!isFocused() || !isRootHovered()) return;
    if (event.clientX === mouseX && event.clientY === mouseY && !container.classList.contains('is-hidden')) return;
    handleMove(event.clientX, event.clientY);
  }, { passive: true });

  document.addEventListener('pointerover', (event) => syncHoverState(event.target));
  // 层重排时 relatedTarget 会空一帧；这时指针仍在原处，不能把 hover 清掉。
  document.addEventListener('pointerout', (event) => {
    if (event.relatedTarget instanceof Element) syncHoverState(event.relatedTarget);
  });

  document.addEventListener('pointerdown', (event) => {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    setPosition(event.clientX, event.clientY, false);
    root.classList.add('custom-cursor-click');
  }, { passive: true });

  document.addEventListener('pointerup', () => root.classList.remove('custom-cursor-click'));
  document.addEventListener('pointercancel', () => root.classList.remove('custom-cursor-click'));
  const handleLeave = (event) => {
    const x = event.clientX;
    const y = event.clientY;
    // 下拉层插入会让 document 收到一次坐标仍在按钮上的 mouseleave；
    // 若坐标贴近视口边缘或进入浏览器原生书签夹等悬浮弹窗（html:hover 为 false），立即隐藏交还系统光标。
    const inside = Number.isFinite(x) && Number.isFinite(y)
      && x > 2 && y > 2 && x < window.innerWidth - 2 && y < window.innerHeight - 2;
    if (inside && isRootHovered()) return;
    hide();
  };
  document.addEventListener('mouseleave', handleLeave);
  document.addEventListener('pointerleave', (event) => {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    handleLeave(event);
  });
  // 不在 mouseenter 强行激活圆环：浏览器原生书签下拉边界偶发只派发一次 mouseenter 而不续发 pointermove，
  // 等真实 pointermove/mousemove 到来再唤醒，避免圆环定死在弹窗交界处。
  document.addEventListener('mouseenter', (event) => {
    if (!isFocused() || !isRootHovered()) {
      suspend();
      return;
    }
    if (root.classList.contains('custom-cursor-active') && !container.classList.contains('is-hidden')) {
      syncHoverState(document.elementFromPoint(event.clientX, event.clientY));
    }
  });

  // 页面可见性变化时暂停/恢复，避免切回页面时跳变
  document.addEventListener('visibilitychange', () => {
    isPageVisible = !document.hidden;
    if (document.hidden) {
      suspend();
    } else {
      if (restoreOnPageShow || !container.classList.contains('is-hidden')) activate();
      restoreOnPageShow = false;
      if (!container.classList.contains('is-hidden')
        && root.classList.contains('custom-cursor-active')
        && (ringX !== mouseX || ringY !== mouseY)) scheduleTick();
    }
  });

  window.addEventListener('pagehide', () => {
    restoreOnPageShow = root.classList.contains('custom-cursor-active');
    savePosition();
    hide();
  });
  window.addEventListener('pageshow', () => {
    isPageVisible = !document.hidden;
    if (restoreOnPageShow && isPageVisible) {
      activate();
      if (root.classList.contains('custom-cursor-active')) {
        syncHoverState(document.elementFromPoint(mouseX, mouseY));
        if (ringX !== mouseX || ringY !== mouseY) scheduleTick();
      }
      restoreOnPageShow = false;
    }
  });
  window.addEventListener('blur', suspend);

  if (restorePosition()) {
    document.addEventListener('DOMContentLoaded', () => {
      syncHoverState(document.elementFromPoint(mouseX, mouseY));
    }, { once: true });
  }
})();
