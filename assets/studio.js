/* ==========================================================================
   Shehab Medhat — Studio 3D & Interactive Motion Engine (Zero Dependencies)
   ========================================================================== */
(function () {
  "use strict";

  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  /* ---------- 1. Scroll Progress Bar & Timeline Fill ---------- */
  function initScrollFX() {
    const bar = document.querySelector(".scroll-progress__bar");
    const tl = document.getElementById("timeline");
    let ticking = false;

    const update = () => {
      ticking = false;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      if (bar) bar.style.transform = "scaleX(" + p.toFixed(4) + ")";

      if (tl) {
        const rect = tl.getBoundingClientRect();
        const vh = window.innerHeight;
        const start = vh * 0.85;
        const end = vh * 0.25;
        const tp = Math.min(1, Math.max(0, (start - rect.top) / (rect.height + (start - end))));
        tl.style.setProperty("--tl-p", tp.toFixed(3));
      }
    };

    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  }

  /* ---------- 2. 3D Shooting-Star & Orbital Rings Canvas ---------- */
  function initHeroCanvas() {
    const canvas = document.getElementById("heroCanvas");
    if (!canvas || reduced) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1;
    let mx = 0, my = 0, tx = 0, ty = 0;
    let running = true;
    let rafId = null;

    const particles = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: 0.35 + Math.random() * 0.9,
      r: 1.1 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.00022,
      vy: (Math.random() - 0.5) * 0.00022,
      warm: Math.random() > 0.45
    }));

    const meteors = [];
    let lastMeteor = 0;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (finePointer) {
      window.addEventListener("mousemove", (e) => {
        tx = (e.clientX / window.innerWidth - 0.5) * 2;
        ty = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        running = entries[0].isIntersecting;
        if (running && !rafId) rafId = requestAnimationFrame(draw);
      }, { threshold: 0.01 });
      io.observe(canvas);
    }

    function spawnMeteor(now) {
      lastMeteor = now;
      const fromRight = document.documentElement.dir !== "rtl";
      meteors.push({
        x: fromRight ? w * (0.55 + Math.random() * 0.45) : w * (Math.random() * 0.45),
        y: h * (0.05 + Math.random() * 0.3),
        vx: (fromRight ? -1 : 1) * (5.5 + Math.random() * 3.5),
        vy: 2.2 + Math.random() * 1.6,
        life: 0,
        maxLife: 42 + Math.random() * 22
      });
    }

    function drawRing(cx, cy, rx, ry, rot, alpha, time) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 77, 23, " + alpha + ")";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Orbiting glowing bead on the 3D ring
      const a = time * 0.00055 + rot * 2;
      const bx = Math.cos(a) * rx;
      const by = Math.sin(a) * ry;
      ctx.beginPath();
      ctx.arc(bx, by, 3, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 77, 23, 0.72)";
      ctx.fill();
      ctx.restore();
    }

    function draw(now) {
      rafId = null;
      if (!running) return;

      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;

      ctx.clearRect(0, 0, w, h);

      const isRtl = document.documentElement.dir === "rtl";
      const anchorX = (isRtl ? w * 0.27 : w * 0.73) + mx * 24;
      const anchorY = h * 0.47 + my * 18;

      // Subtle 3D tilted orbital rings (echoing the shooting-star S brand mark)
      const baseR = Math.min(w, h) * 0.34;
      drawRing(anchorX, anchorY, baseR * 1.18, baseR * 0.38, -0.38 + mx * 0.07, 0.13, now);
      drawRing(anchorX, anchorY, baseR * 0.92, baseR * 0.28, 0.44 - my * 0.06, 0.09, now * 1.3);

      // Depth-layered floating particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x = (p.x + p.vx + 1) % 1;
        p.y = (p.y + p.vy + 1) % 1;
        const px = p.x * w + mx * 26 * p.z;
        const py = p.y * h + my * 20 * p.z;
        ctx.beginPath();
        ctx.arc(px, py, p.r * p.z, 0, Math.PI * 2);
        ctx.fillStyle = p.warm
          ? "rgba(255, 77, 23, " + (0.12 + p.z * 0.16) + ")"
          : "rgba(23, 20, 15, " + (0.06 + p.z * 0.08) + ")";
        ctx.fill();
      }

      // Occasional subtle shooting star ("Shehab")
      if (now - lastMeteor > 4200 && meteors.length < 2) {
        spawnMeteor(now);
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life++;
        const alpha = Math.sin((m.life / m.maxLife) * Math.PI) * 0.55;
        const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 11, m.y - m.vy * 11);
        grad.addColorStop(0, "rgba(255, 77, 23, " + alpha + ")");
        grad.addColorStop(1, "rgba(255, 77, 23, 0)");
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 11, m.y - m.vy * 11);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(m.x, m.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 138, 61, " + (alpha * 1.4) + ")";
        ctx.fill();

        if (m.life >= m.maxLife) meteors.splice(i, 1);
      }

      rafId = requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    rafId = requestAnimationFrame(draw);
  }

  /* ---------- 3. 3D Perspective Tilt + Specular Cursor Tracking ---------- */
  function bindTiltElement(el, maxDeg) {
    if (!el || el.dataset.tiltBound === "1" || reduced || !finePointer) return;
    el.dataset.tiltBound = "1";

    el.addEventListener("mouseenter", () => {
      el.classList.add("is-hovering");
    });

    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      const rx = (0.5 - y) * maxDeg * 2;
      const ry = (x - 0.5) * maxDeg * 2;
      el.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      el.style.transform =
        "perspective(1000px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) translateY(-4px)";
    });

    el.addEventListener("mouseleave", () => {
      el.classList.remove("is-hovering");
      el.style.transform = "";
    });
  }

  function initTilt() {
    document.querySelectorAll(".deck-3d").forEach((el) => bindTiltElement(el, 10));
    document.querySelectorAll("[data-tilt]").forEach((el) => {
      const deg = Number(el.dataset.tilt) || 5.5;
      bindTiltElement(el, deg);
    });
    document.querySelectorAll(".stat").forEach((el) => {
      if (el.dataset.spotBound === "1" || !finePointer) return;
      el.dataset.spotBound = "1";
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
      });
    });
  }

  /* ---------- 4. Magnetic Buttons ---------- */
  function initMagnetic() {
    if (reduced || !finePointer) return;
    document.querySelectorAll(".btn--primary, .btn--dark").forEach((btn) => {
      if (btn.dataset.magBound === "1") return;
      btn.dataset.magBound = "1";
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        btn.style.setProperty("--bx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
        btn.style.setProperty("--by", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
        btn.style.transform = "translate(" + (dx * 5).toFixed(1) + "px, " + (dy * 4 - 2).toFixed(1) + "px)";
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ---------- 5. Interactive 3D Hero Performance Deck ---------- */
  const DECK_DATA = {
    meta: {
      val: "4.2", unit: "x",
      delta: { ar: "عائد الإعلان ROAS", en: "Avg. ROAS" },
      k: { ar: "إعلانات ميتا · تعليم وتجارة إلكترونية", en: "Meta Ads · Education & E-com" },
      footL: { ar: "اختبار كرياتيف أسبوعي", en: "Weekly creative testing" },
      footR: { ar: "ثابت +4 أسابيع", en: "4+ wks steady" },
      line: "M 4 76 C 55 72, 85 52, 130 48 C 175 44, 210 24, 260 22 C 295 20, 322 10, 348 8",
      area: "M 4 76 C 55 72, 85 52, 130 48 C 175 44, 210 24, 260 22 C 295 20, 322 10, 348 8 L 348 90 L 4 90 Z",
      dot: { cx: 348, cy: 8 }
    },
    tiktok: {
      val: "-32", unit: "%",
      delta: { ar: "تكلفة الطلب CPA", en: "Lower CPA" },
      k: { ar: "تيك توك وميتا · مطاعم وتوصيل", en: "TikTok & Meta · Food & Delivery" },
      footL: { ar: "فيديوهات Native بتبيع", en: "Native UGC creatives" },
      footR: { ar: "تحديث كل 10 أيام", en: "10-day refresh" },
      line: "M 4 68 C 58 64, 92 60, 140 42 C 185 25, 225 34, 275 18 C 308 12, 330 14, 348 10",
      area: "M 4 68 C 58 64, 92 60, 140 42 C 185 25, 225 34, 275 18 C 308 12, 330 14, 348 10 L 348 90 L 4 90 Z",
      dot: { cx: 348, cy: 10 }
    },
    google: {
      val: "3.0", unit: "x",
      delta: { ar: "نمو التسجيلات", en: "Sign-ups Growth" },
      k: { ar: "جوجل أدز · SaaS وتطبيقات", en: "Google Ads · SaaS & Apps" },
      footL: { ar: "صفحة هبوط لكل مصدر", en: "Dedicated landing funnels" },
      footR: { ar: "نفس الميزانية", en: "Same ad spend" },
      line: "M 4 80 C 60 76, 102 66, 152 50 C 198 36, 238 30, 286 20 C 314 15, 334 12, 348 9",
      area: "M 4 80 C 60 76, 102 66, 152 50 C 198 36, 238 30, 286 20 C 314 15, 334 12, 348 9 L 348 90 L 4 90 Z",
      dot: { cx: 348, cy: 9 }
    },
    snap: {
      val: "3.6", unit: "x",
      delta: { ar: "عائد الكتالوج", en: "Catalogue ROAS" },
      k: { ar: "سناب شات وميتا · مصر والخليج", en: "Snapchat & Meta · Egypt & GCC" },
      footL: { ar: "Retargeting ذكي للزوار", en: "Smart visitor retargeting" },
      footR: { ar: "تقرير أسبوعي", en: "Weekly reports" },
      line: "M 4 74 C 50 70, 96 58, 148 54 C 196 50, 235 28, 282 22 C 312 18, 332 14, 348 12",
      area: "M 4 74 C 50 70, 96 58, 148 54 C 196 50, 235 28, 282 22 C 312 18, 332 14, 348 12 L 348 90 L 4 90 Z",
      dot: { cx: 348, cy: 12 }
    }
  };

  let activeDeckKey = "meta";
  let deckTimer = null;

  function renderDeck(key, lang) {
    const deck = document.getElementById("heroDeck");
    if (!deck) return;
    activeDeckKey = key || activeDeckKey;
    const l = lang || document.documentElement.lang || "ar";
    const d = DECK_DATA[activeDeckKey] || DECK_DATA.meta;

    const valEl = document.getElementById("deckVal");
    const deltaEl = document.getElementById("deckDelta");
    const kEl = document.getElementById("deckK");
    const fLEl = document.getElementById("deckFootL");
    const fREl = document.getElementById("deckFootR");
    const lineEl = document.getElementById("deckLine");
    const areaEl = document.getElementById("deckArea");
    const dotEl = document.getElementById("deckDot");

    if (valEl) valEl.innerHTML = d.val + "<em>" + d.unit + "</em>";
    if (deltaEl) deltaEl.textContent = d.delta[l];
    if (kEl) kEl.textContent = d.k[l];
    if (fLEl) fLEl.textContent = d.footL[l];
    if (fREl) fREl.textContent = d.footR[l];
    if (lineEl) lineEl.setAttribute("d", d.line);
    if (areaEl) areaEl.setAttribute("d", d.area);
    if (dotEl) {
      dotEl.setAttribute("cx", d.dot.cx);
      dotEl.setAttribute("cy", d.dot.cy);
    }

    deck.querySelectorAll(".deck-tab").forEach((btn) => {
      const on = btn.dataset.plat === activeDeckKey;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function initHeroDeck() {
    const deck = document.getElementById("heroDeck");
    if (!deck) return;

    const keys = Object.keys(DECK_DATA);
    let paused = false;

    deck.querySelectorAll(".deck-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        paused = true;
        renderDeck(btn.dataset.plat);
      });
    });

    deck.addEventListener("mouseenter", () => { paused = true; });
    deck.addEventListener("mouseleave", () => { paused = false; });

    renderDeck(activeDeckKey);

    if (!reduced && !deckTimer) {
      deckTimer = setInterval(() => {
        if (paused) return;
        const idx = (keys.indexOf(activeDeckKey) + 1) % keys.length;
        renderDeck(keys[idx]);
      }, 4200);
    }
  }

  /* ---------- 6. Smart WhatsApp FAB Auto-Hide ---------- */
  function initSmartWa() {
    const wa = document.querySelector(".wa");
    if (!wa || !("IntersectionObserver" in window)) return;
    const targets = [
      document.getElementById("contact"),
      document.getElementById("book"),
      document.querySelector(".foot")
    ].filter(Boolean);

    if (!targets.length) return;
    const visible = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) visible.add(en.target);
        else visible.delete(en.target);
      });
      wa.classList.toggle("is-hidden", visible.size > 0);
    }, { threshold: 0.12 });

    targets.forEach((t) => io.observe(t));
  }

  /* ---------- 7. Guaranteed Smooth Reveals ---------- */
  let revealIO = null;
  function observeReveals() {
    const els = document.querySelectorAll(".rv:not(.in)");
    if (!els.length) return;
    if (reduced || !("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("in"));
      return;
    }
    if (!revealIO) {
      revealIO = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting || en.boundingClientRect.top < window.innerHeight) {
            en.target.classList.add("in");
            revealIO.unobserve(en.target);
          }
        });
      }, { threshold: 0.06, rootMargin: "0px 0px -20px 0px" });
    }
    els.forEach((el, i) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.style.transitionDelay = Math.min(i, 5) * 45 + "ms";
        el.classList.add("in");
      } else {
        el.style.transitionDelay = Math.min(i, 4) * 50 + "ms";
        revealIO.observe(el);
      }
    });
  }

  /* ---------- 8. Clean Mobile Nav Resize Reset ---------- */
  function initNavResizeGuard() {
    const nav = document.getElementById("nav");
    const burger = document.getElementById("burger");
    if (!nav || !burger) return;
    window.addEventListener("resize", () => {
      if (window.innerWidth > 980 && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        burger.classList.remove("is-on");
        burger.setAttribute("aria-expanded", "false");
      }
    }, { passive: true });
  }

  /* ---------- Expose API for page-level re-renders (AR/EN toggle) ---------- */
  window.Studio = {
    refresh: function (lang) {
      renderDeck(activeDeckKey, lang);
      initTilt();
      initMagnetic();
      observeReveals();
    },
    observeReveals: observeReveals
  };

  function boot() {
    initScrollFX();
    initHeroCanvas();
    initHeroDeck();
    initTilt();
    initMagnetic();
    initSmartWa();
    observeReveals();
    initNavResizeGuard();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
