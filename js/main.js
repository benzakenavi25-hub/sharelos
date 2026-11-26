(function () {
  "use strict";

  var C = window.SITE_CONFIG;
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var desktopMQ = window.matchMedia("(min-width: 960px)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a || 0, v)); };
  var smooth = function (t) { return t * t * (3 - 2 * t); };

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
  function ph(text) {
    return '<div class="ph" role="img" aria-label="' + esc(text) + '"><span class="ph-text">' + esc(text) + "</span></div>";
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

  // Image / video / placeholder markup for a media item
  function media(item, opts) {
    opts = opts || {};
    if (!item || !item.src) return ph((item && item.ph) || "צריך להוסיף: תמונה");
    var fv = focusVars(item);
    var phAttr = ' data-ph="' + esc(item.ph || "צריך להוסיף: " + (item.alt || "מדיה")) + '"';
    if (/\.mp4$/i.test(item.src)) {
      return '<video class="vid" muted playsinline loop autoplay preload="' + (opts.eager ? "auto" : "metadata") + '"' +
        (item.poster ? ' poster="' + esc(item.poster) + '"' : "") +
        ' aria-label="' + esc(item.alt || "") + '"' + phAttr + fv + ">" +
        '<source src="' + esc(item.src) + '" type="video/mp4"></video>';
    }
    var lazy = opts.eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"';
    return "<picture>" + (item.webp ? '<source srcset="' + esc(item.webp) + '" type="image/webp">' : "") +
      '<img src="' + esc(item.src) + '" alt="' + esc(item.alt || "") + '"' + lazy + phAttr + fv + "></picture>";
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
      if (img.complete && img.naturalWidth === 0) swap(); else img.addEventListener("error", swap, { once: true });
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
    var cols = [
      { item: m[0], cls: "s s1", ratio: 0.4, speed: 1.06, d: 0, sd: 1050 },
      { item: m[1], cls: "c", ratio: 0.46, speed: 0.92, d: 120, sd: 1300 },
      { item: m[2], cls: "s s2", ratio: 0.42, speed: 1.12, d: 240, sd: 1550 }
    ];
    $("#hero").innerHTML =
      // Order: one short headline on top · the mirror wall · then the rest of the text
      '<div class="wrap"><div class="hero-grid">' +
        '<h1 class="h1 hero-title rv" id="hero-title">' + esc(h.h1) + "</h1>" +
        '<div class="mw">' + cols.map(function (c) {
          return '<div class="mw-col ' + c.cls + '" data-speed="' + c.speed + '">' +
            arch(c.item, "mw-arch", { eager: true, ratio: c.ratio, style: "--d:" + c.d + "ms;--sd:" + c.sd + "ms;" }) + "</div>";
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
            return '<li class="step" data-at="' + s.at + '"><span class="caps">' + String(i + 1).padStart(2, "0") +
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

  function frizzWord(text, salt) {
    var i = 0;
    var chars = Array.from(text).map(function (ch) {
      if (ch === " ") return " ";
      i++;
      return '<span class="ch" style="--r:' + (rand(i, salt) * 6).toFixed(2) + "deg;--y:" + (rand(i, salt + 3) * 6).toFixed(2) + 'px">' + esc(ch) + "</span>";
    }).join("");
    return '<span class="fz frizzy" aria-label="' + esc(text) + '" role="img">' +
      '<span class="fz-chars" aria-hidden="true">' + chars + "</span>" +
      '<span class="fz-gloss" aria-hidden="true">' + esc(text) + "</span></span>";
  }

  function renderStraightening() {
    var s = C.straightening;
    var facts = s.facts.slice();
    if (s.mohApproved === true) facts.push(s.mohLabel); // verify with the client
    // The sheet keeps its own copy of the fixed plaster (clipped to the sheet), so it covers Extensions seamlessly
    $("#straightening").innerHTML =
      '<div class="str-bg" aria-hidden="true"><i></i></div>' +
      '<div class="str-pin"><div class="str-stage"><div class="wrap str-in">' +
        '<div class="center"><span class="caps label">' + esc(s.label) + "</span>" +
        '<h2 class="visually-hidden" id="str-title">' + esc(s.h2) + "</h2></div>" +
        '<div class="str-band">' +
          '<p class="str-word r">' + frizzWord(s.right, 1) + "</p>" +
          arch(s.media, "str-arch arch--rounded", { ratio: 0.72, extra: '<span class="gloss" aria-hidden="true"></span>' }) +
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
            '<div class="strip-body" id="shade-' + i + '">' + arch(it.media, "strip-arch", { ratio: 0.62 }) +
              '<p class="strip-line">' + val(it.line) + "</p></div>" +
            '<button class="strip-btn" type="button" aria-expanded="' + (i === 0) + '" aria-controls="shade-' + i + '">' +
              (it.tag ? '<span class="caps strip-tag">' + esc(it.tag) + "</span>" : "") +
              '<span class="strip-name">' + esc(it.name) + "</span></button>" +
          "</div>";
        }).join("") + "</div>" +
        '<div class="shd-cta rv">' + waBtn(s.cta) + moreBtn(s.more.id) + "</div>" +
      "</div>";
  }

  function renderQuiz() {
    var q = C.quiz;
    $("#quiz").innerHTML =
      '<div class="wrap">' +
        '<div class="quiz-head center"><span class="caps label rv">' + esc(q.label) + "</span>" +
          '<h2 class="h2 rv d1" id="quiz-title">' + esc(q.h2) + "</h2>" +
          '<p class="lede rv d2">' + esc(q.sub) + "</p></div>" +
        '<div class="q-card paper rv">' +
          '<div class="q-prog" aria-hidden="true"><i></i><i></i><i></i></div>' +
          '<div class="q-body" aria-live="polite"></div>' +
        "</div>" +
      "</div>";
  }

  function renderAtelier() {
    var a = C.atelier, c = C.contact;
    var rooms = a.rooms.map(function (r, i) {
      var inner = r.video
        ? '<video class="room-vid" muted playsinline preload="auto"' + focusVars(r.media || {}) + ' aria-label="' + esc(r.he) + '"><source src="' + esc(r.video) + '" type="video/mp4"></video>'
        : media(r.media);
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

  function renderWords() {
    var latin = /^[\s"“'A-Za-z]/;
    $("#words").innerHTML =
      '<div class="wrap wrd-in center"><span class="caps label rv">WORDS</span>' +
        '<h2 class="visually-hidden" id="wrd-title">מה אומרות הלקוחות</h2>' +
        '<div class="q-stage" aria-live="polite">' + C.words.map(function (w, i) {
          var body = w.quote
            ? "<blockquote" + (latin.test(w.quote) ? ' class="en"' : "") + ">" + esc(w.quote) + "</blockquote><figcaption>" + esc(w.name || "") + "</figcaption>"
            : "<blockquote>" + esc(w.ph) + "</blockquote><figcaption>" + val(null) + "</figcaption>";
          return '<figure class="quote' + (w.quote ? "" : " is-ph") + (i === 0 ? " on" : "") + '"' + (i === 0 ? "" : ' aria-hidden="true"') + ">" + body + "</figure>";
        }).join("") + "</div>" +
        (C.words.length > 1 ? '<div class="q-dots">' + C.words.map(function (w, i) {
          return '<button type="button" aria-label="המלצה ' + (i + 1) + '"' + (i === 0 ? ' aria-current="true"' : "") + "></button>";
        }).join("") + "</div>" : "") +
      "</div>";
  }

  function renderLetter() {
    var l = C.letter;
    var text = esc(l.text).replace("{years}", val(l.years));
    $("#letter").innerHTML =
      '<span class="ltr-grain" aria-hidden="true"></span>' +
      '<div class="wrap"><div class="ltr-grid">' +
        '<div class="oval rv"><div class="oval-in">' + media(l.portrait) + "</div></div>" +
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

  // Videos play only while visible and not covered by the Straightening sheet
  var videoIO = null;
  function syncVideo(v) {
    var sheet = v.closest(".ext");
    var on = v._vis && !(sheet && sheet.classList.contains("is-covered"));
    if (on) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    else if (!v.paused) v.pause();
  }
  function watchVideos(scope) {
    if (!("IntersectionObserver" in window)) return;
    if (!videoIO) videoIO = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { en.target._vis = en.isIntersecting; syncVideo(en.target); });
    }, { threshold: 0.15 });
    $$("video.vid", scope).forEach(function (v) { v.pause(); videoIO.observe(v); });
  }

  // Mirror sheen: one sweep on enter + soft cursor follow on desktop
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
      var target = -140, cur = -140, raf = 0;
      var tick = function () {
        cur += (target - cur) * 0.08;
        g.style.setProperty("--gx", cur.toFixed(2) + "%");
        raf = Math.abs(target - cur) > 0.3 ? requestAnimationFrame(tick) : 0;
      };
      a.addEventListener("pointerenter", function () { a.classList.add("hover"); });
      a.addEventListener("pointerleave", function () { a.classList.remove("hover"); });
      a.addEventListener("pointermove", function (e) {
        var r = a.getBoundingClientRect();
        target = -60 + ((e.clientX - r.left) / r.width) * 320;
        if (!raf) raf = requestAnimationFrame(tick);
      });
    });
  }

  function initHeader() {
    var hdr = $(".site-header"), last = window.scrollY;
    var onScroll = function () {
      var y = window.scrollY;
      hdr.classList.toggle("solid", y > 40);
      if (y > last && y > 200) hdr.classList.add("hidden");
      else if (y < last - 4) hdr.classList.remove("hidden");
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    hdr.addEventListener("focusin", function () { hdr.classList.remove("hidden"); });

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
  }

  // Sticky progress (0..1) of a tall element
  function progress(el) {
    var r = el.getBoundingClientRect();
    var span = r.height - window.innerHeight;
    if (span <= 0) return r.top < 0 ? 1 : 0;
    return clamp(-r.top / span);
  }

  /* Morph an arch's media between the full stage (e = 0) and its own arch (e = 1).
     "scale": the media's layout box is the arch; it is scaled (uniformly) to cover the stage, then settles to its natural box.
     "clip":  the media's layout box is the whole stage; only the arched window grows or shrinks.
     clip-path is animation-only here — in "scale" mode it is removed as soon as the media sits in its arch. */
  // endRadius: the media's corner radius at rest (default: a semicircle top, i.e. an arch)
  function morph(m, stage, frame, e, mode, endRadius) {
    var s = stage.getBoundingClientRect(), f = frame.getBoundingClientRect();
    var FRAME_INSET = (parseFloat(getComputedStyle(frame).borderTopWidth) || 1) + 8; // steel border + 8px padding
    var B = { x: f.left - s.left + FRAME_INSET, y: f.top - s.top + FRAME_INSET, w: f.width - FRAME_INSET * 2, h: f.height - FRAME_INSET * 2 };
    if (mode !== "clip" && e >= 0.999) {
      if (m.classList.contains("morph")) { m.classList.remove("morph"); m.style.transform = ""; m.style.clipPath = ""; }
      return;
    }
    var R = { x: B.x * e, y: B.y * e, w: s.width + (B.w - s.width) * e, h: s.height + (B.h - s.height) * e };
    var rounded = endRadius != null;
    var rad = (rounded ? endRadius : B.w / 2) * e, bot = rounded ? rad : 2;
    m.classList.add("morph");
    if (mode === "clip") {
      m.style.clipPath = "inset(" + R.y.toFixed(2) + "px " + (s.width - R.x - R.w).toFixed(2) + "px " + (s.height - R.y - R.h).toFixed(2) + "px " +
        R.x.toFixed(2) + "px round " + rad.toFixed(2) + "px " + rad.toFixed(2) + "px 2px 2px)";
      return;
    }
    var k = Math.max(R.w / B.w, R.h / B.h);
    var dx = R.x + R.w / 2 - (B.x + B.w / 2), dy = R.y + R.h / 2 - (B.y + B.h / 2);
    var iw = Math.max(0, (B.w - R.w / k) / 2), ih = Math.max(0, (B.h - R.h / k) / 2), r = rad / k;
    m.style.transform = "translate3d(" + dx.toFixed(2) + "px," + dy.toFixed(2) + "px,0) scale(" + k.toFixed(4) + ")";
    m.style.clipPath = "inset(" + ih.toFixed(2) + "px " + iw.toFixed(2) + "px round " + r.toFixed(2) + "px " + r.toFixed(2) + "px " + (bot / k).toFixed(2) + "px " + (bot / k).toFixed(2) + "px)";
  }

  /* Hero: parallax layers + cursor tilt */
  function initHero() {
    var hero = $("#hero"), mw = $(".mw", hero);
    var cols = $$(".mw-col", hero).map(function (el) { return { el: el, k: 1 - parseFloat(el.dataset.speed) }; });
    var update = function (y) {
      if (reduce) return;
      if (y > window.innerHeight * 1.6) return;
      cols.forEach(function (c) { c.el.style.transform = "translate3d(0," + (y * c.k).toFixed(1) + "px,0)"; });
    };
    if (!reduce && finePointer) {
      var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
      var tick = function () {
        cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
        mw.style.setProperty("--ry", cx.toFixed(3) + "deg");
        mw.style.setProperty("--rx", cy.toFixed(3) + "deg");
        raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(tick) : 0;
      };
      hero.addEventListener("pointermove", function (e) {
        if (!desktopMQ.matches) return;
        tx = ((e.clientX / window.innerWidth) - 0.5) * 4;   // max ±2°
        ty = -((e.clientY / window.innerHeight) - 0.5) * 4;
        if (!raf) raf = requestAnimationFrame(tick);
      });
      hero.addEventListener("pointerleave", function () { tx = ty = 0; if (!raf) raf = requestAnimationFrame(tick); });
    }
    return update;
  }

  function initExtensions() {
    var sec = $("#extensions"), pin = $(".ext-pin", sec), e = C.extensions;
    var num = $(".meter-num .n", sec), line = $(".meter-line i", sec), steps = $$(".step", sec);
    var lastG = -1;
    return function () {
      var p = progress(pin);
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
      sec.classList.toggle("done", g >= e.max);
    };
  }

  /* Straightening: the video starts full screen and shrinks into its arch (~120vh), then the words go frizzy → sleek */
  function initStraightening() {
    var sec = $("#straightening"), pin = $(".str-pin", sec), stage = $(".str-stage", sec);
    var frame = $(".str-arch .arch__frame", sec), m = $(".str-arch .arch__media", sec);
    var words = $$(".fz", sec), map = $("#frizz-map"), last = -1;
    var set = function (p) {
      if (Math.abs(p - last) < 0.002) return;
      last = p;
      var f = (1 - smooth(p)).toFixed(3);
      words.forEach(function (w) {
        w.style.setProperty("--f", f);
        w.classList.toggle("frizzy", p < 1);
        w.classList.toggle("sleek", p >= 1);
      });
      if (map) map.setAttribute("scale", (6 * f).toFixed(2));
    };
    if (reduce) { set(1); return function () {}; }
    new IntersectionObserver(function (ents) {
      sec.classList.toggle("playing", ents[0].isIntersecting);
    }, { threshold: 0.2 }).observe(sec);
    return function () {
      var r = pin.getBoundingClientRect(), vh = window.innerHeight;
      if (r.top > vh || r.bottom < 0) return;
      var y = Math.max(0, -r.top);
      var e = smooth(clamp(y / (1.2 * vh)));
      morph(m, stage, frame, e, "scale", 21);
      frame.style.setProperty("--ol", clamp((e - 0.85) / 0.15).toFixed(3)); // steel outline fades in at the end
      set(clamp((y - vh) / (0.55 * vh)));
    };
  }

  function initShades() {
    var strips = $$(".strip");
    var openStrip = function (s) {
      strips.forEach(function (o) {
        var on = o === s;
        o.classList.toggle("open", on);
        $(".strip-btn", o).setAttribute("aria-expanded", String(on));
      });
    };
    strips.forEach(function (s) {
      var btn = $(".strip-btn", s);
      btn.addEventListener("click", function () {
        openStrip(s);
        if (!desktopMQ.matches) setTimeout(function () {
          s.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest", inline: "center" });
        }, 250);
      });
      s.addEventListener("pointerenter", function (e) { if (desktopMQ.matches && e.pointerType === "mouse") openStrip(s); });
    });
  }

  /* Quiz: three questions, one at a time */
  function initQuiz() {
    var q = C.quiz, sec = $("#quiz"), body = $(".q-body", sec), segs = $$(".q-prog i", sec);
    var answers = [], step = 0;

    var result = function () {
      var score = { ext: 0, str: 0, shd: 0, consult: 0 };
      answers.forEach(function (ai, qi) {
        var s = q.questions[qi].a[ai].s;
        Object.keys(s).forEach(function (k) { score[k] += s[k]; });
      });
      var first = Object.keys(q.questions[0].a[answers[0]].s)[0];
      var best = first;
      Object.keys(score).forEach(function (k) { if (score[k] > score[best]) best = k; });
      var a2 = q.questions[1].a[answers[1]], a3 = q.questions[2].a[answers[2]];
      if (best === "shd" && a3.sand) best = "shdSand";
      var r = Object.assign({}, q.results[best]);
      if (best === "ext") r.why = r.why.replace("{grams}", a2.thin ? r.gramsThin : r.gramsVolume);
      return r;
    };

    var paint = function (html, dir) {
      body.innerHTML = '<div class="q-step enter' + (dir < 0 ? " back" : "") + '">' + html + "</div>";
      var el = body.firstChild;
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.remove("enter"); }); });
      return el;
    };

    var show = function (dir, focus) {
      segs.forEach(function (s, i) { s.classList.toggle("on", i < step || (step >= q.questions.length)); });
      if (step >= q.questions.length) {
        var r = result();
        var label = r.en + " — " + r.he;
        var msg = q.template
          .replace("{a1}", q.questions[0].a[answers[0]].t)
          .replace("{a2}", q.questions[1].a[answers[1]].t)
          .replace("{a3}", q.questions[2].a[answers[2]].t)
          .replace("{result}", label);
        var el = paint(
          '<div class="q-res">' + arch(r.media, "q-res-arch", { ratio: 0.62 }) +
            "<div>" +
              '<span class="caps q-count">YOUR RESULT</span>' +
              '<h3 class="q-title" tabindex="-1"><span class="en">' + esc(r.en) + '</span><span class="q-res-he" style="display:block">' + esc(r.he) + "</span></h3>" +
              '<p class="q-res-why">' + esc(r.why) + "</p>" +
              '<div class="q-res-act" style="margin-top:26px">' +
                '<a class="btn btn-primary" href="' + wa(msg) + '" target="_blank" rel="noopener">' + esc(q.send) + "</a>" +
                '<button class="q-back q-restart" type="button">' + esc(q.restart) + "</button>" +
              "</div>" +
            "</div>" +
          "</div>", dir);
        guardMedia(el); watchVideos(el);
        $(".q-restart", el).addEventListener("click", function () { answers = []; step = 0; show(-1, true); });
        if (focus) $(".q-title", el).focus({ preventScroll: true });
        return;
      }
      var cur = q.questions[step];
      var el2 = paint(
        '<span class="caps q-count">' + String(step + 1).padStart(2, "0") + " / 03</span>" +
        '<h3 class="q-title" tabindex="-1">' + esc(cur.q) + "</h3>" +
        '<div class="q-opts" role="group" aria-label="' + esc(cur.q) + '">' + cur.a.map(function (a, i) {
          return '<button class="q-opt" type="button" data-i="' + i + '" aria-pressed="' + (answers[step] === i) + '">' + esc(a.t) + "</button>";
        }).join("") + "</div>" +
        '<button class="q-back" type="button"' + (step === 0 ? " hidden" : "") + ">→ חזרה</button>", dir);
      $$(".q-opt", el2).forEach(function (b) {
        b.addEventListener("click", function () {
          var i = +b.dataset.i;
          answers[step] = i;
          $$(".q-opt", el2).forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
          setTimeout(function () { step++; answers.length = step; show(1, true); }, reduce ? 0 : 320);
        }, { once: true });
      });
      $(".q-back", el2).addEventListener("click", function () { step = Math.max(0, step - 1); show(-1, true); });
      if (focus) $(".q-title", el2).focus({ preventScroll: true });
    };
    show(1, false);
  }

  /* Atelier: one arch grows into the full screen (~90vh), then the walk continues room by room */
  function initAtelier() {
    var sec = $("#atelier"), pin = $(".atl-pin", sec), stage = $(".atl-stage", sec), rooms = C.atelier.rooms;
    var frame = $(".atl-arch .arch__frame", sec), mediaBox = $(".atl-arch .arch__media", sec), head = $(".atl-head", sec);
    var els = $$(".room", sec).map(function (el, i) {
      return { el: el, m: el.querySelector("img, video"), v: el.querySelector("video.room-vid"), mv: rooms[i].move || { from: 1.12, x: 0, y: 0 } };
    });
    var items = $$(".rooms li", sec), now = $(".atl-now", sec);
    var active = -1, n = els.length, FADE = 0.35, GROW = 0.9;

    var setActive = function (k) {
      if (k === active) return;
      active = k;
      items.forEach(function (li, i) {
        li.classList.toggle("on", i === k);
        var b = $("button", li);
        if (i === k) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      });
      var r = rooms[k];
      now.textContent = r.n + " / " + String(n).padStart(2, "0") + " — " + r.en;
    };
    var spans = function () {
      var vh = window.innerHeight, total = Math.max(1, pin.offsetHeight - vh), g = GROW * vh;
      return { total: total, g: g, walk: Math.max(1, total - g) };
    };

    // Clicking a room in the index scrolls to it
    $$(".rooms button", sec).forEach(function (b) {
      b.addEventListener("click", function () {
        var k = +b.dataset.i, sp = spans();
        var top = pin.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top + sp.g + sp.walk * ((k + 0.5) / n), behavior: reduce ? "auto" : "smooth" });
      });
    });

    var update = function () {
      var r = pin.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var sp = spans(), y = clamp(-r.top, 0, sp.total);
      var gp = clamp(y / sp.g);
      var e = reduce ? (gp < 0.5 ? 1 : 0) : 1 - smooth(gp);
      morph(mediaBox, stage, frame, e, "clip");
      frame.style.setProperty("--ol", clamp((e - 0.7) / 0.3).toFixed(3)); // the outline dissolves as you walk in
      head.style.opacity = clamp(1 - gp / 0.45).toFixed(3);
      sec.classList.toggle("is-full", gp > 0.92);
      var q = clamp((y - sp.g) / sp.walk) * n;
      els.forEach(function (o, k) {
        var rev = k === 0 ? 1 : clamp((q - k + FADE) / FADE);
        var vis = rev > 0 && q < k + 1 + FADE;
        o.el.style.visibility = vis ? "visible" : "hidden";
        if (!vis) return;
        // Doorway: the next room opens inside a growing arch, from the centre outward
        var d = reduce ? (rev > 0.5 ? 0 : 1) : 1 - smooth(rev);
        o.el.style.clipPath = d > 0.001
          ? "inset(" + (d * 48).toFixed(2) + "% " + (d * 42).toFixed(2) + "% " + (d * 22).toFixed(2) + "% " + (d * 42).toFixed(2) + "% round 999px 999px 0 0)"
          : "none";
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
        var e = 1 - t, s = 1 + (o.mv.from - 1) * e;
        o.m.style.transform = "scale(" + s.toFixed(4) + ") translate(" + (o.mv.x * e).toFixed(3) + "%," + (o.mv.y * e).toFixed(3) + "%)";
      });
      setActive(Math.min(n - 1, Math.floor(q + FADE / 2)));
    };
    setActive(0);
    return {
      update: update,
      measure: function () { var a = active; active = -1; setActive(Math.max(0, a)); }
    };
  }

  /* Words: one quote at a time */
  function initWords() {
    var sec = $("#words"), quotes = $$(".quote", sec), dots = $$(".q-dots button", sec);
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
    var stage = $(".wrd-in", sec);
    stage.addEventListener("pointerenter", function () { paused = true; schedule(); });
    stage.addEventListener("pointerleave", function () { paused = false; schedule(); });
    stage.addEventListener("touchstart", function () { paused = true; schedule(); }, { passive: true });
    stage.addEventListener("focusin", function () { paused = true; schedule(); });
    stage.addEventListener("focusout", function () { paused = false; schedule(); });
    new IntersectionObserver(function (ents) { visible = ents[0].isIntersecting; schedule(); }).observe(sec);
  }

  /* The one sheet: Extensions holds its final screen while Straightening slides over it. No scale, no dim. */
  function initLayers() {
    var ext = $("#extensions"), str = $("#straightening"), fab = $("#fab"), hero = $("#hero"), heroH = 0;
    var measure = function () {
      heroH = hero.offsetHeight;
      ext.style.top = Math.min(0, window.innerHeight - ext.offsetHeight) + "px";
    };
    var update = function () {
      var covered = str.getBoundingClientRect().top <= 0.5;
      if (covered !== ext.classList.contains("is-covered")) {
        ext.classList.toggle("is-covered", covered);
        $$("video.vid", ext).forEach(syncVideo);
      }
      fab.classList.toggle("show", window.scrollY > heroH * 0.6);
    };
    if ("ResizeObserver" in window) new ResizeObserver(function () { measure(); update(); }).observe(ext);
    measure();
    return { measure: measure, update: update };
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
    });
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

  /* ---------- boot ---------- */
  renderNav();
  renderHero();
  renderExtensions();
  renderStraightening();
  renderShades();
  renderQuiz();
  renderAtelier();
  renderWords();
  renderLetter();
  renderBooking();
  guardMedia(doc);

  runIntro();
  initReveal();
  watchVideos(doc);
  initSheen();
  initHeader();
  initShades();
  initQuiz();
  initWords();
  initDrawer();
  var heroUpdate = initHero();
  var extUpdate = initExtensions();
  var strUpdate = initStraightening();
  var atl = initAtelier();
  var stack = initLayers();

  var ticking = false;
  var onFrame = function () {
    ticking = false;
    stack.update();
    heroUpdate(window.scrollY);
    extUpdate();
    strUpdate();
    atl.update();
  };
  var request = function () { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } };
  window.addEventListener("scroll", request, { passive: true });
  var onResize = function () { stack.measure(); atl.measure(); request(); };
  window.addEventListener("resize", onResize);
  window.addEventListener("load", onResize);
  onResize();
})();
