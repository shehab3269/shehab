/* ==========================================================================
   Shehab Medhat — Creative Interactive Engine
   Smart Morph Cursor · X-Ray Drag Slider · Live ROAS Simulator
   3-in-1 Synergy Bento · Sticky 3D Card Stack Depth
   ========================================================================== */
(function () {
  "use strict";

  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  /* ---------- 1. Custom Smart Morphing Cursor ---------- */
  function initCursor() {
    if (!finePointer || reduced) return;
    if (document.querySelector(".c-cursor")) return;

    const ring = document.createElement("div");
    ring.className = "c-cursor";
    const dot = document.createElement("div");
    dot.className = "c-cursor-dot";
    document.body.appendChild(ring);
    document.body.appendChild(dot);

    let mx = -100, my = -100;
    let rx = -100, ry = -100;
    let visible = false;

    window.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
      if (!visible) {
        visible = true;
        rx = mx;
        ry = my;
        ring.classList.add("is-on");
        dot.classList.add("is-on");
      }
    }, { passive: true });

    document.addEventListener("mouseleave", () => {
      visible = false;
      ring.classList.remove("is-on");
      dot.classList.remove("is-on");
    });

    function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = "translate3d(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px,0)";
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    document.addEventListener("mouseover", (e) => {
      const lang = document.documentElement.lang || "ar";
      const target = e.target.closest("[data-cursor], a, button, .xray-stage, input[type='range']");
      if (!target) {
        ring.classList.remove("is-pill", "is-active");
        ring.textContent = "";
        return;
      }
      if (target.classList.contains("xray-stage")) {
        ring.classList.add("is-pill");
        ring.classList.remove("is-active");
        ring.textContent = lang === "ar" ? "اسحب ↔" : "Drag ↔";
        return;
      }
      const custom = target.getAttribute(lang === "ar" ? "data-cursor-ar" : "data-cursor-en") || target.getAttribute("data-cursor");
      if (custom) {
        ring.classList.add("is-pill");
        ring.classList.remove("is-active");
        ring.textContent = custom;
      } else {
        ring.classList.remove("is-pill");
        ring.classList.add("is-active");
        ring.textContent = "";
      }
    });
  }

  /* ---------- 2. Interactive BEFORE / AFTER X-Ray Drag Slider ---------- */
  function initXRay() {
    const stage = document.getElementById("xrayStage");
    if (!stage) return;

    let dragging = false;
    let currentPos = 52;
    let demoRan = false;

    const setPos = (pct) => {
      currentPos = Math.min(94, Math.max(6, pct));
      stage.style.setProperty("--pos", currentPos.toFixed(1) + "%");
      const btns = document.querySelectorAll("[data-xray-set]");
      btns.forEach((b) => {
        const v = Number(b.dataset.xraySet);
        b.classList.toggle("is-on", Math.abs(v - currentPos) < 14);
      });
    };

    const updateFromClientX = (clientX) => {
      const r = stage.getBoundingClientRect();
      const pct = ((clientX - r.left) / r.width) * 100;
      setPos(pct);
    };

    stage.addEventListener("pointerdown", (e) => {
      dragging = true;
      stage.setPointerCapture && stage.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    });
    stage.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    });
    window.addEventListener("pointerup", () => { dragging = false; });

    document.querySelectorAll("[data-xray-set]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setPos(Number(btn.dataset.xraySet));
      });
    });

    // Subtle inviting demo sweep once when scrolled into view
    if (!reduced && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !demoRan) {
          demoRan = true;
          io.disconnect();
          const start = performance.now();
          const dur = 1500;
          const animateDemo = (now) => {
            if (dragging) return;
            const t = Math.min(1, (now - start) / dur);
            // Sweep smoothly from 52 -> 24 -> 72 -> 48
            const wave = 50 + Math.sin(t * Math.PI * 2) * 24 * (1 - t * 0.45);
            setPos(wave);
            if (t < 1) requestAnimationFrame(animateDemo);
            else setPos(46);
          };
          setTimeout(() => requestAnimationFrame(animateDemo), 350);
        }
      }, { threshold: 0.45 });
      io.observe(stage);
    }
  }

  /* ---------- 3. Interactive Live ROAS & Growth Simulator (Icon Dropdown + 14 Niches) ---------- */
  const NICHE_ICONS = {
    fashion: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>',
    food: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/></svg>',
    ac: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="10" rx="2"/><path d="M6 10h12"/><path d="M7 18c0-1.5 1-2.5 1-4"/><path d="M12 19c0-1.5 1-2.5 1-5"/><path d="M17 18c0-1.5 1-2.5 1-4"/></svg>',
    auto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2"/><circle cx="6.5" cy="16.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></svg>',
    gym: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5l11 11"/><path d="M21 21l-1-1"/><path d="M3 3l1 1"/><path d="M18 22l4-4"/><path d="M2 6l4-4"/><path d="M3 10l7-7"/><path d="M14 21l7-7"/></svg>',
    dropship: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
    edu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    saas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
    clinics: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M2 12h20"/><rect x="4" y="4" width="16" height="16" rx="4"/></svg>',
    realestate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01"/></svg>',
    furniture: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 11v5a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2H6v-2a2 2 0 0 0-4 0z"/><path d="M4 18v2M20 18v2"/></svg>',
    jewelry: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 18 3 22 9 12 22 2 9 6 3"/><path d="M2 9h20"/><path d="M12 22L8 9l4-6 4 6-4 13z"/></svg>',
    travel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>',
    b2b: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>'
  };

  const NICHES = {
    fashion:    { baseRoas: 1.4, minRoas: 2.4, maxRoas: 3.1, plats: "Meta · TikTok",          ar: "فاشون وبراندات ملابس",  en: "Premium Fashion & Apparel" },
    food:       { baseRoas: 1.5, minRoas: 2.5, maxRoas: 3.2, plats: "Meta · TikTok · Snap",   ar: "مطاعم وتوصيل",          en: "Restaurants & Delivery" },
    ac:         { baseRoas: 1.7, minRoas: 2.8, maxRoas: 3.6, plats: "Meta · Google Search",   ar: "معارض وأجهزة تكييف",    en: "AC & Home Appliances" },
    auto:       { baseRoas: 1.8, minRoas: 3.0, maxRoas: 3.8, plats: "Meta · Google · TikTok", ar: "معارض سيارات",          en: "Auto Dealerships" },
    gym:        { baseRoas: 1.5, minRoas: 2.5, maxRoas: 3.3, plats: "Meta · TikTok",          ar: "جيم وكوتشينج لياقة",    en: "Gym & Fitness Coaching" },
    dropship:   { baseRoas: 1.3, minRoas: 2.2, maxRoas: 2.9, plats: "TikTok · Meta",          ar: "دروبشيبينج ومتاجر",     en: "E-com & Dropshipping" },
    edu:        { baseRoas: 1.5, minRoas: 2.7, maxRoas: 3.5, plats: "Meta · Google Search",   ar: "تعليم وكورسات",         en: "Education & Academies" },
    saas:       { baseRoas: 1.3, minRoas: 2.3, maxRoas: 3.0, plats: "Google · Meta · TikTok", ar: "تطبيقات و SaaS",        en: "Apps & SaaS" },
    clinics:    { baseRoas: 1.6, minRoas: 2.7, maxRoas: 3.5, plats: "Meta · Google · Snap",   ar: "عيادات ومراكز تجميل",   en: "Clinics & Aesthetics" },
    realestate: { baseRoas: 1.7, minRoas: 2.8, maxRoas: 3.7, plats: "Meta · Google Search",   ar: "عقارات وتشطيبات",       en: "Real Estate & Interiors" },
    furniture:  { baseRoas: 1.6, minRoas: 2.6, maxRoas: 3.4, plats: "Meta · Google · Snap",   ar: "أثاث وديكور منزلي",     en: "Furniture & Home Decor" },
    jewelry:    { baseRoas: 1.5, minRoas: 2.6, maxRoas: 3.4, plats: "Meta · TikTok · Snap",   ar: "مجوهرات وإكسسوارات",    en: "Jewelry & Accessories" },
    travel:     { baseRoas: 1.5, minRoas: 2.5, maxRoas: 3.3, plats: "Meta · Google · TikTok", ar: "سفر وسياحة وفنادق",     en: "Travel & Hospitality" },
    b2b:        { baseRoas: 1.6, minRoas: 2.7, maxRoas: 3.5, plats: "Google Search · Meta",   ar: "خدمات شركات B2B",       en: "B2B Services & Agencies" }
  };

  const GOALS = {
    sales: { mult: 1.0,  ar: "مبيعات مباشرة", en: "Direct Sales" },
    leads: { mult: 1.05, ar: "ليدز وعملاء محتملين", en: "Qualified Leads" },
    scale: { mult: 0.94, ar: "توسيع حساب شغّال", en: "Scale Active Account" }
  };

  let simNiche = "fashion";
  let simGoal = "sales";
  let simBudget = 50000;

  function fmtNum(n) {
    return Math.round(n).toLocaleString("en-US");
  }

  function renderNichePicker() {
    const picker = document.getElementById("nichePicker");
    const menu = document.getElementById("nicheMenu");
    const trigIco = document.getElementById("nicheTrigIco");
    const trigName = document.getElementById("nicheTrigName");
    const trigMeta = document.getElementById("nicheTrigMeta");
    if (!picker || !menu) return;

    const lang = document.documentElement.lang || "ar";
    const active = NICHES[simNiche] || NICHES.fashion;

    if (trigIco) trigIco.innerHTML = NICHE_ICONS[simNiche] || NICHE_ICONS.fashion;
    if (trigName) trigName.textContent = active[lang];
    if (trigMeta) trigMeta.textContent = active.plats;

    menu.innerHTML = Object.keys(NICHES).map((k) => {
      const item = NICHES[k];
      const on = k === simNiche;
      return '<button type="button" role="option" aria-selected="' + (on ? "true" : "false") + '" class="niche-opt' + (on ? " is-on" : "") + '" data-niche="' + k + '">' +
        '<span class="niche-opt__ico" aria-hidden="true">' + (NICHE_ICONS[k] || "") + '</span>' +
        '<span class="niche-opt__name">' + item[lang] + '</span>' +
        '<span class="niche-opt__meta">' + item.minRoas + 'x–' + item.maxRoas + 'x</span>' +
      '</button>';
    }).join("");

    menu.querySelectorAll("[data-niche]").forEach((btn) => {
      btn.addEventListener("click", () => {
        simNiche = btn.dataset.niche;
        closeNicheMenu();
        updateSimulator();
      });
    });
  }

  function closeNicheMenu() {
    const picker = document.getElementById("nichePicker");
    const trig = document.getElementById("nicheTrigger");
    if (!picker) return;
    picker.classList.remove("is-open");
    if (trig) trig.setAttribute("aria-expanded", "false");
  }

  function updateSimulator() {
    const range = document.getElementById("simRange");
    if (!range) return;

    renderNichePicker();

    const lang = document.documentElement.lang || "ar";
    const n = NICHES[simNiche] || NICHES.fashion;
    const g = GOALS[simGoal] || GOALS.sales;
    const min = Number(range.min) || 15000;
    const max = Number(range.max) || 300000;
    const pct = ((simBudget - min) / (max - min)) * 100;
    range.style.setProperty("--fill", pct.toFixed(1) + "%");

    const rLow = +(n.minRoas * g.mult).toFixed(1);
    const rHigh = +(n.maxRoas * g.mult).toFixed(1);
    const proMid = (rLow + rHigh) / 2;

    const baseRev = simBudget * n.baseRoas;
    const proLowRev = simBudget * rLow;
    const proHighRev = simBudget * rHigh;
    const diffLow = Math.max(0, proLowRev - baseRev);
    const diffHigh = Math.max(0, proHighRev - baseRev);
    const cur = lang === "ar" ? "ج.م" : "EGP";

    const bVal = document.getElementById("simBudgetVal");
    const baseNum = document.getElementById("simBaseNum");
    const proNum = document.getElementById("simProNum");
    const baseBar = document.getElementById("simBaseBar");
    const proBar = document.getElementById("simProBar");
    const uplift = document.getElementById("simUpliftVal");
    const platsEl = document.getElementById("simRecPlats");
    const rangeEl = document.getElementById("simRoasRange");
    const waBtn = document.getElementById("simWaBtn");

    if (bVal) bVal.innerHTML = fmtNum(simBudget) + "<span>" + cur + "</span>";
    if (baseNum) baseNum.textContent = fmtNum(baseRev) + " (" + n.baseRoas + "x)";
    if (proNum) proNum.textContent = fmtNum(proLowRev) + " – " + fmtNum(proHighRev);
    if (baseBar) baseBar.style.height = Math.round((n.baseRoas / 4.2) * 100) + "%";
    if (proBar) proBar.style.height = Math.min(96, Math.round((proMid / 4.2) * 100)) + "%";
    if (uplift) uplift.textContent = "+" + fmtNum(diffLow) + " – " + fmtNum(diffHigh) + " " + cur;
    if (platsEl) platsEl.textContent = n.plats;
    if (rangeEl) rangeEl.textContent = rLow + "x – " + rHigh + "x ROAS";

    if (waBtn) {
      const msg = lang === "ar"
        ? "السلام عليكم شهاب — جربت حاسبة العائد على الموقع.\nالمجال: " + n.ar + "\nالهدف: " + g.ar + "\nالميزانية الشهرية التقريبية: " + fmtNum(simBudget) + " ج.م\nالمنصات المقترحة: " + n.plats + "\nعايز نحجز فحص الحساب المجاني (30 دقيقة)."
        : "Hi Shehab — I tried the ROAS estimator on your site.\nIndustry: " + n.en + "\nGoal: " + g.en + "\nMonthly budget: ~" + fmtNum(simBudget) + " EGP\nSuggested channels: " + n.plats + "\nLet's book the free 30-min audit.";
      waBtn.href = "https://wa.me/201032696923?text=" + encodeURIComponent(msg);
    }

    document.querySelectorAll("[data-goal]").forEach((btn) => {
      const on = btn.dataset.goal === simGoal;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function initSimulator() {
    const range = document.getElementById("simRange");
    if (!range) return;

    const picker = document.getElementById("nichePicker");
    const trig = document.getElementById("nicheTrigger");
    if (picker && trig) {
      trig.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = picker.classList.toggle("is-open");
        trig.setAttribute("aria-expanded", open ? "true" : "false");
      });
      document.addEventListener("click", (e) => {
        if (!picker.contains(e.target)) closeNicheMenu();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeNicheMenu();
      });
    }

    range.addEventListener("input", () => {
      simBudget = Number(range.value) || 50000;
      updateSimulator();
    });

    document.querySelectorAll("[data-goal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        simGoal = btn.dataset.goal;
        updateSimulator();
      });
    });

    updateSimulator();
  }

  /* ---------- 4. 3-in-1 Synergy Interactive Cards ---------- */
  function initSynergy() {
    const cards = document.querySelectorAll("[data-syn]");
    if (!cards.length) return;
    cards.forEach((c) => {
      const activate = () => {
        cards.forEach((x) => x.classList.remove("is-on"));
        c.classList.add("is-on");
      };
      c.addEventListener("click", activate);
      c.addEventListener("mouseenter", activate);
    });
  }

  /* ---------- 5. Sticky 3D Card Stack Depth on Scroll ---------- */
  function initStickyDepth() {
    if (reduced) return;
    let ticking = false;

    const update = () => {
      ticking = false;
      if (window.innerWidth <= 980) {
        document.querySelectorAll(".stack-card").forEach((c) => { c.style.transform = ""; });
        return;
      }
      const cards = Array.from(document.querySelectorAll(".stack-card"));
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) { card.style.transform = ""; return; }
        const curRect = card.getBoundingClientRect();
        const nextRect = next.getBoundingClientRect();
        const overlap = curRect.bottom - nextRect.top;
        if (overlap > 0) {
          const p = Math.min(1, overlap / 260);
          const scale = 1 - p * 0.045;
          card.style.transform = "scale(" + scale.toFixed(3) + ")";
        } else {
          card.style.transform = "";
        }
      });
    };

    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    window.addEventListener("resize", update, { passive: true });
  }

  /* ---------- Public Refresh Hook for AR/EN Switching ---------- */
  window.Creative = {
    refresh: function () {
      updateSimulator();
      initSynergy();
    }
  };

  function boot() {
    initCursor();
    initXRay();
    initSimulator();
    initSynergy();
    initStickyDepth();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
