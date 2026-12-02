// =========================================================
// DE DENTAL — interaksi & animasi scroll website
// =========================================================

// ---------- KONFIGURASI (isi dengan data resmi klinik) ----------
// Nomor WhatsApp format internasional tanpa "+", contoh: "6281234567890"
// Instagram / TikTok / Facebook: isi URL lengkap profil, contoh "https://www.instagram.com/dedental.metland"
const CONFIG = {
  whatsapp: "",
  instagram: "",
  tiktok: "",
  facebook: "",
  maps: "https://www.google.com/maps/search/?api=1&query=DE%20Dental%20Metland%20Cibitung"
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// ---------- Smooth scroll (Lenis) ----------
let lenis = null;
if (window.Lenis && !reduceMotion) {
  lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1 });
  lenis.stop(); // dibuka setelah preloader selesai
}

// ---------- Preloader ----------
let revealStarted = false;
const hideLoader = () => {
  if (!document.body.classList.contains("is-loading")) return;
  document.body.classList.remove("is-loading");
  if (lenis) lenis.start();
  setTimeout(startReveal, 550);
};
window.addEventListener("load", () => setTimeout(hideLoader, 450));
setTimeout(hideLoader, 3500); // pengaman bila ada aset lambat


// ---------- Social / contact links ----------
const fallbackSearch = (name) =>
  `https://www.google.com/search?q=${encodeURIComponent("DE Dental Metland Cibitung " + name)}`;
const waLink = (text = "Halo DE DENTAL Metland Cibitung, saya ingin bertanya/membuat janji.") =>
  CONFIG.whatsapp ? `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}` : fallbackSearch("WhatsApp");

$$("[data-link]").forEach((a) => {
  const key = a.dataset.link;
  if (key === "whatsapp") a.href = waLink();
  else a.href = CONFIG[key] || fallbackSearch(key);
});

// ---------- Anchor links (smooth via Lenis) ----------
$$('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (id.length < 2) return;
    const target = $(id);
    if (!target) return;
    e.preventDefault();
    setMenu(false);
    if (lenis) lenis.scrollTo(id === "#beranda" ? 0 : target, { offset: -90, duration: 1.4 });
    else target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    history.replaceState(null, "", id);
  });
});

// ---------- Mobile menu ----------
const menuToggle = $(".menu-toggle");
const mainNav = $(".main-nav");
let menuTimer = null;
function setMenu(open) {
  if (!open && !mainNav.classList.contains("open")) return;
  mainNav.classList.toggle("open", open);
  clearTimeout(menuTimer);
  // body.menu-open dilepas setelah animasi tutup selesai agar overlay tidak "melompat"
  if (open) document.body.classList.add("menu-open");
  else menuTimer = setTimeout(() => document.body.classList.remove("menu-open"), 650);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Tutup navigasi" : "Buka navigasi");
  if (lenis) open ? lenis.stop() : lenis.start();
}
menuToggle.addEventListener("click", () => setMenu(!mainNav.classList.contains("open")));

// ---------- Split headings into words ----------
$$(".split").forEach((el) => {
  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span"); w.className = "w";
          const inner = document.createElement("span"); inner.textContent = part; inner.style.setProperty("--i", i++);
          w.appendChild(inner); frag.appendChild(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && child.tagName !== "BR") walk(child);
    });
  };
  walk(el);
});

// ---------- Manifesto: split into words for scroll-scrubbed highlight ----------
const revealText = $(".reveal-text");
let revealWords = [];
if (revealText) {
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const s = document.createElement("span"); s.className = "rw"; s.textContent = part;
          frag.appendChild(s);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) walk(child);
    });
  };
  walk(revealText);
  revealWords = $$(".rw", revealText);
  if (reduceMotion) revealText.classList.add("no-scrub");
}

