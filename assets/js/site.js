/* زينة — تشغيل الصفحات: الأقسام، المنتجات، السلة، واتساب */
(function () {
  var Z = window.Z;
  var ICON_PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

  function q(sel, root) { return (root || document).querySelector(sel); }
  function qa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  /* ---------- بيانات المحل في كل مكان ---------- */
  function paintSettings() {
    var s = Z.data().settings;
    qa('[data-phone-text]').forEach(function (el) { el.textContent = s.phone; });
    qa('[data-address-text]').forEach(function (el) { el.textContent = s.address; });
    qa('[data-hours-text]').forEach(function (el) { el.textContent = s.hours; });
    qa('[data-delivery-text]').forEach(function (el) { el.textContent = s.delivery; });
    qa('[data-tel-link]').forEach(function (el) { if (s.phone === '0100 0000 0000') el.removeAttribute('href');
      else el.setAttribute('href', 'tel:' + String(s.phone).replace(/[^\d+]/g, ''));  });
    qa('[data-wa-link]').forEach(function (el) {
      if (el.hasAttribute('data-wa-product')) return;
      var msg = el.getAttribute('data-wa-msg') || 'السلام عليكم، عايز أستفسر عن التوزيعات والهدايا';
      el.setAttribute('href', Z.waUrl(msg));
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener');
    });
    var y = q('#year'); if (y) y.textContent = new Date().getFullYear();
    var fc = q('[data-foot-cats]');
    if (fc) {
      fc.innerHTML = Z.data().categories.map(function (c) {
        return '<li><a href="shop.html?cat=' + encodeURIComponent(c.id) + '">' + Z.esc(c.name) + '</a></li>';
      }).join('');
    }
  }

  /* ---------- كروت ---------- */
  function cardHTML(p) {
    var pr = Z.priceOf(p);
    var img = p.image || 'assets/img/farah-box.svg';
    var oldP = (p.oldPrice && p.oldPrice > pr.final) ? p.oldPrice : (pr.off > 0 ? pr.base : 0);
    var badge = pr.pct > 0 ? '<span class="badge">-' + pr.pct + '٪</span>' : (oldP > 0 ? '<span class="badge gold">عرض</span>' : '');
    var url = 'product.html?p=' + encodeURIComponent(p.slug);
    return '<article class="card">' +
      '<div class="card-media">' + badge +
        '<a href="' + url + '" tabindex="-1" aria-hidden="true"><img src="' + Z.esc(img) + '" alt="' + Z.esc(p.name) + '" loading="lazy" width="400" height="450"></a>' +
      '</div>' +
      '<div class="card-body">' +
        '<span class="card-cat">' + Z.esc(Z.catName(p.cat)) + '</span>' +
        '<h3 class="card-name"><a href="' + url + '">' + Z.esc(p.name) + '</a></h3>' +
        (p.meta ? '<p class="card-meta">' + Z.esc(p.meta) + '</p>' : '') +
        '<div class="card-foot">' +
          '<div class="price"><b>' + Z.money(pr.final) + '</b>' + (oldP > pr.final ? '<s>' + Z.money(oldP) + '</s>' : '') + '</div>' +
          '<button class="add-btn" data-add-slug="' + Z.esc(p.slug) + '" aria-label="أضف ' + Z.esc(p.name) + ' للسلة">' + ICON_PLUS + '</button>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  /* ---------- توست ---------- */
  var toastTimer;
  function toast(msg) {
    var t = q('#toast'), tx = q('#toastText');
    if (!t || !tx) return;
    tx.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }

  /* ---------- السلة ---------- */
  var giftDetails = {wrap:'', card:'', recipient:'', date:'', area:'', note:''};
  var giftOpen = false;
  function minDate() {
    var parts = new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    var m = Object.fromEntries(parts.map(function(p){return [p.type,p.value];}));
    return m.year + '-' + m.month + '-' + m.day;
  }
  function giftPanel() {
    function f(key,label,type,max) {
      return '<label class="field">' + label + '<input data-gift="' + key + '" type="' + type + '" maxlength="' + max + '" value="' + Z.esc(giftDetails[key]) + '"' + (type === 'date' ? ' min="' + minDate() + '"' : '') + '></label>';
    }
    var wraps = [['','بدون اختيار'],['gift','تغليف هدية'],['simple','تغليف بسيط للتوزيعات']];
    return '<details id="giftOptions" class="gift-panel"' + (giftOpen ? ' open' : '') + '><summary>تغليف، كارت إهداء وميعاد التوصيل (اختياري)</summary><div class="gift-fields">' +
      '<label class="field">التغليف<select data-gift="wrap">' + wraps.map(function(w){return '<option value="' + w[0] + '"' + (giftDetails.wrap === w[0] ? ' selected' : '') + '>' + w[1] + '</option>';}).join('') + '</select></label>' +
      f('recipient','اسم صاحب الهدية','text',50) +
      '<label class="field">رسالة كارت الإهداء<textarea data-gift="card" rows="2" maxlength="160">' + Z.esc(giftDetails.card) + '</textarea></label>' +
      f('date','يوم التوصيل المطلوب','date',10) + f('area','المنطقة داخل القاهرة','text',60) + f('note','ملاحظات: اللون أو تفاصيل الاستلام','text',120) +
      '<p class="form-note">اليوم ده طلب مبدئي، والميعاد ورسوم التوصيل بيتأكدوا على واتساب. من غير كتابة العنوان الكامل هنا.</p></div></details>';
  }
  function cartBadge() {
    var n = Z.cart.count(), el = q('#cartCount');
    if (!el) return;
    el.textContent = n;
    el.classList.toggle('on', n > 0);
  }

  function orderText() {
    var s = Z.summary();
    var lines = s.lines.map(function (l) { return '• ' + l.product.name + ' × ' + l.qty + ' = ' + Z.money(l.total); });
    var t = 'السلام عليكم، عايز أطلب من زينة:' + '\n' + lines.join('\n') + '\n';
    if (s.gift > 0) t += 'هدية (اشتري ٢ والتالت هدية): -' + Z.money(s.gift) + '\n';
    t += 'الإجمالي: ' + Z.money(s.total) + '\n';
    var labels = {wrap:'التغليف',recipient:'اسم صاحب الهدية',card:'رسالة الكارت',date:'التاريخ المطلوب',area:'المنطقة',note:'ملاحظات'};
    Object.keys(labels).forEach(function(k){
      if (giftDetails[k]) t += labels[k] + ': ' + (k === 'wrap' ? ({gift:'تغليف هدية',simple:'تغليف بسيط للتوزيعات'})[giftDetails[k]] : giftDetails[k]).trim() + '\n';
    });
    t += 'يرجى تأكيد التوفر والميعاد ورسوم التوصيل.';
    return t;
  }

  function renderCart() {
    var body = q('#cartBody'), foot = q('#cartFoot');
    if (!body || !foot) return;
    var priorPanel = q('#giftOptions');
    if (priorPanel) giftOpen = priorPanel.open;
    var s = Z.summary();
    if (!s.lines.length) {
      body.innerHTML = '<div class="cart-empty">السلة فاضية لسه.<br>اختار توزيعة من المتجر وابدأ الطلب.</div>';
      foot.innerHTML = '<a class="btn btn-ghost btn-block" href="shop.html">روح للمتجر</a>';
      return;
    }
    body.innerHTML = s.lines.map(function (l) {
      var img = l.product.image || 'assets/img/farah-box.svg';
      return '<div class="cart-line">' +
        '<img src="' + Z.esc(img) + '" alt="">' +
        '<div><b>' + Z.esc(l.product.name) + '</b><small>' + Z.money(l.unit) + ' × ' + l.qty + '</small></div>' +
        '<div class="qty">' +
          '<button type="button" data-dec="' + Z.esc(l.product.slug) + '" aria-label="تقليل الكمية">−</button>' +
          '<span>' + l.qty + '</span>' +
          '<button type="button" data-inc="' + Z.esc(l.product.slug) + '" aria-label="زيادة الكمية">+</button>' +
        '</div>' +
      '</div>';
    }).join('') + giftPanel() + '<a class="policy" href="delivery.html">التوصيل والاستبدال</a>';
    var panel = q('#giftOptions');
    panel.addEventListener('toggle', function(){ if (panel.isConnected) giftOpen = panel.open; });
    foot.innerHTML =
      '<div class="sum-row"><span>الإجمالي قبل الهدية</span><span>' + Z.money(s.subtotal) + '</span></div>' +
      (s.gift > 0 ? '<div class="sum-row gift"><span>هدية (اشتري ٢ والتالت هدية)</span><span>- ' + Z.money(s.gift) + '</span></div>' : '') +
      '<div class="sum-row total"><span>الإجمالي</span><span>' + Z.money(s.total) + '</span></div>' +
      '<button class="btn btn-wa btn-block" id="cartWa" type="button">اطلب على واتساب</button>' +
      '<p class="drawer-note">الطلب بيتبعت رسالة واتساب فيها المنتجات والإجمالي، وبنأكد معاك قبل التجهيز.</p>';
  }

  function openCart(open) {
    var d = q('#cartDrawer'), o = q('#overlay'), btn = q('#cartBtn');
    if (!d) return;
    d.classList.toggle('on', open);
    if (o) o.classList.toggle('on', open);
    document.body.classList.toggle('no-scroll', open);
    d.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) renderCart();
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-add-slug], #cartBtn, #cartClose, #overlay, #cartWa, [data-inc], [data-dec], [data-add]');
    if (!t) return;
    if (t.hasAttribute('data-add-slug')) {
      Z.cart.add(t.getAttribute('data-add-slug'), 1);
      var p = Z.product(t.getAttribute('data-add-slug'));
      toast('تمت الإضافة: ' + (p ? p.name : 'المنتج'));
    } else if (t.id === 'cartBtn') {
      openCart(true);
    } else if (t.id === 'cartClose' || t.id === 'overlay') {
      openCart(false);
    } else if (t.id === 'cartWa') {
      var date = q('[data-gift="date"]');
      if (date && date.value && !date.checkValidity()) { q('#giftOptions').open = true; date.reportValidity(); return; }
      window.open(Z.waUrl(orderText()), '_blank', 'noopener');
    } else if (t.hasAttribute('data-inc')) {
      var slug = t.getAttribute('data-inc');
      var cur = (Z.cart.read().filter(function (i) { return i.slug === slug; })[0] || {}).qty || 0;
      Z.cart.setQty(slug, cur + 1);
    } else if (t.hasAttribute('data-dec')) {
      var s2 = t.getAttribute('data-dec');
      var cur2 = (Z.cart.read().filter(function (i) { return i.slug === s2; })[0] || {}).qty || 0;
      Z.cart.setQty(s2, cur2 - 1);
    }
  });

  document.addEventListener('input', function (e) {
    var key = e.target && e.target.getAttribute('data-gift');
    if (key && Object.hasOwn(giftDetails,key)) giftDetails[key] = e.target.value;
  });

  document.addEventListener('zeina:cart', function () {
    cartBadge();
    if (q('#cartDrawer') && q('#cartDrawer').classList.contains('on')) renderCart();
  });

  /* ---------- قائمة الموبايل ---------- */
  function bindMenu() {
    var b = q('#burger'), s = q('#sheet'), c = q('#sheetClose');
    if (!b || !s) return;
    function set(open) {
      s.classList.toggle('open', open);
      s.setAttribute('aria-hidden', open ? 'false' : 'true');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('no-scroll', open);
    }
    b.addEventListener('click', function () { set(!s.classList.contains('open')); });
    if (c) c.addEventListener('click', function () { set(false); });
    qa('a', s).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); openCart(false); } });
  }

  /* ---------- الهيدر ---------- */
  function bindHeader() {
    var h = q('#siteHead');
    if (!h) return;
    function onScroll() { h.classList.toggle('is-stuck', window.scrollY > 8); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- الرئيسية ---------- */
  function homePage() {
    var cats = q('[data-cats]');
    if (cats) {
      cats.innerHTML = Z.data().categories.map(function (c) {
        var n = Z.products({ cat: c.id }).length;
        return '<a class="cat-card" href="shop.html?cat=' + encodeURIComponent(c.id) + '">' +
          '<u>' + n + ' منتج</u><b>' + Z.esc(c.name) + '</b><span>' + Z.esc(c.note || '') + '</span></a>';
      }).join('');
    }
    var occ = q('[data-occasions]');
    if (occ) {
      occ.innerHTML = Z.data().categories.map(function (c) {
        return '<a class="occ" href="shop.html?cat=' + encodeURIComponent(c.id) + '"><i></i>' + Z.esc(c.name) + '</a>';
      }).join('');
    }
    var feat = q('[data-featured]');
    if (feat) {
      var list = Z.products({}).slice(0, 8);
      feat.innerHTML = list.map(cardHTML).join('');
    }
    var band = q('[data-offer-band]');
    if (band) {
      var off = Z.activeOffers().filter(function (o) { return o.note; })[0];
      if (off) {
        band.hidden = false;
        q('[data-offer-title]').textContent = off.note;
        q('[data-offer-sub]').textContent = off.type === 'b2g3'
          ? 'العرض شغّال على كل الأقسام — ضيف ٣ قطع للسلة والتالت بيتحسب هدية أوتوماتيك.'
          : 'الخصم بيتحسب أوتوماتيك في السلة على المنتجات المشمولة بالعرض.';
        q('[data-offer-cta]').setAttribute('href', off.type === 'category' ? 'shop.html?cat=' + encodeURIComponent(off.targetId) : 'shop.html');
      }
    }
  }

  /* ---------- المتجر ---------- */
  function shopPage() {
    var grid = q('[data-shop-grid]');
    if (!grid) return;
    var params = new URLSearchParams(location.search);
    var cat = params.get('cat') || 'all';
    var sort = 'order';
    if (!Z.data().categories.some(function (c) { return c.id === cat; })) cat = 'all';

    function chips() {
      var box = q('[data-chips]');
      var all = '<button class="chip' + (cat === 'all' ? ' on' : '') + '" data-cat="all" role="tab" aria-selected="' + (cat === 'all') + '">كل المنتجات</button>';
      box.innerHTML = all + Z.data().categories.map(function (c) {
        return '<button class="chip' + (cat === c.id ? ' on' : '') + '" data-cat="' + Z.esc(c.id) + '" role="tab" aria-selected="' + (cat === c.id) + '">' + Z.esc(c.name) + '</button>';
      }).join('');
      qa('.chip', box).forEach(function (b) {
        b.addEventListener('click', function () {
          cat = b.getAttribute('data-cat');
          var url = cat === 'all' ? 'shop.html' : 'shop.html?cat=' + encodeURIComponent(cat);
          history.replaceState(null, '', url);
          chips(); paint();
        });
      });
    }

    function paint() {
      var list = Z.products({ cat: cat, sort: sort });
      grid.innerHTML = list.map(cardHTML).join('');
      var em = q('[data-empty]'); if (em) em.hidden = list.length > 0;
      var c = q('[data-count]');
      if (c) c.textContent = list.length + ' منتج' + (cat === 'all' ? '' : ' في ' + Z.catName(cat));
    }

    chips();
    paint();
    var sel = q('#sortSel');
    if (sel) sel.addEventListener('change', function () { sort = sel.value; paint(); });
  }

  /* ---------- صفحة المنتج ---------- */
  function productPage() {
    var wrap = q('#pdWrap');
    if (!wrap) return;
    var slug = new URLSearchParams(location.search).get('p') || '';
    var p = Z.product(slug);
    if (!p || p.active === false) {
      document.title = 'المنتج غير موجود — زينة';
      wrap.innerHTML = '<div class="empty-state" style="grid-column:1/-1">المنتج ده مش موجود أو اتشال من المتجر.<br><a class="btn btn-primary mt-16" href="shop.html">ارجع للمتجر</a></div>';
      var rel = q('[data-related-section]'); if (rel) rel.remove();
      var sb = q('#stickyBuy'); if (sb) sb.remove();
      return;
    }
    var pr = Z.priceOf(p);
    document.title = p.name + ' — زينة توزيعات وهدايا';
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', (p.desc || p.name).slice(0, 155));
    q('[data-crumb]').textContent = p.name;
    q('[data-pd-media]').innerHTML = '<img src="' + Z.esc(p.image || 'assets/img/farah-box.svg') + '" alt="' + Z.esc(p.name) + '">';
    q('[data-pd-cat]').textContent = Z.catName(p.cat);
    q('[data-pd-name]').textContent = p.name;
    var oldP = (p.oldPrice && p.oldPrice > pr.final) ? p.oldPrice : (pr.off > 0 ? pr.base : 0);
    q('[data-pd-price]').innerHTML = '<b>' + Z.money(pr.final) + '</b>' +
      (oldP > pr.final ? '<s>' + Z.money(oldP) + '</s>' : '') +
      (pr.pct > 0 ? '<span class="off">-' + pr.pct + '٪</span>' : '');
    q('[data-pd-desc]').textContent = p.desc || '';
    if (p.meta) {
      var d = q('[data-pd-desc]');
      d.insertAdjacentHTML('beforebegin', '<p class="card-meta" style="font-size:13px;margin-top:-6px">' + Z.esc(p.meta) + '</p>');
    }
    var qty = 1;
    var val = q('[data-qty-val]');
    q('[data-qty-plus]').addEventListener('click', function () { qty = Math.min(99, qty + 1); val.textContent = qty; });
    q('[data-qty-minus]').addEventListener('click', function () { qty = Math.max(1, qty - 1); val.textContent = qty; });
    qa('[data-add]').forEach(function (b) {
      b.addEventListener('click', function () { Z.cart.add(p.slug, qty); toast('تمت الإضافة: ' + p.name + ' × ' + qty); });
    });
    var wa = q('[data-wa-product]');
    if (wa) {
      wa.addEventListener('click', function(e){ e.preventDefault(); Z.cart.add(p.slug, qty); openCart(true); var gift = q('#giftOptions'); if (gift) { gift.open = true; gift.scrollIntoView({block:'nearest'}); } });

    }
    var sp = q('[data-sticky-price]');
    if (sp) sp.innerHTML = '<b>' + Z.money(pr.final) + '</b>';
    var sb = q('#stickyBuy');
    if (sb) {
      window.addEventListener('scroll', function () { sb.classList.toggle('on', window.scrollY > 220); }, { passive: true });
    }
    var rel = q('[data-related]');
    if (rel) {
      var others = Z.products({ cat: p.cat }).filter(function (x) { return x.slug !== p.slug; }).slice(0, 4);
      if (!others.length) others = Z.products({}).filter(function (x) { return x.slug !== p.slug; }).slice(0, 4);
      rel.innerHTML = others.map(cardHTML).join('');
    }
  }

  /* ---------- تواصل ---------- */
  function contactPage() {
    var f = q('#contactForm');
    if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (q('#cf-name') || {}).value || '';
      var type = (q('#cf-type') || {}).value || '';
      var msg = (q('#cf-msg') || {}).value || '';
      var text = 'السلام عليكم، عايز أطلب من زينة.\n' +
        'الاسم: ' + (name.trim() || '—') + '\n' +
        'المناسبة: ' + type + '\n' +
        'التفاصيل: ' + (msg.trim() || '—');
      window.open(Z.waUrl(text), '_blank', 'noopener');
    });
  }

  /* ---------- تشغيل ---------- */
  function init() {
    paintSettings();
    cartBadge();
    bindMenu();
    bindHeader();
    homePage();
    shopPage();
    productPage();
    contactPage();
    renderCart();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
