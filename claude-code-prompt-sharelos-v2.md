# SHARELOŚ — v2: layers, mirror-wall hero, salon tour, quiz, refinements

You are improving the existing site in **benzakenavi25-hub/sharelos** (live on GitHub Pages: https://benzakenavi25-hub.github.io/sharelos/). Plain HTML/CSS/vanilla JS, content in `/js/config.js`.
**Read the current code once, then apply all parts below.** Keep everything that is not mentioned: header, grams meter logic, the booking card, the design tokens, the placeholders, and the WhatsApp links.

### Work efficiently (save tokens, keep top quality)
- Plan first, then write each changed file **once, fully**. No tiny repeated edits.
- **No screenshots while building.** At the end take **only 2**: desktop 1440×900 and mobile 390×844, both of the hero. Fix real bugs only.
- No Lighthouse, no test suites, no repeated browser checks. Do one quick load at the end and check for console errors.
- Don't explain, just build. Quality comes from following this spec precisely.

---

## PART 1 — Global refinements

**1. Hebrew fonts.** Replace **Frank Ruhl Libre** everywhere with **Heebo 200** (ExtraLight) for Hebrew headings.
- Sizes: H1 clamp(44px, 6vw, 88px) and H2 clamp(34px, 4.4vw, 60px), line-height 1.08, letter-spacing -0.01em.
- Hebrew body stays **Heebo 300**.
- English display stays **Cormorant Garamond**, and labels stay **Jost**.
- Remove the Frank Ruhl Libre import.

**2. Background: venetian plaster.** The main background `--plaster` gets a **very subtle venetian-plaster texture**, like the salon's real walls.
- Build it in CSS/SVG only, with no image file. Use two layered SVG `feTurbulence` noises (baseFrequency around .004 and .9), plus a faint warm cloudiness, at **opacity .035–.05**.
- It must be barely perceptible: depth, not pattern. Use it as a fixed pseudo-element on `body`, so it doesn't repaint on scroll.

**3. Spacing.** The gaps between sections are currently far too large: half-screen empty voids. Reduce section vertical padding by about 35%. Use `clamp(64px, 8vw, 120px)` on desktop and `56px` on mobile. Remove any extra empty spacer blocks.

**4. Media framing (fixes cropping).**
- Every image and video gets explicit focal points in config, with separate values for desktop and mobile: `{ src, focus: "50% 40%", focusMobile: "50% 30%" }`. Apply them via `object-position` and a media query.
- Set them so that:
  - `salon-wide`: the aisle, the arched mirrors and the oak wall stay visible. Not mostly ceiling.
  - `salon-mirrors`: the arched mirrors stay centered.
  - `salon-logo-wall`: the steel letters and the sofa stay visible.
  - Both videos: the face and hair are never cut off by the arch curve. Head room: the top of the head sits about 18% below the top of the arch.
- **Bug fix, Extensions arch:** the two videos are currently crossfaded with opacity, so you see a ghosted double exposure. Replace this with a clean cut: a hard switch on a short 1-frame-black-free swap, or a 250ms `clip-path` wipe from bottom to top. Never show both videos at partial opacity.

---

## PART 2 — The intro (every page load, shorter, stronger)

- Remove the once-per-session logic. The intro **plays on every load**, including refresh. It is still skippable with a tap, a key or a scroll, and still skipped with reduced motion.
- **Total length: 1.6s.** 0–0.6s the monogram presses in. 0.6–1.0s the wordmark presses in and the steel line draws. 1.0–1.6s the paper lifts.
- **The emboss is too faint now.** Increase the contrast. The logo fill becomes `--paper-2`, with highlight `drop-shadow(1px 1.5px 0 rgba(255,255,255,.7))` and shadow `drop-shadow(-1px -1px 0 rgba(60,45,30,.28))`, plus a soft inner depth: `drop-shadow(0 0 6px rgba(60,45,30,.08))`. It must read clearly as pressed into paper, like `assets/logo/logo-emboss-ref.jpg`.

---

## PART 3 — Layers: "Pages that stack" (the whole site)

The site stays **one page**, but it should feel like **turning the pages of a magazine**.

**1. Stacking chapters.** Wrap the main chapters in `.sheet`: Extensions, Straightening, Shades, Quiz, Atelier, Words, Letter and Booking.
- Each sheet has the background `--plaster` (or `--paper`), `position: relative` and a z-index higher than the previous one.
- **On desktop, from 900px:** the previous chapter is `position: sticky; top: 0` for its last 100vh. The next sheet slides up over it. The sheet has a **soft top-edge shadow**, `0 -24px 48px -24px rgba(40,30,20,.18)`, and a 1px steel hairline at its top.
- **The covered chapter** scales to .96 and dims slightly (overlay at 8%) as it gets covered. Drive this with scroll progress, not with time.
- **On mobile:** keep the slide-over effect but lighter. There is no scale, only the shadow edge as each sheet arrives.
- If a chapter is taller than the viewport, only its final screen sticks. Make sure no content becomes unreachable.

**2. "Read more" sheets (overlay layers).** Add a quiet text button **"לקריאה נוספת"** to Extensions, Straightening and Shades.
- It opens a **full-height paper sheet** that slides up from the bottom, covering about 92% of the height, with a dimmed backdrop and rounded top corners of 2px only.
- The sheet contains:
  - A label and an H2.
  - **The process:** short steps.
  - **How long it takes:** X.
  - **How long it lasts:** X.
  - **Aftercare:** X.
  - **3–4 FAQs** as a hairline accordion.
  - A WhatsApp button.
- Content goes in config. Missing facts use the dashed "X" pill. Write sensible general FAQ questions with "X" answers. Do not invent facts.
- **Behavior:**
  - Close with ✕, Esc, a backdrop click, or a swipe down on mobile.
  - Lock scrolling and keep focus inside the sheet while it is open.
  - Use the URL hash (`#more-extensions` and so on), so the back button closes it.

---

## PART 4 — Hero: "The Mirror Wall"

Replace the single arch with a **row of three arched mirrors**, like the salon's mirror wall.

**Desktop**
- **The three arches.** The text stays on the right (RTL). On the left are three arches of different heights side by side, with an 18px gap between them:
  - **Center arch:** the tallest, 72vh, with `extensions-after-loop.mp4` (the long sand-blonde result).
  - **Side arches:** 56vh and 50vh, with `salon-mirrors` and `salon-logo-wall`. They are bottom-aligned.
  - **Frames:** each arch keeps its 1px steel outline offset.
- **Entrance (right after the intro lifts):** the arches rise from 40px below with a 120ms stagger, and the clip-path reveals each one from the bottom up. Then **one steel sheen sweeps across all three, left to right**, as if light moved across a mirror wall.
- **Depth on scroll:** the three arches move at slightly different speeds. Center 0.92, sides 1.06 and 1.12. The text moves at 1.0. This creates real layers.
- **Cursor tilt:** a very subtle tilt of max 2° on the whole mirror group. Disable it with reduced motion.

**Mobile**
- The three arches sit on top: the center one is 60vh and the sides are 44vh. The side arches are partially cut by the screen edges, which looks intentional.
- The text sits below. The entrance animation is the same; there is no cursor tilt.

**Text** stays as now: the masthead, the English kicker, the H1 in the new Heebo 200, the cover lines and the buttons.

---

## PART 5 — Straightening: "Words that get straightened"

Add the signature effect: the big words **"טבעונית."** and **"בלי פן."** start **frizzy** and become **sleek** as you scroll through the section.

- **Start state, frizzy:** every letter is its own span with a slight random rotation (±6°), a random y-offset (±6px), letter-spacing .06em and `filter: blur(1.6px)`. Add a slightly wavy SVG displacement (feTurbulence + feDisplacementMap, scale 6) applied to the word.
- **End state, sleek:** rotation 0, offset 0, letter-spacing -.01em, no blur, displacement scale 0. Then a **gloss highlight** sweeps across the words once: a gradient mask on a duplicated text layer, like light on straight glossy hair.
- **Driven by scroll progress** through the section: 0 → 1 between 20% and 70% of the section's visibility.
- With reduced motion, show the end state.
- Keep the video arch in the center, and the facts row and button below, with tighter spacing.

---

## PART 6 — Shades: fix the swatch book

On desktop, **all 5 strips must be visible side by side at once**. Today one huge block shows instead.
- **Closed strips:** about 9% width each. The open strip takes the rest, about 64%.
- **Default open strip:** Sahara Blend.
- **Height:** 72vh max 640px.
- **Strip media:**
  - **Sand Tones:** `extensions-after-loop.mp4` inside an arch.
  - **The others:** placeholders, as now.
- **Mobile:** a horizontal scroll-snap row of cards, 78vw each, with tap to expand. Keep the "Read more" button.

---

## PART 7 — NEW: the quiz "Your Hair Consultation"

Place it between Shades and the Atelier, as its own sheet.

- **Label:** `THE CONSULTATION`. **H2:** **"מה השיער שלך צריך?"** **Sub-line:** "שלוש שאלות, ונדע מאיפה להתחיל."
- **Layout:** one question at a time, on a paper card centered at max 720px. Show a thin steel progress line with 3 segments. Answers are large tappable rows with a hairline between them; the selected row fills with ink. Questions change with a 300ms slide and fade, and there is a back link.

**The questions**
1. **מה הכי חשוב לך עכשיו?** אורך ונפח · שיער חלק ומבריק · גוון חדש · עוד לא בטוחה
2. **איך השיער שלך היום?** דק או דליל · מתולתל או פריזי · צבוע או פגוע · בריא, רק משעמם לי
3. **איזה מראה את אוהבת?** טבעי ועדין · זוהר ובולט · בהיר וחולי · משהו שמשנה הכול

**The result** is a mapping in config, with simple scoring:
- Length or thin hair → **"צמיד שיער בתפירה אישית"**, with a suggested weight: thin → 80g, volume → 120g.
- Sleek or frizzy → **"החלקה טבעונית"**.
- New shade or light → **"Sahara Blend"** or **"Sand Tones"**.
- Not sure → **"פגישת ייעוץ אישית"**.

**The result card**
- An arch image, using the relevant service media or a placeholder.
- The service name in Cormorant + Hebrew, and one line of why.
- The button **"לשלוח את התשובות לשראל"**. It opens WhatsApp prefilled with all 3 answers and the result, for example: "היי שראל, עשיתי את השאלון באתר: חשוב לי ___, השיער שלי ___, אני אוהבת ___. ההמלצה: ___. אשמח לייעוץ 🙂".
- A small "להתחיל מחדש" link.

---

## PART 8 — NEW: the Atelier as "A walk through the salon"

Replace the 4-arch grid with a **pinned, cinematic walk-through**.

- **Layout:**
  - **Desktop:** pin the section for about 400vh. On the left is **one large arch** (78vh), and on the right a **room index**:
    - `01 THE ENTRANCE` — הלובי (`salon-logo-wall`)
    - `02 THE MIRRORS` — עמדות המראות (`salon-mirrors`)
    - `03 THE RITUAL` — עמדות החפיפה (`salon-wash`)
    - `04 THE SALON` — כל הסלון (`salon-wide`)
  - **Mobile:** the arch on top at 64vh, and the index as a single line under it that shows the current room ("02 / 04 — THE MIRRORS").
- **The walk:** scrolling moves you from room to room. Each room fills 25% of the scroll.
  - **Inside each room:** a slow camera move driven by scroll, which makes it feel like walking. The image scales from 1.12 to 1.0 while panning gently. Each room has its own direction in config, for example a forward dolly for the salon and a lateral track for the mirrors.
  - **Between rooms:** a **clip-path doorway transition**. The next room is revealed inside a growing arch shape from the center outward, as if you walked through an arched doorway.
  - **The index:** the current room is ink, the others are steel at 50%, and a small steel line slides to the active item.
- **Video-ready:** each room in config supports an optional `video` field. Real walk-through clips will be generated later and should replace the stills with no code changes. When a room has a video, scrub its `currentTime` by scroll progress within that room. Use fast-seek-friendly encoding; note in the report that the videos must use keyframes every 6 frames.
- **Under the index:** the address "אריאל שרון 19, מתחם השדרה, שדרות" and "ניווט ב-Waze".

---

## PART 9 — Words: one quote at a time

Replace the 3 large cards with **one quote at a time**.

- **The quote:** Cormorant italic for English, Heebo 200 for Hebrew, 28–36px, centered, max 760px. Below it the name in Jost small caps.
- **Changing quotes:** a slow crossfade every 6s. It pauses on hover or touch. Show 3 small steel dots that are also clickable.
- **Height:** the whole section is at most 60vh. Short, airy, never crowded.
- **Content:** keep the placeholders ("צריך להוסיף: המלצה אמיתית של לקוחה, באישור"), shown in the same quote style, lighter, with the dashed X pill.

---

## PART 10 — Editor's letter: compact, and a SOFT transition into paper

**Compact layout.** Make the letter section compact.
- The oval portrait is at most 260px wide on desktop and 200px on mobile.
- The text sits beside it on desktop and below it on mobile.
- Section height ≈ content height. No large empty paper areas.

**Soft transition from plaster to paper.** Avi asked that the change from the regular background to the paper is **not harsh**. Make it seamless:
- **No hard edge.** The paper section begins with a **tall gradient blend**, about 220px on desktop and 140px on mobile, from `--plaster` to `--paper`.
- **Grain:** the paper grain fades in across the same distance, with its opacity going from 0 to the final value through a mask-image gradient.
- **Exit:** the same blend in reverse when the section ends and returns to plaster, or into the Booking card if it follows directly.
- **Gentler paper color here:** this section may use a slightly lighter paper tone, a mix of 70% paper and 30% plaster, so the contrast is softer.
- **Same rule for the stacking sheets in PART 3:** a paper sheet arriving over a plaster sheet must also feel soft. Its top edge gets a short 40px internal gradient from plaster to paper, under the shadow.

---

## PART 11 — Report

**Screenshots:** take only 2, as described at the top.
**Git:** commit, push to `main` and confirm that GitHub Pages updated.

**Final report in Hebrew:**
- What changed, section by section, one line each.
- The list of every placeholder and "X" still missing.
- A note that the Atelier rooms are ready to receive the 4 walk-through videos. Give their filenames: `/assets/video/tour-entrance.mp4`, `tour-mirrors.mp4`, `tour-ritual.mp4`, `tour-salon.mp4`.