// ---------- Footer watermark: split letters ----------
const watermark = $(".footer-watermark");
if (watermark) {
  const txt = watermark.textContent;
  watermark.textContent = "";
  [...txt].forEach((ch, i) => {
    const s = document.createElement("span");
    s.className = ch === " " ? "ch sp" : "ch";
    s.textContent = ch === " " ? "" : ch;
    s.style.setProperty("--i", i);
    watermark.appendChild(s);
  });
}

// ---------- Reveal on scroll ----------
// Setelah animasi masuk selesai, atribut data-anim dihapus supaya elemen
// kembali memakai transisi hover miliknya sendiri (tanpa delay).
const animated = $$("[data-anim], .split");
animated.forEach((el) => { if (el.dataset.delay) el.style.setProperty("--d", el.dataset.delay); });
const settle = (el) => {
  if (!el.hasAttribute("data-anim")) return;
  const d = parseFloat(el.dataset.delay || 0);
  setTimeout(() => { el.removeAttribute("data-anim"); el.classList.remove("in"); }, 1400 + d * 110);
};
function startReveal() {
  if (revealStarted) return;
  revealStarted = true;
  const targets = watermark ? [...animated, watermark] : animated;
  if ("IntersectionObserver" in window && !reduceMotion) {
    // Elemen dengan clip-path inset(100%) dianggap "tidak terlihat" oleh IntersectionObserver,
    // jadi untuk data-anim="clip" yang diamati adalah elemen induknya.
    const proxies = new Map();
    const reveal = (el) => { el.classList.add("in"); settle(el); };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        (proxies.get(e.target) || [e.target]).forEach(reveal);
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    targets.forEach((el) => {
      if (el.dataset.anim === "clip") {
        const p = el.parentElement;
        if (!proxies.has(p)) { proxies.set(p, []); io.observe(p); }
        proxies.get(p).push(el);
      } else io.observe(el);
    });
  } else {
    targets.forEach((el) => { el.classList.add("in"); settle(el); });
  }
}

// =========================================================
// SCROLL ENGINE — satu loop rAF untuk semua efek scroll
// =========================================================
const header = $(".site-header");
const progress = $(".scroll-progress span");
const waFloat = $(".wa-float");
const mBar = $(".m-bar");
const bookingSection = $("#booking");
const toTop = $(".to-top");
const toTopBar = $(".to-top-bar");
const navLinks = $$(".main-nav a[href^='#']:not(.nav-cta)");
const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
const heroCopy = $(".hero-copy");
const heroBg = $(".hero-bg");
const stepsLine = $(".steps-line");
const steps = $$(".step");
const parallaxEls = $$("[data-speed]");
const spinBadge = $(".spin-badge svg");
const facilities = $(".facilities");
const bookingCard = $(".booking-card");
const marquee = $(".marquee");
const marqueeTrack = $(".marquee-track");

let lastY = window.scrollY, velocity = 0, marqueeX = 0, marqueeDir = 1, marqueeSkew = 0, marqueeHalf = 0;
let lastTime = performance.now();
// panjang satu putaran = jarak dari item pertama ke item pertama salinan kedua
const measureMarquee = () => {
  if (!marqueeTrack) return;
  const kids = marqueeTrack.children, half = kids.length / 2;
  marqueeHalf = kids[half] ? kids[half].offsetLeft - kids[0].offsetLeft : marqueeTrack.scrollWidth / 2;
};
if (marquee && !reduceMotion) {
  marquee.classList.add("driven"); measureMarquee();
  window.addEventListener("resize", measureMarquee);
  window.addEventListener("load", measureMarquee);
  if (document.fonts) document.fonts.ready.then(measureMarquee);
}

