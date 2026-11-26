# SHARELOŚ — v3: fix arches, visible plaster, calmer layers, shades back to visible

Repo **benzakenavi25-hub/sharelos**. Read the current code once, then apply only the changes below. Keep everything else as it is.

### Work efficiently
- Write each changed file once, fully.
- **No screenshots while building.**
- At the end, take exactly **3** screenshots:
  - desktop hero, zoomed in on the arches;
  - mobile hero;
  - desktop Shades.
- No Lighthouse and no test loops.
- Don't explain, just build.

---

## PART 1 — Fix: the media is not properly cut into the arches (top priority)

**What's wrong:** in the hero, the images and videos don't sit cleanly inside the arch.
- The curve of the media doesn't match the curve of the steel outline.
- The gap between the media and the frame is uneven.
- On Safari/iPhone, videos ignore `border-radius` and show square corners.

**The fix:** rebuild a single shared arch component and use it everywhere (hero, extensions, straightening, shades, atelier, quiz result):

```html
<figure class="arch" style="--w: 320px; --ratio: 0.62">   <!-- ratio = width/height -->
  <div class="arch__frame">                                <!-- 1px steel outline -->
    <div class="arch__media">                              <!-- the clipping mask -->
      <img|video ...>
    </div>
  </div>
</figure>
```

**Rules for the arch component**
- `.arch__frame`:
  - `position: relative`
  - `aspect-ratio: var(--ratio)`
  - `padding: 8px`
  - `border: 1px solid var(--steel)`
  - `border-radius: 9999px 9999px 2px 2px`
- `.arch__media`:
  - `position: absolute; inset: 8px` (exactly the padding, so the gap is even all around)
  - the same `border-radius: 9999px 9999px 2px 2px`
  - `overflow: hidden`
  - `isolation: isolate`
  - **Safari video clipping fix**: `-webkit-mask-image: -webkit-radial-gradient(white, black); transform: translateZ(0);`
- Media inside: `position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: var(--focus)` (keep the desktop/mobile focal points from config).
- **The radii stay concentric:** both use 9999px top radii, so their top curves are full semicircles of their own widths and the 8px gap stays equal along the curve. **Do not use clip-path for the shape.** Use clip-path only for reveal animations on `.arch__media`, then remove it when the animation ends.
- The arch's height comes from `aspect-ratio`, never from a fixed px height that would distort the curve.
- Remove any older arch implementations (duplicate outlines, offset pseudo-elements, SVG outlines that don't follow the media).

---

## PART 2 — Fix: the plaster background is invisible

The venetian plaster texture is too weak; nobody can see a difference. Make it **visible but calm**, like real hand-troweled plaster:
- **Layer 1, large soft clouds:** SVG `feTurbulence` type fractalNoise, baseFrequency ≈ .0025, 3 octaves, colored via `feColorMatrix` into warm light tones (#F6F2EE ↔ #ECE4DC). Opacity **.55**, blended over `--plaster`. This is the main mottling. Luminance variation must be about 3–5%, not more.
- **Layer 2, trowel streaks:** a second turbulence with baseFrequency `.012 .002` (stretched horizontally), with very low contrast, opacity **.18**, rotated -8°. These are faint directional sweeps.
- **Layer 3, fine grain:** baseFrequency .9, opacity **.05**.
- Render it once as a fixed full-viewport background (`body::before`, `position: fixed`, `z-index: -1`). Generate the SVG as a data-URI. It must not repaint on scroll.
- **Test target:** on a normal laptop screen, the texture is **noticeable when you look for it**, it reads as a wall and not as flat color, and it never competes with the text or the images.
- Sections that sit on plaster must have a **transparent** background so the texture shows through; only paper sections have their own background.

---

## PART 3 — Layers: much calmer

The stacking-sheet effect on every chapter is too much. **Remove it from all chapters**: no sticky, no scale-down, no dimming, no shadows between chapters. Normal scroll everywhere.

Keep **only these two layer moments**:

**A. Straightening: "the sheet + full screen to frame"** (the signature moment)
1. **The sheet:** only the Straightening chapter slides up over the end of Extensions, like one page laid on top. It has a soft top shadow `0 -24px 48px -24px rgba(40,30,20,.16)` and a 1px steel hairline. There is no scale and no dim on the chapter underneath. On mobile it is the same, but lighter.
2. **Full screen to frame:** inside it, the straightening video **starts full-screen** (100vw × 100vh, pinned) and, as you scroll, **shrinks smoothly into its arch** in the center.
   - Animate the `.arch__media` box from the full viewport rect to the arch rect, using transform/clip-path inset with the radius growing to a semicircle. Drive it by scroll, over about 120vh.
   - The steel outline fades in at the end.
   - The words "טבעונית." / "בלי פן." then do their frizzy → sleek effect around the arch, as they do now.

**B. The Atelier: "frame to full screen" (the reverse)**
- The salon tour starts with **one arch in the center**. As you scroll, the arch **grows until it fills the whole screen**: you "walk in through the arched doorway".
- Then the room-by-room walk continues full-screen. The room index sits on top as a small overlay at the bottom (desktop on the left, mobile centered). The rooms keep the doorway transition and the slow camera move.
- At the end of the tour, unpin and continue normally.

**Keep the "לקריאה נוספת" sheets** (they are overlays the user opens, not scroll layers).

---

## PART 4 — Shades: back to "everything visible"

It was nicer when every shade showed its image without clicking. Remove the click/expand behavior entirely.

- **Desktop:** a row of **5 equal columns**. Each column has:
  - an arch with its media (Sand Tones = `extensions-after-loop.mp4`; the others are placeholders as now);
  - under it, the shade name (Cormorant, 28px), the label (Sahara Blend gets "OUR SPECIALTY") and one line of text.
  - Behind each arch sits a **soft vertical gradient strip in the shade's color**, full column height, 30% opacity, so the row still reads like a swatch book.
  - **Hover** only lifts the arch 6px and plays the sheen once. No resizing.
- **Mobile:** a horizontal scroll-snap row of cards, 72vw each, with the same content and everything visible. Show a small "← גללי" hint the first time.
- Keep the "לבחירת הגוון שלך" and "לקריאה נוספת" buttons under the row.

---

## PART 5 — Report

**Git:** commit and push to `main`.

**Final report in Hebrew:**
- What changed, as a short list.
- Confirm that you checked the arch clipping on Safari logic (the mask-image fix).
- The 3 screenshots.
