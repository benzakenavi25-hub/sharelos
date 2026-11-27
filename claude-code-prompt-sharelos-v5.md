# Sharelo's — v5: three bug fixes (small, surgical)

Repo: benzakenavi25-hub/sharelos (plain HTML/CSS/JS, `js/main.js`, `css/style.css`, `js/config.js`).
Scope: ONLY the fixes below. Do not refactor, rename, or restyle anything else. No screenshots, no test loops — make the edits, run one quick syntax check (`node --check js/main.js`), commit, push.

---

## PART 0 — Replace two video posters

I put two new files in `/assets/video/new-posters/`:
`straightening-poster.jpg`, `extensions-poster.jpg`.
Move them over the existing files with the same names in `/assets/video/` (overwrite), then delete the `new-posters` folder.

Why: the old posters were taken from a different moment of the video than its first frame. When playback starts, the picture jumps from the poster to frame 0. That jump is the "flash" in Straightening. The new posters are exactly frame 0.

---

## PART 1 — Straightening: no flash

1. **Preload before it's visible.** In `media()` keep `preload="none"` in the markup. Then add one IntersectionObserver (rootMargin `"150% 0px"`) over all `video.vid`. When a video comes near, set `v.preload = "auto"` once, then unobserve it. The first frame must be decoded before the video is on screen.

2. **Never toggle the `.morph` class on and off.** Today `morph()` removes `.morph` at `e >= 0.999` and adds it back below that. Each toggle swaps `-webkit-mask-image`, `will-change` and the border-radius. That destroys and recreates the video's compositing layer, which shows a blank frame.
   - In `morph()`, when `mode !== "clip"` and `e >= 0.999`: do NOT remove the class. Instead write the final values once and return: `transform: translate3d(0,0,0) scale(1)` and the clip-path inset for the resting shape (same formula with `e = 1`).
   - Add the `.morph` class to `.str-arch .arch__media` at init, and leave it on.
   - CSS: move `will-change: transform, clip-path` from `.str-arch .arch__media.morph` to `.str.is-live .str-arch .arch__media`.

3. **Remove the repeating light sweep on the video.**
   - Delete the rule `.str.playing .gloss { animation: … infinite }` and the `@keyframes gloss` rule.
   - Remove the `.gloss` span from the straightening arch markup (`extra: '<span class="gloss"…>'`).
   - Remove the `sec.classList.toggle("playing", on)` callback if nothing else uses `.playing`.

   A white soft-light band crossing the video every 6s reads as a flash, and the hair already shines on its own.

4. **Word gloss plays once only.** `.fz.sleek .fz-gloss` restarts every time the scroll crosses `p = 1` back and forth.
   - In `set()`, add `sleek` the first time `p >= 1`.
   - Never remove it afterwards: replace `classList.toggle("sleek", p >= 1)` with `if (p >= 1) w.el.classList.add("sleek")`.

5. **Hide the words while the video is full-screen.** At full screen a letter of the side word peeks out past the video edge.
   - In `update()`, set `--wo` on the stage: `clamp((e - 0.8) / 0.2)`, written only when it changes, like `--ol`.
   - CSS: `.str-word { opacity: var(--wo, 1); }`.
   - Under `prefers-reduced-motion`, force `--wo: 1`.

---

## PART 2 — Shades: one click always opens

Cause: on desktop a strip opens on `pointerenter` and the flex transition (800ms) shifts every strip. The strip under a still cursor changes without a new `pointerenter`. The click then lands on the already-open strip, whose button has `pointer-events: none`, so nothing happens. On mobile the click is bound only to `.strip-btn`, and the scroll runs on a fixed 250ms timer mid-transition.

Rewrite `initShades()`:

- **Click:** bind `click` on the whole `.strip`, not only `.strip-btn`. If the strip is not open, open it. Clicks inside an open strip's body (links and buttons) must keep working, so ignore clicks whose target is an `a` or `button` inside `.strip-body`.
- **Desktop hover (mouse only, `desktopMQ`):** use hover intent instead of `pointerenter`.
  - One `pointermove` listener on the `.book` container.
  - Find `e.target.closest(".strip")`.
  - If it differs from the open strip, start a 140ms timer (restart it on every move to a different strip).
  - When the timer fires, open that strip.
  - `pointerleave` on `.book` clears the timer.
  - While a strip's flex transition is running (from open until `transitionend` on `flex-grow`/`flex-basis`, with a 900ms fallback), ignore hover but still accept clicks.
- **Mobile:** after opening, wait for the strip's `transitionend` (`flex-basis`, 900ms fallback). Only then `scrollIntoView({ inline: "center", block: "nearest" })`, and only if the strip isn't already fully inside the scroller.
- Keep the `aria-expanded` updates and the `refreshVideos()` call.

---

## PART 3 — Results Wall: smooth rows

Cause: the rows are set straight from `scrollY`. A mouse wheel moves the page in ~100px steps, so the rows jump in steps. When a `content-visibility` section above renders for the first time, `measureAll()` changes `top` and the rows jump too. Also, `mask-image` on `.rw-row` makes Safari repaint the whole row every frame.

1. **Ease toward the target.**
   - In `initResults()`, give each row `cur` and `target`. `update(y)` only computes `target` (same formula as now, without the `Math.round`) and starts the wall's own rAF loop if it isn't running.
   - The loop does `cur += (target - cur) * k`, with `k = 1 - Math.pow(0.88, dt / 16.67)` (frame-rate independent, `dt` capped at 50ms).
   - It writes `translate3d(cur.toFixed(2)px, 0, 0)`, and only when the value changed by more than 0.01.
   - It stops when every row is within 0.05px of target, or when the section isn't live.
   - On `measure()`, do not reset `cur`; only `target` changes, so a re-measure glides instead of jumping.
   - On the first measure, set `cur = target`.
2. **Remove `mask-image`** from `.rw-row`. Make the soft edges with `.rw-row::before` and `.rw-row::after` instead:
   - absolute, top/bottom 0, width 14%, `z-index: 2`, `pointer-events: none`;
   - `background: linear-gradient(to right, var(--plaster), transparent)` on the left one, mirrored on the right.
   - `.rw-row` needs `position: relative`.
3. Keep `will-change: transform` on `.rw.is-live .rw-track`. Under `prefers-reduced-motion`, keep the current static placement.

---

## Done

Commit message: `v5: straightening flash, shades single click, smooth results wall`. Push to main.

Reply in Hebrew, 3 short lines: what changed in each part. No screenshots.
