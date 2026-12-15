// Qadar-e-Rizq Design 04 - Animations layer (Chat 3, panel-approved list, 2026-12-01)
// Vanilla JS only, no libraries. Every behaviour degrades to a complete, visible
// page when this file does not run. No reduced-motion checks anywhere, by design.
(function () {
  'use strict';
  document.body.classList.add('qr-anim');
  /* Preloader: shows once per session, hides on load with safety timeout */
  (function () {
    var pre = document.getElementById('qrPreloader');
    if (!pre) return;
    var seen = false;
    try { seen = sessionStorage.getItem('qr-preloaded') === '1'; } catch (e) {}
    if (seen) { pre.classList.add('qr-done'); setTimeout(function(){ pre.remove(); }, 60); return; }
    try { sessionStorage.setItem('qr-preloaded', '1'); } catch (e) {}
    var start = Date.now();
    function hide() {
      var wait = Math.max(0, 650 - (Date.now() - start));
      setTimeout(function () {
        pre.classList.add('qr-done');
        setTimeout(function () { if (pre.parentNode) pre.remove(); }, 600);
      }, wait);
    }
    var heroImg = document.querySelector('.hero-img');
    function heroReady() { return !heroImg || (heroImg.complete && heroImg.naturalWidth > 0); }
    function hideWhenReady() { if (heroReady()) hide(); else setTimeout(hideWhenReady, 120); }
    if (document.readyState === 'complete') hideWhenReady();
    else window.addEventListener('load', hideWhenReady);
    setTimeout(hide, 6000);
  })();


  /* ---------- 6. Header shadow on scroll ---------- */
  /* The mobile bar has NO scroll behaviour (Snow's order, 2026-12-03): it is
     always fixed in place by style.css and is never touched here. */
  var header = document.querySelector('.site-header');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('qr-scrolled', y > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- 7. Section heading underline draw-in (decoration only) ---------- */
  var heads = Array.prototype.slice.call(document.querySelectorAll('h2, .section-label'));
  heads.forEach(function (h) { h.classList.add('qr-head'); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('qr-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.2 });
    heads.forEach(function (h) { io.observe(h); });
  } else {
    heads.forEach(function (h) { h.classList.add('qr-in'); });
  }

  /* ---------- 4. FAQ accordion: smooth height, one open at a time ----------
     Capture-phase handler on document runs before script.js's own FAQ toggle,
     which is stopped so the two never fight. Answers are visible with JS off
     (anim.css); here we collapse the closed ones on init, then animate. */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll('.faq-item'));
  function faqAnswer(item) { return item.querySelector('.faq-a'); }
  function closeItem(item, animate) {
    var a = faqAnswer(item); if (!a) return;
    var q = item.querySelector('.faq-q');
    item.classList.remove('open');
    if (q) q.setAttribute('aria-expanded', 'false');
    if (!animate) { a.style.display = 'none'; a.style.height = ''; return; }
    a.style.height = a.scrollHeight + 'px';
    void a.offsetHeight;
    a.style.transition = 'height .28s ease, opacity .28s ease';
    a.style.height = '0px'; a.style.opacity = '0';
    setTimeout(function () {
      a.style.display = 'none'; a.style.height = ''; a.style.opacity = ''; a.style.transition = '';
    }, 290);
  }
  function openItem(item) {
    var a = faqAnswer(item); if (!a) return;
    var q = item.querySelector('.faq-q');
    item.classList.add('open');
    if (q) q.setAttribute('aria-expanded', 'true');
    a.style.display = 'block';
    var target = a.scrollHeight;
    a.style.height = '0px'; a.style.opacity = '0';
    void a.offsetHeight;
    a.style.transition = 'height .28s ease, opacity .28s ease';
    a.style.height = target + 'px'; a.style.opacity = '1';
    setTimeout(function () { a.style.height = ''; a.style.opacity = ''; a.style.transition = ''; }, 290);
  }
  faqItems.forEach(function (item) { if (!item.classList.contains('open')) closeItem(item, false); });
  document.addEventListener('click', function (e) {
    var q = e.target.closest ? e.target.closest('.faq-q') : null;
    if (!q) return;
    e.stopPropagation();
    var item = q.closest('.faq-item'); if (!item) return;
    var willOpen = !item.classList.contains('open');
    faqItems.forEach(function (other) {
      if (other !== item && other.classList.contains('open')) closeItem(other, true);
    });
    if (willOpen) openItem(item); else closeItem(item, true);
  }, true);

  /* ---------- 3. Lightbox: crossfade on next/previous, fade on close ----------
     Open fade is pure CSS (.lightbox:not([hidden]) animation). Here we restart
     the image animation whenever the lightbox image source changes, and fade
     the box out before script.js's close path would hide it instantly. */
  var lb = document.getElementById('lightbox');
  if (lb) {
    new MutationObserver(function () {
      var img = lb.querySelector('img'); if (!img) return;
      img.classList.remove('qr-lb-img-in'); void img.offsetWidth; img.classList.add('qr-lb-img-in');
    }).observe(lb, { attributes: true, attributeFilter: ['src'], subtree: true });

    function fadeClose() {
      lb.classList.add('qr-lb-closing');
      setTimeout(function () { lb.hidden = true; lb.classList.remove('qr-lb-closing'); }, 180);
    }
    document.addEventListener('click', function (e) {
      if (lb.hidden) return;
      var t = e.target;
      if (t.classList && (t.classList.contains('lb-close') || t === lb)) {
        e.stopPropagation(); fadeClose();
      }
    }, true);
    document.addEventListener('keydown', function (e) {
      if (!lb.hidden && e.key === 'Escape') { e.stopPropagation(); fadeClose(); }
    }, true);
  }

  /* ================= DESKTOP STRENGTHENING (2026-12-03) =================
     Runs only on wide, hover-capable screens. Mobile behaviour is untouched. */
  var desktopMq = window.matchMedia('(min-width: 1025px) and (hover: hover) and (pointer: fine)');
  if (desktopMq.matches) {

    /* 4. Home hero photo parallax drift on scroll.
       Uses the standalone `translate` property, which composes with (never
       fights) the ken-burns `transform` animation already on the photo. */
    var heroImg = document.querySelector('.hero-img');
    if (heroImg && 'translate' in heroImg.style) {
      var ticking = false;
      function drift() {
        ticking = false;
        var y = window.scrollY || window.pageYOffset;
        var hero = document.querySelector('.hero');
        var limit = hero ? hero.offsetTop + hero.offsetHeight : 600;
        if (y < limit) heroImg.style.translate = '0 ' + Math.min(18, Math.round(y * 0.05)) + 'px';
      }
      window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; window.requestAnimationFrame(drift); }
      }, { passive: true });
      drift();
    }
  }
  /* ================= BILAL ANIMATION SET (v6) =================
     Ported from Bilal Hussain Legal Tech: word spans start at opacity .001
     + blur + translateY; containers start at opacity 0 + translate/scale.
     Cards wait until fully in view (Sardar scroll rule); safety timers
     guarantee content is never left blank. Same easing throughout. */
  var EASE = "cubic-bezier(.22,1,.36,1)";
  function safe(fn) { try { fn(); } catch (e) { if (window.console) console.warn(e); } }
  function revealEl(el, delay) {
    var mobile = window.innerWidth <= 809;
    var dur = mobile ? ".45s" : ".9s";
    el.style.transition = "opacity " + dur + " " + EASE + " " + (delay || 0) + "ms, transform " + dur + " " + EASE + " " + (delay || 0) + "ms, filter " + dur + " " + EASE + " " + (delay || 0) + "ms";
    el.style.opacity = "1";
    el.style.transform = "none";
    el.style.filter = "none";
    el.dataset.qrShown = "1";
  }
  function fullyInView(el) {
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (r.height > vh) return r.top < vh * 0.5;
    return r.top >= -2 && r.bottom <= vh + 2;
  }
  safe(function () {
    /* --- Word-by-word blur reveal for headings and hero text --- */
    var wordHosts = Array.prototype.slice.call(document.querySelectorAll(
      "h1, h2, .hero-sub, .page-head p, .mission-quote, .ramadan-hero-mission, .head-title"
    ));
    var wordSpansAll = [];
    var pending = [];
    wordHosts.forEach(function (host) {
      if (host.querySelector("a,img,button")) return;
      var text = host.textContent.replace(/\s+/g, " ").trim();
      if (!text) return;
      var words = text.split(" ");
      host.classList.add("qr-words-host");
      host.textContent = "";
      var spans = words.map(function (w, i) {
        var sp = document.createElement("span");
        sp.className = "qr-word";
        sp.textContent = w;
        sp.style.opacity = "0.001";
        sp.style.filter = "blur(8px)";
        sp.style.transform = "translateY(12px)";
        host.appendChild(sp);
        if (i < words.length - 1) host.appendChild(document.createTextNode(" "));
        wordSpansAll.push(sp);
        return sp;
      });
      pending.push({ el: host, spans: spans, card: false, seenAt: 0, done: false });
    });
    /* --- Container reveals --- */
    var CARD_SEL = ".card, .work-row, .gallery-item, .faq-item, .photo-row figure";
    var contEls = Array.prototype.slice.call(document.querySelectorAll(
      CARD_SEL + ", .support-band, .bank-card, .step-strip, .chairman-card, .detail-hero, .empty-state.hero-state, .cta .wrap, .trust-strip, .strip-grid .block, .locality, .closing-card, .guide-block"
    ));
    /* Home pinned scene owns its cards on desktop; exclude them here */
    var pinCards = [];
    var cardsGrid = document.querySelector(".cards");
    var pinSection = cardsGrid ? cardsGrid.closest("section") : null;
    var usePin = pinSection && window.matchMedia("(min-width: 1025px)").matches;
    if (usePin) pinCards = Array.prototype.slice.call(cardsGrid.querySelectorAll(".card"));
    contEls.forEach(function (el) {
      if (pinCards.indexOf(el) >= 0) return;
      el.classList.add("qr-cont");
      el.style.opacity = "0";
      el.style.transform = "translateY(24px) scale(.98)";
      el.style.filter = "blur(4px)";
      var sibs = el.parentNode ? Array.prototype.filter.call(el.parentNode.children, function (c) { return c.classList && c.classList.contains("qr-cont"); }) : [];
      var idx = Math.max(0, sibs.indexOf(el));
      pending.push({ el: el, spans: null, card: el.matches(CARD_SEL), seenAt: 0, done: false, delay: Math.min(idx, 4) * 70 });
    });
    function show(item) {
      if (item.done) return;
      item.done = true;
      var STAG = window.innerWidth <= 809 ? 16 : 45;
      if (item.spans) {
        item.spans.forEach(function (sp, i) { revealEl(sp, i * STAG); });
        setTimeout(function () {
          item.spans.forEach(function (sp) {
            if (sp.getClientRects().length) sp.style.display = "inline";
            sp.style.transform = "none";
          });
        }, item.spans.length * STAG + 1000);
      } else revealEl(item.el, item.delay || 0);
    }
    function check() {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var now = Date.now();
      pending.forEach(function (item) {
        if (item.done) return;
        var r = item.el.getBoundingClientRect();
        if (r.height === 0 && r.width === 0) return;
        if (!(r.bottom > 0 && r.top < vh)) return;
        if (!item.seenAt) item.seenAt = now;
        if (item.card) {
          var mobile = window.innerWidth <= 809;
          var ready = mobile ? (r.top < vh * 0.85 && r.bottom > vh * 0.1) : fullyInView(item.el);
          if (ready) show(item);
          else if (now - item.seenAt > (mobile ? 600 : 1500)) show(item);
        } else if (r.top < vh * 0.92) show(item);
      });
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function () { check(); }, { threshold: [0, 0.25, 0.6, 0.9, 1] });
      pending.forEach(function (item) { io.observe(item.el); });
    }
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    setTimeout(check, 250);
    setInterval(check, 500);
    setInterval(function () {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      wordSpansAll.forEach(function (sp) {
        if (sp.dataset.qrShown) return;
        var r = sp.getBoundingClientRect();
        if ((r.height || r.width) && r.bottom > 0 && r.top < vh) revealEl(sp, 0);
      });
    }, 2000);
    setTimeout(function () {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      pending.forEach(function (item) {
        if (item.done) return;
        var r = item.el.getBoundingClientRect();
        if ((r.height || r.width) && r.bottom > 0 && r.top < vh) show(item);
      });
    }, 15000);

    /* --- Pinned scroll scene: Home work cards (Bilal Process pattern) ---
       The section pins once fully in view; further scrolling drives the
       card reveals and the progress line; then the page moves on. */
    if (usePin && pinCards.length) {
      var wrap = document.createElement("div");
      wrap.className = "qr-pin-wrap";
      pinSection.parentNode.insertBefore(wrap, pinSection);
      wrap.appendChild(pinSection);
      pinSection.classList.add("qr-pinned");
      wrap.style.height = "340vh";
      var bar = document.createElement("div");
      bar.className = "qr-pin-progress";
      bar.innerHTML = "<i></i>";
      pinSection.querySelector(".wrap").appendChild(bar);
      var fill = bar.querySelector("i");
      pinCards.forEach(function (c) {
        c.classList.add("qr-pin-card");
        c.style.opacity = "0";
        c.style.transform = "translateY(48px) scale(.92)";
        c.style.filter = "blur(8px)";
      });
      var shown = pinCards.map(function () { return false; });
      function pop(p) { return 1 - Math.pow(1 - p, 3); }
      function pinCheck() {
        var r = wrap.getBoundingClientRect();
        var vh = window.innerHeight || 800;
        var total = wrap.offsetHeight - vh;
        var prog = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
        fill.style.width = Math.round(Math.min(1, prog / 0.92) * 100) + "%";
        var ATS = [0.05, 0.30, 0.55, 0.80];
        pinCards.forEach(function (c, i) {
          var at = ATS[i] !== undefined ? ATS[i] : 0.06 + i * 0.26;
          var local = Math.min(1, Math.max(0, (prog - at) / 0.12));
          var prevShown = i === 0 || shown[i - 1];
          if (local > 0 && !shown[i] && prevShown && (fullyInView(c) || prog > 0.96)) {
            shown[i] = true;
            c.style.transition = "opacity .8s " + EASE + ", transform .8s " + EASE + ", filter .8s " + EASE;
            c.style.opacity = "1";
            c.style.transform = "none";
            c.style.filter = "none";
          }
          if (prog >= 0.99 && !shown[i]) { shown[i] = true; c.style.opacity = "1"; c.style.transform = "none"; c.style.filter = "none"; }
        });
      }
      window.addEventListener("scroll", pinCheck, { passive: true });
      window.addEventListener("resize", pinCheck);
      pinCheck();
      /* safety: reveal a card only if its scroll stage passed long ago and
         it somehow stayed hidden, or the scene has been scrolled past.
         Never reveal ahead of the scroll sequence. */
      setInterval(function () {
        var r = wrap.getBoundingClientRect();
        var vh = window.innerHeight || 800;
        var total = wrap.offsetHeight - vh;
        var prog = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
        var ATS2 = [0.05, 0.30, 0.55, 0.80];
        pinCards.forEach(function (c, i) {
          if (shown[i]) return;
          var at = ATS2[i] !== undefined ? ATS2[i] : 0.05 + i * 0.25;
          if (prog > at + 0.25 || r.bottom < vh * 0.5) {
            shown[i] = true; c.style.opacity = "1"; c.style.transform = "none"; c.style.filter = "none";
          }
        });
      }, 1000);
    }
  });
  /* --- Mobile bar fades away at the footer credit (Bilal WhatsApp pattern) --- */
  safe(function () {
    var barEl = document.querySelector(".mobile-bar");
    var credit = document.querySelector(".footer-bottom");
    if (!barEl || !credit || !("IntersectionObserver" in window)) return;
    var waFloat = document.querySelector(".qr-wa-float");
    var cio = new IntersectionObserver(function (entries) {
      var vis = entries.some(function (e) { return e.isIntersecting; });
      /* mobile bar stays pinned at all times (Sardar, v19) */
      if (waFloat) waFloat.classList.toggle("qr-wa-hidden", vis);
    }, { threshold: 0.4 });
    cio.observe(credit);
  });

})();
