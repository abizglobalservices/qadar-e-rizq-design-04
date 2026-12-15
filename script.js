// Design 04 - Clean White Minimal
// Progressive enhancement flag: style.css hides closed FAQ answers only under
// html.js, so every answer stays fully visible when JavaScript is off.
document.documentElement.classList.add('js');
// BANK_DETAILS is a client-editable setting (WordPress admin). Values are NOT rendered on the site while empty.
var BANK_DETAILS = { bankName: "", accountTitle: "", accountNumber: "", iban: "" };
document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  // Gallery filter
  var filterBtns = document.querySelectorAll('.filters button');
  var items = document.querySelectorAll('.gallery-item');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var f = btn.getAttribute('data-filter');
      items.forEach(function (item) {
        item.style.display = (f === 'all' || item.getAttribute('data-category') === f) ? '' : 'none';
      });
    });
  });
  // Gallery filter notes: show the text block that matches the active filter
  var filterNotes = document.querySelectorAll('.filter-note');
  if (filterBtns.length && filterNotes.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        filterNotes.forEach(function (note) {
          note.hidden = note.getAttribute('data-note') !== f;
        });
      });
    });
  }
  // Lightbox with keyboard navigation - initialises on any page that has
  // .tile[data-full] buttons plus a #lightbox element (Gallery page and the
  // work detail pages). Pages without tiles or a lightbox are untouched.
  var lb = document.getElementById('lightbox');
  if (lb) {
    var tiles = Array.prototype.slice.call(document.querySelectorAll('.tile[data-full]'));
    var lbImg = null, lbCap = lb.querySelector('.lb-cap'), cur = 0;
    function ensureLbImg() {
      if (!lbImg) {
        lbImg = document.createElement('img');
        lbImg.alt = '';
        lbCap.parentNode.insertBefore(lbImg, lbCap);
      }
    }
    function visibleTiles() { return tiles.filter(function (t) { var host = t.closest('figure') || t.parentNode; return !host || host.style.display !== 'none'; }); }
    function show(i) {
      var vis = visibleTiles(); if (!vis.length) return;
      cur = (i + vis.length) % vis.length;
      ensureLbImg();
      lbImg.src = vis[cur].getAttribute('data-full');
      lbImg.alt = vis[cur].querySelector('img').alt;
      lbCap.textContent = vis[cur].getAttribute('data-caption');
    }
    tiles.forEach(function (t) { t.addEventListener('click', function () { lb.hidden = false; show(visibleTiles().indexOf(t)); }); });
    function close() { lb.hidden = true; }
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(cur - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
  }
  // FAQ accordion
  document.querySelectorAll('.faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      var item = q.closest('.faq-item');
      var open = item.classList.toggle('open');
      q.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  // Contact form validation + success (no backend)
  var form = document.querySelector('.contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('[name="name"]');
      var phone = form.querySelector('[name="phone"]');
      var msg = form.querySelector('[name="message"]');
      var err = form.querySelector('.form-error');
      var ok = form.querySelector('.form-success');
      var problem = '';
      if (!name.value.trim()) problem = 'Please enter your name.';
      else if (!phone.value.trim()) problem = 'Please enter your phone number.';
      else if (!msg.value.trim()) problem = 'Please enter your message.';
      if (err) err.textContent = problem;
      if (problem) return;
      if (ok) { ok.style.display = 'block'; ok.textContent = 'Thank you, ' + name.value.trim() + '. Your message has reached our hearts, and we will reply soon. If it is urgent, please call us on +92 321 4300144.'; }
      form.reset();
    });
  }
});