function scrollEffects(y, vh) {
  const max = document.documentElement.scrollHeight - vh;
  const pct = max > 0 ? y / max : 0;

  // header: pill saat scroll, sembunyi saat scroll turun, muncul saat naik
  header.classList.toggle("scrolled", y > 40);
  if (!document.body.classList.contains("menu-open")) {
    const dy = y - lastY;
    if (y > 500 && dy > 4) header.classList.add("hide");
    else if (dy < -4 || y < 500) header.classList.remove("hide");
  }

  progress.style.transform = `scaleX(${pct})`;
  waFloat.classList.toggle("show", y > vh * 0.6);
  if (mBar) {
    // bilah HP: muncul setelah hero, disembunyikan saat formulir booking sedang terlihat
    const br = bookingSection ? bookingSection.getBoundingClientRect() : null;
    const atForm = br && br.top < vh * 0.7 && br.bottom > vh * 0.3;
    mBar.classList.toggle("show", y > vh * 0.6 && !atForm);
  }
  toTop.classList.toggle("show", y > vh * 0.9);
  toTopBar.style.strokeDashoffset = String(100 - pct * 100);

  // menu aktif
  let current = null;
  sections.forEach((s) => { if (s.getBoundingClientRect().top < vh * 0.4) current = s.id; });
  navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));

  // langkah kunjungan: garis progres + nomor menyala
  if (stepsLine) {
    const lineVisible = stepsLine.offsetParent !== null;
    const r = stepsLine.getBoundingClientRect();
    const p = clamp((vh * 0.8 - r.top) / (vh * 0.45));
    stepsLine.style.setProperty("--p", p.toFixed(3));
    steps.forEach((s, i) => {
      const lit = lineVisible ? p > 0 && p >= i / (steps.length - 1) - 0.02 : s.getBoundingClientRect().top < vh * 0.7;
      s.classList.toggle("lit", lit);
    });
  }

  if (reduceMotion) return;

  // hero: konten bergeser & memudar saat di-scroll
  const hp = clamp(y / vh);
  if (heroCopy) { heroCopy.style.transform = `translate3d(0,${hp * 140}px,0)`; heroCopy.style.opacity = String(1 - hp * 1.15); }
  if (heroBg) heroBg.style.transform = `translate3d(0,${hp * 220}px,0)`;

  // parallax gambar (dalam frame)
  parallaxEls.forEach((el) => {
    const r = el.parentElement.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) return;
    const p = clamp((r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2), -1, 1);
    el.style.transform = `translate3d(0,${p * parseFloat(el.dataset.speed) * 100}%,0)`;
  });

  // badge melingkar berputar mengikuti scroll
  if (spinBadge) spinBadge.style.transform = `rotate(${y * 0.12}deg)`;

  // manifesto: kata menyala satu per satu
  if (revealText && revealWords.length) {
    const r = revealText.getBoundingClientRect();
    if (r.bottom > -50 && r.top < vh + 50) {
      const p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.3));
      const n = revealWords.length;
      revealWords.forEach((w, i) => { w.style.opacity = String(0.14 + 0.86 * clamp(p * n - i)); });
    }
  }

  // fasilitas: tirai melebar dari kartu membulat ke full-width
  if (facilities) {
    const r = facilities.getBoundingClientRect();
    if (r.top < vh && r.bottom > 0) {
      const p = easeOut(clamp((vh - r.top) / (vh * 0.75)));
      const inset = (1 - p) * (innerWidth < 620 ? 3 : 5);
      const rad = (1 - p) * 56;
      facilities.style.clipPath = p >= 0.999 ? "none" : `inset(0 ${inset.toFixed(2)}% round ${rad.toFixed(1)}px)`;
    }
  }

  // kartu booking: membesar saat masuk layar
  if (bookingCard) {
    const r = bookingCard.getBoundingClientRect();
    if (r.top < vh && r.bottom > 0) {
      const p = easeOut(clamp((vh - r.top) / (vh * 0.8)));
      bookingCard.style.transform = `scale(${(0.9 + 0.1 * p).toFixed(4)})`;
    }
  }

  // watermark footer bergeser horizontal
  if (watermark) {
    const r = watermark.getBoundingClientRect();
    if (r.top < vh) {
      const p = clamp((vh - r.top) / vh);
      watermark.style.transform = `translate3d(${(1 - p) * -8}%,0,0)`;
    }
  }
}

