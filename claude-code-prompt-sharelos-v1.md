# SHARELOŚ — Luxury Hair Salon website (demo v1)

Build a brand-new, one-page website for **Sharelo's (שראלוס) — Luxury Hair Salon** of hair stylist **Sharel Halioua**, Sderot, Israel.
This is a premium client: the site must feel like a luxury fashion house — **quiet, clean, airy, precise**. Less is more. Every pixel intentional.

- New GitHub repo: **benzakenavi25-hub/sharelos** (public), deploy with **Vercel** from `main`.
- Stack: plain **HTML + CSS + vanilla JS**, no frameworks, no build step. All content in `/js/config.js` (`window.SITE_CONFIG`), rendered by `/js/main.js`.
- Language: **Hebrew, RTL** (`<html lang="he" dir="rtl">`), with short **English accents** (the brand writes its captions in English).
- Mobile first. Most visitors come from Instagram on a phone.
- Finish with a **report in Hebrew**.

### Work efficiently (important — save tokens, keep top quality)
- Read this whole prompt once, plan, then build. Write each file **once, fully**, instead of many small edits.
- Look at each raw image **once** (small preview) only to identify it — don't re-open images later.
- **No screenshots while building.** At the very end take **only 2**: desktop hero (1440×900) and mobile hero (390×844). Look at them once; fix only real visual bugs.
- No Lighthouse runs, no test suites, no repeated browser checks. One quick local load at the end to confirm there are no console errors.
- Don't print long file contents back to the terminal. Don't explain what you're about to do — just do it.
- Quality comes from following the design system precisely on the first pass, not from iterating.

---

## PART 0 — Assets

Avi put **all the client's raw images (unsorted, original names) together with the ready, already-processed videos in `/assets/video/`**. Move the images out of there into the structure below; leave only the 5 video files listed below in `/assets/video/`. Your first job: **look at every image yourself** (open them), identify them, and copy the right ones into this structure with these exact names:

```
/assets/logo/logo-wordmark.jpg      ← "SHARELOŚ / LUXURY HAIR SALON" black on white (square, white bg)
/assets/logo/logo-monogram.jpg      ← the Ś inside a double oval, black on white
/assets/logo/logo-emboss-ref.jpg    ← the Ś monogram embossed on sand-colored paper (reference only)
/assets/img/salon-wide.jpg          ← full salon, front view: arched mirrors left, oak wall, wash chairs, sofa, metal shelves
/assets/img/salon-wash.jpg          ← two wash chairs in front of the tall oak wall + plant
/assets/img/salon-mirrors.jpg       ← row of arched mirrors + chairs, side view (pick the sharpest of the two near-identical ones)
/assets/img/salon-logo-wall.jpg     ← steel "SHARELOS" letters on the wall + sofa + plant (pick the best of the versions)
```

Ignore: the bare Ś without the oval, the full embossed logo with the name, phone screenshots of videos, and duplicates.

**Videos — already processed (HDR→SDR, trimmed, no audio, 720×1280, H.264). Do NOT re-encode them**, just place them:
```
/assets/video/extensions.mp4            ← 13.7s: before → extensions being fitted → final result (no loop, plays through then restarts)
/assets/video/extensions-poster.jpg
/assets/video/extensions-after-loop.mp4 ← 8.2s seamless boomerang of the final result (sand/caramel blonde, long)
/assets/video/straightening.mp4         ← 17.6s seamless boomerang of glossy straight hair
/assets/video/straightening-poster.jpg
```
Use `extensions-after-loop.mp4` as the media of the **Sand Tones** strip in the Shades swatch book (PART 7), and as the final frame/loop of the Extensions feature once the meter reaches 120g.

