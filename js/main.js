(function () {
  "use strict";

  var C = window.SITE_CONFIG;
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var desktopMQ = window.matchMedia("(min-width: 960px)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };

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

  // Image / video / placeholder markup for a media item
  function media(item, opts) {
    opts = opts || {};
    if (!item || !item.src) return ph((item && item.ph) || "צריך להוסיף: תמונה");
    var pos = item.pos ? ' style="object-position:' + esc(item.pos) + '"' : "";
    var phAttr = ' data-ph="' + esc(item.ph || "צריך להוסיף: " + (item.alt || "מדיה")) + '"';
    if (/\.mp4$/i.test(item.src)) {
      return '<video class="vid" muted playsinline loop autoplay preload="metadata"' +
        (item.poster ? ' poster="' + esc(item.poster) + '"' : "") +
        ' aria-label="' + esc(item.alt || "") + '"' + phAttr + pos + ">" +
        '<source src="' + esc(item.src) + '" type="video/mp4"></video>';
    }
    var lazy = opts.eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"';
    return "<picture>" + (item.webp ? '<source srcset="' + esc(item.webp) + '" type="image/webp">' : "") +
      '<img src="' + esc(item.src) + '" alt="' + esc(item.alt || "") + '"' + lazy + phAttr + pos + "></picture>";
  }
  function arch(item, cls, opts) {
    return '<div class="arch ' + (cls || "") + '"><div class="arch-in">' + media(item, opts) +
      '<span class="sheen" aria-hidden="true"></span><span class="glint" aria-hidden="true"></span>' +
      ((opts && opts.extra) || "") + "</div></div>";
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
    var h = C.hero;
    $("#hero").innerHTML =
      '<div class="wrap"><div class="hero-grid">' +
        arch(h.image, "hero-arch", { eager: true }) +
        '<div class="hero-text">' +
          '<p class="caps masthead rv">' + esc(h.masthead) + "</p>" +
          '<p class="kicker rv d1">' + esc(h.kicker) + "</p>" +
          '<h1 class="h1 rv d1" id="hero-title">' + esc(h.h1) + "<span>" + esc(h.h1b) + "</span></h1>" +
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
    var after = e.after && e.after.src
      ? '<div class="after">' + media(e.after) + "</div>" : "";
    $("#extensions").innerHTML =
      '<div class="ext-sticky"><div class="wrap"><div class="ext-grid">' +
        arch(e.media, "ext-arch", { extra: after }) +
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
      "</div></div></div>";
    // End line + CTA sit after the pinned area
    var end = doc.createElement("div");
    end.className = "ext-end wrap";
    end.innerHTML = '<p class="rv">' + esc(e.endLine.split("—")[0]) + "— <span>" + esc(e.endLine.split("—")[1] || "") + "</span></p>" +
      '<div class="rv d1">' + waBtn(e.cta) + "</div>";
    $("#extensions").after(end);
  }

  function renderStraightening() {
    var s = C.straightening;
    var facts = s.facts.slice();
    if (s.mohApproved === true) facts.push(s.mohLabel); // verify with the client
    $("#straightening").innerHTML =
      '<div class="wrap">' +
        '<div class="center"><span class="caps label rv">' + esc(s.label) + "</span>" +
        '<h2 class="visually-hidden" id="str-title">' + esc(s.h2) + "</h2></div>" +
        '<div class="str-band">' +
          '<p class="str-word r rv">' + esc(s.right) + "</p>" +
          arch(s.media, "str-arch", { extra: '<span class="gloss" aria-hidden="true"></span>' }) +
          '<p class="str-word l rv d2">' + esc(s.left) + "</p>" +
        "</div>" +
        '<ul class="facts rv" style="--n:' + facts.length + '">' + facts.map(function (f) {
          return "<li" + (/^[A-Za-z]/.test(f) ? ' class="en"' : "") + ">" + esc(f) + "</li>";
        }).join("") + "</ul>" +
        '<div class="str-cta rv">' + waBtn(s.cta) + "</div>" +
      "</div>";
  }

  function renderShades() {
    var s = C.shades;
    $("#shades").innerHTML =
      '<div class="wrap">' +
        '<div class="shd-head center"><span class="caps label rv">' + esc(s.label) + "</span>" +
          '<h2 class="h2-en rv d1" id="shd-title">' + esc(s.h2) + "</h2>" +
          '<p class="sub rv d2">' + esc(s.sub) + "</p></div>" +
        '<div class="book rv">' + s.items.map(function (it, i) {
          return '<div class="strip' + (i === 0 ? " open" : "") + '" style="--from:' + it.from + ";--to:" + it.to + '">' +
            '<div class="strip-body" id="shade-' + i + '">' + arch(it.media, "strip-arch") +
              '<p class="strip-line">' + val(it.line) + "</p></div>" +
            '<button class="strip-btn" type="button" aria-expanded="' + (i === 0) + '" aria-controls="shade-' + i + '">' +
              (it.tag ? '<span class="caps strip-tag">' + esc(it.tag) + "</span>" : "") +
              '<span class="strip-name">' + esc(it.name) + "</span></button>" +
          "</div>";
        }).join("") + "</div>" +
        '<div class="shd-cta rv">' + waBtn(s.cta) + "</div>" +
      "</div>";
  }

  function renderAtelier() {
    var a = C.atelier;
    $("#atelier").innerHTML =
      '<div class="atl-sticky">' +
        '<div class="wrap atl-head"><div><span class="caps label rv">' + esc(a.label) + "</span>" +
          '<h2 class="h2 rv d1" id="atl-title">' + esc(a.h2) + "</h2></div>" +
          '<p class="lede rv d2">' + esc(a.sub) + "</p></div>" +
        '<div class="atl-track" tabindex="0" aria-label="גלריית הסלון">' + a.images.map(function (im) {
          return '<figure class="atl-item">' + arch(im, "") + '<figcaption class="caps">' + esc(im.cap || "") + "</figcaption></figure>";
        }).join("") + "</div>" +
        '<div class="atl-arrows"><button type="button" class="prev" aria-label="התמונה הקודמת">' +
          '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2l6 6-6 6" fill="none" stroke="currentColor"/></svg></button>' +
          '<button type="button" class="next" aria-label="התמונה הבאה">' +
          '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M11 2L5 8l6 6" fill="none" stroke="currentColor"/></svg></button></div>' +
      "</div>";
  }

  function renderLetter() {
    var l = C.letter;
    var text = esc(l.text).replace("{years}", val(l.years));
    $("#letter").innerHTML =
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

  function renderWords() {
    $("#words").innerHTML =
      '<div class="wrap"><span class="caps label rv">WORDS</span>' +
        '<h2 class="visually-hidden" id="wrd-title">מה אומרות הלקוחות</h2>' +
        '<div class="wrd-list">' + C.words.map(function (w, i) {
          var inner = w.quote
            ? "<blockquote>" + esc(w.quote) + '</blockquote><cite class="caps">' + esc(w.name || "") + "</cite>"
            : ph(w.ph);
          return '<figure class="wrd-card rv d' + i + '">' + inner + "</figure>";
        }).join("") + "</div></div>";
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

  // Videos only play while visible
  function initVideos() {
    var vids = $$("video.vid");
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.15 });
    vids.forEach(function (v) { v.pause(); io.observe(v); });
  }

  // Mirror sheen: one sweep on enter + soft cursor follow on desktop
  function initSheen() {
    if (reduce) return;
    var arches = $$(".arch");
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("swept"); io.unobserve(en.target); } });
    }, { threshold: 0.35 });
    arches.forEach(function (a) { io.observe(a); });
    if (!finePointer) return;
    arches.forEach(function (a) {
      var g = $(".glint", a), target = -140, cur = -140, raf = 0;
      var tick = function () {
        cur += (target - cur) * 0.08;
        g.style.setProperty("--gx", cur.toFixed(2) + "%");
        raf = Math.abs(target - cur) > 0.3 ? requestAnimationFrame(tick) : 0;
      };
      a.addEventListener("pointerenter", function () { a.classList.add("hover"); });
      a.addEventListener("pointerleave", function () { a.classList.remove("hover"); });
      a.addEventListener("pointermove", function (e) {
        var r = a.getBoundingClientRect();
        // glint is 34% wide: map cursor 0..1 to -60%..260% of its own width
        target = -60 + ((e.clientX - r.left) / r.width) * 320;
        if (!raf) raf = requestAnimationFrame(tick);
      });
    });
  }

  function initHeader() {
    var hdr = $(".site-header"), last = window.scrollY, hero = $("#hero");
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

    // Mobile menu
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

    // Floating WhatsApp after the hero
    var fab = $("#fab");
    new IntersectionObserver(function (ents) {
      fab.classList.toggle("show", !ents[0].isIntersecting);
    }).observe(hero);
  }

  // Sticky progress (0..1) of a tall section
  function progress(el) {
    var r = el.getBoundingClientRect();
    var span = r.height - window.innerHeight;
    if (span <= 0) return r.top < 0 ? 1 : 0;
    return Math.min(1, Math.max(0, -r.top / span));
  }

  function initExtensions() {
    var sec = $("#extensions"), e = C.extensions;
    var num = $(".meter-num .n", sec), line = $(".meter-line i", sec), steps = $$(".step", sec);
    var lastG = -1;
    var update = function () {
      var p = progress(sec);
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
    return update;
  }

  function initStraightening() {
    var sec = $("#straightening");
    if (reduce) return;
    new IntersectionObserver(function (ents) {
      sec.classList.toggle("playing", ents[0].isIntersecting);
    }, { threshold: 0.2 }).observe(sec);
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

  function initAtelier() {
    var sec = $("#atelier"), track = $(".atl-track", sec);
    var dist = 0;
    var measure = function () {
      track.style.transform = "";
      if (!desktopMQ.matches) { dist = 0; return; }
      var items = $$(".atl-item", track);
      var last = items[items.length - 1].getBoundingClientRect();
      var padL = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      // RTL: items flow leftwards; move the track right until the last one is in view
      dist = Math.max(0, padL - last.left);
    };
    var update = function () {
      if (!desktopMQ.matches || !dist) return;
      track.style.transform = "translate3d(" + (progress(sec) * dist).toFixed(1) + "px,0,0)";
    };

    // Mobile arrows (RTL: "next" scrolls toward the left)
    var prev = $(".prev", sec), next = $(".next", sec);
    var step = function () { var it = $(".atl-item", track); return it ? it.getBoundingClientRect().width + 28 : 300; };
    var arrows = function () {
      var max = track.scrollWidth - track.clientWidth;
      var x = Math.abs(track.scrollLeft);
      prev.disabled = x < 4;
      next.disabled = x > max - 4;
    };
    prev.addEventListener("click", function () { track.scrollBy({ left: step(), behavior: reduce ? "auto" : "smooth" }); });
    next.addEventListener("click", function () { track.scrollBy({ left: -step(), behavior: reduce ? "auto" : "smooth" }); });
    track.addEventListener("scroll", arrows, { passive: true });
    arrows();

    return { measure: measure, update: update };
  }

  /* ---------- intro ---------- */
  function runIntro() {
    var layer = $("#intro");
    var finish = function () {
      root.classList.remove("intro");
      root.classList.add("no-intro");
      try { sessionStorage.setItem("sh-intro", "1"); } catch (e) {}
    };
    var revealHero = function () { requestAnimationFrame(function () { root.classList.add("hero-ready"); }); };

    if (!root.classList.contains("intro")) { revealHero(); return; }

    var done = false, timers = [];
    var lift = function (fast) {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      if (fast) layer.style.transitionDuration = "500ms";
      layer.classList.add("lift");
      revealHero();
      setTimeout(finish, fast ? 520 : 920);
      ["pointerdown", "keydown", "wheel", "touchmove"].forEach(function (t) { window.removeEventListener(t, skip); });
    };
    var skip = function () { lift(true); };
    ["pointerdown", "keydown", "wheel", "touchmove"].forEach(function (t) { window.addEventListener(t, skip, { passive: true }); });
    layer.classList.add("run");
    timers.push(setTimeout(function () { lift(false); }, 1500));
  }

  /* ---------- boot ---------- */
  renderNav();
  renderHero();
  renderExtensions();
  renderStraightening();
  renderShades();
  renderAtelier();
  renderLetter();
  renderWords();
  renderBooking();
  guardMedia(doc);

  runIntro();
  initReveal();
  initVideos();
  initSheen();
  initHeader();
  initStraightening();
  initShades();
  var extUpdate = initExtensions();
  var atl = initAtelier();

  var ticking = false;
  var onFrame = function () { ticking = false; extUpdate(); atl.update(); };
  var request = function () { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } };
  window.addEventListener("scroll", request, { passive: true });
  var onResize = function () { atl.measure(); request(); };
  window.addEventListener("resize", onResize);
  window.addEventListener("load", onResize);
  onResize();
})();