function tick(time) {
  if (lenis) lenis.raf(time);
  const dt = Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;
  const y = window.scrollY, vh = window.innerHeight;
  velocity = y - lastY;
  scrollEffects(y, vh);

  // marquee: kecepatan & arah mengikuti scroll, miring saat scroll cepat
  if (marqueeHalf) {
    if (Math.abs(velocity) > 0.5) marqueeDir = velocity > 0 ? 1 : -1;
    const speed = 45 + Math.min(Math.abs(velocity) * 22, 900);
    marqueeX -= speed * dt * marqueeDir;
    if (marqueeX <= -marqueeHalf) marqueeX += marqueeHalf;
    if (marqueeX > 0) marqueeX -= marqueeHalf;
    marqueeSkew += (clamp(velocity * -0.25, -10, 10) - marqueeSkew) * 0.12;
    marqueeTrack.style.transform = `translate3d(${marqueeX}px,0,0) skewX(${marqueeSkew.toFixed(2)}deg)`;
  }

  lastY = y;
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// ---------- Spotlight mengikuti kursor pada kartu layanan ----------
if (finePointer && !reduceMotion) {
  $$(".tilt").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", `${x * 100}%`);
      card.style.setProperty("--my", `${y * 100}%`);
    });
  });

  // Magnetic buttons
  $$(".magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
    });
    btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
  });
}

// ---------- Testimonial slider ----------
(function carousel() {
  const root = $(".carousel");
  if (!root) return;
  const stage = $(".carousel-stage", root);
  const cards = $$(".t-card", root);
  const dotsWrap = $(".c-dots", root);
  const n = cards.length;
  let index = 0, timer = null;

  const dots = cards.map((_, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", `Testimoni ${i + 1}`);
    b.addEventListener("click", () => go(i));
    dotsWrap.appendChild(b);
    return b;
  });

  function layout() {
    const narrow = innerWidth < 620;
    cards.forEach((card, i) => {
      let off = i - index;
      if (off > n / 2) off -= n;
      if (off < -n / 2) off += n;
      const abs = Math.abs(off);
      const x = off * (narrow ? 104 : 74);
      card.style.transform = `translateX(${x}%) scale(${abs ? 0.9 : 1})`;
      card.style.opacity = abs > 1 ? 0 : abs === 1 ? (narrow ? 0 : 0.55) : 1;
      card.style.zIndex = 10 - abs;
      card.style.pointerEvents = abs > 1 ? "none" : "auto";
      card.classList.toggle("active", off === 0);
      card.setAttribute("aria-hidden", off !== 0);
      card.onclick = off !== 0 ? () => go(i) : null;
    });
    dots.forEach((d, i) => d.classList.toggle("on", i === index));
  }
  function go(i) { index = (i + n) % n; layout(); restart(); }
  function restart() { clearInterval(timer); if (!reduceMotion) timer = setInterval(() => go(index + 1), 5000); }

  $(".c-prev", root).addEventListener("click", () => go(index - 1));
  $(".c-next", root).addEventListener("click", () => go(index + 1));
  root.addEventListener("mouseenter", () => clearInterval(timer));
  root.addEventListener("mouseleave", restart);
  root.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") go(index - 1); if (e.key === "ArrowRight") go(index + 1); });

  // swipe / drag
  let startX = null;
  stage.addEventListener("pointerdown", (e) => { startX = e.clientX; });
  window.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX; startX = null;
    if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
  });

  window.addEventListener("resize", layout);
  layout(); restart();
})();

