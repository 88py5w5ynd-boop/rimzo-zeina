(function () {
  'use strict';

  var header = document.getElementById('header');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* هيدر */
  var progress = document.getElementById('progress');

  function onScroll() {
    if (window.scrollY > 8) header.classList.add('is-scrolled');
    else header.classList.remove('is-scrolled');

    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      progress.style.width = Math.min(100, Math.max(0, pct)) + '%';
    }
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ظهور العناصر */
  var revealItems = [].slice.call(document.querySelectorAll('[data-reveal]'));

  if (!('IntersectionObserver' in window) || reduce) {
    revealItems.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    revealItems.forEach(function (el) { io.observe(el); });
  }

  /* الفلاتر */
  var filters = [].slice.call(document.querySelectorAll('.filter'));
  var cards = [].slice.call(document.querySelectorAll('.card'));
  var grid = document.getElementById('grid');

  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-filter');

      filters.forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });

      var shown = 0;
      cards.forEach(function (card) {
        var match = value === 'all' || card.getAttribute('data-cat') === value;
        card.classList.toggle('is-hidden', !match);
        if (match) {
          card.style.setProperty('--i', shown);
          shown++;
          card.classList.add('is-in');
        }
      });

      if (grid) grid.setAttribute('data-count', shown);
    });
  });

  /* ميل بسيط للموبايلات في الهيرو */
  var visual = document.querySelector('.hero-visual');
  var phones = [].slice.call(document.querySelectorAll('.phone'));
  var pointerFine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  if (visual && phones.length && pointerFine && !reduce) {
    var tx = 0, ty = 0, raf = null;

    function apply() {
      raf = null;
      phones.forEach(function (phone, i) {
        var depth = (i - 1) * 6;
        phone.style.setProperty('--px', (tx * depth).toFixed(2) + 'px');
        phone.style.setProperty('--py', (ty * depth).toFixed(2) + 'px');
        phone.style.translate = (tx * depth).toFixed(2) + 'px ' + (ty * depth * 0.6).toFixed(2) + 'px';
      });
    }

    window.addEventListener('pointermove', function (e) {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(apply);
    }, { passive: true });
  }

  /* السنة */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* شبكة أمان: لو أي عنصر لسه مخفي بعد ٣ ثواني، نظهره */
  setTimeout(function () {
    revealItems.forEach(function (el) { el.classList.add('is-in'); });
  }, 3000);
})();
