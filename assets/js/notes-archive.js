/* notes-archive.js — /notes/ 全宽按月索引平滑阴影框选 + 贴靠行右浮层封面卡
   ---------------------------------------------------------------
   - 通过容器级 mouseover / focusin 委托监听 [data-note-trigger]
   - 批量先读后写合并首次显隐回流，同行子元素间移动零重复测量
   - O(1) 切换 [data-note-slot] 显隐，并在图片已就绪时补调 BlurImage.markLoaded
   --------------------------------------------------------------- */
(function () {
  "use strict";

  const FALLBACK_POPOVER_WIDTH = 384;
  const POPOVER_HEIGHT = 236;
  const EDGE_PAD = 16;
  const TOP_SAFE = 88;
  const RIGHT_DATE_GUTTER = 74;

  function setupArchive(root) {
    const triggers = root.querySelectorAll("[data-note-trigger]");
    const slots = root.querySelectorAll("[data-note-slot]");
    if (triggers.length === 0 || slots.length === 0) return null;

    const indexEl = root.querySelector("[data-notes-index]");
    const pillEl = root.querySelector("[data-note-pill]");
    const popoverEl = root.querySelector("[data-note-popover]");
    const slotMap = new Map();
    slots.forEach(function (slot) {
      slotMap.set(slot.getAttribute("data-note-slot"), slot);
    });

    let pillVisible = false;
    let popoverVisible = false;
    let activeSlot = null;
    let activeTrigger = null;

    function positionElements(trigger) {
      if (!trigger || typeof trigger.getBoundingClientRect !== "function") return;

      // 批量读：一次收集全部几何信息，避免读写交替触发多次同步回流
      const rowRect = trigger.getBoundingClientRect();
      const idxRect = pillEl && indexEl && typeof indexEl.getBoundingClientRect === "function"
        ? indexEl.getBoundingClientRect()
        : null;
      const vw = typeof window.innerWidth === "number" ? window.innerWidth : 1280;
      const vh = typeof window.innerHeight === "number" ? window.innerHeight : 800;
      const popWidth = popoverEl && popoverEl.offsetWidth > 0 ? popoverEl.offsetWidth : FALLBACK_POPOVER_WIDTH;

      const pillTop = idxRect ? Math.round((rowRect.top - idxRect.top) * 10) / 10 : 0;
      const pillHeight = Math.round(rowRect.height * 10) / 10;
      const popLeft = Math.max(EDGE_PAD, Math.round(Math.min(rowRect.right - popWidth - RIGHT_DATE_GUTTER, vw - popWidth - EDGE_PAD)));
      const popTop = Math.max(TOP_SAFE, Math.min(vh - POPOVER_HEIGHT - EDGE_PAD, Math.round(rowRect.top + rowRect.height / 2 - POPOVER_HEIGHT / 2)));

      const needPillSnap = Boolean(pillEl && idxRect && !pillVisible);
      const needPopSnap = Boolean(popoverEl && !popoverVisible);

      // 批量写（定位）
      if (pillEl && idxRect) {
        if (needPillSnap) pillEl.classList.add("is-instant");
        pillEl.style.transform = "translate3d(0, " + pillTop + "px, 0)";
        pillEl.style.height = pillHeight + "px";
      }
      if (popoverEl) {
        if (needPopSnap) popoverEl.classList.add("is-instant");
        popoverEl.style.transform = "translate3d(" + popLeft + "px, " + popTop + "px, 0) scale(" + (needPopSnap ? "0.97" : "1") + ")";
      }

      // 首次显隐合并为单次强制回流，再开启过渡并淡入
      if (needPillSnap || needPopSnap) {
        void (needPillSnap ? pillEl : popoverEl).offsetHeight;
        if (needPillSnap) {
          pillEl.classList.remove("is-instant");
          pillEl.classList.add("is-visible");
          pillVisible = true;
        }
        if (needPopSnap) {
          popoverEl.classList.remove("is-instant");
          popoverEl.classList.add("is-visible");
          popoverEl.setAttribute("aria-hidden", "false");
          popoverEl.style.transform = "translate3d(" + popLeft + "px, " + popTop + "px, 0) scale(1)";
          popoverVisible = true;
        }
      }
    }

    function hideAll() {
      activeTrigger = null;
      if (pillEl && pillVisible) {
        pillEl.classList.remove("is-visible");
        pillVisible = false;
      }
      if (popoverEl && popoverVisible) {
        popoverEl.classList.remove("is-visible");
        popoverEl.setAttribute("aria-hidden", "true");
        popoverVisible = false;
      }
    }

    function activate(key, triggerEl) {
      if (triggerEl && triggerEl === activeTrigger && pillVisible && popoverVisible) return;
      activeTrigger = triggerEl || null;
      if (triggerEl) positionElements(triggerEl);

      const nextSlot = key ? slotMap.get(key) : null;
      if (!nextSlot || nextSlot === activeSlot) return;
      if (activeSlot) activeSlot.setAttribute("hidden", "");
      nextSlot.removeAttribute("hidden");
      activeSlot = nextSlot;

      const img = nextSlot.querySelector(".cover-card__bg-img");
      if (img && img.complete && img.dataset && img.dataset.lqip && window.BlurImage && typeof window.BlurImage.markLoaded === "function") {
        window.BlurImage.markLoaded(img);
      }
    }

    function onInteract(event) {
      const target = event && event.target;
      const trigger = target && typeof target.closest === "function" ? target.closest("[data-note-trigger]") : null;
      if (trigger) activate(trigger.getAttribute("data-note-trigger"), trigger);
    }

    if (typeof root.addEventListener === "function") {
      root.addEventListener("mouseover", onInteract);
      root.addEventListener("focusin", onInteract);
    }

    if (indexEl && typeof indexEl.addEventListener === "function") {
      indexEl.addEventListener("mouseleave", hideAll);
      indexEl.addEventListener("focusout", function (event) {
        const next = event && event.relatedTarget;
        if (!next || (typeof indexEl.contains === "function" && !indexEl.contains(next))) hideAll();
      });
    }

    if (typeof window.addEventListener === "function") {
      window.addEventListener("scroll", hideAll, { passive: true });
      window.addEventListener("resize", hideAll, { passive: true });
    }

    return { activate: activate, hideAll: hideAll };
  }

  function init() {
    document.querySelectorAll("[data-notes-archive]").forEach(setupArchive);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.NotesArchive = { setupArchive: setupArchive };
})();
