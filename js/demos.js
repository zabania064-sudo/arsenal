/* ARSENAL — demos.js
 * Motion Lab: six live interactions built with vanilla JS + CSS.
 * Spring physics via cubic-bezier(.34,1.56,.64,1) and GSAP elastic
 * where available. All demos are keyboard-accessible and
 * respect prefers-reduced-motion.
 */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof window.gsap !== "undefined";

  /* ---------- 1. Magnetic button ---------- */
  if (hasGsap && !reducedMotion) {
    document.querySelectorAll("[data-magnetic]").forEach(function (btn) {
      var xTo = window.gsap.quickTo(btn, "x", { duration: 0.4, ease: "power3" });
      var yTo = window.gsap.quickTo(btn, "y", { duration: 0.4, ease: "power3" });
      var zone = btn.closest(".demo-stage, .hero-cta") || btn.parentElement;
      var RADIUS = 90;

      zone.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        if (Math.hypot(dx, dy) < RADIUS) {
          xTo(dx * 0.35);
          yTo(dy * 0.35);
        } else {
          xTo(0); yTo(0);
        }
      });
      zone.addEventListener("pointerleave", function () {
        window.gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" });
      });
    });
  }

  /* ---------- 2. Ripple feedback ---------- */
  document.getElementById("stage-ripple").addEventListener("click", function (e) {
    var btn = e.target.closest(".ripple-btn");
    if (!btn) return;
    var r = btn.getBoundingClientRect();
    var size = Math.max(r.width, r.height) * 2.2;
    var ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.width = ripple.style.height = size + "px";
    ripple.style.left = (e.clientX - r.left - size / 2) + "px";
    ripple.style.top = (e.clientY - r.top - size / 2) + "px";
    btn.appendChild(ripple);
    window.setTimeout(function () { ripple.remove(); }, 650);
  });

  /* ---------- 3. Tap to expand ---------- */
  var expandCard = document.getElementById("expand-card");
  var expandToggle = document.getElementById("expand-toggle");
  expandToggle.addEventListener("click", function () {
    var open = expandCard.classList.toggle("open");
    expandToggle.setAttribute("aria-expanded", String(open));
  });

  /* ---------- 4. Drag to dismiss ---------- */
  (function () {
    var card = document.getElementById("drag-card");
    var restore = document.getElementById("drag-restore");
    var SPRING = "transform 600ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 300ms ease";
    var dragging = false, startX = 0, startY = 0, dx = 0, dy = 0;
    var lastX = 0, lastT = 0, vx = 0;
    var dismissed = false;

    function setTransform() {
      card.style.transform = "translate(" + dx + "px," + dy + "px) rotate(" + (dx * 0.06) + "deg)";
    }

    card.addEventListener("pointerdown", function (e) {
      if (dismissed) return;
      dragging = true;
      startX = e.clientX - dx;
      startY = e.clientY - dy;
      lastX = e.clientX; lastT = performance.now(); vx = 0;
      card.style.transition = "none";
      try { card.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
    });

    card.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      dx = e.clientX - startX;
      dy = e.clientY - startY;
      var now = performance.now();
      var dt = Math.max(now - lastT, 1);
      vx = (e.clientX - lastX) / dt;
      lastX = e.clientX; lastT = now;
      setTransform();
    });

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      var fling = Math.abs(dx) > 130 || Math.abs(vx) > 1.1;
      if (fling) {
        dismissed = true;
        var dir = dx >= 0 ? 1 : -1;
        card.style.transition = "transform 450ms cubic-bezier(0.55, 0, 1, 0.45), opacity 350ms ease";
        card.style.transform = "translate(" + dir * 420 + "px," + dy + "px) rotate(" + dir * 24 + "deg)";
        card.style.opacity = "0";
        window.setTimeout(function () {
          card.classList.add("is-hidden");
          restore.classList.remove("is-hidden");
          restore.focus();
        }, 460);
      } else {
        dx = 0; dy = 0;
        card.style.transition = reducedMotion ? "none" : SPRING;
        setTransform();
      }
    }
    card.addEventListener("pointerup", endDrag);
    card.addEventListener("pointercancel", endDrag);

    function dismissKeyboard() {
      if (dismissed || dragging) return;
      dismissed = true;
      card.style.transition = "transform 450ms cubic-bezier(0.55, 0, 1, 0.45), opacity 350ms ease";
      card.style.transform = "translate(420px, 0) rotate(24deg)";
      card.style.opacity = "0";
      window.setTimeout(function () {
        card.classList.add("is-hidden");
        restore.classList.remove("is-hidden");
        restore.focus();
      }, 460);
    }
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); dismissKeyboard(); }
    });

    restore.addEventListener("click", function () {
      dismissed = false;
      dx = 0; dy = 0;
      card.classList.remove("is-hidden");
      card.style.transition = "none";
      card.style.opacity = "0";
      card.style.transform = "translate(0, 40px)";
      /* force reflow so the entrance animates */
      void card.offsetWidth;
      card.style.transition = reducedMotion ? "none" : SPRING;
      card.style.opacity = "1";
      card.style.transform = "translate(0, 0)";
      restore.classList.add("is-hidden");
      card.focus();
    });
  })();

  /* ---------- 5. Star rating ---------- */
  (function () {
    var wrap = document.getElementById("star-rating");
    var label = document.getElementById("stars-label");
    var stars = Array.prototype.slice.call(wrap.querySelectorAll("button"));
    var rating = 0;

    function paint(n) {
      stars.forEach(function (s, i) {
        s.classList.toggle("lit", i < n);
        s.setAttribute("aria-checked", String(i < rating));
      });
    }

    stars.forEach(function (s, i) {
      s.addEventListener("mouseenter", function () { paint(i + 1); });
      s.addEventListener("focus", function () { paint(i + 1); });
      s.addEventListener("click", function () {
        rating = i + 1;
        paint(rating);
        label.textContent = "You rated " + rating + " / 5 — nice.";
        if (!reducedMotion && s.animate) {
          s.animate(
            [{ transform: "scale(1)" }, { transform: "scale(1.35)" }, { transform: "scale(1)" }],
            { duration: 320, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" }
          );
        }
      });
      s.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" && stars[i + 1]) { e.preventDefault(); stars[i + 1].focus(); }
        if (e.key === "ArrowLeft" && stars[i - 1]) { e.preventDefault(); stars[i - 1].focus(); }
      });
    });
    wrap.addEventListener("mouseleave", function () { paint(rating); });
  })();

  /* ---------- Copy helpers: swatches + QA commands ---------- */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (err) { /* noop */ }
    ta.remove();
  }

  document.querySelectorAll(".swatch").forEach(function (sw) {
    sw.addEventListener("click", function () {
      var hex = sw.getAttribute("data-hex");
      copyText(hex).then(function () {
        sw.classList.add("copied");
        window.setTimeout(function () { sw.classList.remove("copied"); }, 1300);
      });
    });
  });

  document.querySelectorAll(".code-copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var cmd = btn.getAttribute("data-copy");
      copyText(cmd).then(function () {
        var hint = btn.querySelector(".copy-hint");
        btn.classList.add("done");
        hint.textContent = "copied";
        window.setTimeout(function () {
          btn.classList.remove("done");
          hint.textContent = "copy";
        }, 1300);
      });
    });
  });
})();
