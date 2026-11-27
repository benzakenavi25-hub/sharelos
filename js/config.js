/* All site content lives here. main.js renders it.
   Media item: { src, webp?, poster?, alt, focus?, focusMobile?, widths?, w? } — or { ph: "צריך להוסיף: …" } for a placeholder.
   widths: smaller copies that exist next to the file as name-600.webp / name-600.jpg (etc.); w: the original file's own width.
   focus / focusMobile = object-position on desktop / mobile (e.g. "50% 40%").
   A text value of null renders as a dashed "X" pill (missing fact). */
(function () {
  var IMG = {
    wide: { src: "assets/img/salon-wide.jpg", webp: "assets/img/salon-wide.webp", widths: [600, 1000], w: 1280, alt: "מבט כללי על הסלון: מעבר, מראות בקשת וקיר עץ אלון", focus: "34% 62%", focusMobile: "32% 60%" },
    mirrors: { src: "assets/img/salon-mirrors.jpg", webp: "assets/img/salon-mirrors.webp", widths: [600], w: 900, alt: "שורת מראות בקשת וכיסאות עמדה", focus: "38% 52%", focusMobile: "36% 50%" },
    logoWall: { src: "assets/img/salon-logo-wall.jpg", webp: "assets/img/salon-logo-wall.webp", widths: [600], w: 900, alt: "אותיות הפלדה של שראלוס על הקיר, ספה וצמח", focus: "52% 46%", focusMobile: "56% 44%" },
    wash: { src: "assets/img/salon-wash.jpg", webp: "assets/img/salon-wash.webp", widths: [600, 1000], w: 1200, alt: "שני כיסאות חפיפה מול קיר עץ אלון", focus: "50% 62%", focusMobile: "50% 60%" }
  };
  // Head room: top of the head sits ~18% below the top of the arch
  var VID = {
    extensions: { src: "assets/video/extensions.mp4", poster: "assets/video/extensions-poster.jpg", alt: "תהליך תוספות שיער: לפני, תוך כדי ואחרי", focus: "50% 24%", focusMobile: "50% 22%", ph: "צריך להוסיף: סרטון תוספות — לפני / תוך כדי / אחרי" },
    after: { src: "assets/video/extensions-after-loop.mp4", poster: "assets/video/extensions-after-poster.jpg", alt: "התוצאה הסופית: שיער ארוך בגוון חול־קרמל", focus: "50% 20%", focusMobile: "50% 18%", ph: "צריך להוסיף: סרטון תוצאה — שיער ארוך בגוון חול" },
    straightening: { src: "assets/video/straightening.mp4", poster: "assets/video/straightening-poster.jpg", alt: "שיער חלק ומבריק אחרי החלקה", focus: "50% 22%", focusMobile: "50% 20%", ph: "צריך להוסיף: סרטון שיער מבריק אחרי החלקה" }
  };

  window.SITE_CONFIG = {
    contact: {
      whatsapp: "972544621350",
      phone: "054-4621350",
      phoneIntl: "+972544621350",
      address: "אריאל שרון 19, מתחם השדרה, שדרות",
      hours: null, // TODO: opening hours
      instagram: { handle: "@sharelos_", url: "https://www.instagram.com/sharelos_/" },
      waze: "https://waze.com/ul?q=" + encodeURIComponent("אריאל שרון 19 שדרות") + "&navigate=yes",
      maps: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("אריאל שרון 19, שדרות")
    },

    nav: [
      { label: "תוספות", href: "#extensions" },
      { label: "החלקה", href: "#straightening" },
      { label: "גוונים", href: "#shades" },
      { label: "הסלון", href: "#atelier" },
      { label: "צור קשר", href: "#booking" }
    ],

    hero: {
      masthead: "THE SHARELOŚ EDIT · ISSUE 01 · SDEROT",
      kicker: "Your dream hair, our premium touch.",
      h1: "השיער שחלמת עליו.",
      h1b: "בגימור של שראלוס.",
      coverLines: [
        { label: "EXTENSIONS", text: "צמיד שיער בתפירה אישית. 120 גרם, בחזרה לטבעי." },
        { label: "STRAIGHTENING", text: "החלקה טבעונית. ברק בלי פן." },
        { label: "SHADES", text: "Sahara Blend — הגוון שלנו." }
      ],
      primary: { label: "לקביעת ייעוץ", wa: "היי שראל, הגעתי מהאתר ואשמח לקבוע ייעוץ" },
      secondary: { label: "לגלות", href: "#extensions" },
      // The mirror wall, left to right: side · center (tallest) · side
      mirrors: [IMG.mirrors, VID.after, IMG.logoWall]
    },

    extensions: {
      label: "I — EXTENSIONS",
      h2: "צמיד שיער. בתפירה אישית.",
      media: VID.extensions,
      after: VID.after,
      max: 120,
      meterLabel: "GRAMS OF HAIR, BACK TO NATURAL",
      steps: [
        { at: 30, title: "ייעוץ והתאמה", text: "בודקים את השיער שלך, ומחליטים יחד על אורך ונפח." },
        { at: 60, title: "התאמת גוון", text: "הגוון מותאם לשיער שלך, כדי שאף אחד לא יבחין איפה נגמר השיער שלך." },
        { at: 90, title: "תפירה אישית", text: "התוספת נתפרת בצמיד, בהתאמה אישית." },
        { at: 120, title: "תחזוקה", text: "ליווי ותחזוקה, כדי שהתוצאה תישאר מושלמת." }
      ],
      endLine: "50g · 80g · 120g — כל ראש והמשקל שלו",
      cta: { label: "לייעוץ תוספות", wa: "היי שראל, אשמח לייעוץ לגבי תוספות שיער" },
      more: {
        id: "extensions",
        label: "I — EXTENSIONS · THE DETAILS",
        h2: "תוספות שיער, מקרוב.",
        process: ["ייעוץ והתאמה של אורך ונפח", "התאמת גוון לשיער שלך", "תפירה אישית בצמיד", "ליווי ותחזוקה"],
        duration: null, // TODO: how long the appointment takes
        lasts: null,    // TODO: how long the result lasts
        aftercare: null, // TODO: aftercare instructions
        faq: [
          { q: "האם התוספות מורגשות או נראות?", a: null },
          { q: "אפשר לחפוף ולעצב את השיער כרגיל?", a: null },
          { q: "כל כמה זמן צריך תחזוקה?", a: null },
          { q: "האם התוספות פוגעות בשיער הטבעי?", a: null }
        ],
        cta: { label: "לשאלות בוואטסאפ", wa: "היי שראל, קראתי באתר על התוספות ויש לי כמה שאלות" }
      }
    },

    straightening: {
      label: "II — STRAIGHTENING",
      h2: "החלקה טבעונית.",
      right: "טבעונית.",
      left: "בלי פן.",
      media: VID.straightening,
      facts: ["Brazilian Secrets", "החלקה טבעונית", "ללא צורך בייבוש"],
      mohApproved: true, // verify with the client before launch
      mohLabel: "מאושרת משרד הבריאות",
      cta: { label: "לתיאום החלקה", wa: "היי שראל, הגעתי מהאתר ואשמח לתאם החלקה" },
      more: {
        id: "straightening",
        label: "II — STRAIGHTENING · THE DETAILS",
        h2: "החלקה טבעונית, מקרוב.",
        process: ["ייעוץ ובדיקת השיער", "החלקה טבעונית של Brazilian Secrets", null],
        duration: null,
        lasts: null,
        aftercare: null,
        faq: [
          { q: "האם ההחלקה מתאימה לכל סוג שיער?", a: null },
          { q: "מתי אפשר לחפוף אחרי ההחלקה?", a: null },
          { q: "האם אפשר להחליק שיער צבוע?", a: null },
          { q: "מה חשוב לדעת לפני שמגיעים?", a: null }
        ],
        cta: { label: "לשאלות בוואטסאפ", wa: "היי שראל, קראתי באתר על ההחלקה ויש לי כמה שאלות" }
      }
    },

    shades: {
      label: "III — SHADES",
      h2: "The Sand Collection",
      sub: "גוונים שנולדו מהחול.",
      items: [
        { name: "Sahara Blend", tag: "OUR SPECIALTY", from: "#C9A77C", to: "#E8D3B0", line: null, media: { ph: "צריך להוסיף: תמונה של גוון Sahara Blend" } },
        { name: "Sand Tones", from: "#BFA587", to: "#DCC9AE", line: null, media: { src: VID.after.src, poster: VID.after.poster, alt: "גוון Sand Tones: בלונד חול־קרמל ארוך", focus: "50% 20%", focusMobile: "50% 18%", ph: "צריך להוסיף: תמונה של גוון Sand Tones" } },
        { name: "Parisian Blonde", from: "#D8C3A0", to: "#F1E6D1", line: null, media: { ph: "צריך להוסיף: תמונה של גוון Parisian Blonde" } },
        { name: "Glamorous Blonde", from: "#E0C79A", to: "#F6EBD3", line: null, media: { ph: "צריך להוסיף: תמונה של גוון Glamorous Blonde" } },
        { name: "Natural Caramel", from: "#9C7350", to: "#C9A07A", line: null, media: { ph: "צריך להוסיף: תמונה של גוון Natural Caramel" } }
      ],
      cta: { label: "לבחירת הגוון שלך", wa: "היי שראל, הגעתי מהאתר ואשמח להתייעץ על גוון" },
      more: {
        id: "shades",
        label: "III — SHADES · THE DETAILS",
        h2: "גוונים, מקרוב.",
        process: ["ייעוץ ובחירת גוון מתוך The Sand Collection", null, null],
        duration: null,
        lasts: null,
        aftercare: null,
        faq: [
          { q: "איך בוחרים את הגוון הנכון בשבילי?", a: null },
          { q: "האם הגוונים מתאימים גם לשיער כהה?", a: null },
          { q: "כל כמה זמן צריך לרענן את הגוון?", a: null },
          { q: "אפשר לשלב גוון עם תוספות שיער?", a: null }
        ],
        cta: { label: "לשאלות בוואטסאפ", wa: "היי שראל, קראתי באתר על הגוונים ויש לי כמה שאלות" }
      }
    },

    quiz: {
      label: "THE CONSULTATION",
      h2: "מה השיער שלך צריך?",
      sub: "שלוש שאלות, ונדע מאיפה להתחיל.",
      // Each answer adds points to a result; Q1 counts double. Ties go to the Q1 pick.
      questions: [
        { q: "מה הכי חשוב לך עכשיו?", a: [
          { t: "אורך ונפח", s: { ext: 2 } },
          { t: "שיער חלק ומבריק", s: { str: 2 } },
          { t: "גוון חדש", s: { shd: 2 } },
          { t: "עוד לא בטוחה", s: { consult: 2 } }
        ] },
        { q: "איך השיער שלך היום?", a: [
          { t: "דק או דליל", s: { ext: 1 }, thin: true },
          { t: "מתולתל או פריזי", s: { str: 1 } },
          { t: "צבוע או פגוע", s: { consult: 1 } },
          { t: "בריא, רק משעמם לי", s: { shd: 1 } }
        ] },
        { q: "איזה מראה את אוהבת?", a: [
          { t: "טבעי ועדין", s: {} },
          { t: "זוהר ובולט", s: { str: 1 } },
          { t: "בהיר וחולי", s: { shd: 1 }, sand: true },
          { t: "משהו שמשנה הכול", s: { ext: 1 } }
        ] }
      ],
      results: {
        ext: { en: "Bespoke Extensions", he: "צמיד שיער בתפירה אישית", why: "אורך ונפח בהתאמה אישית. נתחיל בערך מ-{grams} גרם, ונדייק יחד בייעוץ.", gramsThin: 80, gramsVolume: 120, media: VID.after },
        str: { en: "Vegan Straightening", he: "החלקה טבעונית", why: "ברק ושיער חלק, בלי מאבק יומיומי עם הפן.", media: VID.straightening },
        shd: { en: "Sahara Blend", he: "הגוון שלנו", why: "גוון חם ועשיר מתוך The Sand Collection.", media: { ph: "צריך להוסיף: תמונה של גוון Sahara Blend" } },
        shdSand: { en: "Sand Tones", he: "בלונד חול־קרמל", why: "גוון בהיר וחולי מתוך The Sand Collection.", media: { src: VID.after.src, poster: VID.after.poster, alt: "גוון Sand Tones", focus: "50% 20%", focusMobile: "50% 18%" } },
        consult: { en: "Personal Consultation", he: "פגישת ייעוץ אישית", why: "נשב יחד, נבין מה השיער שלך צריך, ונבנה תוכנית.", media: IMG.mirrors }
      },
      send: "לשלוח את התשובות לשראל",
      restart: "להתחיל מחדש",
      template: "היי שראל, עשיתי את השאלון באתר: חשוב לי {a1}, השיער שלי {a2}, אני אוהבת {a3}. ההמלצה: {result}. אשמח לייעוץ 🙂"
    },

    atelier: {
      label: "THE ATELIER",
      h2: "הבית החדש שלנו.",
      address: "אריאל שרון 19, מתחם השדרה, שדרות",
      // move: start scale + start pan (in %), easing to scale 1 / pan 0 through the room.
      // video (optional): a walk-through clip scrubbed by scroll — replaces the still with no code changes.
      rooms: [
        { n: "01", en: "THE ENTRANCE", he: "הלובי", media: IMG.logoWall, move: { from: 1.12, x: 0, y: 3 }, video: null /* "assets/video/tour-entrance.mp4" */ },
        { n: "02", en: "THE MIRRORS", he: "עמדות המראות", media: IMG.mirrors, move: { from: 1.12, x: -4, y: 0 }, video: null /* "assets/video/tour-mirrors.mp4" */ },
        { n: "03", en: "THE RITUAL", he: "עמדות החפיפה", media: IMG.wash, move: { from: 1.12, x: 4, y: 1 }, video: null /* "assets/video/tour-ritual.mp4" */ },
        { n: "04", en: "THE SALON", he: "כל הסלון", media: IMG.wide, move: { from: 1.18, x: 0, y: 0 }, video: null /* "assets/video/tour-salon.mp4" */ }
      ]
    },

    /* The Results Wall: 3 rows of result photos that move with the scroll + one testimonial card on top.
       Tile: { ph, tone } placeholder, or { src: "assets/img/results/x.jpg", alt, widths: [400, 700] }
       (with widths, x-400.webp / x-400.jpg / x-700.webp / x-700.jpg must sit next to x.jpg). arch: true = a slim arch tile. */
    results: {
      label: "RESULTS & WORDS",
      h2: "תוצאות ומילים",
      more: { label: "לראות עוד באינסטגרם", url: "https://www.instagram.com/sharelos_/" },
      rows: [
        [
          { ph: "צריך להוסיף: תוצאת תוספות", tone: "#E8D3B0" },
          { ph: "צריך להוסיף: תוצאת בלונד", tone: "#F1E6D1" },
          { ph: "צריך להוסיף: Sahara Blend", tone: "#C9A77C", arch: true },
          { ph: "צריך להוסיף: החלקה — אחרי", tone: "#DCC9AE" },
          { ph: "צריך להוסיף: תוספות — לפני / אחרי", tone: "#E0C79A" },
          { ph: "צריך להוסיף: Sand Tones", tone: "#EFE3CF" }
        ],
        [
          { ph: "צריך להוסיף: החלקה — שיער מבריק", tone: "#F6EBD3" },
          { ph: "צריך להוסיף: Parisian Blonde", tone: "#D8C3A0", arch: true },
          { ph: "צריך להוסיף: תוצאת תוספות — נפח", tone: "#DCC9AE" },
          { ph: "צריך להוסיף: Natural Caramel", tone: "#C9A07A" },
          { ph: "צריך להוסיף: Glamorous Blonde", tone: "#F1E6D1", arch: true },
          { ph: "צריך להוסיף: החלקה — לפני / אחרי", tone: "#E8D3B0" }
        ],
        [
          { ph: "צריך להוסיף: Sahara Blend — מקרוב", tone: "#DCC9AE" },
          { ph: "צריך להוסיף: תוספות — אורך", tone: "#E0C79A" },
          { ph: "צריך להוסיף: בלונד חולי", tone: "#F6EBD3" },
          { ph: "צריך להוסיף: החלקה — אחרי", tone: "#BFA587", arch: true },
          { ph: "צריך להוסיף: גוון + תוספות", tone: "#E8D3B0" },
          { ph: "צריך להוסיף: תוצאת בלונד — מאחור", tone: "#D8C3A0" }
        ]
      ]
    },

    // Never invent reviews. Fill { quote, name } only with real, approved testimonials. Shown one at a time on the Results Wall.
    words: [
      { ph: "צריך להוסיף: המלצה אמיתית של לקוחה, באישור" },
      { ph: "צריך להוסיף: המלצה אמיתית של לקוחה, באישור" },
      { ph: "צריך להוסיף: המלצה אמיתית של לקוחה, באישור" }
    ],

    letter: {
      label: "A LETTER FROM SHAREL",
      years: null, // TODO: years of experience
      // {years} is replaced with the years value (or an X pill)
      text: "אני שראל חליווה. כבר {years} שנים אני מעצב שיער, ובשבילי שיער הוא לא רק תספורת, הוא תחושה. ב-Sharelo's בניתי מקום שבו כל לקוחה מקבלת זמן, הקשבה ותוצאה שנראית טבעית. ברוכה הבאה לבית החדש שלנו.",
      signature: "Sharel",
      portrait: { ph: "צריך להוסיף: תמונה של שראל" },
      credentials: "Schwarzkopf Professional · INDOLA · Brazilian Secrets"
    },

    booking: {
      label: "RESERVE YOUR CHAIR",
      h2: "שומרים לך כיסא.",
      services: ["תוספות", "החלקה", "גוונים", "תספורת ועיצוב", "ייעוץ"],
      template: "היי שראל, הגעתי מהאתר ואשמח לקבוע תור ל{service}",
      fallback: "היי שראל, הגעתי מהאתר ואשמח לקבוע תור"
    }
  };
})();
