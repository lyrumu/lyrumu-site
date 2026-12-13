/* toc-enhance.js — 目录平滑展开/收起（WAAPI）+ 精准定位 + PC/移动端同步高亮 */
(function () {
  "use strict";

  const reduced = () => typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const decodeId = (href) => {
    if (!href || !href.startsWith("#")) return "";
    try { return decodeURIComponent(href.slice(1)); } catch (_) { return href.slice(1); }
  };
  const resolveHeading = (id) => {
    const el = id ? document.getElementById(id) : null;
    return el && el.classList && el.classList.contains("anchor") && el.parentElement ? el.parentElement : el;
  };

  function setupTOC() {
    const desktop = document.querySelector("[data-toc-desktop]");
    const mobile = document.querySelector("[data-toc-mobile]");
    const panel = mobile ? mobile.querySelector("[data-toc-panel]") : null;
    const summary = mobile ? mobile.querySelector("summary") : null;
    const header = document.querySelector(".main-menu");
    const linkItems = Array.from(document.querySelectorAll('[data-toc-desktop] a[href^="#"], [data-toc-mobile] a[href^="#"]'))
      .map(function (el) { return { el: el, id: decodeId(el.getAttribute("href")) }; })
      .filter(function (item) { return Boolean(item.id); });
    if (linkItems.length === 0) return null;

    const headings = [];
    const seen = new Set();
    linkItems.forEach(function (item) {
      if (seen.has(item.id)) return;
      seen.add(item.id);
      const el = resolveHeading(item.id);
      if (el) headings.push({ id: item.id, el: el });
    });

    let activeAnim = null;
    let lockTimer = null;
    let rafPending = false;
    let locked = false;
    let activeId = "";

    const getOffset = () => {
      const top = header && typeof header.getBoundingClientRect === "function" ? Math.max(0, Math.round(header.getBoundingClientRect().bottom)) : 64;
      if ((typeof window.innerWidth === "number" ? window.innerWidth : 1280) >= 1024) return top + 24;
      const sumH = summary && typeof summary.getBoundingClientRect === "function" ? Math.round(summary.getBoundingClientRect().height) : 46;
      return Math.max(top, 68) + sumH + 16;
    };

    function toggleMobile(open) {
      if (!mobile || !panel || (!open && !mobile.open)) return;
      if (activeAnim) { activeAnim.cancel(); activeAnim = null; }
      mobile.classList.toggle("is-closing", !open);
      if (open) mobile.open = true;

      if (reduced() || typeof panel.animate !== "function") {
        if (!open) { mobile.open = false; mobile.classList.remove("is-closing"); }
        return;
      }

      const vh = typeof window.innerHeight === "number" ? window.innerHeight : 800;
      const h = open ? Math.min(panel.scrollHeight, Math.round(vh * 0.52)) : (panel.offsetHeight || panel.scrollHeight);
      const closedFrame = { height: "0px", paddingTop: "0px", paddingBottom: "0px", opacity: 0 };
      const openFrame = { height: h + "px", paddingTop: "0.35rem", paddingBottom: "0.75rem", opacity: 1 };

      panel.style.overflow = "hidden";
      const anim = panel.animate(open ? [closedFrame, openFrame] : [openFrame, closedFrame], {
        duration: open ? 260 : 200,
        easing: open ? "cubic-bezier(0.22, 1, 0.36, 1)" : "cubic-bezier(0.4, 0, 0.2, 1)",
      });
      activeAnim = anim;
      anim.onfinish = function () {
        if (activeAnim !== anim) return;
        activeAnim = null;
        panel.style.overflow = "";
        if (!open) { mobile.open = false; mobile.classList.remove("is-closing"); }
      };
      anim.oncancel = function () {
        if (activeAnim === anim) activeAnim = null;
        panel.style.overflow = "";
      };
    }

    function setActive(id) {
      if (!id || id === activeId) return;
      activeId = id;
      linkItems.forEach(function (item) { item.el.classList.toggle("active", item.id === id); });
      const cur = desktop ? desktop.querySelector("a.active") : null;
      if (cur && typeof cur.scrollIntoView === "function" && desktop.scrollHeight > desktop.clientHeight) {
        cur.scrollIntoView({ block: "nearest" });
      }
    }

    function syncActive() {
      rafPending = false;
      if (locked || headings.length === 0) return;
      const line = getOffset() + 28;
      let cur = headings[0].id;
      for (let i = 0; i < headings.length; i += 1) {
        if (headings[i].el.getBoundingClientRect().top <= line) cur = headings[i].id;
        else break;
      }
      setActive(cur);
    }

    if (summary) {
      summary.addEventListener("click", function (e) {
        e.preventDefault();
        toggleMobile(!(mobile.open && !mobile.classList.contains("is-closing")));
      });
    }
    document.addEventListener("click", function (e) {
      if (mobile && mobile.open && typeof mobile.contains === "function" && !mobile.contains(e.target)) toggleMobile(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobile && mobile.open) toggleMobile(false);
    });

    linkItems.forEach(function (item) {
      item.el.addEventListener("click", function (e) {
        const heading = resolveHeading(item.id);
        if (!heading || typeof heading.getBoundingClientRect !== "function") return;
        e.preventDefault();
        if (mobile && mobile.open) toggleMobile(false);
        const top = Math.max(0, Math.round(heading.getBoundingClientRect().top + (window.scrollY || 0) - getOffset()));
        locked = true;
        setActive(item.id);
        if (lockTimer) clearTimeout(lockTimer);
        lockTimer = setTimeout(function () { locked = false; syncActive(); }, 600);
        if (typeof window.scrollTo === "function") window.scrollTo({ top: top, behavior: reduced() ? "auto" : "smooth" });
        if (window.history && typeof window.history.replaceState === "function") window.history.replaceState(null, "", "#" + encodeURIComponent(item.id));
      });
    });

    if (typeof window.addEventListener === "function") {
      window.addEventListener("scroll", function () {
        if (rafPending) return;
        rafPending = true;
        if (typeof window.requestAnimationFrame === "function") window.requestAnimationFrame(syncActive);
        else syncActive();
      }, { passive: true });
    }
    syncActive();
    return { toggleMobile: toggleMobile };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setupTOC);
  else setupTOC();
})();
