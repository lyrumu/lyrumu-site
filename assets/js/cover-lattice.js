/* Homepage cover: 46x46 elastic cross-stitch lattice (violin + grooved disc) and peripheral micro-stitch stardust. */
(function () {
  "use strict";

  const scene = document.querySelector("[data-cover-scroll]");
  if (!scene) return;
  const latticeCanvas = scene.querySelector("[data-cover-lattice]");
  const stardustCanvas = scene.querySelector("[data-cover-stardust]");
  if (!latticeCanvas) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const compactLayout = window.matchMedia("(max-width: 720px), (max-width: 980px) and (max-height: 500px) and (pointer: coarse)");
  const coarsePointer = window.matchMedia("(hover: none), (pointer: coarse)");

  const N = 46;
  const MASK_SIZE = 192;
  const ox = new Float32Array(N * N);
  const oy = new Float32Array(N * N);
  const vx = new Float32Array(N * N);
  const vy = new Float32Array(N * N);

  const STARDUST = [
    { rx: 0.16, ry: 0.24, p: 0.0 },
    { rx: 0.84, ry: 0.22, p: 1.5 },
    { rx: 0.86, ry: 0.64, p: 3.1 },
    { rx: 0.15, ry: 0.72, p: 4.4 },
    { rx: 0.72, ry: 0.84, p: 2.2 },
    { rx: 0.28, ry: 0.15, p: 5.0 }
  ];

  const ripples = [];
  let maskData = null;
  let visible = true;
  let rafId = 0;
  let lastTime = 0;
  let stringEnergy = 0;

  let pointerActive = false;
  let clientX = -9999;
  let clientY = -9999;
  let prevClientX = -9999;
  let prevClientY = -9999;
  let velX = 0;
  let velY = 0;

  let colors = { fg: "#1F1E1D", accent: "#D97757", blue: "#6f85ad" };

  function readColors() {
    const cs = getComputedStyle(scene);
    colors.fg = cs.getPropertyValue("--pal-title").trim() || cs.getPropertyValue("--fg-base").trim() || "#1F1E1D";
    colors.accent = cs.getPropertyValue("--pal-accent").trim() || cs.getPropertyValue("--accent").trim() || "#D97757";
    colors.blue = cs.getPropertyValue("--cover-music-blue").trim() || "#6f85ad";
  }

  function isStaticMode() {
    return reduceMotion.matches || compactLayout.matches;
  }

  function shouldLoop() {
    return !isStaticMode() && visible && !document.hidden;
  }

  // Three-channel geometric mask: R = grooved disc, G = arched violin body, B = 4 strings + bow.
  function buildSceneMask() {
    if (maskData) return maskData;
    const off = document.createElement("canvas");
    off.width = MASK_SIZE;
    off.height = MASK_SIZE;
    const ctx = off.getContext("2d");
    if (!ctx) return null;

    const cx = MASK_SIZE / 2;
    const cy = MASK_SIZE / 2;
    const discR = MASK_SIZE * 0.45;
    const holeR = MASK_SIZE * 0.042;
    const labelR = MASK_SIZE * 0.145;

    const discGrad = ctx.createRadialGradient(cx - discR * 0.25, cy - discR * 0.25, holeR, cx, cy, discR);
    discGrad.addColorStop(0, "rgb(140,0,0)");
    discGrad.addColorStop(0.32, "rgb(205,0,0)");
    discGrad.addColorStop(0.72, "rgb(165,0,0)");
    discGrad.addColorStop(1, "rgb(115,0,0)");
    ctx.fillStyle = discGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, discR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgb(85,0,0)";
    ctx.lineWidth = Math.max(0.8, MASK_SIZE * 0.005);
    for (let r = labelR * 1.15; r < discR * 0.96; r += MASK_SIZE * 0.022) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(cx, cy, holeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-16 * Math.PI / 180);
    const scale = MASK_SIZE / 400;
    ctx.scale(scale, scale);
    ctx.translate(-200, -200);

    const bodyGrad = ctx.createRadialGradient(196, 250, 12, 200, 245, 118);
    bodyGrad.addColorStop(0, "rgb(40,255,30)");
    bodyGrad.addColorStop(0.65, "rgb(30,205,15)");
    bodyGrad.addColorStop(1, "rgb(20,135,0)");
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(200, 136);
    ctx.bezierCurveTo(172, 136, 152, 153, 152, 174);
    ctx.bezierCurveTo(152, 192, 162, 202, 158, 210);
    ctx.bezierCurveTo(166, 218, 169, 227, 169, 234);
    ctx.bezierCurveTo(169, 242, 165, 251, 153, 258);
    ctx.bezierCurveTo(145, 270, 139, 286, 139, 304);
    ctx.bezierCurveTo(139, 332, 166, 350, 200, 350);
    ctx.bezierCurveTo(234, 350, 261, 332, 261, 304);
    ctx.bezierCurveTo(261, 286, 255, 270, 247, 258);
    ctx.bezierCurveTo(235, 251, 231, 242, 231, 234);
    ctx.bezierCurveTo(231, 227, 234, 218, 242, 210);
    ctx.bezierCurveTo(238, 202, 248, 192, 248, 174);
    ctx.bezierCurveTo(248, 153, 228, 136, 200, 136);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgb(20,175,20)";
    ctx.beginPath();
    ctx.arc(200, 46, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(193, 54, 14, 30);
    ctx.beginPath();
    ctx.moveTo(193, 84);
    ctx.lineTo(207, 84);
    ctx.lineTo(212, 228);
    ctx.lineTo(188, 228);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgb(10,50,0)";
    ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.moveTo(181, 226);
    ctx.bezierCurveTo(176, 236, 175, 258, 170, 270);
    ctx.moveTo(219, 226);
    ctx.bezierCurveTo(224, 236, 225, 258, 230, 270);
    ctx.stroke();

    ctx.strokeStyle = "rgb(50,240,255)";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(184, 250);
    ctx.lineTo(216, 250);
    ctx.stroke();
    ctx.lineWidth = 1.7;
    const stringsX = [195, 198.3, 201.6, 205];
    for (let i = 0; i < stringsX.length; i++) {
      ctx.beginPath();
      ctx.moveTo(stringsX[i], 84);
      ctx.lineTo(stringsX[i], 282);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(200, 220);
    ctx.rotate(26 * Math.PI / 180);
    ctx.translate(-200, -220);
    ctx.strokeStyle = "rgb(30,210,210)";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(210, 38);
    ctx.lineTo(204, 366);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
    maskData = ctx.getImageData(0, 0, MASK_SIZE, MASK_SIZE);
    return maskData;
  }

  function drawStitch(ctx, x, y, arm, tier) {
    if (tier === 0) {
      ctx.fillRect(x - 1.1, y - 1.1, 2.2, 2.2);
      return;
    }
    ctx.beginPath();
    if (tier === 1) {
      ctx.moveTo(x - arm, y);
      ctx.lineTo(x + arm, y);
      ctx.moveTo(x, y - arm);
      ctx.lineTo(x, y + arm);
    } else if (tier === 2) {
      const d = arm * 0.72;
      ctx.moveTo(x - d, y - d);
      ctx.lineTo(x + d, y + d);
      ctx.moveTo(x + d, y - d);
      ctx.lineTo(x - d, y + d);
    } else {
      ctx.moveTo(x - arm, y);
      ctx.lineTo(x + arm, y);
      ctx.moveTo(x, y - arm);
      ctx.lineTo(x, y + arm);
      const d = arm * 0.68;
      ctx.moveTo(x - d, y - d);
      ctx.lineTo(x + d, y + d);
      ctx.moveTo(x + d, y - d);
      ctx.lineTo(x - d, y + d);
    }
    ctx.stroke();
  }

  function stepRipples(dtSec) {
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += dtSec * 175;
      rp.life -= dtSec * 1.45;
      if (rp.life <= 0) ripples.splice(i, 1);
    }
  }

  function sampleRippleBoost(x, y) {
    let boost = 0;
    for (let i = 0; i < ripples.length; i++) {
      const rp = ripples[i];
      const band = Math.abs(Math.hypot(x - rp.x, y - rp.y) - rp.r);
      if (band < 16) {
        boost = Math.max(boost, (1 - band / 16) * rp.life * 0.78);
      }
    }
    return boost;
  }

  function drawStardust(now, staticMode) {
    if (!stardustCanvas || compactLayout.matches) return;
    const ctx = stardustCanvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = stardustCanvas.clientWidth;
    const h = stardustCanvas.clientHeight;
    if (!w || !h) return;

    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (stardustCanvas.width !== targetW || stardustCanvas.height !== targetH) {
      stardustCanvas.width = targetW;
      stardustCanvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const t = staticMode ? 1.0 : now * 0.0018;
    ctx.lineWidth = 1.2;
    ctx.lineCap = "square";

    for (let i = 0; i < STARDUST.length; i++) {
      const st = STARDUST[i];
      const phase = 0.5 + 0.5 * Math.sin(t * 1.6 + st.p);
      const tier = phase > 0.78 ? 3 : (phase > 0.45 ? 1 : 0);
      const col = i % 2 === 0 ? colors.accent : colors.blue;
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.28 + phase * 0.56;
      drawStitch(ctx, st.rx * w, st.ry * h, 5.6, tier);
    }
    ctx.globalAlpha = 1;
  }

  function drawLattice(now, dtSec, staticMode) {
    if (compactLayout.matches) return; // 手机端隐藏音符盘，跳过遮罩构建与绘制
    const img = buildSceneMask();
    const ctx = latticeCanvas.getContext("2d");
    if (!img || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = latticeCanvas.clientWidth;
    const h = latticeCanvas.clientHeight;
    if (!w || !h) return;

    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (latticeCanvas.width !== targetW || latticeCanvas.height !== targetH) {
      latticeCanvas.width = targetW;
      latticeCanvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    let mx = -9999;
    let my = -9999;
    const cursorLive = !staticMode && !coarsePointer.matches && pointerActive;
    if (cursorLive) {
      const rect = latticeCanvas.getBoundingClientRect();
      mx = clientX - rect.left;
      my = clientY - rect.top;
    }

    const speed = cursorLive ? Math.min(28, Math.hypot(velX, velY)) : 0;
    const t = staticMode ? 1.2 : now * 0.0017;
    const cell = w / N;
    const cx = w / 2;
    const cy = h / 2;

    if (staticMode) {
      ox.fill(0);
      oy.fill(0);
      vx.fill(0);
      vy.fill(0);
      stringEnergy = 0;
    } else {
      stepRipples(dtSec);
      stringEnergy *= Math.exp(-dtSec * 2.6);
      velX *= 0.72;
      velY *= 0.72;
    }

    const interactR = Math.max(44, w * 0.14);
    ctx.lineWidth = 1.35;
    ctx.lineCap = "square";

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const idx = r * N + c;
        const sx = Math.min(img.width - 1, Math.floor((c / N) * img.width));
        const sy = Math.min(img.height - 1, Math.floor((r / N) * img.height));
        const o = (sy * img.width + sx) * 4;
        const dVal = img.data[o] / 255;
        const vVal = img.data[o + 1] / 255;
        const sVal = img.data[o + 2] / 255;

        const base = Math.max(dVal * 0.7, vVal, sVal);
        if (base < 0.12) continue;

        const homeX = (c + 0.5) * cell;
        const homeY = (r + 0.5) * cell;
        let prox = 0;
        let rip = 0;
        let strVibX = 0;

        if (!staticMode) {
          if (cursorLive) {
            const dx = (homeX + ox[idx]) - mx;
            const dy = (homeY + oy[idx]) - my;
            const dist = Math.hypot(dx, dy);
            if (dist < interactR && dist > 0.4) {
              prox = 1 - dist / interactR;
              const push = prox * (1.5 + speed * 0.12);
              vx[idx] += (dx / dist) * push;
              vy[idx] += (dy / dist) * push;
              if (sVal > 0.4 && speed > 1.2) {
                stringEnergy = Math.min(1.0, stringEnergy + 0.18);
              }
            }
          }

          for (let k = 0; k < ripples.length; k++) {
            const rp = ripples[k];
            const dx = homeX - rp.x;
            const dy = homeY - rp.y;
            const dist = Math.hypot(dx, dy);
            if (Math.abs(dist - rp.r) < 12 && dist > 1) {
              vx[idx] += (dx / dist) * rp.life * 1.4;
              vy[idx] += (dy / dist) * rp.life * 1.4;
            }
          }

          vx[idx] = (vx[idx] - ox[idx] * 0.18) * 0.78;
          vy[idx] = (vy[idx] - oy[idx] * 0.18) * 0.78;
          ox[idx] += vx[idx];
          oy[idx] += vy[idx];

          if (sVal > 0.42 && stringEnergy > 0.02) {
            strVibX = Math.sin(now * 0.045 + r * 0.45) * stringEnergy * 2.4;
          }
          rip = sampleRippleBoost(homeX, homeY);
        }

        const wave = 0.5 + 0.5 * Math.sin(Math.hypot(homeX - cx, homeY - cy) * 0.06 - t * 2.2);
        const disp = staticMode ? 0 : Math.min(1, Math.hypot(ox[idx], oy[idx]) / 5);
        const score = base + wave * 0.16 + Math.max(prox, disp * 0.6, rip) * 0.45;

        const isAccent = sVal > 0.42 || prox > 0.25 || disp > 0.35 || rip > 0.25 || score > 0.92;
        const color = isAccent ? colors.accent : (vVal > 0.22 ? colors.fg : colors.blue);

        const tier = score >= 0.85 ? 3 : (score >= 0.6 ? 2 : (score >= 0.36 ? 1 : 0));
        const arm = cell * (tier === 3 ? 0.4 : 0.33);

        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.globalAlpha = Math.min(0.96, 0.32 + score * 0.6);
        drawStitch(ctx, homeX + ox[idx] + strVibX, homeY + oy[idx], arm, tier);
      }
    }
    ctx.globalAlpha = 1;
  }

  function cancelLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastTime = 0;
  }

  function frame(now) {
    rafId = 0;
    const staticMode = isStaticMode();
    const dtSec = lastTime ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000)) : 0.016;
    lastTime = now;

    drawLattice(now, dtSec, staticMode);
    drawStardust(now, staticMode);

    if (shouldLoop()) {
      rafId = requestAnimationFrame(frame);
    } else {
      lastTime = 0;
    }
  }

  function syncLoop() {
    readColors();
    if (shouldLoop()) {
      if (!rafId) rafId = requestAnimationFrame(frame);
    } else {
      cancelLoop();
      if (visible && !document.hidden) {
        drawLattice(performance.now(), 0.016, true);
        drawStardust(performance.now(), true);
      }
    }
  }

  function resetPointer() {
    pointerActive = false;
    velX = 0;
    velY = 0;
    syncLoop();
  }

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType && event.pointerType !== "mouse") return;
    if (!pointerActive) {
      prevClientX = event.clientX;
      prevClientY = event.clientY;
    } else {
      velX = event.clientX - prevClientX;
      velY = event.clientY - prevClientY;
      prevClientX = event.clientX;
      prevClientY = event.clientY;
    }
    clientX = event.clientX;
    clientY = event.clientY;
    pointerActive = true;
  }, { passive: true });

  scene.addEventListener("pointerdown", (event) => {
    if (event.pointerType && event.pointerType !== "mouse") return;
    if (isStaticMode() || coarsePointer.matches) return;
    const target = event.target;
    if (target instanceof Element && target.closest("a, button, input, summary")) return;
    const rect = latticeCanvas.getBoundingClientRect();
    const lx = event.clientX - rect.left;
    const ly = event.clientY - rect.top;
    if (lx >= -40 && lx <= rect.width + 40 && ly >= -40 && ly <= rect.height + 40) {
      if (ripples.length >= 4) ripples.shift();
      ripples.push({ x: lx, y: ly, r: 2, life: 1.0 });
    }
  }, { passive: true });

  document.addEventListener("mouseleave", resetPointer);
  window.addEventListener("blur", resetPointer);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pointerActive = false;
      cancelLoop();
    } else {
      syncLoop();
    }
  });

  reduceMotion.addEventListener("change", syncLoop);
  compactLayout.addEventListener("change", syncLoop);
  coarsePointer.addEventListener("change", syncLoop);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) pointerActive = false;
      syncLoop();
    }).observe(scene);
  }

  if ("ResizeObserver" in window) {
    new ResizeObserver(() => {
      if (!rafId && visible && !document.hidden) {
        drawLattice(performance.now(), 0.016, isStaticMode());
        drawStardust(performance.now(), isStaticMode());
      }
    }).observe(latticeCanvas);
  }

  if ("MutationObserver" in window) {
    new MutationObserver(() => {
      readColors();
      if (!rafId && visible && !document.hidden) {
        drawLattice(performance.now(), 0.016, isStaticMode());
        drawStardust(performance.now(), isStaticMode());
      }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  }

  syncLoop();
})();
