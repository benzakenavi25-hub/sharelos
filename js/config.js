/* All site content lives here. main.js renders it.
   Media item: { src, webp?, poster?, alt, pos? }  — or { ph: "צריך להוסיף: …" } for a placeholder.
   A text value of null renders as a dashed "X" pill (missing fact). */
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
    image: { src: "assets/img/salon-wide.jpg", webp: "assets/img/salon-wide.webp", alt: "הסלון של שראלוס: מראות בקשת, קיר עץ אלון וכיסאות חפיפה", pos: "22% 50%" }
  },

  extensions: {
    label: "I — EXTENSIONS",
    h2: "צמיד שיער. בתפירה אישית.",
    media: { src: "assets/video/extensions.mp4", poster: "assets/video/extensions-poster.jpg", alt: "תהליך תוספות שיער: לפני, תוך כדי ואחרי", ph: "צריך להוסיף: סרטון תוספות — לפני / תוך כדי / אחרי" },
    after: { src: "assets/video/extensions-after-loop.mp4", alt: "התוצאה הסופית: שיער ארוך בגוון חול־קרמל" },
    max: 120,
    meterLabel: "GRAMS OF HAIR, BACK TO NATURAL",
    steps: [
      { at: 30, title: "ייעוץ והתאמה", text: "בודקים את השיער שלך, ומחליטים יחד על אורך ונפח." },
      { at: 60, title: "התאמת גוון", text: "הגוון מותאם לשיער שלך, כדי שאף אחד לא יבחין איפה נגמר השיער שלך." },
      { at: 90, title: "תפירה אישית", text: "התוספת נתפרת בצמיד, בהתאמה אישית." },
      { at: 120, title: "תחזוקה", text: "ליווי ותחזוקה, כדי שהתוצאה תישאר מושלמת." }
    ],
    endLine: "50g · 80g · 120g — כל ראש והמשקל שלו",
    cta: { label: "לייעוץ תוספות", wa: "היי שראל, אשמח לייעוץ לגבי תוספות שיער" }
  },

  straightening: {
    label: "II — STRAIGHTENING",
    h2: "החלקה טבעונית.",
    right: "טבעונית.",
    left: "בלי פן.",
    media: { src: "assets/video/straightening.mp4", poster: "assets/video/straightening-poster.jpg", alt: "שיער חלק ומבריק אחרי החלקה", ph: "צריך להוסיף: סרטון שיער מבריק אחרי החלקה" },
    facts: ["Brazilian Secrets", "החלקה טבעונית", "ללא צורך בייבוש"],
    mohApproved: true, // verify with the client before launch
    mohLabel: "מאושרת משרד הבריאות",
    cta: { label: "לתיאום החלקה", wa: "היי שראל, הגעתי מהאתר ואשמח לתאם החלקה" }
  },

  shades: {
    label: "III — SHADES",
    h2: "The Sand Collection",
    sub: "גוונים שנולדו מהחול.",
    items: [
      { name: "Sahara Blend", tag: "OUR SPECIALTY", from: "#C9A77C", to: "#E8D3B0", line: null, media: { ph: "צריך להוסיף: תמונה של גוון Sahara Blend" } },
      { name: "Sand Tones", from: "#BFA587", to: "#DCC9AE", line: null, media: { src: "assets/video/extensions-after-loop.mp4", alt: "גוון Sand Tones: בלונד חול־קרמל ארוך", ph: "צריך להוסיף: תמונה של גוון Sand Tones" } },
      { name: "Parisian Blonde", from: "#D8C3A0", to: "#F1E6D1", line: null, media: { ph: "צריך להוסיף: תמונה של גוון Parisian Blonde" } },
      { name: "Glamorous Blonde", from: "#E0C79A", to: "#F6EBD3", line: null, media: { ph: "צריך להוסיף: תמונה של גוון Glamorous Blonde" } },
      { name: "Natural Caramel", from: "#9C7350", to: "#C9A07A", line: null, media: { ph: "צריך להוסיף: תמונה של גוון Natural Caramel" } }
    ],
    cta: { label: "לבחירת הגוון שלך", wa: "היי שראל, הגעתי מהאתר ואשמח להתייעץ על גוון" }
  },

  atelier: {
    label: "THE ATELIER",
    h2: "הבית החדש שלנו.",
    sub: "אריאל שרון 19, מתחם השדרה, שדרות.",
    images: [
      { src: "assets/img/salon-wide.jpg", webp: "assets/img/salon-wide.webp", alt: "מבט כללי על הסלון", pos: "20% 50%", cap: "THE SALON" },
      { src: "assets/img/salon-mirrors.jpg", webp: "assets/img/salon-mirrors.webp", alt: "שורת מראות בקשת וכיסאות עמדה", pos: "30% 50%", cap: "THE MIRRORS" },
      { src: "assets/img/salon-wash.jpg", webp: "assets/img/salon-wash.webp", alt: "שני כיסאות חפיפה מול קיר עץ אלון", pos: "45% 50%", cap: "THE WASH" },
      { src: "assets/img/salon-logo-wall.jpg", webp: "assets/img/salon-logo-wall.webp", alt: "אותיות הפלדה של שראלוס על הקיר, ספה וצמח", pos: "50% 50%", cap: "THE LOUNGE" }
    ]
  },

  letter: {
    label: "A LETTER FROM SHAREL",
    years: null, // TODO: years of experience
    // {years} is replaced with the years value (or an X pill)
    text: "אני שראל חליווה. כבר {years} שנים אני מעצב שיער, ובשבילי שיער הוא לא רק תספורת, הוא תחושה. ב-Sharelo's בניתי מקום שבו כל לקוחה מקבלת זמן, הקשבה ותוצאה שנראית טבעית. ברוכה הבאה לבית החדש שלנו.",
    signature: "Sharel",
    portrait: { ph: "צריך להוסיף: תמונה של שראל" },
    credentials: "Schwarzkopf Professional · INDOLA · Brazilian Secrets"
  },

  // Never invent reviews. Fill { quote, name } only with real, approved testimonials.
  words: [
    { ph: "צריך להוסיף: המלצה אמיתית של לקוחה (באישור)" },
    { ph: "צריך להוסיף: המלצה אמיתית של לקוחה (באישור)" },
    { ph: "צריך להוסיף: המלצה אמיתית של לקוחה (באישור)" }
  ],

  booking: {
    label: "RESERVE YOUR CHAIR",
    h2: "שומרים לך כיסא.",
    services: ["תוספות", "החלקה", "גוונים", "תספורת ועיצוב", "ייעוץ"],
    template: "היי שראל, הגעתי מהאתר ואשמח לקבוע תור ל{service}",
    fallback: "היי שראל, הגעתי מהאתר ואשמח לקבוע תור"
  }
};
