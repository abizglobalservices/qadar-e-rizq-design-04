// Qadar-e-Rizq Design 04 - Animations layer (Chat 3, panel-approved list, 2026-12-01)
// Vanilla JS only, no libraries. Every behaviour degrades to a complete, visible
// page when this file does not run. No reduced-motion checks anywhere, by design.
(function () {
  'use strict';
  document.body.classList.add('qr-anim');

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

    /* 2. Scroll-into-view fade-up for section blocks.
       The pre-state class is added here, by JS, so no-JS pages are complete.
       Safety: a sweep after 3.5s reveals anything the observer has not fired
       on, and without IntersectionObserver everything is revealed at once. */
    var revealEls = Array.prototype.slice.call(document.querySelectorAll(
      'h2, .card, .work-row, .support-band, .photo-break, .bank-card, ' +
      '.step-strip, .chairman-card, .gallery-item, .faq-item'
    ));
    revealEls.forEach(function (el) {
      el.classList.add('qr-reveal');
      var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) {
        return c.classList && c.classList.contains('qr-reveal');
      });
      var idx = sibs.indexOf(el);
      el.style.transitionDelay = Math.min(idx, 4) * 60 + 'ms';
    });
    function reveal(el) {
      el.classList.add('qr-in');
      setTimeout(function () { el.classList.remove('qr-reveal'); el.style.transitionDelay = ''; }, 1100);
    }
    if ('IntersectionObserver' in window) {
      var rio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { reveal(e.target); rio.unobserve(e.target); }
        });
      }, { threshold: 0.1 });
      revealEls.forEach(function (el) { rio.observe(el); });
      setTimeout(function () {
        revealEls.forEach(function (el) { if (!el.classList.contains('qr-in')) reveal(el); });
      }, 3500);
    } else {
      revealEls.forEach(reveal);
    }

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
})();
