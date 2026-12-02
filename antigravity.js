// =========================================================
// DE DENTAL — ANTIGRAVITY THEME
// 1) Medan partikel: partikel melayang naik (anti-gravitasi),
//    berputar membentuk pusaran di sekitar kursor, & memencar saat diklik.
// 2) Objek melayang: [data-depth] mengikuti kursor (efek kedalaman),
//    [data-float] naik-turun perlahan, [data-rise] naik lebih cepat dari scroll,
//    [data-ground] = bayangan di "lantai" yang mengecil saat objek naik.
// =========================================================
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const canvas = document.getElementById("ag-field");

  // index kata di judul hero → jeda melayang yang berbeda per kata
  document.querySelectorAll(".hero h1 .w").forEach((w, i) => w.style.setProperty("--k", i));

  if (reduce) { if (canvas) canvas.remove(); return; }

  // ---------- pointer bersama ----------
  const ptr = { x: -9999, y: -9999, nx: 0, ny: 0, on: false };
  window.addEventListener("pointermove", (e) => {
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true;
    ptr.nx = (e.clientX / innerWidth) * 2 - 1;
    ptr.ny = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
  document.addEventListener("pointerleave", () => { ptr.on = false; ptr.x = ptr.y = -9999; });
  window.addEventListener("blur", () => { ptr.on = false; ptr.x = ptr.y = -9999; });

  // ---------- 1) Medan partikel ----------
  const ctx = canvas ? canvas.getContext("2d") : null;
  const COLORS = ["#128a5c", "#2fae7a", "#7fe3b5", "#c9a45a", "#e6cb8e", "#0e3222"];
  let W = 0, H = 0, parts = [];
  const make = (anyY) => ({
    x: Math.random() * W,
    y: anyY ? Math.random() * H : H + 20,
    vx: 0, vy: 0,
    rise: 0.12 + Math.random() * 0.42,       // kecepatan naik
    depth: 0.08 + Math.random() * 0.35,      // seberapa kuat ikut scroll
    len: 2 + Math.random() * 5,
    size: 0.9 + Math.random() * 1.7,
    c: COLORS[(Math.random() * COLORS.length) | 0],
    a: 0.22 + Math.random() * 0.5,
    ph: Math.random() * Math.PI * 2,
    sway: 0.15 + Math.random() * 0.45,
    f: 0
  });
  function resize() {
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const target = Math.round(Math.min(340, (W * H) / 6000));
    while (parts.length < target) parts.push(make(true));
    parts.length = target;
  }
  resize();
  window.addEventListener("resize", resize);

  // klik = gelombang yang memencarkan partikel
  window.addEventListener("pointerdown", (e) => {
    parts.forEach((p) => {
      const dx = p.x - e.clientX, dy = p.y - e.clientY, d = Math.hypot(dx, dy) || 1;
      if (d < 280) { const k = (1 - d / 280) * 9; p.vx += (dx / d) * k; p.vy += (dy / d) * k; }
    });
  }, { passive: true });

  let lastScroll = window.scrollY;
  const R = 180;
  function drawField(scrollDy) {
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round";
    for (const p of parts) {
      p.ph += 0.012;
      // pusaran di sekitar kursor: dorong keluar + putar tangensial
      p.f *= 0.9;
      if (ptr.on) {
        const dx = p.x - ptr.x, dy = p.y - ptr.y, d = Math.hypot(dx, dy) || 1;
        if (d < R) {
          const f = 1 - d / R;
          p.vx += (dx / d) * f * 1.3 + (-dy / d) * f * 1.1;
          p.vy += (dy / d) * f * 1.3 + (dx / d) * f * 1.1;
          p.f = Math.max(p.f, f);
        }
      }
      p.vx *= 0.93; p.vy *= 0.93;
      const mx = Math.sin(p.ph) * p.sway * 0.35 + p.vx;
      const my = -p.rise + p.vy - scrollDy * p.depth;
      p.x += mx; p.y += my;

      if (p.y < -30) { p.y = H + 20; p.x = Math.random() * W; }
      else if (p.y > H + 40) { p.y = -20; p.x = Math.random() * W; }
      if (p.x < -30) p.x = W + 20; else if (p.x > W + 30) p.x = -20;

      const ang = Math.atan2(my, mx);
      const L = p.len * (1 + p.f * 2.2);
      ctx.globalAlpha = Math.min(1, p.a + p.f * 0.5);
      ctx.strokeStyle = p.c;
      ctx.lineWidth = p.size;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - Math.cos(ang) * L, p.y - Math.sin(ang) * L);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // ---------- 2) Objek melayang ----------
  const floaters = [...document.querySelectorAll("[data-depth],[data-float],[data-rise]")].map((el) => ({
    el,
    parent: el.parentElement,
    depth: fine ? parseFloat(el.dataset.depth || 0) : 0,
    amp: parseFloat(el.dataset.float || 0),
    rise: parseFloat(el.dataset.rise || 0),
    period: parseFloat(el.dataset.period || 7),
    phase: parseFloat(el.dataset.phase || 0)
  }));
  const grounds = [...document.querySelectorAll("[data-ground]")].map((el) => ({
    el,
    period: parseFloat(el.dataset.period || 7),
    phase: parseFloat(el.dataset.phase || 0)
  }));
  let cx = 0, cy = 0;
  const wave = (s, period, phase) => 0.5 + 0.5 * Math.sin((s * Math.PI * 2) / period + phase);

  function drawFloaters(t) {
    const s = t / 1000, vh = innerHeight;
    cx += (ptr.nx - cx) * 0.06; cy += (ptr.ny - cy) * 0.06;
    const rects = new Map();
    for (const f of floaters) {
      let r = rects.get(f.parent);
      if (!r) { r = f.parent.getBoundingClientRect(); rects.set(f.parent, r); }
      if (r.bottom < -200 || r.top > vh + 200) continue;
      const x = cx * f.depth;
      let y = cy * f.depth;
      if (f.amp) y -= f.amp * wave(s, f.period, f.phase);
      if (f.rise) y += (r.top + r.height / 2 - vh / 2) * f.rise;
      f.el.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
    }
    for (const g of grounds) {
      const k = wave(s, g.period, g.phase);
      g.el.style.transform = `scale(${(1 - 0.28 * k).toFixed(3)})`;
      g.el.style.opacity = (1 - 0.5 * k).toFixed(3);
    }
  }

  // ---------- loop ----------
  function loop(t) {
    if (!document.hidden) {
      const y = window.scrollY, dy = y - lastScroll;
      lastScroll = y;
      if (ctx) drawField(Math.max(-60, Math.min(60, dy)));
      drawFloaters(t);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
