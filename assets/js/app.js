/* app.js — زينة */
window.afterBind = function () {
  var D = window.DATA, m = window.money, wa = window.waLink;
  var prods = D.products || [];

  function card(p, i) {
    return '<article class="prod rv" data-cat="' + (p.cat || '') + '" style="transition-delay:' + (i % 3) * 60 + 'ms">' +
      '<div class="prod-img">' + (p.badge ? '<span class="badge">' + p.badge + '</span>' : '') +
      '<img src="' + p.img + '" alt="' + p.name + '" loading="lazy" width="900" height="900"></div>' +
      '<div class="prod-body"><span class="cat">' + (p.cat || '') + '</span><h3>' + p.name + '</h3>' +
      '<p>' + p.desc + '</p><div class="prod-foot"><span class="price">' + m(p.price) + ' <small>ج.م</small></span>' +
      (p.unit ? '<span class="unit">' + p.unit + '</span>' : '') + '</div>' +
      '<a class="btn small" target="_blank" rel="noopener" href="' + wa('عايزة أطلب: ' + p.name) + '">اطلب دي</a>' +
      '</div></article>';
  }

  var grid = document.getElementById('prod-grid');
  grid.innerHTML = prods.map(card).join('');

  /* فلاتر الأقسام */
  var cats = [];
  prods.forEach(function (p) { if (p.cat && cats.indexOf(p.cat) < 0) cats.push(p.cat); });
  var chips = document.getElementById('cats');
  chips.innerHTML = '<button class="chip on" data-cat="">الكل</button>' + cats.map(function (c) {
    return '<button class="chip" data-cat="' + c + '">' + c + '</button>';
  }).join('');
  chips.addEventListener('click', function (e) {
    var b = e.target.closest('.chip');
    if (!b) return;
    [].forEach.call(chips.querySelectorAll('.chip'), function (x) { x.classList.remove('on'); });
    b.classList.add('on');
    var c = b.getAttribute('data-cat');
    [].forEach.call(grid.querySelectorAll('.prod'), function (el) {
      var show = !c || el.getAttribute('data-cat') === c;
      el.style.display = show ? '' : 'none';
    });
  });

  document.getElementById('tier-grid').innerHTML = (D.tiers || []).map(function (t, i) {
    return '<div class="tier rv" style="transition-delay:' + i * 70 + 'ms"><span>' + t.name + '</span>' +
      '<b>' + m(t.price) + '</b><small>ج.م / القطعة — ' + (t.note || '') + '</small></div>';
  }).join('');

  document.getElementById('why-list').innerHTML = (D.why || []).map(function (w) {
    return '<div class="why"><b>' + w.title + '</b><span>' + w.text + '</span></div>';
  }).join('');

  document.getElementById('rev-grid').innerHTML = (D.reviews || []).map(function (r) {
    return '<figure class="rev rv"><blockquote>' + r.text + '</blockquote>' +
      '<figcaption><b>' + r.name + '</b><span>' + r.city + '</span></figcaption></figure>';
  }).join('');

  document.getElementById('ship-list').innerHTML = (D.shipping || []).map(function (s) {
    return '<div class="ship-row"><span>' + s.label + '</span><b>' + (Number(s.price) ? m(s.price) + ' ج.م' : 'مجانًا') +
      '</b><small>' + (s.note || '') + '</small></div>';
  }).join('');
};
