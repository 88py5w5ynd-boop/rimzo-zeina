/* v3d — طبقة عرض 3D للصور: هيرو كبير + أقسام، مع ميل وبارالاكس */
(function () {
  'use strict';
  var CFG = window.V3D || {};
  if (!CFG.hero) return;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var css = document.createElement('style');
  css.textContent = [
    '.v3d-stage{position:relative;margin:0;display:grid;place-items:center;perspective:1200px;isolation:isolate}',
    '.v3d-stage img{display:block;width:100%;height:auto;max-height:78vh;object-fit:contain;border-radius:28px;',
    '  box-shadow:0 40px 70px -30px rgba(0,0,0,.45);',
    '  transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) translateZ(0);transition:transform .25s ease-out;will-change:transform}',
    '.v3d-stage::after{content:"";position:absolute;inset:auto 12% -18px;height:36px;border-radius:50%;',
    '  background:radial-gradient(50% 50% at 50% 50%,rgba(0,0,0,.28),rgba(0,0,0,0) 70%);filter:blur(6px);z-index:-1}',
    '.v3d-art{margin:0 0 28px;display:block;perspective:1000px}',
    '.v3d-art img{display:block;width:100%;height:auto;border-radius:24px;box-shadow:0 30px 55px -28px rgba(0,0,0,.42);',
    '  transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .3s ease-out}',
    '.v3d-art figcaption{margin-top:10px;font-size:13px;opacity:.7;text-align:center}',
    '.v3d-fade{opacity:1}',
    '.v3d-in{opacity:1;transform:none}',
    '.v3d-hero-wrap{display:block;width:100%}',
    '.v3d-hero-ov{position:absolute;left:0;right:0;bottom:0;height:56%;z-index:2;pointer-events:none;display:grid;place-items:end center;padding:0 4% 3%}',
    '.v3d-hero-ov .v3d-stage{height:100%;width:100%;display:grid;place-items:end center}',
    '.v3d-hero-ov img{max-height:100%;width:auto;max-width:100%;object-fit:contain;border-radius:0;box-shadow:none;filter:drop-shadow(0 30px 40px rgba(0,0,0,.45))}',
    '.v3d-bg{position:absolute!important;inset:0;width:100%!important;height:100%!important;z-index:0}',
    '.v3d-bg .v3d-stage,.v3d-bg img{width:100%;height:100%;max-height:none;border-radius:0;box-shadow:none}',
    '.v3d-bg img{object-fit:cover;object-position:center}',
    '.v3d-bg .v3d-stage::after{display:none}',
    '@media(max-width:900px){.v3d-stage img{max-height:none;border-radius:22px}}'
  ].join('\n');
  document.head.appendChild(css);

  function tilt(el, img, max) {
    if (reduced) return;
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      img.style.setProperty('--ry', (x * max).toFixed(2) + 'deg');
      img.style.setProperty('--rx', (-y * max * 0.8).toFixed(2) + 'deg');
    });
    el.addEventListener('pointerleave', function () {
      img.style.setProperty('--ry', '0deg'); img.style.setProperty('--rx', '0deg');
    });
  }

  function heroEl() {
    var sels = ['#hero', '.hero', 'section.hero', '[data-stage="hero"]', '.stage--hero', '.panel--hero', '[class*="hero"]'];
    for (var i = 0; i < sels.length; i++) {
      var list = [].slice.call(document.querySelectorAll(sels[i]));
      for (var j = 0; j < list.length; j++) {
        var n = list[j];
        if (n.querySelector('h1') || (n.getBoundingClientRect().height > 240 && n.querySelector('h2,p'))) return n;
      }
    }
    var f = [].slice.call(document.querySelectorAll('section,header')).filter(function (n) { return n.querySelector('h1'); })[0];
    return f || null;
  }

  function buildStage(src) {
    var fig = document.createElement('figure');
    fig.className = 'v3d-stage v3d-fade';
    var img = document.createElement('img');
    img.src = src; img.alt = ''; img.loading = 'eager'; img.decoding = 'async';
    fig.appendChild(img);
    tilt(fig, img, 10);
    return fig;
  }

  var hero = heroEl();

  function doHero() {
    if (!hero) return;
    hero.querySelectorAll('canvas').forEach(function (c) { c.style.display = 'none'; });
    var host = hero.querySelector('[class*="hero3d"],[data-hero3d],.hero-visual,.hero-art,.hero__visual,.hero__art,.hero-media,.hero__media');
    if (!host) { var cv = hero.querySelector('canvas'); if (cv) host = cv.parentElement; }
    var hcs0 = getComputedStyle(hero);
    var hasBgImg = hcs0.backgroundImage && hcs0.backgroundImage !== 'none' && /url\(/.test(hcs0.backgroundImage);
    var hrr0 = hero.getBoundingClientRect();
    var full = hrr0.height > (window.innerHeight || 800) * 0.72;
    if (full) {
      var ov = document.createElement('div');
      ov.className = 'v3d-hero-wrap';
      var st0 = buildStage(CFG.hero);
      ov.appendChild(st0);
      hero.parentNode.insertBefore(ov, hero.nextSibling);
      hero.classList.add('v3d-has-hero');
      document.body.classList.add('has-hero-3d');
      return;
    }
    var stage = buildStage(CFG.hero);
    if (host) {
      var hcs = getComputedStyle(host), hr = host.getBoundingClientRect(), hrr = hero.getBoundingClientRect();
      var isBg = (hcs.position === 'absolute' || hcs.position === 'fixed') || (hr.height > hrr.height * 0.8 && hr.width > hrr.width * 0.8);
      host.innerHTML = '';
      host.appendChild(stage);
      if (isBg) host.classList.add('v3d-bg');
      host.style.minHeight = '0';
      if (!isBg) host.style.width = '100%';
    } else {
      if (hasBgImg) {
        hero.style.backgroundImage = 'none';
        hero.style.backgroundColor = CFG.bg || '#111';
      }
      [].slice.call(hero.querySelectorAll('img,picture,video')).forEach(function (m) {
        var r = m.getBoundingClientRect();
        if (r.width > 180 && r.height > 110) m.style.display = 'none';
      });
      var wrap = document.createElement('div');
      wrap.className = 'v3d-hero-wrap';
      wrap.appendChild(stage);
      hero.appendChild(wrap);
    }
    hero.classList.add('v3d-has-hero');
    document.body.classList.add('has-hero-3d');
  }

  function doSections() {
    var secs = CFG.secs || [];
    if (!secs.length) return;
    var vh = window.innerHeight || 640;
    var picked = [].slice.call(document.querySelectorAll('section')).filter(function (s) {
      if (hero && (s === hero || s.contains(hero))) return false;
      if (/hero/i.test(s.className || '') || /hero/i.test(s.id || '')) return false;
      if (s.querySelector('canvas')) return false;
      var r = s.getBoundingClientRect();
      return r.height >= vh * 0.35 && r.width > 220;
    }).slice(0, secs.length);
    picked.forEach(function (s, i) {
      var spec = secs[i];
      var fig = document.createElement('figure');
      fig.className = 'v3d-art v3d-fade';
      var img = document.createElement('img');
      img.src = spec.img; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      fig.appendChild(img);
      if (spec.cap) { var c = document.createElement('figcaption'); c.textContent = spec.cap; fig.appendChild(c); }
      tilt(fig, img, 7);
      s.insertBefore(fig, s.firstChild);
      for (var k = 0; k < s.children.length; k++) {
        var el = s.children[k];
        if (el === fig) continue;
        var cs = getComputedStyle(el);
        if (cs.position === 'static') el.style.position = 'relative';
        if (cs.zIndex === 'auto') el.style.zIndex = '1';
      }
    });
  }

  doHero();
  doSections();

  var faders = [].slice.call(document.querySelectorAll('.v3d-fade'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('v3d-in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    faders.forEach(function (f) { io.observe(f); });
  } else { faders.forEach(function (f) { f.classList.add('v3d-in'); }); }

  if (!reduced) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        faders.forEach(function (f) {
          var img = f.querySelector('img');
          if (!img) return;
          var r = f.getBoundingClientRect();
          var off = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
          if (Math.abs(off) < 1.2) img.style.transform = 'translate3d(0,' + (off * -14).toFixed(1) + 'px,0) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))';
        });
      });
    }, { passive: true });
  }
  document.body.classList.add('v3d-ready');
})();
