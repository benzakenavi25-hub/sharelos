# SHARELOŚ — v4: smoother site, instant quiz, results wall

Repo **benzakenavi25-hub/sharelos**. Read the current code once, then apply only what's below. Keep the design as it is.

### Work efficiently
- Write each changed file once, fully.
- No screenshots while building. At the end take **only 1**: the desktop results wall.
- No Lighthouse, no test loops. Don't explain, just build.

---

## PART 1 — Make the whole site feel smooth (performance pass)

Audit the JS and CSS and fix every cause of jank:

**1. One scroll loop.** Replace every separate `scroll` listener with **one** `requestAnimationFrame` loop.
- It reads `scrollY` once per frame and passes progress to every scroll-driven effect: hero parallax, straightening full-screen-to-arch, frizzy words, atelier tour and the results wall.
- Any listener that remains must be `{ passive: true }`.
- Effects outside the viewport are skipped: gate them with IntersectionObserver flags.

**2. Animate only `transform` and `opacity`** (plus `clip-path` only where already required).
- Never animate `width`, `height`, `top`, `left`, `filter: blur()` or `letter-spacing` on every frame.
- For the frizzy-words effect, replace the per-frame `filter: blur()` and `letter-spacing` changes with **two stacked text layers**. The frizzy layer is pre-blurred and static; the sleek layer is sharp. Crossfade them with opacity, and drive the per-letter offsets with `transform` only.
- Remove the per-frame SVG displacement animation. Keep a static displacement on the frizzy layer only.

**3. No layout reads inside the loop.** Measure the rects (arch, sections) once, on load and on `resize` (debounced), and cache them. Never call `getBoundingClientRect` or `offsetTop` per frame.

**4. Expensive CSS**
- Remove `backdrop-filter` from the header while scrolling. Use a solid `--plaster` background at 96% instead.
- The plaster texture must be a single static fixed layer.
- Add `will-change: transform` only to elements that are actively animating, and remove it after.

**5. Media**
- **Images:** responsive `srcset` (600 / 1000 / 1600w) in WebP with JPG fallback, `decoding="async"`, and `loading="lazy"` everywhere except the hero.
- **Hero:** preload the first hero image and its poster.
- **Videos:** `preload="none"` (`metadata` for the hero only). Play only while visible and pause when hidden. Never have more than 2 videos playing at once.

**6. Offscreen sections:** `content-visibility: auto; contain-intrinsic-size: auto 900px` on the sections below the fold. Do not apply it to pinned sections.

**7. Mobile (≤ 900px)**
- Turn off: cursor tilt, cursor-following sheen, and parallax on side arches.
- Keep: the straightening full-screen-to-arch, the atelier walk, and the results wall. Use lighter versions where possible.

**8. Smooth scrolling:** don't add a smooth-scroll library. Native scrolling must stay native, especially on iPhone.

---

## PART 2 — Quiz: instant response

The answer buttons feel slow. Make every tap feel immediate:

**1. Instant feedback on `pointerdown`:** add `is-pressed` immediately, an ink fill in 90ms, then `is-selected`. Add `touch-action: manipulation` to all buttons, to remove the tap delay on mobile.

**2. Faster steps**
- Advance to the next question **180ms** after selection. Currently it is longer.
- The step transition takes **220ms**, using transform and opacity only.
- Don't re-render the whole quiz DOM per step. All 3 questions and the result live in the DOM, and only classes are toggled.

**3. No layout jumps:** the card has a fixed min-height, and preloads the result image for each possible outcome when the quiz section comes into view.

**4. Same treatment for all buttons:** service chips in Booking, "לקריאה נוספת", and the nav. Every button responds on `pointerdown`, with an `:active` scale of .98 and 90ms transitions.

---

## PART 3 — NEW: "The Results Wall" (gallery + testimonials in one section)

**Where:** replace the current Words (testimonials) section with this one, in the same place in the page order. The site does not get longer: it merges the gallery and the quotes.

**Layout**
- **The rows:** a full-bleed section, about 100vh on desktop and 85vh on mobile, with **3 horizontal rows of result images**.
- **Movement:** driven by scroll, not by time. Row 1 moves left, row 2 moves right and row 3 moves left. Each row travels about 25–35% of its width across the section's scroll range. Row speeds are 1.0 / 0.8 / 1.15.
- **Tiles:**
  - **Shape:** portrait, 3:4, 2px radius, gap 14px. Each row mixes in one or two slim **arch** tiles for brand consistency.
  - **Height:** desktop rows are 24vh. Mobile rows are 20vh, and their tiles are narrower.
  - **Loop:** each row repeats its set twice so it never shows an empty end.
- **Center overlay:** a **paper card** (max 560px) floats above the middle row. It holds **one testimonial at a time** with the same rotation as the current Words section: crossfade every 6s and 3 dots. It also has the label `RESULTS & WORDS` and a small link "לראות עוד באינסטגרם" pointing to https://www.instagram.com/sharelos_/.
- **Edges:** each row fades out at both edges with a mask-image gradient, so the rows dissolve into the plaster.

**Content.** Put 18 tiles in config: 6 per row. Mix the services in every row.
- **For now, all 18 tiles are placeholders.** No real images yet; they will be added later through config (`src`), with no code changes.
- Placeholders use the `.ph` style, in varied sand tones from the shade palette, so the wall still looks designed. Each placeholder gets its own line:
  - "צריך להוסיף: תוצאת תוספות"
  - "צריך להוסיף: תוצאת בלונד"
  - "צריך להוסיף: Sahara Blend"
  - "צריך להוסיף: החלקה — אחרי"
  - and so on, mixed across the rows.
- **Images only, no videos in this section**, for performance. Use the lazy WebP `srcset` from PART 1, at 400 / 700w.

**Performance**
- Each row is a single `transform: translate3d()` updated in the shared rAF loop.
- No per-tile animation.
- The section's effect only runs while the section is visible.
- With reduced motion, the rows are static and the overlay card stays.

---

## PART 4 — Report (in Hebrew, short)

- What changed.
- The placeholder list for the Results Wall, so Avi knows to ask Sharel for about **15 real result photos**: extensions, blonde shades, Sahara Blend, straightening.
- Commit and push to `main`.