// ---------- FAQ accordion ----------
$$(".faq-item").forEach((item) => {
  const q = $(".faq-q", item);
  q.addEventListener("click", () => {
    const open = !item.classList.contains("open");
    $$(".faq-item.open").forEach((o) => { o.classList.remove("open"); $(".faq-q", o).setAttribute("aria-expanded", "false"); });
    item.classList.toggle("open", open);
    q.setAttribute("aria-expanded", String(open));
  });
});

// ---------- Lightbox for facilities ----------
const lightbox = $(".lightbox");
const lbImg = $("img", lightbox);
const closeLb = () => {
  if (!lightbox.classList.contains("open")) return;
  lightbox.classList.remove("open"); lightbox.setAttribute("aria-hidden", "true");
  if (lenis) lenis.start();
};
$$(".bento-item").forEach((fig) => {
  const open = () => {
    const img = $("img", fig);
    lbImg.src = fig.dataset.full || img.src;
    lbImg.alt = img.alt;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    if (lenis) lenis.stop();
    $(".lb-close", lightbox).focus();
  };
  fig.addEventListener("click", open);
  fig.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
});
lightbox.addEventListener("click", (e) => { if (e.target !== lbImg) closeLb(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeLb(); if (mainNav.classList.contains("open")) setMenu(false); } });

// ---------- Year ----------
$("#year").textContent = new Date().getFullYear();

// ---------- Isi otomatis "Keperluan konsultasi" pada formulir ----------
const interestSelect = $("#interest");
function presetInterest(value) {
  if (!interestSelect || !value) return;
  interestSelect.value = value;
  interestSelect.closest(".field")?.classList.remove("invalid");
}
// tombol "Konsultasi" di kartu layanan ikut memilih layanannya
const SERVICE_OPTIONS = ["Pemeriksaan & konsultasi", "Pembersihan karang gigi", "Tambal gigi", "Kawat gigi (ortodonti)", "Pemutihan gigi", "Perawatan gigi anak"];
$$(".service-card").forEach((card, i) => {
  const link = $(".s-link", card);
  if (link) link.addEventListener("click", () => presetInterest(SERVICE_OPTIONS[i]));
});

