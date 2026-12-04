/* CECS Engineering (Pvt) Ltd — site behaviour */
(function () {
  'use strict';

  /* ===== SETTINGS YOU MAY EDIT ===== */
  // Optional: paste your Formspree (or similar) endpoint, e.g. "https://formspree.io/f/xxxxxxxx".
  // If left empty, the quote form opens the visitor's email app addressed to QUOTE_EMAIL.
  var FORM_ENDPOINT = '';
  var QUOTE_EMAIL = 'info@cecsengineering.com';

  // Indicative build rates in USD per sq.ft [Standard, Modern, Premium]
  var RATES = {
    Residential: { Standard: 95,  Modern: 125, Premium: 175 },
    Commercial:  { Standard: 110, Modern: 145, Premium: 200 },
    Renovation:  { Standard: 70,  Modern: 95,  Premium: 135 },
    Industrial:  { Standard: 60,  Modern: 80,  Premium: 110 }
  };
  /* ================================= */

  var $ = function (id) { return document.getElementById(id); };

  /* Sticky header shadow */
  var header = $('site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var menuBtn = $('menu-btn'), mobileMenu = $('mobile-menu');
  menuBtn.addEventListener('click', function () {
    var open = mobileMenu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  mobileMenu.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      mobileMenu.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });

  /* Scroll-reveal */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ===== Cost estimator ===== */
  var SQM = 0.092903;
  var unit = 'sqft';
  var typeEl = $('est-type'), finishEl = $('est-finish'), floorsEl = $('est-floors');
  var areaEl = $('est-area'), rangeEl = $('est-range');

  function money(n) {
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e3) return '$' + Math.round(n / 1e3) + 'K';
    return '$' + Math.round(n);
  }
  function moneyFull(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function areaSqft() {
    var v = parseFloat(areaEl.value) || 0;
    return unit === 'sqft' ? v : v / SQM;
  }

  function calc() {
    var type = typeEl.value, finish = finishEl.value, floors = parseInt(floorsEl.value, 10);
    var sqft = Math.max(areaSqft(), 0);
    var floorMult = floors >= 4 ? 1.06 : floors === 3 ? 1.03 : 1;
    var rate = RATES[type][finish] * floorMult;
    var mid = sqft * rate;
    var low = mid * 0.94, high = mid * 1.08;

    $('res-range').textContent = money(low) + ' – ' + money(high);
    $('res-rate').textContent = '$' + Math.round(rate) + ' / sq.ft';
    $('res-area-txt').textContent = fmt(sqft) + ' sq.ft (' + fmt(sqft * SQM) + ' m²)';
    $('res-civil').textContent = moneyFull(mid * 0.48);
    $('res-finishes').textContent = moneyFull(mid * 0.32);
    $('res-mep').textContent = moneyFull(mid * 0.20);

    var months = 3 + sqft / 2800 + (floors - 2) * 0.5;
    if (type === 'Renovation') months *= 0.7;
    var lo = Math.max(2, Math.round(months - 1)), hi = Math.max(lo + 1, Math.round(months + 1));
    $('res-timeline').textContent = lo + ' – ' + hi + ' months';

    $('send-estimate-btn').dataset.summary =
      'Estimated Scope: ' + type + ' (' + fmt(sqft) + ' sqft, ' + floors + ' floor(s), ' + finish +
      ' finish). Indicative Budget: ' + money(low) + ' – ' + money(high) + '.';
  }

  function setUnit(next) {
    if (next === unit) return;
    var sqft = areaSqft();
    unit = next;
    if (unit === 'sqft') {
      areaEl.min = 300; areaEl.max = 50000; rangeEl.min = 500; rangeEl.max = 50000; rangeEl.step = 500;
      areaEl.value = Math.round(sqft);
    } else {
      areaEl.min = 28; areaEl.max = 4645; rangeEl.min = 50; rangeEl.max = 4645; rangeEl.step = 50;
      areaEl.value = Math.round(sqft * SQM);
    }
    rangeEl.value = areaEl.value;
    document.querySelectorAll('.unit-btn').forEach(function (b) {
      b.classList.toggle('active', b.dataset.unit === unit);
    });
    calc();
  }

  document.querySelectorAll('.unit-btn').forEach(function (b) {
    b.addEventListener('click', function () { setUnit(b.dataset.unit); });
  });
  areaEl.addEventListener('input', function () { rangeEl.value = areaEl.value; calc(); });
  rangeEl.addEventListener('input', function () { areaEl.value = rangeEl.value; calc(); });
  [typeEl, finishEl, floorsEl].forEach(function (el) { el.addEventListener('change', calc); });
  calc();

  /* Push estimate into quote form */
  $('send-estimate-btn').addEventListener('click', function () {
    var details = $('quote-details');
    var svc = $('quote-service');
    var type = typeEl.value;
    if ([].some.call(svc.options, function (o) { return o.value === type; })) svc.value = type;
    var existing = details.value.replace(/^Estimated Scope:[^\n]*\n*/, '');
    details.value = this.dataset.summary + (existing ? '\n\n' + existing : '');
    $('contact').scrollIntoView({ behavior: 'smooth' });
    setTimeout(function () { details.focus({ preventScroll: true }); }, 600);
  });

  /* ===== Project filter ===== */
  var filterBtns = document.querySelectorAll('.filter-btn');
  var cards = document.querySelectorAll('.project-card');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.dataset.filter;
      filterBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
      cards.forEach(function (c) {
        var show = f === 'all' || c.dataset.category === f;
        c.classList.toggle('hidden-card', !show);
        if (show) c.classList.add('visible');
      });
    });
  });

  /* ===== Quote form ===== */
  var form = $('quote-form'), banner = $('quote-success'), card = form.parentElement;
  var required = form.querySelectorAll('[required]');

  function validate() {
    var ok = true;
    required.forEach(function (el) {
      var good = el.value.trim() !== '' && (el.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value));
      el.classList.toggle('invalid', !good);
      if (!good) ok = false;
    });
    return ok;
  }
  required.forEach(function (el) {
    el.addEventListener('input', function () { el.classList.remove('invalid'); });
  });

  function showSuccess(ref) {
    $('quote-ref').textContent = ref;
    banner.classList.add('show');
    card.classList.add('sent');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) { form.querySelector('.invalid').focus(); return; }

    var ref = 'CECS-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
    var data = {
      reference: ref,
      name: $('quote-name').value.trim(),
      phone: $('quote-phone').value.trim(),
      email: $('quote-email').value.trim(),
      service: $('quote-service').value,
      location: $('quote-location').value.trim(),
      details: $('quote-details').value.trim()
    };

    if (FORM_ENDPOINT) {
      fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) {
        if (!r.ok) throw new Error('Request failed');
        showSuccess(ref);
      }).catch(function () {
        alert('Sorry, we could not send your request. Please call +94 11 284 7900 or email ' + QUOTE_EMAIL + '.');
      });
    } else {
      var body = 'Reference: ' + ref + '\nName: ' + data.name + '\nPhone: ' + data.phone +
        '\nEmail: ' + data.email + '\nService: ' + data.service + '\nLocation: ' + data.location +
        '\n\n' + data.details;
      window.location.href = 'mailto:' + QUOTE_EMAIL + '?subject=' +
        encodeURIComponent('Quote Request ' + ref + ' - ' + data.service) + '&body=' + encodeURIComponent(body);
      showSuccess(ref);
    }
  });

  $('quote-reset').addEventListener('click', function () {
    form.reset();
    banner.classList.remove('show');
    card.classList.remove('sent');
  });
})();
