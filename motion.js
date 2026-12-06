/**
 * naspicks motion layer — zero dependencies. (v28: stronger, scroll-triggered motion)
 * 1) skeleton preloader  2) title mask reveal  3) card stagger (per-card, on scroll)
 * 4) FLIP filter animation  5) number counters  6) magnetic buttons
 * 7) card 3D tilt + glare  8) marquee pills  8b) hero parallax + card shadow lift
 * Plus FOLIOWALL-style 3 views for the tool grid: Grid / Corridor / Sphere.
 * Everything respects prefers-reduced-motion.
 */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  var cardsBox = document.getElementById("cards");
  var specWrap = document.getElementById("specTableWrap");
  var viewHint = document.getElementById("viewHint");
  var viewBtns = {
    cards: document.getElementById("viewCardsBtn"),
    table: document.getElementById("viewTableBtn"),
    corridor: document.getElementById("viewCorridorBtn"),
    sphere: document.getElementById("viewSphereBtn")
  };
  var mode = "grid"; // grid | corridor | sphere (table handled by app.js)

  function allCards() {
    return cardsBox ? Array.prototype.slice.call(cardsBox.querySelectorAll(".card")) : [];
  }
  function visibleCards() {
    return allCards().filter(function (c) { return !c.hidden; });
  }

  /* ---------- 1. Skeleton preloader (<800ms) ---------- */
  (function skeleton() {
    var sk = document.getElementById("skeleton");
    if (!sk) return;
    var done = false;
    function hide() {
      if (done) return; done = true;
      sk.classList.add("hide");
      setTimeout(function () { if (sk.parentNode) sk.parentNode.removeChild(sk); }, 600);
    }
    if (reduce) { hide(); return; }
    if (document.readyState === "complete") setTimeout(hide, 120);
    else window.addEventListener("load", function () { setTimeout(hide, 120); });
    setTimeout(hide, 780); // hard cap
  })();

  /* ---------- 2. Title mask reveal (word split) ---------- */
  function splitWords(el) {
    var nodes = Array.prototype.slice.call(el.childNodes);
    var idx = 0;
    nodes.forEach(function (node) {
      if (node.nodeType === 3) {
        var parts = node.textContent.split(/(\s+)/);
        var frag = document.createDocumentFragment();
        parts.forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          var outer = document.createElement("span"); outer.className = "split-line";
          var inner = document.createElement("span"); inner.textContent = part;
          inner.style.transitionDelay = Math.min(idx++ * 80, 480) + "ms";
          outer.appendChild(inner); frag.appendChild(outer);
        });
        el.replaceChild(frag, node);
      } else if (node.nodeType === 1 && node.tagName !== "BR") {
        splitWords(node);
      }
    });
  }
  (function titles() {
    if (reduce) return;
    var targets = Array.prototype.slice.call(document.querySelectorAll(".hero h1, .sec-head h2, .section-head h2"));
    targets.forEach(function (t) { splitWords(t); });
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("split-done"); io.unobserve(e.target); }
        });
      }, { threshold: 0.35 });
      targets.forEach(function (t) { io.observe(t); });
    } else {
      targets.forEach(function (t) { t.classList.add("split-done"); });
    }
  })();

  /* ---------- 3. Card stagger entrance (grid mode, per-card on scroll) ---------- */
  (function stagger() {
    if (!cardsBox || reduce) return;
    var cards = allCards();
    cards.forEach(function (c) { c.classList.add("stagger"); });
    function showCard(c) {
      // cascade by column position so a row ripples left → right
      var idx = cards.indexOf(c);
      c.style.transitionDelay = (idx % 3) * 110 + "ms";
      c.classList.add("in");
      setTimeout(function () { c.style.transitionDelay = ""; }, 1600);
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { showCard(e.target); io.unobserve(e.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      cards.forEach(function (c) { io.observe(c); });
    } else {
      cards.forEach(showCard);
    }
    setTimeout(function () { cards.forEach(function (c) { c.classList.add("in"); }); }, 5000); // safety
  })();

  /* ---------- 4. FLIP filter animation (grid) / relayout (3D) ---------- */
  var lastRects = new Map();
  function recordRects() {
    lastRects.clear();
    visibleCards().forEach(function (c) { lastRects.set(c, c.getBoundingClientRect()); });
  }
  function flip() {
    if (mode !== "grid") { armViewAnim(); layout3D(); return; }
    if (reduce) { recordRects(); return; }
    visibleCards().forEach(function (c) {
      var now = c.getBoundingClientRect();
      var before = lastRects.get(c);
      c.classList.remove("flip-anim");
      if (before) {
        var dx = before.left - now.left, dy = before.top - now.top;
        if (dx || dy) {
          c.style.transform = "translate(" + dx + "px," + dy + "px)";
          c.style.opacity = "1";
          requestAnimationFrame(function () {
            c.classList.add("flip-anim");
            c.style.transform = "";
          });
        }
      } else {
        c.style.opacity = "0";
        c.style.transform = "translateY(14px) scale(.98)";
        requestAnimationFrame(function () {
          c.classList.add("flip-anim");
          c.style.opacity = "";
          c.style.transform = "";
        });
      }
    });
    recordRects();
  }
  if (cardsBox && "MutationObserver" in window) {
    var flipQueued = false;
    new MutationObserver(function () {
      if (flipQueued) return; flipQueued = true;
      requestAnimationFrame(function () { flipQueued = false; flip(); });
    }).observe(cardsBox, { attributes: true, attributeFilter: ["hidden"], subtree: true });
    recordRects();
  }

  /* ---------- 5. Number counters ---------- */
  (function counters() {
    if (reduce || !("IntersectionObserver" in window)) return;
    var els = Array.prototype.slice.call(document.querySelectorAll(".kpi-val, .bench-num"));
    function animate(el) {
      var raw = el.textContent;
      var m = raw.match(/-?\d[\d,]*\.?\d*/);
      if (!m) return;
      var target = parseFloat(m[0].replace(/,/g, ""));
      if (!isFinite(target) || target === 0) return;
      var decimals = (m[0].split(".")[1] || "").length;
      var prefix = raw.slice(0, m.index), suffix = raw.slice(m.index + m[0].length);
      var t0 = null, dur = 1600;
      function step(t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        var val = target * eased;
        el.textContent = prefix + val.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = raw;
      }
      requestAnimationFrame(step);
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.4 });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- 6. Magnetic buttons ---------- */
  (function magnetic() {
    if (reduce || !finePointer) return;
    document.querySelectorAll(".btn-primary").forEach(function (btn) {
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) / r.width;
        var y = (e.clientY - r.top - r.height / 2) / r.height;
        btn.style.transform = "translate(" + (x * 7).toFixed(1) + "px," + (y * 5).toFixed(1) + "px)";
      });
      btn.addEventListener("mouseleave", function () { btn.style.transform = ""; });
    });
  })();

  /* ---------- 7. Card 3D tilt + glare (grid, fine pointer) ---------- */
  (function tilt() {
    if (reduce || !finePointer || !cardsBox) return;
    cardsBox.addEventListener("mousemove", function (e) {
      if (mode !== "grid") return;
      var card = e.target.closest ? e.target.closest(".card") : null;
      if (!card) return;
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
      card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      card.style.transform = "perspective(900px) rotateX(" + ((0.5 - py) * 7).toFixed(2) + "deg) rotateY(" + ((px - 0.5) * 7).toFixed(2) + "deg) translateY(-3px)";
    });
    cardsBox.addEventListener("mouseleave", function () {
      allCards().forEach(function (c) { if (!c.classList.contains("flip-anim")) c.style.transform = ""; });
    }, true);
    cardsBox.addEventListener("mouseout", function (e) {
      var card = e.target.closest ? e.target.closest(".card") : null;
      if (card && !card.contains(e.relatedTarget)) card.style.transform = "";
    });
  })();

  /* ---------- 8. Marquee pills ---------- */
  (function marquee() {
    var pills = document.querySelector(".hero-pills");
    if (!pills || reduce) return;
    var items = Array.prototype.slice.call(pills.children);
    if (items.length < 2) return;
    var track = document.createElement("div");
    track.className = "marquee-track";
    items.forEach(function (it) { track.appendChild(it); });
    items.forEach(function (it) {
      var clone = it.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
    });
    pills.appendChild(track);
    pills.classList.add("marquee");
  })();

  /* ---------- 8b. Hero parallax + card shadow lift + theme button feedback ---------- */
  (function scrollFx() {
    var hero = document.querySelector(".hero");
    var heroBg = document.querySelector(".hero-bg");
    var heroCanvas = document.getElementById("heroParticles");
    var themeBtn = document.getElementById("themeBtn");

    if (themeBtn && !reduce) {
      var animTimer = null;
      themeBtn.addEventListener("click", function () {
        themeBtn.classList.remove("theme-anim");
        void themeBtn.offsetWidth; // restart animation
        themeBtn.classList.add("theme-anim");
        clearTimeout(animTimer);
        animTimer = setTimeout(function () { themeBtn.classList.remove("theme-anim"); }, 750);
      });
    }

    if (reduce) return;
    var ticking = false;
    function apply() {
      ticking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      var vh = window.innerHeight || 1;
      // hero background drifts slower than the page (max 70px, matches the -72px inset slack)
      if (hero && heroBg) {
        var heroH = hero.offsetHeight || vh;
        if (y < heroH + 80) {
          var ty = Math.min(70, y * 0.28);
          var tf = "translate3d(0," + ty.toFixed(1) + "px,0)";
          heroBg.style.transform = tf;
          if (heroCanvas) heroCanvas.style.transform = tf;
        }
      }
      // cards near the viewport center cast a deeper shadow ("lift" while scrolling)
      if (cardsBox && mode === "grid") {
        var boxRect = cardsBox.getBoundingClientRect();
        if (boxRect.bottom > -80 && boxRect.top < vh + 80) {
          var center = vh / 2;
          visibleCards().forEach(function (c) {
            var r = c.getBoundingClientRect();
            if (r.bottom < -40 || r.top > vh + 40) return;
            var dist = Math.abs((r.top + r.height / 2) - center);
            var p = 1 - Math.min(1, dist / (vh * 0.78));
            c.style.setProperty("--card-shadow-y", (14 + p * 12).toFixed(1) + "px");
            c.style.setProperty("--card-shadow-blur", (36 + p * 24).toFixed(1) + "px");
            c.style.setProperty("--card-shadow-a", (0.12 + p * 0.11).toFixed(3));
          });
        }
      }
    }
    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(apply); }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    apply();
  })();

  /* ---------- 9. Three views: Grid / Corridor / Sphere ---------- */
  var pos = 0;            // corridor float index
  var rotX = -12, rotY = 0; // sphere rotation (deg)
  var autoSpin = true;
  var raf3d = null, inView3d = true;

  function setPressed(active) {
    Object.keys(viewBtns).forEach(function (k) {
      if (viewBtns[k]) viewBtns[k].setAttribute("aria-pressed", k === active ? "true" : "false");
    });
  }
  function clearCardTransforms() {
    allCards().forEach(function (c) {
      c.style.transform = ""; c.style.opacity = ""; c.style.zIndex = ""; c.style.filter = "";
    });
  }
  var viewAnimTimer = null;
  function armViewAnim() {
    if (!cardsBox || reduce) return;
    cardsBox.classList.add("view-anim");
    clearTimeout(viewAnimTimer);
    viewAnimTimer = setTimeout(function () { cardsBox.classList.remove("view-anim"); }, 850);
  }
  function disarmViewAnim() {
    if (!cardsBox) return;
    clearTimeout(viewAnimTimer);
    cardsBox.classList.remove("view-anim");
  }
  function enter3D(next) {
    mode = next;
    if (cardsBox) {
      cardsBox.classList.remove("hidden-view");
      cardsBox.classList.add("view-3d");
      cardsBox.classList.toggle("view-corridor", next === "corridor");
      cardsBox.classList.toggle("view-sphere", next === "sphere");
    }
    if (specWrap) specWrap.classList.remove("show");
    if (viewHint) viewHint.hidden = false;
    setPressed(next);
    armViewAnim();
    layout3D();
    startSpin();
  }
  function exit3D(activeBtn) {
    mode = "grid";
    if (cardsBox) cardsBox.classList.remove("view-3d", "view-corridor", "view-sphere");
    if (viewHint) viewHint.hidden = true;
    armViewAnim();
    clearCardTransforms();
    stopSpin();
    if (activeBtn) setPressed(activeBtn);
    recordRects();
  }

  function layout3D() {
    if (!cardsBox || mode === "grid") return;
    var cards = visibleCards();
    var n = cards.length;
    if (!n) return;
    var W = cardsBox.clientWidth;
    if (mode === "corridor") {
      var spacing = Math.max(150, W * 0.16);
      cards.forEach(function (c, i) {
        var rel = i - pos;
        rel = ((rel % n) + n) % n;
        if (rel > n / 2) rel -= n;
        var depth = Math.abs(rel);
        var x = rel * spacing;
        var z = -depth * 300;
        var ry = rel * -9;
        var op = Math.max(0, 1 - depth * 0.26);
        c.style.transform = "translate(-50%,-50%) translateX(" + x.toFixed(1) + "px) translateZ(" + z.toFixed(1) + "px) rotateY(" + ry.toFixed(1) + "deg)";
        c.style.opacity = op.toFixed(2);
        c.style.zIndex = String(100 - Math.round(depth * 10));
        c.style.filter = depth > 1.6 ? "blur(" + Math.min(3, (depth - 1.6)).toFixed(1) + "px)" : "";
        c.style.pointerEvents = depth < 0.6 ? "auto" : "none";
      });
    } else if (mode === "sphere") {
      var R = Math.max(170, Math.min(W, 620) * 0.38);
      var golden = Math.PI * (3 - Math.sqrt(5));
      var rx = rotX * Math.PI / 180, ry2 = rotY * Math.PI / 180;
      cards.forEach(function (c, i) {
        var y = 1 - (i / Math.max(1, n - 1)) * 2;
        var rad = Math.sqrt(Math.max(0, 1 - y * y));
        var theta = golden * i;
        var x0 = Math.cos(theta) * rad, z0 = Math.sin(theta) * rad, y0 = y;
        // rotate Y then X
        var x1 = x0 * Math.cos(ry2) + z0 * Math.sin(ry2);
        var z1 = -x0 * Math.sin(ry2) + z0 * Math.cos(ry2);
        var y1 = y0 * Math.cos(rx) - z1 * Math.sin(rx);
        var z2 = y0 * Math.sin(rx) + z1 * Math.cos(rx);
        var facing = (z2 + 1) / 2; // 0 back … 1 front
        var scale = 0.72 + facing * 0.34;
        c.style.transform = "translate(-50%,-50%) translate3d(" + (x1 * R).toFixed(1) + "px," + (y1 * R * 0.82).toFixed(1) + "px," + (z2 * R).toFixed(1) + "px) scale(" + scale.toFixed(3) + ")";
        c.style.opacity = (0.18 + facing * 0.82).toFixed(2);
        c.style.zIndex = String(Math.round(facing * 100));
        c.style.filter = facing < 0.35 ? "blur(1.5px)" : "";
        c.style.pointerEvents = facing > 0.55 ? "auto" : "none";
      });
    }
  }

  function startSpin() {
    if (reduce || raf3d) return;
    function tick() {
      raf3d = requestAnimationFrame(tick);
      if (!inView3d || document.hidden) return;
      if (mode === "sphere" && autoSpin) { rotY += 0.06; layout3D(); }
    }
    raf3d = requestAnimationFrame(tick);
  }
  function stopSpin() { if (raf3d) cancelAnimationFrame(raf3d); raf3d = null; }
  if (cardsBox && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { inView3d = es[0].isIntersecting; }, { threshold: 0.02 }).observe(cardsBox);
  }

  // drag interaction (pointer events; vertical scroll preserved via touch-action: pan-y)
  (function drag() {
    if (!cardsBox) return;
    var dragging = false, startX = 0, startY = 0, startPos = 0, startRotY = 0, startRotX = 0, moved = 0, lastDragEnd = 0;
    cardsBox.addEventListener("pointerdown", function (e) {
      if (mode === "grid") return;
      disarmViewAnim(); // transitions off while dragging so cards track the finger
      dragging = true; moved = 0;
      startX = e.clientX; startY = e.clientY;
      startPos = pos; startRotY = rotY; startRotX = rotX;
      autoSpin = false;
      try { cardsBox.setPointerCapture(e.pointerId); } catch (err) {}
    });
    cardsBox.addEventListener("pointermove", function (e) {
      if (!dragging || mode === "grid") return;
      var dx = e.clientX - startX, dy = e.clientY - startY;
      moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      if (mode === "corridor") {
        pos = startPos - dx / 170;
        var n = Math.max(1, visibleCards().length);
        pos = ((pos % n) + n) % n;
      } else {
        rotY = startRotY + dx * 0.35;
        rotX = Math.max(-55, Math.min(55, startRotX - dy * 0.25));
      }
      layout3D();
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      if (moved > 6) lastDragEnd = Date.now();
      if (mode === "corridor") {
        // ease to nearest card
        var target = Math.round(pos);
        var from = pos, t0 = null;
        (function snap(t) {
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / 260);
          pos = from + (target - from) * (1 - Math.pow(1 - p, 3));
          layout3D();
          if (p < 1 && mode === "corridor") requestAnimationFrame(snap);
        })(performance.now());
      }
      setTimeout(function () { autoSpin = true; }, 3500);
    }
    cardsBox.addEventListener("pointerup", endDrag);
    cardsBox.addEventListener("pointercancel", endDrag);
    // suppress clicks right after a drag
    cardsBox.addEventListener("click", function (e) {
      if (mode !== "grid" && Date.now() - lastDragEnd < 250) {
        e.preventDefault(); e.stopPropagation();
      }
    }, true);
  })();

  if (viewBtns.corridor) viewBtns.corridor.addEventListener("click", function () { enter3D("corridor"); });
  if (viewBtns.sphere) viewBtns.sphere.addEventListener("click", function () { enter3D("sphere"); });
  if (viewBtns.cards) viewBtns.cards.addEventListener("click", function () { if (mode !== "grid") exit3D("cards"); });
  if (viewBtns.table) viewBtns.table.addEventListener("click", function () { if (mode !== "grid") exit3D("table"); });
  window.addEventListener("resize", function () { if (mode !== "grid") layout3D(); else recordRects(); });

  /* ---------- Reveal safety net ---------- */
  setTimeout(function () {
    document.querySelectorAll(".reveal:not(.in)").forEach(function (el) { el.classList.add("in"); });
  }, 2600);
})();