// ---------- Cek Keluhan: penunjuk perawatan interaktif ----------
(function finder() {
  const root = $(".finder");
  if (!root) return;
  const DATA = {
    ngilu:   { title: "Tambal Gigi", option: "Tambal gigi",
      desc: "Rasa ngilu saat minum dingin atau manis sering berkaitan dengan gigi berlubang. Dokter akan memeriksa lalu merestorasi gigi dengan bahan yang menyerupai warna gigi asli.",
      tip: "Sambil menunggu jadwal: hindari makanan terlalu dingin/manis dan tetap sikat gigi perlahan." },
    gusi:    { title: "Pembersihan Karang Gigi", option: "Pembersihan karang gigi",
      desc: "Gusi mudah berdarah sering dipicu plak dan karang gigi yang menumpuk. Scaling membantu membersihkannya agar gusi kembali sehat.",
      tip: "Jangan berhenti menyikat area yang berdarah — gunakan sikat berbulu lembut." },
    rapi:    { title: "Kawat Gigi (Ortodonti)", option: "Kawat gigi (ortodonti)",
      desc: "Susunan gigi yang rapi membantu fungsi kunyah dan membuat gigi lebih mudah dibersihkan. Dokter akan menjelaskan pilihan dan perkiraan lama perawatan.",
      tip: "Bawa pertanyaanmu soal durasi & kontrol rutin saat konsultasi pertama." },
    cerah:   { title: "Pemutihan Gigi", option: "Pemutihan gigi",
      desc: "Bleaching membantu senyum tampak lebih cerah. Dokter akan memeriksa dulu apakah gigimu sesuai untuk tindakan ini.",
      tip: "Biasanya dianjurkan scaling lebih dulu agar hasilnya lebih maksimal." },
    anak:    { title: "Perawatan Gigi Anak", option: "Perawatan gigi anak",
      desc: "Pendekatan ramah dan sabar agar si kecil merasa aman. Cocok untuk pemeriksaan rutin, gigi berlubang, hingga edukasi menyikat gigi.",
      tip: "Ceritakan pengalaman positif tentang dokter gigi pada anak sebelum datang." },
    periksa: { title: "Pemeriksaan & Konsultasi", option: "Pemeriksaan & konsultasi",
      desc: "Tidak yakin penyebabnya? Mulai dari pemeriksaan menyeluruh. Dokter akan menjelaskan kondisi gigimu dan pilihan perawatannya dengan jelas.",
      tip: "Jika nyeri hebat, bengkak, atau demam, segera hubungi klinik." }
  };
  const chips = $$(".f-chip", root);
  const empty = $(".fr-empty", root), body = $(".fr-body", root);
  const title = $(".fr-title", root), desc = $(".fr-desc", root), tip = $(".fr-tip", root);
  const wa = $(".fr-wa", root), book = $(".fr-book", root);
  let current = null;

  function choose(chip) {
    const d = DATA[chip.dataset.key];
    if (!d) return;
    current = d;
    chips.forEach((c) => { const on = c === chip; c.classList.toggle("on", on); c.setAttribute("aria-checked", String(on)); });
    empty.hidden = true; body.hidden = false;
    title.textContent = d.title; desc.textContent = d.desc; tip.textContent = "Tips: " + d.tip;
    wa.href = waLink(`Halo DE DENTAL Metland Cibitung, saya mengalami keluhan "${chip.textContent}". Apakah bisa konsultasi untuk ${d.title}?`);
    body.classList.remove("pop"); void body.offsetWidth; body.classList.add("pop");
  }
  chips.forEach((chip) => chip.addEventListener("click", () => choose(chip)));
  // navigasi panah ala radiogroup
  $(".finder-chips", root).addEventListener("keydown", (e) => {
    const i = chips.indexOf(document.activeElement);
    if (i < 0 || !["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    const next = chips[(i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1) + chips.length) % chips.length];
    next.focus(); choose(next);
  });
  book.addEventListener("click", () => { if (current) presetInterest(current.option); });
})();

// ---------- Booking form → WhatsApp ----------
const bookingForm = $("#bookingForm");
const formStatus = $("#formStatus");
bookingForm.addEventListener("input", (e) => e.target.closest(".field")?.classList.remove("invalid"));
bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const fd = new FormData(bookingForm);
  const name = String(fd.get("name") || "").trim();
  const phone = String(fd.get("phone") || "").trim();
  const interest = String(fd.get("interest") || "").trim();
  const message = String(fd.get("message") || "").trim();

  [["name", name], ["phone", phone], ["interest", interest]].forEach(([id, v]) => $("#" + id).closest(".field").classList.toggle("invalid", !v));
  if (!name || !phone || !interest) {
    formStatus.textContent = "Mohon lengkapi nama, nomor WhatsApp, dan keperluan konsultasi.";
    bookingForm.animate([{ transform: "translateX(0)" }, { transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "translateX(0)" }], { duration: 350 });
    return;
  }
  if (!CONFIG.whatsapp) {
    formStatus.textContent = "Form siap. Tambahkan nomor WhatsApp resmi klinik di CONFIG.whatsapp (script.js) agar pesan dapat dikirim.";
    return;
  }
  const text = [
    "Halo DE DENTAL Metland Cibitung, saya ingin bertanya/membuat janji.",
    `Nama: ${name}`,
    `Nomor WhatsApp: ${phone}`,
    `Keperluan: ${interest}`,
    message ? `Pesan: ${message}` : ""
  ].filter(Boolean).join("\n");
  window.open(waLink(text), "_blank", "noopener,noreferrer");
  formStatus.textContent = "WhatsApp terbuka di tab baru. Terima kasih!";
  bookingForm.reset();
});
