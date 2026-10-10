/* ARSENAL — main.js
 * Scroll engine (Lenis), kinetic typography, scroll reveals,
 * contextual cursor, smooth anchors, number counter.
 * Every feature degrades gracefully: no-JS and no-CDN both
 * leave a complete, readable page.
 */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var hasGsap = typeof window.gsap !== "undefined";

  document.documentElement.classList.remove("no-js");
  document.documentElement.classList.add("js");

  /* If GSAP failed to load, bail out of motion entirely —
     CSS default states keep everything visible. */
  if (!hasGsap) {
    document.documentElement.classList.remove("js");
    document.documentElement.classList.add("no-motion");
  }

  /* ---------- Lenis smooth scroll ---------- */
  var lenis = null;
  if (!reducedMotion && typeof window.Lenis !== "undefined") {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    document.documentElement.classList.add("lenis");
    if (hasGsap) {
      lenis.on("scroll", function () {
        if (window.ScrollTrigger) window.ScrollTrigger.update();
      });
      window.gsap.ticker.add(function (time) {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      var rafLenis = function (time) {
        lenis.raf(time);
        requestAnimationFrame(rafLenis);
      };
      requestAnimationFrame(rafLenis);
    }
  }

  function scrollToTarget(target) {
    if (target === 0) {
      if (lenis) lenis.scrollTo(0, { duration: 1.4 });
      else window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
      return;
    }
    var el = typeof target === "string" ? document.querySelector(target) : target;
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, { offset: -70, duration: 1.4 });
    } else {
      var top = el.getBoundingClientRect().top + window.pageYOffset - 70;
      window.scrollTo({ top: top, behavior: reducedMotion ? "auto" : "smooth" });
    }
  }

  /* Smooth anchors */
  document.querySelectorAll("[data-nav]").forEach(function (link) {
    link.addEventListener("click", function (e) {
      var href = link.getAttribute("href");
      if (href && href.charAt(0) === "#") {
        e.preventDefault();
        scrollToTarget(href === "#top" ? 0 : href);
      }
    });
  });

  document.getElementById("btn-top").addEventListener("click", function () {
    if (lenis) lenis.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  });

  /* ---------- Kinetic typography ---------- */
  function splitChars(el) {
    var text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.textContent = "";
    var chars = [];
    Array.prototype.forEach.call(text, function (ch) {
      var mask = document.createElement("span");
      mask.className = "mask";
      mask.setAttribute("aria-hidden", "true");
      var inner = document.createElement("span");
      inner.className = "char";
      inner.textContent = ch === " " ? "\u00A0" : ch;
      mask.appendChild(inner);
      el.appendChild(mask);
      chars.push(inner);
    });
    return chars;
  }

  function splitWords(el) {
    var words = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", words.join(" "));
    el.textContent = "";
    var out = [];
    words.forEach(function (w, i) {
      var mask = document.createElement("span");
      mask.className = "word-mask";
      mask.setAttribute("aria-hidden", "true");
      var inner = document.createElement("span");
      inner.className = "word";
      inner.textContent = w;
      mask.appendChild(inner);
      el.appendChild(mask);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
      out.push(inner);
    });
    return out;
  }

  if (hasGsap && !reducedMotion && typeof window.ScrollTrigger !== "undefined") {
    window.gsap.registerPlugin(window.ScrollTrigger);

    /* Hero: letter-by-letter mask reveal.
       CSS holds chars at translateY(112%); GSAP takes over with inline
       transforms (inline beats the stylesheet rule) and eases to 0. */
    var heroChars = splitChars(document.getElementById("hero-title"));
    window.gsap.fromTo(
      heroChars,
      { yPercent: 112 },
      { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.055, delay: 0.25 }
    );

    /* Section titles: word-by-word on scroll entry */
    document.querySelectorAll(".kinetic").forEach(function (el) {
      var words = splitWords(el);
      window.gsap.fromTo(
        words,
        { yPercent: 112 },
        {
          yPercent: 0,
          duration: 0.9,
          ease: "power4.out",
          stagger: 0.06,
          scrollTrigger: { trigger: el, start: "top 88%" }
        }
      );
    });

    /* Generic reveals: transform + opacity only */
    window.gsap.utils.toArray(".reveal").forEach(function (el) {
      window.gsap.fromTo(
        el,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%" }
        }
      );
    });
  } else {
    /* Reduced motion or no GSAP: strip mask offsets via CSS class fallback.
       CSS already forces final states under these conditions. */
    document.documentElement.classList.add("motion-safe");
  }

  /* Replay: kinetic sample (Patterns P2) */
  var kineticSample = document.getElementById("kinetic-sample");
  document.getElementById("btn-kinetic-replay").addEventListener("click", function () {
    if (!hasGsap || reducedMotion) return;
    var words = kineticSample.querySelectorAll(".word");
    if (!words.length) {
      var fresh = splitWords(kineticSample);
      window.gsap.fromTo(fresh, { yPercent: 112 }, { yPercent: 0, duration: 0.8, ease: "power4.out", stagger: 0.07 });
      return;
    }
    window.gsap.fromTo(words, { yPercent: 112 }, { yPercent: 0, duration: 0.8, ease: "power4.out", stagger: 0.07 });
  });

  /* Replay: scroll reveal tile (Patterns P4) */
  document.getElementById("btn-reveal-replay").addEventListener("click", function () {
    var tile = document.getElementById("reveal-tile");
    if (!hasGsap || reducedMotion) return;
    window.gsap.fromTo(tile, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "power3.out" });
  });

  /* ---------- Contextual custom cursor ----------
     Accent ring only — the system cursor is never hidden. */
  if (finePointer && !reducedMotion) {
    var dot = document.querySelector(".cursor-dot");
    var ring = document.querySelector(".cursor-ring");
    var label = ring.querySelector(".cursor-label");
    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var rx = mx, ry = my;

    window.addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx + "px";
      dot.style.top = my + "px";
    }, { passive: true });

    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.left = rx + "px";
      ring.style.top = ry + "px";
      ring.style.transform = "translate(-50%, -50%)";
      requestAnimationFrame(loop);
    })();

    document.querySelectorAll("a, button, [data-cursor]").forEach(function (el) {
      el.addEventListener("mouseenter", function () {
        var text = el.getAttribute("data-cursor");
        if (text) {
          label.textContent = text;
          ring.classList.add("has-label");
          ring.classList.remove("is-active");
        } else {
          ring.classList.add("is-active");
          ring.classList.remove("has-label");
        }
      });
      el.addEventListener("mouseleave", function () {
        ring.classList.remove("is-active", "has-label");
      });
    });
  }

  /* ---------- Number counter ---------- */
  var counterNum = document.getElementById("counter-num");
  var counterDone = false;
  function runCounter() {
    if (counterDone) return;
    counterDone = true;
    var target = 1000, dur = 1400;
    if (reducedMotion) {
      counterNum.textContent = target.toLocaleString("en-US");
      return;
    }
    var t0 = performance.now();
    (function frame(t) {
      var p = Math.min((t - t0) / dur, 1);
      var eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      counterNum.textContent = Math.round(target * eased).toLocaleString("en-US");
      if (p < 1) requestAnimationFrame(frame);
    })(t0);
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(); obs.disconnect(); }
      });
    }, { threshold: 0.4 }).observe(counterNum);
  } else {
    runCounter();
  }

  /* ---------- Grain toggle (Patterns P6) ---------- */
  var grainBtn = document.getElementById("btn-grain");
  grainBtn.addEventListener("click", function () {
    var off = document.body.classList.toggle("grain-off");
    grainBtn.setAttribute("aria-pressed", String(!off));
    grainBtn.querySelector("span").textContent = off ? "Show grain" : "Hide grain";
  });

  /* ---------- Reduced-motion simulator (Patterns P7) ---------- */
  var reducedBtn = document.getElementById("btn-reduced");
  reducedBtn.addEventListener("click", function () {
    var on = document.body.classList.toggle("simulate-reduced");
    reducedBtn.setAttribute("aria-pressed", String(on));
    reducedBtn.querySelector("span").textContent = on ? "Exit simulation" : "Simulate reduced motion";
  });
})();
