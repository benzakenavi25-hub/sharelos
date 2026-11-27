(function () {
  "use strict";

  var C = window.SITE_CONFIG;
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var desktopMQ = window.matchMedia("(min-width: 960px)");
  var mobileMQ = window.matchMedia("(max-width: 900px)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a || 0, v)); };
  var smooth = function (t) { return t * t * (3 - 2 * t); };
  var pad2 = function (n) { return String(n).padStart(2, "0"); };
  var VH = window.innerHeight; // cached; refreshed in measureAll()

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }
  function wa(text) {
    return "https://wa.me/" + C.contact.whatsapp + "?text=" + encodeURIComponent(text);
  }
  // A missing fact renders as a dashed "X" pill
  function val(v) { return v == null || v === "" ? '<span class="x">X</span>' : esc(v); }
  function ph(text, style) {
    return '<div class="ph" role="img" aria-label="' + esc(text) + '"' + (style ? ' style="' + esc(style) + '"' : "") +
      '><span class="ph-text">' + esc(text) + "</span></div>";
  }
  function waBtn(cta, cls) {
    return '<a class="btn ' + (cls || "btn-primary") + '" href="' + wa(cta.wa) + '" target="_blank" rel="noopener">' + esc(cta.label) + "</a>";
  }
  function moreBtn(id) {
    return '<a class="more-link" href="#more-' + id + '" aria-haspopup="dialog"><span>לקריאה נוספת</span><i aria-hidden="true">↑</i></a>';
  }
  function focusVars(item) {
    var s = "";
    if (item.focus) s += "--fp:" + item.focus + ";";
    if (item.focusMobile) s += "--fpm:" + item.focusMobile + ";";
    return s ? ' style="' + esc(s) + '"' : "";
  }
  // Document-relative top: read only in measure passes, never per frame
  function docTop(el) { return el.getBoundingClientRect().top + window.scrollY; }

  /* Responsive sources: `widths` are copies next to the file (name-600.webp / name-600.jpg); `w` is the original's own width */
  function srcset(item, webp) {
    var base = item.src.replace(/\.[a-z0-9]+$/i, "");
    var list = (item.widths || []).map(function (w) { return base + "-" + w + (webp ? ".webp" : ".jpg") + " " + w + "w"; });
    if (item.w) {
      var orig = webp ? item.webp : item.src;
      if (orig) list.push(orig + " " + item.w + "w");
    }
    return list.join(", ");
  }

  // Image / video / placeholder markup for a media item
  function media(item, opts) {
    opts = opts || {};
    if (!item || !item.src) return ph((item && item.ph) || "צריך להוסיף: תמונה");
    var fv = focusVars(item);
    var phAttr = ' data-ph="' + esc(item.ph || "צריך להוסיף: " + (item.alt || "מדיה")) + '"';
    if (/\.mp4$/i.test(item.src)) {
      // Never autoplay: the video manager plays at most two visible videos at a time
      return '<video class="vid" muted playsinline loop preload="' + (opts.hero ? "metadata" : "none") + '"' +
        (item.poster ? ' poster="' + esc(item.poster) + '"' : "") +
        ' aria-label="' + esc(item.alt || "") + '"' + phAttr + fv + ">" +
        '<source src="' + esc(item.src) + '" type="video/mp4"></video>';
    }
    var sizes = opts.sizes || "(max-width: 900px) 80vw, 40vw";
    var resp = item.widths && item.widths.length;
    var load = (opts.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async"';
    var webp = resp ? (item.webp || item.widths ? srcset(item, true) : "") : item.webp;
    return "<picture>" +
      (webp ? '<source srcset="' + esc(webp) + '"' + (resp ? ' sizes="' + esc(sizes) + '"' : "") + ' type="image/webp">' : "") +
      '<img src="' + esc(item.src) + '"' + (resp ? ' srcset="' + esc(srcset(item, false)) + '" sizes="' + esc(sizes) + '"' : "") +
      ' alt="' + esc(item.alt || "") + '"' + load + phAttr + fv + "></picture>";
  }
  /* The one shared arch: figure > 1px steel frame > clipping mask > media.
     Height always comes from --ratio (width / height), so the curve never distorts. */
  function arch(item, cls, opts) {
    opts = opts || {};
    var style = "--ratio:" + (opts.ratio || 0.6) + ";" + (opts.w ? "--w:" + opts.w + ";" : "") + (opts.style || "");
    return '<figure class="arch ' + (cls || "") + '" style="' + esc(style) + '"><div class="arch__frame"><div class="arch__media">' +
      (opts.inner != null ? opts.inner : media(item, opts)) +
      (opts.noSheen ? "" : '<span class="sheen" aria-hidden="true"></span><span class="glint" aria-hidden="true"></span>') +
      (opts.extra || "") + "</div></div></figure>";
  }
  // Swap broken media for its placeholder — never fail
  function guardMedia(scope) {
    $$("img[data-ph]", scope).forEach(function (img) {
      var swap = function () {
        var host = img.closest("picture") || img;
        host.outerHTML = ph(img.getAttribute("data-ph"));
      };
      if (img.complete && img.naturalWidth === 0 && img.getAttribute("loading") !== "lazy") swap(); else img.addEventListener("error", swap, { once: true });
    });
    $$("video[data-ph]", scope).forEach(function (v) {
      var src = $("source", v);
      var swap = function () { if (v.parentNode) v.outerHTML = ph(v.getAttribute("data-ph")); };
      if (src) src.addEventListener("error", swap, { once: true });
      v.addEventListener("error", swap, { once: true });
    });
  }
  // Deterministic "random" so the frizz looks the same on every load
  function rand(i, salt) { var x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; }

  /* ---------- render ---------- */
  function renderNav() {
    var items = C.nav.map(function (n) { return '<li><a href="' + n.href + '">' + esc(n.label) + "</a></li>"; }).join("");
    $("#nav-list").innerHTML = items;
    $("#menu-list").innerHTML = items;
    var book = wa(C.booking.fallback);
    $("#hdr-cta").href = book;
    $("#fab").href = book;
    $("#year").textContent = new Date().getFullYear();
  }

  function renderHero() {
    var h = C.hero, m = h.mirrors;
    // Left to right: side (56vh) · center (72vh) · side (50vh); rise with a 120ms stagger, then one sheen sweeps across
    var side = "(max-width: 959px) 26vw, 180px", center = "(max-width: 959px) 54vw, 330px";
    var cols = [
      { item: m[0], cls: "s s1", ratio: 0.4, speed: 1.06, d: 0, sd: 1050, sizes: side },
      { item: m[1], cls: "c", ratio: 0.46, speed: 0.92, d: 120, sd: 1300, sizes: center },
      { item: m[2], cls: "s s2", ratio: 0.42, speed: 1.12, d: 240, sd: 1550, sizes: side }
    ];
    $("#hero").innerHTML =
      // Order: one short headline on top · the mirror wall · then the rest of the text
      '<div class="wrap"><div class="hero-grid">' +
        '<h1 class="h1 hero-title rv" id="hero-title">' + esc(h.h1) + "</h1>" +
        '<div class="mw">' + cols.map(function (c) {
          return '<div class="mw-col ' + c.cls + '" data-speed="' + c.speed + '">' +
            arch(c.item, "mw-arch", { eager: true, hero: true, sizes: c.sizes, ratio: c.ratio, style: "--d:" + c.d + "ms;--sd:" + c.sd + "ms;" }) + "</div>";
        }).join("") + "</div>" +
        '<div class="hero-text">' +
          '<p class="caps masthead rv">' + esc(h.masthead) + "</p>" +
          '<p class="kicker rv d1">' + esc(h.kicker) + "</p>" +
          '<p class="hero-sub rv d1">' + esc(h.h1b) + "</p>" +
          '<ul class="cover-lines rv d2">' + h.coverLines.map(function (l) {
            return '<li><span class="caps">' + esc(l.label) + "</span><p>" + esc(l.text) + "</p></li>";
          }).join("") + "</ul>" +
          '<div class="btns rv d3">' + waBtn(h.primary) +
            '<a class="btn btn-secondary" href="' + h.secondary.href + '">' + esc(h.secondary.label) + "</a></div>" +
        "</div>" +
      "</div></div>";
  }

  function renderExtensions() {
    var e = C.extensions;
    var after = e.after && e.after.src ? '<div class="after">' + media(e.after) + "</div>" : "";
    var end = e.endLine.split("—");
    $("#extensions").innerHTML =
      '<div class="ext-pin"><div class="ext-sticky"><div class="wrap"><div class="ext-grid">' +
        arch(e.media, "ext-arch arch--rounded", { ratio: 0.75, extra: after }) +
        '<div class="ext-text">' +
          '<div class="ext-head"><span class="caps label">' + esc(e.label) + "</span>" +
          '<h2 class="h2" id="ext-title">' + esc(e.h2) + "</h2></div>" +
          '<div class="meter" aria-hidden="true"><span class="meter-line"><i></i></span>' +
            '<span class="meter-num"><span class="n">0</span><small>g</small></span>' +
            '<span class="caps meter-cap">' + esc(e.meterLabel) + "</span></div>" +
          '<ol class="steps">' + e.steps.map(function (s, i) {
            return '<li class="step" data-at="' + s.at + '"><span class="caps">' + pad2(i + 1) +
              "</span><b>" + esc(s.title) + "</b><p>" + esc(s.text) + "</p></li>";
          }).join("") + "</ol>" +
        "</div>" +
      "</div></div></div></div>" +
      '<div class="ext-end wrap">' +
        '<p class="rv">' + esc(end[0]) + "— <span>" + esc(end[1] || "") + "</span></p>" +
        '<div class="rv d1">' + waBtn(e.cta) + "</div>" +
        '<div class="rv d2">' + moreBtn(e.more.id) + "</div>" +
      "</div>";
  }

  /* Frizzy → sleek: two stacked layers of the same word.
     The frizzy layer is pre-blurred + displaced and never changes; the sleek layer is sharp.
     They crossfade with opacity, and the sleek letters settle from the frizzy offsets with transform only. */
  function frizzWord(text, salt) {
    var letters = Array.from(text), n = letters.filter(function (c) { return c !== " "; }).length, i = 0;
    var chars = letters.map(function (ch) {
      if (ch === " ") return " ";
      // RTL: the first letter sits on the right, so the spread pushes it right (+x)
      var x = ((n - 1) / 2 - i) * 0.07;
      i++;
      return '<span class="ch" style="--x:' + x.toFixed(3) + "em;--r:" + (rand(i, salt) * 6).toFixed(2) + "deg;--y:" + (rand(i, salt + 3) * 6).toFixed(2) + 'px">' + esc(ch) + "</span>";
    }).join("");
    return '<span class="fz" aria-label="' + esc(text) + '" role="img">' +
      '<span class="fz-frizz" aria-hidden="true">' + chars + "</span>" +
      '<span class="fz-sleek" aria-hidden="true">' + chars + "</span>" +
      '<span class="fz-gloss" aria-hidden="true">' + esc(text) + "</span></span>";
  }

  function renderStraightening() {
    var s = C.straightening;
    var facts = s.facts.slice();
    if (s.mohApproved === true) facts.push(s.mohLabel); // verify with the client
    // The sheet keeps its own copy of the fixed plaster (clipped to the sheet's first screen), so it covers Extensions seamlessly
    $("#straightening").innerHTML =
      '<div class="str-bg" aria-hidden="true"><i></i></div>' +
      '<div class="str-pin"><div class="str-stage"><div class="wrap str-in">' +
        '<div class="center"><span class="caps label">' + esc(s.label) + "</span>" +
        '<h2 class="visually-hidden" id="str-title">' + esc(s.h2) + "</h2></div>" +
        '<div class="str-band">' +
          '<p class="str-word r">' + frizzWord(s.right, 1) + "</p>" +
          arch(s.media, "str-arch arch--rounded", { ratio: 0.72 }) +
          '<p class="str-word l">' + frizzWord(s.left, 2) + "</p>" +
        "</div>" +
      "</div></div></div>" +
      '<div class="wrap str-after">' +
        '<ul class="facts rv" style="--n:' + facts.length + '">' + facts.map(function (f) {
          return "<li" + (/^[A-Za-z]/.test(f) ? ' class="en"' : "") + ">" + esc(f) + "</li>";
        }).join("") + "</ul>" +
        '<div class="str-cta rv">' + waBtn(s.cta) + moreBtn(s.more.id) + "</div>" +
      "</div>";
  }

  // Swatch book (as in v1): slim strips; hovering or clicking one widens it and shows its arch
  function renderShades() {
    var s = C.shades;
    $("#shades").innerHTML =
      '<div class="wrap">' +
        '<div class="shd-head center"><span class="caps label rv">' + esc(s.label) + "</span>" +
          '<h2 class="h2-en rv d1" id="shd-title">' + esc(s.h2) + "</h2>" +
          '<p class="sub rv d2">' + esc(s.sub) + "</p></div>" +
        '<div class="book rv">' + s.items.map(function (it, i) {
          return '<div class="strip' + (i === 0 ? " open" : "") + '" style="--from:' + it.from + ";--to:" + it.to + '">' +
            '<div class="strip-body" id="shade-' + i + '">' + arch(it.media, "strip-arch", { ratio: 0.62, sizes: "(max-width: 959px) 60vw, 360px" }) +
              '<p class="strip-line">' + val(it.line) + "</p></div>" +
            '<button class="strip-btn" type="button" aria-expanded="' + (i === 0) + '" aria-controls="shade-' + i + '">' +
              (it.tag ? '<span class="caps strip-tag">' + esc(it.tag) + "</span>" : "") +
              '<span class="strip-name">' + esc(it.name) + "</span></button>" +
          "</div>";
        }).join("") + "</div>" +
        '<div class="shd-cta rv">' + waBtn(s.cta) + moreBtn(s.more.id) + "</div>" +
      "</div>";
  }

  /* Quiz: every question and every possible result live in the DOM; steps only toggle classes */
  function renderQuiz() {
    var q = C.quiz, n = q.questions.length;
    var steps = q.questions.map(function (cur, s) {
      return '<div class="q-step ' + (s === 0 ? "is-current" : "is-after") + '" data-step="' + s + '"' + (s === 0 ? "" : " inert") + ">" +
        '<span class="caps q-count">' + pad2(s + 1) + " / " + pad2(n) + "</span>" +
        '<h3 class="q-title" tabindex="-1">' + esc(cur.q) + "</h3>" +
        '<div class="q-opts" role="group" aria-label="' + esc(cur.q) + '">' + cur.a.map(function (a, i) {
          return '<button class="q-opt" type="button" data-i="' + i + '" aria-pressed="false">' + esc(a.t) + "</button>";
        }).join("") + "</div>" +
        (s > 0 ? '<button class="q-back" type="button">→ חזרה</button>' : "") +
      "</div>";
    }).join("");
    var results = Object.keys(q.results).map(function (k) {
      var r = q.results[k];
      var why = esc(r.why).replace("{grams}", '<span class="q-grams"></span>');
      return '<div class="q-res" data-r="' + k + '">' +
        arch(r.media, "q-res-arch", { ratio: 0.62, sizes: "(max-width: 959px) 44vw, 200px" }) +
        "<div>" +
          '<span class="caps q-count">YOUR RESULT</span>' +
          '<h3 class="q-title" tabindex="-1"><span class="en">' + esc(r.en) + '</span><span class="q-res-he">' + esc(r.he) + "</span></h3>" +
          '<p class="q-res-why">' + why + "</p>" +
          '<div class="q-res-act">' +
            '<a class="btn btn-primary q-send" href="#" target="_blank" rel="noopener">' + esc(q.send) + "</a>" +
            '<button class="q-back q-restart" type="button">' + esc(q.restart) + "</button>" +
          "</div>" +
        "</div>" +
      "</div>";
    }).join("");
    $("#quiz").innerHTML =
      '<div class="wrap">' +
        '<div class="quiz-head center"><span class="caps label rv">' + esc(q.label) + "</span>" +
          '<h2 class="h2 rv d1" id="quiz-title">' + esc(q.h2) + "</h2>" +
          '<p class="lede rv d2">' + esc(q.sub) + "</p></div>" +
        '<div class="q-card paper rv">' +
          '<div class="q-prog" aria-hidden="true">' + q.questions.map(function () { return "<i></i>"; }).join("") + "</div>" +
          '<div class="q-body" aria-live="polite">' + steps +
            '<div class="q-step q-step-res is-after" data-step="' + n + '" inert>' + results + "</div>" +
          "</div>" +
        "</div>" +
      "</div>";
  }

  function renderAtelier() {
    var a = C.atelier, c = C.contact;
    var rooms = a.rooms.map(function (r, i) {
      var inner = r.video
        ? '<video class="room-vid" muted playsinline preload="none"' + focusVars(r.media || {}) + ' aria-label="' + esc(r.he) + '"><source src="' + esc(r.video) + '" type="video/mp4"></video>'
        : media(r.media, { sizes: "100vw" });
      return '<div class="room" data-i="' + i + '">' + inner + "</div>";
    }).join("") + '<span class="room-scrim" aria-hidden="true"></span>';
    // One arch in the centre grows into the full screen: you walk in through the doorway
    $("#atelier").innerHTML =
      '<div class="atl-pin" style="--n:' + a.rooms.length + '"><div class="atl-stage">' +
        '<div class="atl-head center"><span class="caps label">' + esc(a.label) + "</span>" +
          '<h2 class="h2" id="atl-title">' + esc(a.h2) + "</h2></div>" +
        arch(null, "atl-arch", { ratio: 0.62, inner: rooms, noSheen: true }) +
        '<div class="atl-idx">' +
          '<span class="caps atl-now" aria-live="polite"></span>' +
          '<ol class="rooms">' + a.rooms.map(function (r, i) {
            return '<li' + (i === 0 ? ' class="on"' : "") + '><button type="button" data-i="' + i + '"' + (i === 0 ? ' aria-current="step"' : "") +
              ' aria-label="' + esc(r.n + " — " + r.he) + '"><span class="caps">' + esc(r.n) + '</span><span class="he">' + esc(r.he) + "</span></button></li>";
          }).join("") + "</ol>" +
        "</div>" +
      "</div></div>" +
      '<div class="wrap atl-end"><p class="atl-addr">' + esc(a.address) + '<a href="' + c.waze + '" target="_blank" rel="noopener">ניווט ב-Waze</a></p></div>';
  }

  /* The Results Wall: three rows of result tiles (images only) + one testimonial card on top */
  function renderResults() {
    var R = C.results, latin = /^[\s"“'A-Za-z]/;
    var tile = function (t) {
      var inner = t.src && !/\.mp4$/i.test(t.src)
        ? media(t, { sizes: "(max-width: 900px) 14vh, 18vh" })
        : ph(t.ph || "צריך להוסיף: תמונת תוצאה", t.tone ? "--tone:" + t.tone : "");
      return '<figure class="rw-tile' + (t.arch ? " is-arch" : "") + '"><div class="rw-media">' + inner + "</div></figure>";
    };
    // Row 1 ← · row 2 → · row 3 ←, speeds 1.0 / 0.8 / 1.15
    var spec = [{ dir: -1, speed: 1 }, { dir: 1, speed: 0.8 }, { dir: -1, speed: 1.15 }];
    var rows = R.rows.map(function (row, i) {
      var set = row.map(tile).join("");
      var sp = spec[i % spec.length];
      return '<div class="rw-row" data-dir="' + sp.dir + '" data-speed="' + sp.speed + '"><div class="rw-track">' +
        '<div class="rw-set">' + set + '</div><div class="rw-set" aria-hidden="true">' + set + "</div>" +
      "</div></div>";
    }).join("");
    $("#results").innerHTML =
      '<h2 class="visually-hidden" id="rw-title">' + esc(R.h2) + "</h2>" +
      '<div class="rw-rows">' + rows + "</div>" +
      '<div class="rw-card paper">' +
        '<span class="caps label">' + esc(R.label) + "</span>" +
        '<div class="q-stage" aria-live="polite">' + C.words.map(function (w, i) {
          var body = w.quote
            ? "<blockquote" + (latin.test(w.quote) ? ' class="en"' : "") + ">" + esc(w.quote) + "</blockquote><figcaption>" + esc(w.name || "") + "</figcaption>"
            : "<blockquote>" + esc(w.ph) + "</blockquote><figcaption>" + val(null) + "</figcaption>";
          return '<figure class="quote' + (w.quote ? "" : " is-ph") + (i === 0 ? " on" : "") + '"' + (i === 0 ? "" : ' aria-hidden="true"') + ">" + body + "</figure>";
        }).join("") + "</div>" +
        (C.words.length > 1 ? '<div class="q-dots">' + C.words.map(function (w, i) {
          return '<button type="button" aria-label="המלצה ' + (i + 1) + '"' + (i === 0 ? ' aria-current="true"' : "") + "></button>";
        }).join("") + "</div>" : "") +
        '<a class="more-link rw-more" href="' + esc(R.more.url) + '" target="_blank" rel="noopener"><span>' + esc(R.more.label) + '</span><i aria-hidden="true">↗</i></a>' +
      "</div>";
  }

  function renderLetter() {
    var l = C.letter;
    var text = esc(l.text).replace("{years}", val(l.years));
    $("#letter").innerHTML =
      '<span class="ltr-grain" aria-hidden="true"></span>' +
      '<div class="wrap"><div class="ltr-grid">' +
        '<div class="oval rv"><div class="oval-in">' + media(l.portrait, { sizes: "260px" }) + "</div></div>" +
        '<div class="ltr-body">' +
          '<span class="caps label rv">' + esc(l.label) + "</span>" +
          '<h2 class="visually-hidden" id="ltr-title">מכתב משראל</h2>' +
          '<p class="rv d1">' + text + "</p>" +
          '<div class="sign rv d2"><span class="en">' + esc(l.signature) + '</span>' +
            '<span class="emboss"><span class="mask mask-mono"></span></span></div>' +
          '<p class="caps creds rv d3"><span>WORKING WITH</span><span>' + esc(l.credentials) + "</span></p>" +
        "</div>" +
      "</div></div>";
  }

  function renderBooking() {
    var b = C.booking, c = C.contact;
    $("#booking").innerHTML =
      '<div class="wrap"><div class="bkg-card paper">' +
        "<div>" +
          '<span class="caps label rv">' + esc(b.label) + "</span>" +
          '<h2 class="h2 rv d1" id="bkg-title">' + esc(b.h2) + "</h2>" +
          '<fieldset class="chips rv d2"><legend class="caps">CHOOSE A SERVICE</legend>' + b.services.map(function (s, i) {
            return '<label class="chip"><input type="radio" name="service" value="' + esc(s) + '"' + (i === 0 ? " checked" : "") +
              "><span>" + esc(s) + "</span></label>";
          }).join("") + "</fieldset>" +
          '<a class="btn btn-primary rv d3" id="bkg-send" href="#" target="_blank" rel="noopener">שליחה בוואטסאפ</a>' +
        "</div>" +
        '<ul class="details rv d2">' +
          '<li><span class="caps">ADDRESS</span><span>' + esc(c.address) + "</span></li>" +
          '<li><span class="caps">PHONE</span><a href="tel:' + c.phoneIntl + '" dir="ltr">' + esc(c.phone) + "</a></li>" +
          '<li><span class="caps">HOURS</span><span>שעות פתיחה: ' + val(c.hours) + "</span></li>" +
          '<li><span class="caps">INSTAGRAM</span><a href="' + c.instagram.url + '" target="_blank" rel="noopener" dir="ltr">' + esc(c.instagram.handle) + "</a></li>" +
          '<li><span class="caps">FIND US</span><span class="nav-links"><a href="' + c.waze + '" target="_blank" rel="noopener">ניווט ב-Waze</a>' +
            '<a href="' + c.maps + '" target="_blank" rel="noopener">Google Maps</a></span></li>' +
        "</ul>" +
      "</div></div>";

    var send = $("#bkg-send");
    var update = function () {
      var sel = $('input[name="service"]:checked', $("#booking"));
      send.href = wa(sel ? b.template.replace("{service}", sel.value) : b.fallback);
    };
    $$('input[name="service"]', $("#booking")).forEach(function (r) { r.addEventListener("change", update); });
    update();
  }

  /* ---------- behaviour ---------- */
  function initReveal() {
    var els = $$(".rv");
    if (!("IntersectionObserver" in window) || reduce) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* Every press answers on pointerdown: .is-pressed lands before the click does */
  function initPress() {
    var SEL = ".btn, .q-opt, .q-back, .chip, .more-link, .hdr-nav a, .hdr-cta, .hdr-menu-btn, .menu a, .menu-close, .q-dots button, .rooms button, .fab";
    var cur = null;
    var release = function () { if (cur) { cur.classList.remove("is-pressed"); cur = null; } };
    doc.addEventListener("pointerdown", function (e) {
      var el = e.target.closest && e.target.closest(SEL);
      if (!el) return;
      release();
      cur = el;
      el.classList.add("is-pressed");
    }, { passive: true });
    ["pointerup", "pointercancel", "dragstart"].forEach(function (t) { doc.addEventListener(t, release, { passive: true }); });
    window.addEventListener("blur", release);
  }

  /* Videos: play only while visible, never more than two at once */
  var videos = [], videoIO = null;
  function videoEligible(v) {
    if (!v.isConnected || !v._vis) return false;
    if (v.closest(".ext.is-covered")) return false;
    var ext = v.closest(".ext");
    if (ext && v.closest(".after") && !ext.classList.contains("done")) return false;
    if (v.closest(".strip:not(.open)")) return false;
    if (v.closest(".q-step:not(.is-current)") || v.closest(".q-res:not(.is-on)")) return false;
    return true;
  }
  function refreshVideos() {
    var on = videos.filter(videoEligible).sort(function (a, b) { return (b._ratio || 0) - (a._ratio || 0); }).slice(0, 2);
    videos.forEach(function (v) {
      if (on.indexOf(v) >= 0) {
        if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      } else if (!v.paused) v.pause();
    });
  }
  var preloadIO = null;
  function watchVideos(scope) {
    if (!("IntersectionObserver" in window)) return;
    // Decode the first frame before the video reaches the screen (markup keeps preload="none")
    if (!preloadIO) preloadIO = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        if (en.target.preload !== "auto") en.target.preload = "auto";
        preloadIO.unobserve(en.target);
      });
    }, { rootMargin: "150% 0px" });
    if (!videoIO) videoIO = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { en.target._vis = en.isIntersecting && en.intersectionRatio >= 0.15; en.target._ratio = en.intersectionRatio; });
      refreshVideos();
    }, { threshold: [0, 0.15, 0.4, 0.7, 1] });
    $$("video.vid", scope).forEach(function (v) {
      if (videos.indexOf(v) >= 0) return;
      videos.push(v);
      videoIO.observe(v);
      preloadIO.observe(v);
    });
  }

  /* Visibility flags: effects outside the viewport are skipped; will-change only while a section is live */
  var liveIO = null;
  function watchLive(el, onChange) {
    var state = { on: false };
    if (!("IntersectionObserver" in window)) { state.on = true; return state; }
    if (!liveIO) liveIO = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        var s = en.target._live;
        s.on = en.isIntersecting;
        en.target.classList.toggle("is-live", s.on && !reduce);
        if (s.cb) s.cb(s.on);
      });
      requestFrame();
    }, { rootMargin: "25% 0px 25% 0px" });
    state.cb = onChange;
    el._live = state;
    liveIO.observe(el);
    return state;
  }

  // Mirror sheen: one sweep on enter + soft cursor follow on desktop (off on mobile)
  function initSheen() {
    // Hero reveal wipes .arch__media with clip-path; drop it once the wipe ends (the shape never relies on clip-path)
    $$(".mw-arch .arch__media").forEach(function (m) {
      m.addEventListener("transitionend", function (e) { if (e.propertyName === "clip-path") m.classList.add("clip-done"); });
    });
    if (reduce) return;
    var arches = $$(".arch:not(.mw-arch):not(.atl-arch)");
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("swept"); io.unobserve(en.target); } });
    }, { threshold: 0.35 });
    arches.forEach(function (a) { io.observe(a); });
    if (!finePointer) return;
    $$(".arch:not(.atl-arch)").forEach(function (a) {
      var g = $(".glint", a);
      if (!g) return;
      var target = -140, cur = -140, raf = 0, rect = null;
      var tick = function () {
        cur += (target - cur) * 0.08;
        g.style.transform = "translate3d(" + cur.toFixed(2) + "%,0,0) skewX(-12deg)";
        raf = Math.abs(target - cur) > 0.3 ? requestAnimationFrame(tick) : 0;
      };
      a.addEventListener("pointerenter", function () {
        if (mobileMQ.matches) return;
        rect = a.getBoundingClientRect(); // measured once per hover, not per move
        a.classList.add("hover");
      });
      a.addEventListener("pointerleave", function () { a.classList.remove("hover"); rect = null; });
      a.addEventListener("pointermove", function (e) {
        if (!rect) return;
        target = -60 + ((e.clientX - rect.left) / rect.width) * 320;
        if (!raf) raf = requestAnimationFrame(tick);
      }, { passive: true });
    });
  }

  function initHeader() {
    var hdr = $(".site-header"), last = window.scrollY, solid = null, hidden = null;
    hdr.addEventListener("focusin", function () { hdr.classList.remove("hidden"); hidden = false; });

    var btn = $(".hdr-menu-btn"), menu = $("#menu"), close = $(".menu-close");
    var open = function () {
      menu.hidden = false; btn.setAttribute("aria-expanded", "true");
      root.style.overflow = "hidden";
      requestAnimationFrame(function () { menu.classList.add("open"); });
      close.focus();
    };
    var shut = function (toTarget) {
      menu.classList.remove("open"); btn.setAttribute("aria-expanded", "false");
      root.style.overflow = "";
      setTimeout(function () { menu.hidden = true; }, reduce ? 0 : 500);
      if (!toTarget) btn.focus();
    };
    btn.addEventListener("click", open);
    close.addEventListener("click", function () { shut(); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { shut(true); }); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) shut(); });

    return function (y) {
      var s = y > 40;
      if (s !== solid) { solid = s; hdr.classList.toggle("solid", s); }
      var h = hidden;
      if (y > last && y > 200) h = true;
      else if (y < last - 4) h = false;
      if (h !== hidden) { hidden = h; hdr.classList.toggle("hidden", h); }
      last = y;
    };
  }

  /* Morph an arch's media between the full stage (e = 0) and its own arch (e = 1).
     "scale": the media's layout box is the arch; it is scaled (uniformly) to cover the stage, then settles to its natural box.
     "clip":  the media's layout box is the whole stage; only the arched window grows or shrinks.
     clip-path is animation-only here — in "scale" mode it is removed as soon as the media sits in its arch.
     g = cached geometry from archGeo() (measured on load / resize only). */
  function archGeo(stage, frame) {
    var s = stage.getBoundingClientRect(), f = frame.getBoundingClientRect();
    var I = (parseFloat(getComputedStyle(frame).borderTopWidth) || 1) + 8; // steel border + 8px padding
    return { sw: s.width, sh: s.height, B: { x: f.left - s.left + I, y: f.top - s.top + I, w: f.width - I * 2, h: f.height - I * 2 } };
  }
  // endRadius: the media's corner radius at rest (default: a semicircle top, i.e. an arch)
  function morph(m, g, e, mode, endRadius) {
    var B = g.B, sw = g.sw, sh = g.sh;
    if (mode !== "clip" && e >= 0.999) {
      // At rest: write the final shape once and keep .morph on (toggling it rebuilds the video's layer -> blank frame)
      if (m._rest) return;
      m._rest = true; e = 1;
    } else m._rest = false;
    var R = { x: B.x * e, y: B.y * e, w: sw + (B.w - sw) * e, h: sh + (B.h - sh) * e };
    var rounded = endRadius != null;
    var rad = (rounded ? endRadius : B.w / 2) * e, bot = rounded ? rad : 2;
    if (!m.classList.contains("morph")) m.classList.add("morph");
    if (mode === "clip") {
      m.style.clipPath = "inset(" + R.y.toFixed(2) + "px " + (sw - R.x - R.w).toFixed(2) + "px " + (sh - R.y - R.h).toFixed(2) + "px " +
        R.x.toFixed(2) + "px round " + rad.toFixed(2) + "px " + rad.toFixed(2) + "px 2px 2px)";
      return;
    }
    var k = Math.max(R.w / B.w, R.h / B.h);
    var dx = R.x + R.w / 2 - (B.x + B.w / 2), dy = R.y + R.h / 2 - (B.y + B.h / 2);
    var iw = Math.max(0, (B.w - R.w / k) / 2), ih = Math.max(0, (B.h - R.h / k) / 2), r = rad / k;
    m.style.transform = "translate3d(" + dx.toFixed(2) + "px," + dy.toFixed(2) + "px,0) scale(" + k.toFixed(4) + ")";
    m.style.clipPath = "inset(" + ih.toFixed(2) + "px " + iw.toFixed(2) + "px round " + r.toFixed(2) + "px " + r.toFixed(2) + "px " + (bot / k).toFixed(2) + "px " + (bot / k).toFixed(2) + "px)";
  }

  /* Hero: parallax layers + cursor tilt (desktop only; side-arch parallax off on mobile) */
  function initHero() {
    var hero = $("#hero"), mw = $(".mw", hero);
    var live = watchLive(hero);
    var cols = $$(".mw-col", hero).map(function (el) {
      return { el: el, side: el.classList.contains("s"), k: 1 - parseFloat(el.dataset.speed), last: null };
    });
    if (!reduce && finePointer) {
      var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
      var tick = function () {
        cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
        mw.style.transform = "perspective(1400px) rotateX(" + cy.toFixed(3) + "deg) rotateY(" + cx.toFixed(3) + "deg)";
        raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(tick) : 0;
      };
      hero.addEventListener("pointermove", function (e) {
        if (!desktopMQ.matches) return;
        tx = ((e.clientX / window.innerWidth) - 0.5) * 4;   // max ±2°
        ty = -((e.clientY / window.innerHeight) - 0.5) * 4;
        if (!raf) raf = requestAnimationFrame(tick);
      }, { passive: true });
      hero.addEventListener("pointerleave", function () { tx = ty = 0; if (!raf) raf = requestAnimationFrame(tick); });
    }
    return function (y) {
      if (reduce || !live.on || y > VH * 1.6) return;
      var mobile = mobileMQ.matches;
      cols.forEach(function (c) {
        var off = mobile && c.side ? 0 : Math.round(y * c.k * 10) / 10;
        if (off === c.last) return;
        c.last = off;
        c.el.style.transform = off ? "translate3d(0," + off + "px,0)" : "";
      });
    };
  }

  function initExtensions(geo) {
    var sec = $("#extensions"), pin = $(".ext-pin", sec), e = C.extensions;
    var num = $(".meter-num .n", sec), line = $(".meter-line i", sec), steps = $$(".step", sec);
    var live = watchLive(sec), lastG = -1;
    return function (y) {
      if (!live.on) return;
      var span = geo.extPinH - VH;
      var p = span > 0 ? clamp((y - geo.extPinTop) / span) : (y > geo.extPinTop ? 1 : 0);
      var g = Math.round(Math.min(1, p / 0.9) * e.max); // reach 120g a little before the end
      if (g === lastG) return;
      lastG = g;
      num.textContent = g;
      line.style.transform = "scaleY(" + (g / e.max).toFixed(3) + ")";
      var cur = null;
      steps.forEach(function (s) {
        var on = g >= +s.dataset.at;
        s.classList.toggle("on", on);
        s.classList.remove("cur");
        if (on) cur = s;
      });
      if (cur) cur.classList.add("cur");
      var done = g >= e.max;
      if (done !== sec.classList.contains("done")) { sec.classList.toggle("done", done); refreshVideos(); }
    };
  }

  /* Straightening: the video starts full screen and shrinks into its arch (~120vh), then the words go frizzy → sleek */
  function initStraightening() {
    var sec = $("#straightening"), pin = $(".str-pin", sec), stage = $(".str-stage", sec);
    var frame = $(".str-arch .arch__frame", sec), m = $(".str-arch .arch__media", sec);
    var words = $$(".fz", sec).map(function (w) { return { el: w, frizz: $(".fz-frizz", w), sleek: $(".fz-sleek", w) }; });
    var last = -1, g = null, top = 0, h = 0, lastOl = "";
    var set = function (p) {
      if (Math.abs(p - last) < 0.002) return;
      last = p;
      var f = 1 - smooth(p);
      words.forEach(function (w) {
        w.frizz.style.opacity = f.toFixed(3);
        w.sleek.style.opacity = (1 - f).toFixed(3);
        w.sleek.style.setProperty("--f", f.toFixed(3));
        if (p >= 1) w.el.classList.add("sleek"); // the word gloss plays once only
      });
    };
    if (reduce) { set(1); return { update: function () {}, measure: function () {} }; }
    var live = watchLive(sec), lastWo = "";
    m.classList.add("morph"); // stays on for good
    set(0);
    return {
      measure: function () { top = docTop(pin); h = pin.offsetHeight; g = archGeo(stage, frame); m._rest = false; },
      update: function (y) {
        if (!live.on || !g) return;
        var rt = top - y;
        if (rt > VH || rt + h < 0) return;
        var d = Math.max(0, -rt);
        var e = smooth(clamp(d / (1.2 * VH)));
        morph(m, g, e, "scale", 21);
        var ol = clamp((e - 0.85) / 0.15).toFixed(3); // steel outline fades in at the end
        if (ol !== lastOl) { lastOl = ol; frame.style.setProperty("--ol", ol); }
        var wo = clamp((e - 0.8) / 0.2).toFixed(3); // side words stay hidden while the video is full screen
        if (wo !== lastWo) { lastWo = wo; stage.style.setProperty("--wo", wo); }
        set(clamp((d - VH) / (0.55 * VH)));
      }
    };
  }

  /* Shades: a click anywhere on a strip opens it; desktop mouse hover opens it after a short intent delay */
  function initShades() {
    var book = $(".book"), strips = $$(".strip");
    if (!book) return;
    var current = $(".strip.open", book), moving = false, moveToken = 0, hoverTimer = 0, hoverTarget = null;
    // Run fn once the strip's flex transition ends (900ms fallback)
    var afterFlex = function (s, props, fn) {
      var done = false, t = 0;
      var onEnd = function (e) { if (e.target === s && props.indexOf(e.propertyName) >= 0) finish(); };
      var finish = function () { if (done) return; done = true; clearTimeout(t); s.removeEventListener("transitionend", onEnd); fn(); };
      s.addEventListener("transitionend", onEnd);
      t = setTimeout(finish, reduce ? 0 : 900);
    };
    var openStrip = function (s) {
      if (s === current) return;
      current = s;
      strips.forEach(function (o) {
        var on = o === s;
        o.classList.toggle("open", on);
        $(".strip-btn", o).setAttribute("aria-expanded", String(on));
      });
      refreshVideos();
      moving = true;
      var token = ++moveToken;
      afterFlex(s, ["flex-grow", "flex-basis"], function () { if (token === moveToken) moving = false; });
    };
    var fullyVisible = function (s) {
      var b = book.getBoundingClientRect(), r = s.getBoundingClientRect();
      return r.left >= b.left - 1 && r.right <= b.right + 1;
    };
    strips.forEach(function (s) {
      s.addEventListener("click", function (e) {
        var hit = e.target.closest("a, button");
        if (hit && hit.closest(".strip-body")) return; // links/buttons inside an open strip keep working
        if (s === current) return;
        clearTimeout(hoverTimer); hoverTarget = null;
        openStrip(s);
        if (!desktopMQ.matches) afterFlex(s, ["flex-basis"], function () {
          if (current === s && !fullyVisible(s)) s.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest", inline: "center" });
        });
      });
    });
    // Hover intent (desktop mouse only): open after 140ms on the same strip; ignored while a strip is still widening
    book.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || !desktopMQ.matches || moving) return;
      var s = e.target.closest(".strip");
      if (!s || s === current) { clearTimeout(hoverTimer); hoverTarget = null; return; }
      if (s === hoverTarget) return;
      hoverTarget = s;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(function () { hoverTarget = null; if (!moving) openStrip(s); }, 140);
    });
    book.addEventListener("pointerleave", function () { clearTimeout(hoverTimer); hoverTarget = null; });
  }

  /* Quiz: three questions, one at a time — instant feedback, 180ms to the next step, classes only */
  function initQuiz() {
    var q = C.quiz, sec = $("#quiz"), n = q.questions.length;
    var stepEls = $$(".q-step", sec), resEls = $$(".q-res", sec), segs = $$(".q-prog i", sec);
    var answers = [], step = 0, busy = false;

    var resultKey = function () {
      var score = { ext: 0, str: 0, shd: 0, consult: 0 };
      answers.forEach(function (ai, qi) {
        var s = q.questions[qi].a[ai].s;
        Object.keys(s).forEach(function (k) { score[k] += s[k]; });
      });
      var best = Object.keys(q.questions[0].a[answers[0]].s)[0];
      Object.keys(score).forEach(function (k) { if (score[k] > score[best]) best = k; });
      if (best === "shd" && q.questions[2].a[answers[2]].sand) best = "shdSand";
      return best;
    };
    var showResult = function () {
      var key = resultKey(), r = q.results[key];
      var a2 = q.questions[1].a[answers[1]];
      resEls.forEach(function (el) { el.classList.toggle("is-on", el.dataset.r === key); });
      var el = $('.q-res[data-r="' + key + '"]', sec);
      var grams = $(".q-grams", el);
      if (grams) grams.textContent = a2.thin ? r.gramsThin : r.gramsVolume;
      var msg = q.template
        .replace("{a1}", q.questions[0].a[answers[0]].t)
        .replace("{a2}", a2.t)
        .replace("{a3}", q.questions[2].a[answers[2]].t)
        .replace("{result}", r.en + " — " + r.he);
      $(".q-send", el).href = wa(msg);
    };
    var go = function (k, focus) {
      step = k;
      if (k === n) showResult();
      stepEls.forEach(function (el, i) {
        el.classList.toggle("is-current", i === k);
        el.classList.toggle("is-before", i < k);
        el.classList.toggle("is-after", i > k);
        if (i === k) el.removeAttribute("inert"); else el.setAttribute("inert", "");
      });
      segs.forEach(function (s, i) { s.classList.toggle("on", i < k); });
      if (focus) {
        var t = k === n ? $(".q-res.is-on .q-title", sec) : $(".q-title", stepEls[k]);
        if (t) t.focus({ preventScroll: true });
      }
      refreshVideos();
    };
    var mark = function (group, b) {
      $$(".q-opt", group).forEach(function (o) {
        var on = o === b;
        o.classList.toggle("is-selected", on);
        o.setAttribute("aria-pressed", String(on));
      });
    };

    $$(".q-opt", sec).forEach(function (b) {
      b.addEventListener("click", function () {
        if (busy) return;
        var s = +b.closest(".q-step").dataset.step;
        answers[s] = +b.dataset.i;
        answers.length = s + 1;
        mark(b.parentNode, b);
        busy = true;
        setTimeout(function () { busy = false; go(s + 1, true); }, reduce ? 0 : 180);
      });
    });
    $$(".q-back:not(.q-restart)", sec).forEach(function (b) {
      b.addEventListener("click", function () { if (!busy) go(Math.max(0, step - 1), true); });
    });
    $$(".q-restart", sec).forEach(function (b) {
      b.addEventListener("click", function () {
        answers = [];
        $$(".q-opts", sec).forEach(function (g) { mark(g, null); });
        go(0, true);
      });
    });

    // When the quiz comes into view, fetch every possible result image so the result never pops in
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (ents) {
        if (!ents[0].isIntersecting) return;
        io.disconnect();
        $$(".q-res img", sec).forEach(function (img) { img.loading = "eager"; });
        $$(".q-res video[poster]", sec).forEach(function (v) { new Image().src = v.getAttribute("poster"); });
      }, { rootMargin: "50% 0px" });
      io.observe(sec);
    }
  }

  /* Atelier: one arch grows into the full screen (~90vh), then the walk continues room by room */
  function initAtelier() {
    var sec = $("#atelier"), pin = $(".atl-pin", sec), stage = $(".atl-stage", sec), rooms = C.atelier.rooms;
    var frame = $(".atl-arch .arch__frame", sec), mediaBox = $(".atl-arch .arch__media", sec), head = $(".atl-head", sec);
    var els = $$(".room", sec).map(function (el, i) {
      return { el: el, m: el.querySelector("img, video"), v: el.querySelector("video.room-vid"), mv: rooms[i].move || { from: 1.12, x: 0, y: 0 }, vis: null, clip: null };
    });
    var items = $$(".rooms li", sec), now = $(".atl-now", sec);
    var active = -1, n = els.length, FADE = 0.35, GROW = 0.9;
    var top = 0, pinH = 0, g = null;
    var live = watchLive(sec, function (on) {
      // Scrubbed walk-through clips (when added) only load once the section is near
      if (on) els.forEach(function (o) { if (o.v && o.v.preload !== "auto") o.v.preload = "auto"; });
    });

    var setActive = function (k) {
      if (k === active) return;
      active = k;
      items.forEach(function (li, i) {
        li.classList.toggle("on", i === k);
        var b = $("button", li);
        if (i === k) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      });
      var r = rooms[k];
      now.textContent = r.n + " / " + pad2(n) + " — " + r.en;
    };
    var spans = function () {
      var total = Math.max(1, pinH - VH), gr = GROW * VH;
      return { total: total, g: gr, walk: Math.max(1, total - gr) };
    };

    // Clicking a room in the index scrolls to it
    $$(".rooms button", sec).forEach(function (b) {
      b.addEventListener("click", function () {
        var k = +b.dataset.i, sp = spans();
        window.scrollTo({ top: top + sp.g + sp.walk * ((k + 0.5) / n), behavior: reduce ? "auto" : "smooth" });
      });
    });

    var lastHead = "", full = null;
    var update = function (y) {
      if (!live.on || !g) return;
      var rt = top - y;
      if (rt + pinH < 0 || rt > VH) return;
      var sp = spans(), d = clamp(-rt, 0, sp.total);
      var gp = clamp(d / sp.g);
      var e = reduce ? (gp < 0.5 ? 1 : 0) : 1 - smooth(gp);
      morph(mediaBox, g, e, "clip");
      frame.style.setProperty("--ol", clamp((e - 0.7) / 0.3).toFixed(3)); // the outline dissolves as you walk in
      var ho = clamp(1 - gp / 0.45).toFixed(3);
      if (ho !== lastHead) { lastHead = ho; head.style.opacity = ho; }
      var isFull = gp > 0.92;
      if (isFull !== full) { full = isFull; sec.classList.toggle("is-full", isFull); }
      var q = clamp((d - sp.g) / sp.walk) * n;
      els.forEach(function (o, k) {
        var rev = k === 0 ? 1 : clamp((q - k + FADE) / FADE);
        var vis = rev > 0 && q < k + 1 + FADE;
        if (vis !== o.vis) { o.vis = vis; o.el.style.visibility = vis ? "visible" : "hidden"; }
        if (!vis) return;
        // Doorway: the next room opens inside a growing arch, from the centre outward
        var dd = reduce ? (rev > 0.5 ? 0 : 1) : 1 - smooth(rev);
        var clip = dd > 0.001
          ? "inset(" + (dd * 48).toFixed(2) + "% " + (dd * 42).toFixed(2) + "% " + (dd * 22).toFixed(2) + "% " + (dd * 42).toFixed(2) + "% round 999px 999px 0 0)"
          : "none";
        if (clip !== o.clip) { o.clip = clip; o.el.style.clipPath = clip; }
        // Camera: scale from `from` to 1 while panning to centre
        var t = clamp((q - (k - FADE)) / (1 + FADE));
        if (o.v) {
          if (o.v.readyState >= 1 && o.v.duration) {
            var ct = t * o.v.duration;
            if (Math.abs(o.v.currentTime - ct) > 0.04) o.v.currentTime = ct;
          }
          return;
        }
        if (!o.m || reduce) return;
        var ee = 1 - t, s = 1 + (o.mv.from - 1) * ee;
        o.m.style.transform = "translate3d(" + (o.mv.x * ee).toFixed(3) + "%," + (o.mv.y * ee).toFixed(3) + "%,0) scale(" + s.toFixed(4) + ")";
      });
      setActive(Math.min(n - 1, Math.floor(q + FADE / 2)));
    };
    setActive(0);
    return {
      update: update,
      measure: function () {
        top = docTop(pin); pinH = pin.offsetHeight; g = archGeo(stage, frame);
        var a = active; active = -1; setActive(Math.max(0, a));
      }
    };
  }

  /* Results Wall: each row is one translate3d, driven by the shared frame loop, only while the section is visible */
  function initResults() {
    var sec = $("#results");
    var GAP = 14, BASE = 0.3; // each row travels ~30% of its width (× its speed) across the section's scroll range
    var rows = $$(".rw-row", sec).map(function (el) {
      return { el: el, track: $(".rw-track", el), dir: +el.dataset.dir, speed: +el.dataset.speed, travel: 0, cur: 0, target: 0, last: null, ready: false };
    });
    var live = watchLive(sec), top = 0, h = 0, raf = 0, lastT = 0, lastY = 0;
    var write = function (r) {
      if (r.last !== null && Math.abs(r.cur - r.last) <= 0.01) return;
      r.last = r.cur;
      r.track.style.transform = "translate3d(" + r.cur.toFixed(2) + "px,0,0)";
    };
    var aim = function (r, p) {
      r.target = r.dir < 0 ? -p * r.travel : -(1 - p) * r.travel;
      if (!r.ready) { r.ready = true; r.cur = r.target; write(r); } // first measure: no glide
    };
    // The wall's own loop: each row eases toward its target (frame-rate independent), then stops
    var loop = function (t) {
      raf = 0;
      if (!live.on) { lastT = 0; return; }
      var dt = Math.min(50, lastT ? t - lastT : 16.67);
      lastT = t;
      var k = 1 - Math.pow(0.88, dt / 16.67), busy = false;
      rows.forEach(function (r) {
        r.cur += (r.target - r.cur) * k;
        if (Math.abs(r.target - r.cur) <= 0.05) r.cur = r.target; else busy = true;
        write(r);
      });
      if (busy) raf = requestAnimationFrame(loop); else lastT = 0;
    };
    var update = function (y) {
      if (reduce) return;
      lastY = y;
      if (!live.on) return;
      var p = clamp((y - (top - VH)) / (h + VH));
      rows.forEach(function (r) { aim(r, p); });
      if (!raf) { lastT = 0; raf = requestAnimationFrame(loop); }
    };
    return {
      update: update,
      measure: function () {
        top = docTop(sec); h = sec.offsetHeight;
        rows.forEach(function (r) {
          var sets = $$(".rw-set", r.track), set = sets[0];
          var setW = set.offsetWidth + GAP, rowW = r.el.clientWidth;
          if (!setW || !rowW) return;
          r.travel = BASE * setW * 2 * r.speed;
          // The set repeats (twice by default); add copies until the row can never show an empty end
          while (setW * sets.length < rowW + r.travel + GAP) {
            var clone = set.cloneNode(true);
            clone.setAttribute("aria-hidden", "true");
            r.track.appendChild(clone);
            sets.push(clone);
          }
          r.last = null;
        });
        if (reduce) rows.forEach(function (r) { r.ready = false; aim(r, 0.5); });
      }
    };
  }

  /* Testimonials: one quote at a time on the Results Wall card */
  function initWords() {
    var sec = $("#results"), quotes = $$(".quote", sec), dots = $$(".q-dots button", sec);
    if (quotes.length < 2) return;
    var i = 0, timer = 0, paused = false, visible = false;
    var go = function (k) {
      i = (k + quotes.length) % quotes.length;
      quotes.forEach(function (q, j) {
        q.classList.toggle("on", j === i);
        if (j === i) q.removeAttribute("aria-hidden"); else q.setAttribute("aria-hidden", "true");
      });
      dots.forEach(function (d, j) { d.setAttribute("aria-current", String(j === i)); });
    };
    var schedule = function () {
      clearInterval(timer);
      if (!reduce && !paused && visible) timer = setInterval(function () { go(i + 1); }, 6000);
    };
    dots.forEach(function (d, j) { d.addEventListener("click", function () { go(j); schedule(); }); });
    var stage = $(".rw-card", sec);
    stage.addEventListener("pointerenter", function () { paused = true; schedule(); });
    stage.addEventListener("pointerleave", function () { paused = false; schedule(); });
    stage.addEventListener("touchstart", function () { paused = true; schedule(); }, { passive: true });
    stage.addEventListener("focusin", function () { paused = true; schedule(); });
    stage.addEventListener("focusout", function () { paused = false; schedule(); });
    new IntersectionObserver(function (ents) { visible = ents[0].isIntersecting; schedule(); }).observe(sec);
  }

  /* The one sheet: Extensions holds its final screen while Straightening slides over it. No scale, no dim. */
  function initLayers(geo) {
    var ext = $("#extensions"), str = $("#straightening"), fab = $("#fab"), hero = $("#hero");
    var heroH = 0, strTop = 0, fabOn = null;
    return {
      measure: function () {
        heroH = hero.offsetHeight;
        ext.style.top = Math.min(0, VH - ext.offsetHeight) + "px";
        strTop = docTop(str);
        // Extensions is sticky, so its natural top comes from the sheet that follows it
        geo.extPinTop = strTop - ext.offsetHeight + $(".ext-pin", ext).offsetTop;
        geo.extPinH = $(".ext-pin", ext).offsetHeight;
      },
      update: function (y) {
        var covered = strTop - y <= 0.5;
        if (covered !== ext.classList.contains("is-covered")) {
          ext.classList.toggle("is-covered", covered);
          refreshVideos();
        }
        var f = y > heroH * 0.6;
        if (f !== fabOn) { fabOn = f; fab.classList.toggle("show", f); }
      }
    };
  }

  /* Read-more sheets: slide-up layer, routed by URL hash */
  function initDrawer() {
    var sources = {};
    [C.extensions, C.straightening, C.shades].forEach(function (s) { if (s.more) sources[s.more.id] = s.more; });
    var dr = doc.createElement("div");
    dr.className = "drawer"; dr.hidden = true;
    dr.innerHTML = '<div class="drawer-bd"></div>' +
      '<div class="drawer-sheet paper" role="dialog" aria-modal="true" aria-labelledby="dr-title" tabindex="-1">' +
        '<div class="drawer-bar"><span class="drawer-grip" aria-hidden="true"></span>' +
        '<button class="drawer-x" type="button" aria-label="סגירה">✕</button></div>' +
        '<div class="drawer-in"></div></div>';
    doc.body.appendChild(dr);
    var sheet = $(".drawer-sheet", dr), inner = $(".drawer-in", dr);
    var isOpen = false, pushed = false, lastFocus = null, closeTimer = 0;

    var fill = function (m) {
      inner.innerHTML =
        '<span class="caps label">' + esc(m.label) + "</span>" +
        '<h2 class="h2" id="dr-title">' + esc(m.h2) + "</h2>" +
        '<span class="caps dr-h">THE PROCESS · התהליך</span>' +
        '<ol class="dr-steps">' + m.process.map(function (p) { return "<li><span>" + val(p) + "</span></li>"; }).join("") + "</ol>" +
        '<dl class="dr-facts">' +
          "<div><dt>כמה זמן זה לוקח</dt><dd>" + val(m.duration) + "</dd></div>" +
          "<div><dt>כמה זמן זה מחזיק</dt><dd>" + val(m.lasts) + "</dd></div>" +
          "<div><dt>טיפוח אחרי</dt><dd>" + val(m.aftercare) + "</dd></div>" +
        "</dl>" +
        '<span class="caps dr-h">QUESTIONS · שאלות נפוצות</span>' +
        '<div class="faq">' + m.faq.map(function (f) {
          return "<details><summary>" + esc(f.q) + "</summary><p>" + val(f.a) + "</p></details>";
        }).join("") + "</div>" +
        waBtn(m.cta);
    };
    var open = function (id) {
      var m = sources[id];
      if (!m) return;
      clearTimeout(closeTimer);
      fill(m);
      if (!isOpen) lastFocus = doc.activeElement;
      isOpen = true;
      dr.hidden = false;
      sheet.scrollTop = 0;
      root.style.overflow = "hidden";
      requestAnimationFrame(function () { requestAnimationFrame(function () { dr.classList.add("open"); }); });
      sheet.focus({ preventScroll: true });
    };
    var hide = function () {
      if (!isOpen) return;
      isOpen = false;
      dr.classList.remove("open");
      dr.style.removeProperty("--dy");
      root.style.overflow = "";
      closeTimer = setTimeout(function () { dr.hidden = true; }, reduce ? 0 : 600);
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };
    // Closing goes through history, so the back button and ✕ behave the same
    var requestClose = function () {
      if (pushed) { pushed = false; history.back(); }
      else { history.replaceState(null, "", location.pathname + location.search); hide(); }
    };
    var route = function () {
      var m = /^#more-(.+)$/.exec(location.hash);
      if (m && sources[m[1]]) open(m[1]); else hide();
    };
    doc.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#more-"]');
      if (!a) return;
      e.preventDefault();
      history.pushState(null, "", a.getAttribute("href"));
      pushed = true;
      route();
    });
    window.addEventListener("popstate", function () { if (!/^#more-/.test(location.hash)) pushed = false; route(); });
    window.addEventListener("hashchange", route);
    $(".drawer-x", dr).addEventListener("click", requestClose);
    $(".drawer-bd", dr).addEventListener("click", requestClose);
    dr.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); requestClose(); return; }
      if (e.key !== "Tab") return;
      var f = $$('a[href], button, summary, [tabindex="0"]', sheet).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (doc.activeElement === first || doc.activeElement === sheet)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    // Swipe down to close (mobile), only when the sheet is scrolled to its top
    var y0 = null, dy = 0;
    sheet.addEventListener("touchstart", function (e) { y0 = sheet.scrollTop <= 0 ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
    sheet.addEventListener("touchmove", function (e) {
      if (y0 === null) return;
      dy = Math.max(0, e.touches[0].clientY - y0);
      if (dy > 0) { dr.classList.add("dragging"); dr.style.setProperty("--dy", dy + "px"); }
    }, { passive: true });
    sheet.addEventListener("touchend", function () {
      if (y0 === null) return;
      dr.classList.remove("dragging");
      if (dy > 110) requestClose(); else dr.style.removeProperty("--dy");
      y0 = null;
    }, { passive: true });
    route();
  }

  /* ---------- intro (every load, 1.6s) ---------- */
  function runIntro() {
    var layer = $("#intro");
    var revealHero = function () { requestAnimationFrame(function () { root.classList.add("hero-ready"); }); };
    if (!root.classList.contains("intro")) { revealHero(); return; }

    var done = false, timers = [];
    var finish = function () { root.classList.remove("intro"); root.classList.add("no-intro"); };
    var lift = function (fast) {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      if (fast) layer.style.transitionDuration = "400ms";
      layer.classList.add("lift");
      revealHero();
      setTimeout(finish, fast ? 420 : 620);
      ["pointerdown", "keydown", "wheel", "touchmove"].forEach(function (t) { window.removeEventListener(t, skip); });
    };
    var skip = function () { lift(true); };
    ["pointerdown", "keydown", "wheel", "touchmove"].forEach(function (t) { window.addEventListener(t, skip, { passive: true }); });
    layer.classList.add("run");
    timers.push(setTimeout(function () { lift(false); }, 1000));
  }

  /* ---------- the one frame loop ----------
     One passive scroll listener schedules one requestAnimationFrame. Each frame reads scrollY once and hands it to every
     scroll-driven effect. Nothing in a frame reads layout: positions are cached in measureAll() (load / resize / size changes). */
  var ticking = false, frameFns = [];
  function onFrame() {
    ticking = false;
    var y = window.scrollY;
    for (var i = 0; i < frameFns.length; i++) frameFns[i](y);
  }
  function requestFrame() { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } }

  /* ---------- boot ---------- */
  renderNav();
  renderHero();
  renderExtensions();
  renderStraightening();
  renderShades();
  renderQuiz();
  renderAtelier();
  renderResults();
  renderLetter();
  renderBooking();
  guardMedia(doc);

  runIntro();
  initReveal();
  initPress();
  watchVideos(doc);
  initSheen();
  var headerUpdate = initHeader();
  initShades();
  initQuiz();
  initWords();
  initDrawer();

  var geo = { extPinTop: 0, extPinH: 0 };
  var stack = initLayers(geo);
  var heroUpdate = initHero();
  var extUpdate = initExtensions(geo);
  var str = initStraightening();
  var atl = initAtelier();
  var wall = initResults();

  frameFns = [headerUpdate, stack.update, heroUpdate, extUpdate, str.update, atl.update, wall.update];

  function measureAll() {
    VH = window.innerHeight;
    stack.measure();
    str.measure();
    atl.measure();
    wall.measure();
    requestFrame();
  }
  var resizeTimer = 0;
  var onResize = function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(measureAll, 150); };
  window.addEventListener("scroll", requestFrame, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("load", measureAll);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(measureAll);
  // Page height changes (fonts, content-visibility sections rendering for the first time) → re-measure, once per frame at most
  if ("ResizeObserver" in window) {
    var roPending = false, lastMainH = 0;
    new ResizeObserver(function (ents) {
      var hNow = ents[0].contentRect.height;
      if (hNow === lastMainH) return;
      lastMainH = hNow;
      if (roPending) return;
      roPending = true;
      requestAnimationFrame(function () { roPending = false; measureAll(); });
    }).observe($("#main"));
  }
  measureAll();
})();