**Logo processing (Python + Pillow, run once and commit the results):**
- Convert `logo-wordmark.jpg` and `logo-monogram.jpg` into **transparent PNGs**: white becomes transparent, anti-aliased edges are kept. Trim them to the content.
- Name them `logo-wordmark.png` and `logo-monogram.png`, and export each in **ink** (#161514) and **white**.
- Make a favicon and an apple-touch-icon from the monogram.

**Images and video:**
- Images: generate WebP versions (max 2000px wide) plus a JPG fallback. Use `loading="lazy"` everywhere except the hero.
- Videos: `muted playsinline loop autoplay preload="metadata"` with their poster, and they only play while visible (IntersectionObserver).
- If a file is missing, show the **placeholder component** (below) in its place. Never fail.

### The placeholder component (important)

Wherever real content is missing, use one reusable component `.ph`:
- **Look:** a box in the right aspect ratio, background `--plaster-2`, a **1px dashed** border in `--steel`, and the monogram watermark centered at 8% opacity.
- **Text:** one small line in Heebo 13px, `--ink-soft`, for example **"צריך להוסיף: תמונה של תוצאת בלונד"**.
- **Config:** a placeholder is driven by `{ ph: "צריך להוסיף: …" }`. As soon as the item gets a `src`, the real image or video replaces it.
- **Missing text facts:** write **"X"** inside a small dashed pill (`.x`), so Avi can see at a glance what is still missing. Example: `שעות פתיחה: X`.

---

## PART 1 — Design system

Open `css/style.css` with this comment block and follow it:

```
/* VOICE: quiet luxury — a fashion house, not a salon flyer
   IDEA: the salon's own two materials: ARCHED MIRRORS + EMBOSSED PAPER
   ACCENT: brushed steel (like the logo letters on the salon wall) — NOT gold
   LAYOUT: lots of air, hairlines, nothing decorative that isn't from the salon */
```

**Colors** (taken from the salon photos):
```
--plaster:   #F6F2EE   /* warm white walls — main background */
--plaster-2: #EFE9E3
--paper:     #D9D0C3   /* sand paper of the embossed logo */
--paper-2:   #CBC1B3
--oak:       #CDB08A   /* oak wall — tiny accents only */
--steel:     #A9ABAE   /* brushed steel */
--steel-hi:  #E4E5E7
--ink:       #161514   /* logo black */
--ink-soft:  #5E5953
```

**Brushed steel** gradient, used for hairlines, the sheen and small icons:
`linear-gradient(100deg, #8E9094 0%, #E9EAEC 45%, #A9ABAE 60%, #7F8185 100%)`. Never use gold, never use glow.

**Fonts** (Google Fonts):
- English display: **Cormorant Garamond** 300/400 + italic.
- English small caps / labels: **Jost** 300/400, uppercase, letter-spacing .28em, 11–12px. It matches "LUXURY HAIR SALON" in the logo.
- Hebrew headings: **Frank Ruhl Libre** 300/400.
- Hebrew body: **Heebo** 300/400, 16–17px, line-height 1.7.
- The brand name is **always the logo PNG**, never typed text.

**Rules**
- **Spacing:** generous. Section padding `clamp(80px, 12vw, 180px)` on desktop and `72px` on mobile. Max content width 1240px.
- **Lines:** 1px hairlines only. No drop shadows on cards, no rounded "app" cards, no gradients on backgrounds.
- **Buttons:** rectangular with 2px radius. Primary: ink fill, plaster text, Jost uppercase tracked, 48px tall. Secondary: a 1px ink border.
- **Arch shape:** the signature frame of the site, copied from the salon mirrors: `border-radius: 999px 999px 0 0`, tall aspect around 3/5, with a 1px steel outline offset 10px (a "frame within a frame").
- **Paper texture:** the paper background is built in CSS/SVG. Base color `--paper`, a very subtle SVG `feTurbulence` grain (opacity .06) and a soft vignette. No image file.
- **Emboss effect** for the logo on paper: the logo PNG in a color slightly darker than the paper, with stacked filters. `drop-shadow(1px 1px 0 rgba(255,255,255,.45))` gives the lit edge and `drop-shadow(-1px -1px 0 rgba(0,0,0,.18))` gives the pressed edge. Match `logo-emboss-ref.jpg`.
- **Motion:** slow and soft (600–900ms, `cubic-bezier(.22,.61,.36,1)`). Animate only `transform`, `opacity` and `clip-path`. Respect `prefers-reduced-motion`.

---

## PART 2 — The intro: "Pressed into paper" (≈2.4s, once per session, skippable)

1. **0–0.9s:** a full-screen paper surface. The **monogram** appears embossed in the center: it starts flat at opacity 0 and scale 1.03, then settles to scale 1 while the emboss shadows fade in. It should feel like it is being pressed into the paper.
2. **0.9–1.5s:** the **wordmark** appears under the monogram with the same embossing, followed by a thin steel line that draws from the center outward (80px).
3. **1.5–2.4s:** the paper **lifts upward** (`translateY(-100%)`) with a soft shadow at its bottom edge, like a page being turned up, and reveals the hero below. The hero image scales gently from 1.06 to 1.

**Rules**
- Run once per session (`sessionStorage`). Any tap, key or scroll skips it.
- Lock scrolling while it runs.
- With reduced motion, skip the intro.
- Add a tiny inline script in `<head>` so the page never flashes before the intro.

---

## PART 3 — Header

- **Layout:** the wordmark PNG (ink) is small (height 28px) and **centered**. In RTL, the menu sits on the right on desktop; on mobile it becomes a minimal "תפריט" text button that opens a full-screen paper menu. On the left there is a WhatsApp text button: "קביעת תור".
- **Menu items:** תוספות · החלקה · גוונים · הסלון · צור קשר.
- **Background:** transparent over the hero. After scrolling, `--plaster` at 92% with `backdrop-filter: blur(8px)` and a 1px steel hairline at the bottom.
- **Scroll behavior:** hide on scroll down, show on scroll up.

---

## PART 4 — Hero: "The Cover"

The hero is laid out like a fashion magazine cover.

**Desktop**
- **Image side (left):** a tall **arch** holding `salon-wide.jpg`, about 78vh high.
- **Text side (right):**
  - Masthead in Jost small caps: `THE SHARELOŚ EDIT · ISSUE 01 · SDEROT`.
  - English kicker in Cormorant italic, 22px: *"Your dream hair, our premium touch."* (the brand's own line).
  - H1 in Frank Ruhl Libre 300, clamp 40–72px: **"השיער שחלמת עליו."** Second line, a step lighter: **"בגימור של שראלוס."**
  - Three **cover lines** separated by steel hairlines, like magazine cover lines. Each has a small Jost label plus a Hebrew line:
    - `EXTENSIONS` — "צמיד שיער בתפירה אישית. 120 גרם, בחזרה לטבעי."
    - `STRAIGHTENING` — "החלקה טבעונית. ברק בלי פן."
    - `SHADES` — "Sahara Blend — הגוון שלנו."
  - Buttons: "לקביעת ייעוץ" (primary → WhatsApp) and "לגלות" (secondary → scrolls to Extensions).

**Mobile:** the arch on top (about 62vh, 86vw wide), the text below it, and the cover lines as a compact list.

### Signature effect: "Mirror sheen"
Every arch on the site behaves like the salon's mirrors.
- **The sheen:** a narrow diagonal band of brushed-steel light (white at 18% opacity, blurred, `mix-blend-mode: soft-light`) passes across the arch **once**, when the arch enters the viewport.
- **Desktop only:** the sheen also follows the cursor slightly (its X position follows the cursor, softened with lerp).
- **Rules:** subtle and elegant, never shiny-plastic. Off with reduced motion.

---

## PART 5 — Feature I: Extensions — "Signature Hair Extensions"

- **Section label:** `I — EXTENSIONS`. H2: **"צמיד שיער. בתפירה אישית."**
- **Layout:** a sticky split, pinned for about 200vh on desktop and 160vh on mobile.
  - **Image side:** an arch with `extensions.mp4`. If it is missing: `.ph` with "צריך להוסיף: סרטון תוספות — לפני / תוך כדי / אחרי".
  - **Text side, the grams meter:** a big number in Cormorant 300 (clamp 80–160px) that counts from **0g to 120g** as you scroll through the section. Beside it, a thin vertical steel line grows in height with the number: hair growing. Under the number, small Jost text: `GRAMS OF HAIR, BACK TO NATURAL`.
- **Four steps** appear one by one as the meter climbs (30g / 60g / 90g / 120g):
  1. **ייעוץ והתאמה:** "בודקים את השיער שלך, ומחליטים יחד על אורך ונפח."
  2. **התאמת גוון:** "הגוון מותאם לשיער שלך, כדי שאף אחד לא יבחין איפה נגמר השיער שלך."
  3. **תפירה אישית:** "התוספת נתפרת בצמיד, בהתאמה אישית."
  4. **תחזוקה:** "ליווי ותחזוקה, כדי שהתוצאה תישאר מושלמת."
- **End:** a small line "50g · 80g · 120g — כל ראש והמשקל שלו" and the button "לייעוץ תוספות" (WhatsApp, prefilled: "היי שראל, אשמח לייעוץ לגבי תוספות שיער").

---

## PART 6 — Feature II: Straightening — "Vegan Straightening"

- **Label:** `II — STRAIGHTENING`.
- **Layout:**
  - **Desktop:** a full-width band with a tall arch in the center holding `straightening.mp4` (placeholder if missing: "צריך להוסיף: סרטון שיער מבריק אחרי החלקה"). Large statements on both sides of the arch, appearing on scroll: right side **"טבעונית."**, left side **"בלי פן."**
  - **Mobile:** the statements stack above and below the arch.
- **Light sweep:** while the section is in view, a slow sheen moves down the video, like light running down glossy hair.
- **Facts** in three hairline-separated cells:
  - "Brazilian Secrets"
  - "החלקה טבעונית"
  - "ללא צורך בייבוש"
  - Add a fourth cell, **"מאושרת משרד הבריאות"**, only if `config.straightening.mohApproved === true`, and set it to `true`. Add a code comment: *verify with the client*.
- **Button:** "לתיאום החלקה" (WhatsApp prefilled).

---

## PART 7 — Feature III: Shades — "The Sand Collection"

- **Label:** `III — SHADES`. H2: **"The Sand Collection"** (Cormorant) and under it in Hebrew: **"גוונים שנולדו מהחול."**
- **Layout:** a **swatch book**, a horizontal row of tall, slim vertical strips (like a fabric swatch book).
  - **Desktop:** five strips fill the width. Hovering or clicking a strip widens it (flex-grow animation) and shows its content.
  - **Mobile:** a horizontal scroll-snap row; tapping a strip opens it.
- **Each strip has:**
  - A CSS gradient in the shade's color, as a soft vertical hair-like gradient.
  - The name, in vertical text on desktop and horizontal on mobile.
  - When open: an arch image (placeholder "צריך להוסיף: תמונה של גוון X") and one line of text.
- **The shades** (from the brand's Instagram):
  1. **Sahara Blend** — label "OUR SPECIALTY" — `#C9A77C → #E8D3B0`
  2. **Sand Tones** — `#BFA587 → #DCC9AE`
  3. **Parisian Blonde** — `#D8C3A0 → #F1E6D1`
  4. **Glamorous Blonde** — `#E0C79A → #F6EBD3`
  5. **Natural Caramel** — `#9C7350 → #C9A07A`
- Hebrew line under each: "X" (a placeholder pill). Avi will fill these in.
- **Button:** "לבחירת הגוון שלך" (WhatsApp).

---

## PART 8 — The Atelier

- **Label:** `THE ATELIER`. H2: **"הבית החדש שלנו."** Sub-line: "אריאל שרון 19, מתחם השדרה, שדרות."
- **Gallery:** a horizontal arch gallery of `salon-wide`, `salon-mirrors`, `salon-wash` and `salon-logo-wall`.
  - **Desktop:** vertical scroll drives horizontal movement inside a pinned section of about 250vh.
  - **Mobile:** native scroll-snap with Previous/Next arrows.
  - Each image sits in an arch with the mirror sheen.
- **Crop:** the shelves in the photos hold products with loud red and pink packaging. Use `object-position` to keep the focus on the mirrors, the oak and the chairs.

---

## PART 9 — Editor's Letter, Words, Booking, Footer

### Editor's letter (on paper)
- **Background:** a paper-textured section.
- **Portrait:** an **oval** frame (the same double oval as the monogram, with two steel hairlines) for Sharel's portrait. Placeholder: "צריך להוסיף: תמונה של שראל".
- **Text:**
  - Label `A LETTER FROM SHAREL`.
  - Hebrew paragraph: "אני שראל חליווה. כבר X שנים אני מעצב שיער, ובשבילי שיער הוא לא רק תספורת, הוא תחושה. ב-Sharelo's בניתי מקום שבו כל לקוחה מקבלת זמן, הקשבה ותוצאה שנראית טבעית. ברוכה הבאה לבית החדש שלנו."
  - Signature: "Sharel" in Cormorant italic, plus the monogram, embossed.
- **Credentials row:** small Jost text "WORKING WITH" followed by "Schwarzkopf Professional · INDOLA · Brazilian Secrets", as **text only, no brand logos** (they need permission).

### Words (testimonials)
- **Label** `WORDS`, then 3 cards as quote + name.
- **All placeholders:** "צריך להוסיף: המלצה אמיתית של לקוחה (באישור)".
- **Never invent reviews.**

### Booking: "Reserve your chair" (a paper card)
- **Service chips:** תוספות · החלקה · גוונים · תספורת ועיצוב · ייעוץ. Selecting one prefills the WhatsApp message: "היי שראל, הגעתי מהאתר ואשמח לקבוע תור ל{service}".
- **Primary button:** "שליחה בוואטסאפ" → `https://wa.me/972544621350?text=...` (use `encodeURIComponent`).
- **Details beside it:**
  - Address: אריאל שרון 19, מתחם השדרה, שדרות.
  - Phone: 054-4621350.
  - Hours: X.
  - Instagram: @sharelos_ (https://www.instagram.com/sharelos_/).
  - "ניווט ב-Waze" (`https://waze.com/ul?q=אריאל%20שרון%2019%20שדרות`).
  - "Google Maps" (search link to the same address).

### Footer
- **Content:** the monogram seal, embossed on plaster, centered; then "SHARELOŚ · LUXURY HAIR SALON · SDEROT"; then © year, small.

### Floating WhatsApp
A small floating button on mobile only: an ink circle with a steel 1px ring. It appears after the hero.

---

## PART 10 — SEO, QA, screenshots, push, report

**SEO and meta**
- `<title>`: "Sharelo's | שראלוס — מספרת יוקרה בשדרות | תוספות שיער, החלקות וגוונים".
- Meta description in Hebrew.
- **OG image:** generate a 1200×630 image of the wordmark embossed on paper.
- **Schema.org `HairSalon`** JSON-LD with the address, phone and Instagram.
- `lang="he"`, a proper heading order, and alt text on every image.

**QA — by reading your own code, not by testing loops**
- Nothing wider than 360px (use `minmax(0,1fr)`, `overflow-x: clip` on body).
- Every placeholder has its "צריך להוסיף" text; every WhatsApp link uses `encodeURIComponent`.
- Intro: once per session + skippable; reduced motion respected; videos pause off-screen.

**Screenshots: only 2** (desktop hero 1440×900, mobile hero 390×844), as described above.

**Git and deploy**
- Create the repo `benzakenavi25-hub/sharelos`, commit with a clear message, push to `main`, and connect to Vercel (or give Avi exact steps if you can't connect it).

**Final report in Hebrew**
- What was built, section by section, one line each.
- **The full list of placeholders and "X" values** still missing, so Avi can collect them in one go.
- The live link.
