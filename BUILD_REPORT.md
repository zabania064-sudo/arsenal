# ARSENAL — Build Report

**What:** Interactive showcase of the web design toolkit — the site *is* the demo.
**Where:** `~/workspace/arsenal-showcase/` · `index.html` + `css/style.css` + `js/main.js` + `js/demos.js`
**Stack:** Plain HTML/CSS/JS, no build step. GSAP 3.12.5 + ScrollTrigger + Lenis 1.1.14 via CDN. Google Fonts (Space Grotesk / IBM Plex Sans / JetBrains Mono).

---

## 1. Palette rationale (color theory)

**Split-complementary harmony on a dark ground.**

| Role | Color | Hex |
|---|---|---|
| Dominant ground | Void navy-black | `#020617` |
| Surface | Elevated navy | `#0F172A` |
| Primary accent | Signal green | `#22C55E` |
| Secondary accent | Violet | `#8B5CF6` |
| Text / muted | Paper / Slate | `#F8FAFC` / `#94A3B8` |

Green's true complement is magenta. Violet sits adjacent to magenta on the wheel — so green + violet gives **tension without clash** (split-complementary). The near-black ground makes both accents luminous instead of loud. Semantic split: green = energy/"go" (CTAs, counters, success), violet = creativity/premium (ratings, highlights, secondary tags). One dominant ground, two disciplined accents, never more.

**Contrast (all ≥ 4.5:1, computed):** Paper on Void 19.3:1 · Muted `#94A3B8` on Void 7.9:1 · Signal green on Void 8.9:1 · Violet on Void 4.8:1 (used for large text, tags, and fills — never small body copy).

---

## 2. Patterns applied (from interactive-design-patterns)

1. **Lenis smooth scroll** — inertial feel, synced to GSAP ticker; skipped under `prefers-reduced-motion` (`js/main.js` → Lenis block).
2. **Kinetic typography** — hero `ARSENAL` reveals letter-by-letter from a clipped mask; section titles word-by-word on scroll entry (`splitChars` / `splitWords`).
3. **Contextual custom cursor** — dot + lerped ring, morphs to labeled state over `[data-cursor]` zones ("Touch", "Drag", "View"…). System cursor never hidden; disabled on touch devices.
4. **Scroll reveals** — GSAP ScrollTrigger, transform/opacity only.
5. **Micro-interactions** — one easing vocabulary site-wide: micro `cubic-bezier(.4,0,.2,1)` 150ms · section `cubic-bezier(.66,0,.34,1)` 500ms–1s · spring `cubic-bezier(.34,1.56,.64,1)`. Magnetic buttons, directional link underlines, springy chips, press states everywhere.
6. **Grain** — SVG `feTurbulence` overlay, with a live toggle (Patterns P6).
7. **Static first frame** — `<html class="no-js">`, reveal offsets only applied under `.js`; if GSAP CDN fails, classes are stripped and everything renders statically. No FOUC.

**Restraint call:** one dominant idea per section — hero owns kinetic type, Motion Lab owns the six live demos, everything else stays quiet.

---

## 3. Arsenal tools used

- **GSAP + ScrollTrigger + Lenis** (CDN) — motion engine, pragmatic per protocol rule 1.
- **Kinetics** (concept) — the six Motion Lab demos are hand-built equivalents of its spring-physics set (magnetic, ripple, tap-expand, drag-dismiss, counter, rating).
- **ui-ux-pro-max / janm_ux** — informed the palette discipline and type pairing logic.
- **Lighthouse / SVGO / sharp-cli / Playwright** — showcased as the QA section (copyable commands); not run here (no raster images or SVG assets to optimize — the grain is an inline SVG data URI).

**Deviations:** No Uiverse/React Bits parts — custom CSS was lighter than importing component libs for this design. No headless test run — Playwright isn't installed in this VM; validation was `node --check` + HTML parse + manual logic review.

---

## 4. Pre-delivery checklist

- [x] All buttons/links do something (copy, toggle, scroll, replay, restore — no dead controls)
- [x] Mobile: 44px touch targets, single-column grids under 900px, `overflow-x: hidden`, readable at 360px
- [x] `prefers-reduced-motion` renders final states (+ a live "simulate reduced motion" toggle in P7)
- [x] No emoji icons — all inline SVG
- [x] Focus-visible rings on all interactive elements
- [x] No FOUC — static first frame complete with JS disabled

---

## 5. What Grimm can learn from this code

Read in this order — each file teaches one system:

**`js/main.js` — "How motion is organized"**
- *Lenis block (lines ~20–45):* one smooth-scroll engine synced to GSAP's ticker — the standard awwwards scroll setup.
- *`splitChars` / `splitWords`:* the kinetic-type recipe — wrap glyphs in `overflow:hidden` masks, animate `yPercent: 112 → 0`. This is the exact technique from the skill.
- *Cursor block:* lerp follow (`rx += (mx - rx) * 0.16`) + context morphing via `data-cursor` attributes.
- *Degradation pattern:* every feature checks `hasGsap` / `reducedMotion` first and bails to a static state. This guard-first style is the professional habit.

**`js/demos.js` — "How interactions are built"**
- *Magnetic button:* `gsap.quickTo` for 60fps pointer follow + `elastic.out` snap-back.
- *Drag to dismiss:* pointer-capture drag with **velocity tracking** (`vx`) — flick vs. release decides fling vs. spring-back. Includes keyboard support (Enter/Space).
- *Star rating:* hover-preview vs. committed-state split (`paint(hover)` vs `paint(rating)`), `role="radiogroup"` for a11y, Web Animations API for the pop.
- *`copyText`:* clipboard API with `execCommand` fallback — the copy pattern reused for swatches and QA commands.

**`css/style.css` — "How design systems are written"**
- *`:root` variables:* the full easing vocabulary and palette in one place — change once, propagate everywhere.
- *`.expand-body` grid-rows trick:* `grid-template-rows: 0fr → 1fr` for smooth height animation without measuring JS.
- *State classes* (`.open`, `.lit`, `.copied`, `.grain-off`, `.simulate-reduced`): JS toggles classes, CSS owns the visuals — the core separation to internalize.
- *Reduced-motion block:* how to write a site that degrades to final states instead of just "less animation."

**`index.html` — "How sections are structured"**
- Semantic landmarks, `aria-label`/`aria-expanded` wiring, and the `data-*` attribute contract (`data-magnetic`, `data-cursor`, `data-nav`, `data-copy`) that the JS hooks into. Notice: JS never queries by styling class for behavior — behavior hooks are separate attributes.
