/* زينة — تشغيل الصفحات: الأقسام، المنتجات، السلة، واتساب */
(function () {
  var Z = window.Z;
  var ICON_TRUCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h10v8H3z"/><path d="M13 10h4l3 3v2h-7z"/><circle cx="7" cy="17" r="1.6"/><circle cx="17" cy="17" r="1.6"/></svg>';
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
    var bSum = Z.bundleSum(p);
    var img = p.image || 'assets/products/farah-box.webp';
    var oldP = (p.oldPrice && p.oldPrice > pr.final) ? p.oldPrice : (bSum > pr.final ? bSum : (pr.off > 0 ? pr.base : 0));
    var badge = (p.bundle && p.bundle.length) ? '<span class="badge gold">باكدج</span>' : (pr.pct > 0 ? '<span class="badge">-' + pr.pct + '٪</span>' : (oldP > 0 ? '<span class="badge gold">عرض</span>' : ''));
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
        '</div>' +
        '<button class="card-add" type="button" data-add-slug="' + Z.esc(p.slug) + '">أضف للسلة</button>' +
        '<span class="card-deliv">' + ICON_TRUCK + 'توصيل القاهرة ٢–٣ أيام</span>' +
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
  var giftOpen = false;
  function minDate() {
    var parts = new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    var m = Object.fromEntries(parts.map(function(p){return [p.type,p.value];}));
    return m.year + '-' + m.month + '-' + m.day;
  }
  function giftPanel() {
    var g = Z.gift();
    function f(key,label,type,max,ph) {
      return '<label class="field">' + label + '<input data-gift="' + key + '" type="' + type + '" maxlength="' + max + '" placeholder="' + Z.esc(ph || '') + '" value="' + Z.esc(g[key]) + '"' + (type === 'date' ? ' min="' + minDate() + '"' : '') + '></label>';
    }
    var wraps = [['','بدون اختيار'],['gift','تغليف هدية'],['simple','تغليف بسيط للتوزيعات']];
    return '<details id="giftOptions" class="gift-panel"' + (giftOpen ? ' open' : '') + '><summary>بيانات الهدية: المرسل والمستلم وكارت الإهداء</summary><div class="gift-fields">' +
      f('sender','اسم المرسل (إنت)','text',50,'مثال: محمد') +
      f('recipient','اسم المستلم','text',50,'مثال: منة') +
      f('recipientPhone','تليفون المستلم (اختياري)','tel',20,'01xxxxxxxxx') +
      '<label class="field">التغليف<select data-gift="wrap">' + wraps.map(function(w){return '<option value="' + w[0] + '"' + (g.wrap === w[0] ? ' selected' : '') + '>' + w[1] + '</option>';}).join('') + '</select></label>' +
      '<label class="field">رسالة كارت الإهداء<textarea data-gift="card" rows="2" maxlength="160" placeholder="الرسالة اللي هتتكتب على الكارت">' + Z.esc(g.card) + '</textarea></label>' +
      f('date','يوم التوصيل المطلوب','date',10) + f('area','المنطقة داخل المحافظة','text',60) + f('note','ملاحظات: اللون أو تفاصيل الاستلام','text',120) +
      '<p class="form-note">اليوم ده طلب مبدئي، والميعاد بيتأكد على واتساب. من غير كتابة العنوان الكامل هنا.</p></div></details>';
  }
  function zonePanel() {
    var g = Z.gift();
    var list = Z.zones();
    var has = list.some(function (z) { return z.id === g.zone; });
    return '<div class="zone-pick">' +
      '<label class="field">محافظة التوصيل<select data-zone>' +
        '<option value=""' + (has ? '' : ' selected') + '>اختار المحافظة</option>' +
        list.map(function (z) {
          return '<option value="' + Z.esc(z.id) + '"' + (g.zone === z.id ? ' selected' : '') + '>' + Z.esc(z.name) + ' — ' + Z.money(z.price) + '</option>';
        }).join('') +
      '</select></label>' +
      '<p class="form-note">' + (has
        ? 'التوصيل لـ' + Z.esc(Z.zone(g.zone).name) + ' (' + Z.esc(Z.zone(g.zone).eta) + ') بيتحسب في الإجمالي.'
        : 'اختار المحافظة عشان رسوم التوصيل تتحسب في الإجمالي وفي رسالة الواتساب.') + '</p>' +
    '</div>';
  }
  function cartBadge() {
    var n = Z.cart.count(), el = q('#cartCount');
    if (!el) return;
    el.textContent = n;
    el.classList.toggle('on', n > 0);
  }

  function orderText() {
    var s = Z.summary();
    var g = Z.gift();
    var lines = s.lines.map(function (l) { return '• ' + l.product.name + ' × ' + l.qty + ' = ' + Z.money(l.total); });
    var t = 'السلام عليكم، عايز أطلب من زينة:' + '\n' + lines.join('\n') + '\n';
    if (s.gift > 0) t += 'هدية (اشتري ٢ والتالت هدية): -' + Z.money(s.gift) + '\n';
    t += 'التوصيل' + (s.zone ? ' (' + s.zone.name + ' · ' + s.zone.eta + ')' : '') + ': ' + (s.zone ? Z.money(s.shipping) : 'المحافظة لسه مش محددة') + '\n';
    t += 'الإجمالي: ' + Z.money(s.total) + '\n';
    var labels = {sender:'المرسل',recipient:'المستلم',recipientPhone:'تليفون المستلم',wrap:'التغليف',card:'رسالة الكارت',date:'التاريخ المطلوب',area:'المنطقة',note:'ملاحظات'};
    Object.keys(labels).forEach(function(k){
      if (g[k]) t += labels[k] + ': ' + (k === 'wrap' ? ({gift:'تغليف هدية',simple:'تغليف بسيط للتوزيعات'})[g[k]] : g[k]).trim() + '\n';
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
      var img = l.product.image || 'assets/products/farah-box.webp';
      return '<div class="cart-line">' +
        '<img src="' + Z.esc(img) + '" alt="">' +
        '<div><b>' + Z.esc(l.product.name) + '</b><small>' + Z.money(l.unit) + ' × ' + l.qty + '</small></div>' +
        '<div class="qty">' +
          '<button type="button" data-dec="' + Z.esc(l.product.slug) + '" aria-label="تقليل الكمية">−</button>' +
          '<span>' + l.qty + '</span>' +
          '<button type="button" data-inc="' + Z.esc(l.product.slug) + '" aria-label="زيادة الكمية">+</button>' +
        '</div>' +
      '</div>';
    }).join('') + zonePanel() + giftPanel() + '<a class="policy" href="delivery.html">التوصيل والاستبدال</a>';
    var panel = q('#giftOptions');
    panel.addEventListener('toggle', function(){ if (panel.isConnected) giftOpen = panel.open; });
    foot.innerHTML =
      '<div class="sum-row"><span>الإجمالي قبل الهدية</span><span>' + Z.money(s.subtotal) + '</span></div>' +
      (s.gift > 0 ? '<div class="sum-row gift"><span>هدية (اشتري ٢ والتالت هدية)</span><span>- ' + Z.money(s.gift) + '</span></div>' : '') +
      '<div class="sum-row"><span>التوصيل' + (s.zone ? ' · ' + Z.esc(s.zone.name) : '') + '</span><span>' + (s.zone ? Z.money(s.shipping) : 'بيتحسب بعد اختيار المحافظة') + '</span></div>' +
      '<div class="sum-row total"><span>الإجمالي</span><span>' + Z.money(s.total) + '</span></div>' +
      '<button class="btn btn-wa btn-block" id="cartWa" type="button">اطلب على واتساب</button>' +
      '<p class="drawer-note">الطلب بيتبعت رسالة واتساب فيها المنتجات والتوصيل والإجمالي، وبنأكد معاك قبل التجهيز.</p>';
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
    if (key) { var p = {}; p[key] = e.target.value; Z.setGift(p); }
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el) return;
    if (el.hasAttribute('data-zone')) {
      Z.setGift({ zone: el.value });
      renderCart();
    } else if (el.hasAttribute('data-gift')) {
      var p = {}; p[el.getAttribute('data-gift')] = el.value; Z.setGift(p);
    }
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
    q('[data-pd-media]').innerHTML = '<img src="' + Z.esc(p.image || 'assets/products/farah-box.webp') + '" alt="' + Z.esc(p.name) + '">';
    q('[data-pd-cat]').textContent = Z.catName(p.cat);
    q('[data-pd-name]').textContent = p.name;
    var bSumTop = Z.bundleSum(p);
    var oldP = (p.oldPrice && p.oldPrice > pr.final) ? p.oldPrice : (bSumTop > pr.final ? bSumTop : (pr.off > 0 ? pr.base : 0));
    q('[data-pd-price]').innerHTML = '<b>' + Z.money(pr.final) + '</b>' +
      (oldP > pr.final ? '<s>' + Z.money(oldP) + '</s>' : '') +
      (pr.pct > 0 ? '<span class="off">-' + pr.pct + '٪</span>' : '');
    q('[data-pd-desc]').textContent = p.desc || '';
    var items = Z.bundleItems(p);
    var bSum = Z.bundleSum(p);
    if (items.length) {
      q('[data-pd-desc]').insertAdjacentHTML('afterend',
        '<div class="bundle-box"><b>الباكدج فيه:</b><ul>' + items.map(function (it) {
          return '<li>' + Z.esc(it.product.name) + ' × ' + it.qty + '<span>' + Z.money(it.product.price * it.qty) + '</span></li>';
        }).join('') + '</ul>' +
        '<p class="bundle-save">لو طلبتهم لوحدهم: <s>' + Z.money(bSum) + '</s> — مع الباكدج بتوفر ' + Z.money(Math.max(0, bSum - pr.final)) + '</p></div>');
    }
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
    productGiftFields();
    renderReviews(q('[data-pd-reviews]'), p.slug, 4);
  }

  /* ---------- هدية في دقيقة ---------- */
  function giftQuiz() {
    var form = q('#quizForm');
    if (!form) return;
    var out = q('#quizOut');
    var audSel = q('[data-quiz="audience"]');
    var catSel = q('[data-quiz="cat"]');
    var budSel = q('[data-quiz="budget"]');

    audSel.innerHTML = '<option value="">مش مهم</option>' + Z.data().audiences.map(function (a) {
      return '<option value="' + Z.esc(a.id) + '">' + Z.esc(a.name) + '</option>';
    }).join('');
    catSel.innerHTML = '<option value="">أي مناسبة</option>' + Z.data().categories.map(function (c) {
      return '<option value="' + Z.esc(c.id) + '">' + Z.esc(c.name) + '</option>';
    }).join('');

    /* الميزانية بتتحسب من أسعار المنتجات اللي في اللوحة */
    var prices = Z.products({}).map(function (p) { return Z.priceOf(p).final; }).sort(function (a, b) { return a - b; });
    var bands = [];
    if (prices.length) {
      var lo = prices[0], hi = prices[prices.length - 1];
      var b1 = Math.round(prices[Math.floor((prices.length - 1) / 3)] / 10) * 10;
      var b2 = Math.round(prices[Math.floor((prices.length - 1) * 2 / 3)] / 10) * 10;
      if (b2 <= b1) b2 = b1 + 10;
      bands = [
        { id: 'b1', label: 'لحد ' + Z.money(b1), max: b1 },
        { id: 'b2', label: Z.money(b1 + 1) + ' – ' + Z.money(b2), min: b1, max: b2 },
        { id: 'b3', label: 'أكتر من ' + Z.money(b2), min: b2 }
      ];
      if (lo === hi) bands = [{ id: 'b1', label: 'أي ميزانية', min: null, max: null }];
    }
    budSel.innerHTML = '<option value="">أي ميزانية</option>' + bands.map(function (b) {
      return '<option value="' + b.id + '">' + Z.esc(b.label) + '</option>';
    }).join('');

    function inBand(p, band) {
      if (!band) return true;
      var f = Z.priceOf(p).final;
      if (band.min != null && f <= band.min) return false;
      if (band.max != null && f > band.max) return false;
      return true;
    }

    function run() {
      var aud = audSel.value, cat = catSel.value;
      var band = bands.filter(function (b) { return b.id === budSel.value; })[0] || null;
      var list = Z.products({ cat: cat || 'all' }).filter(function (p) {
        if (aud && (p.audience || []).indexOf(aud) < 0) return false;
        return inBand(p, band);
      });
      var relaxed = '';
      if (!list.length && aud) {
        list = Z.products({ cat: cat || 'all' }).filter(function (p) { return inBand(p, band); });
        relaxed = 'مفيش حاجة مناسبة للمستلم ده في الميزانية دي، فجبنالك أقرب اختيارات.';
      }
      if (!list.length && band) {
        list = Z.products({ cat: cat || 'all' }).filter(function (p) { return !aud || (p.audience || []).indexOf(aud) > -1; });
        relaxed = 'الميزانية دي ملهاش اختيار جاهز، فجبنالك أقرب حاجة في نفس المناسبة.';
      }
      if (!list.length) list = Z.products({}).slice(0, 3);

      /* الباكدجات بتتقدّم لو ميزانيتها مناسبة */
      list = list.slice().sort(function (a, b) {
        var ab = a.bundle && a.bundle.length ? 0 : 1, bb = b.bundle && b.bundle.length ? 0 : 1;
        if (ab !== bb) return ab - bb;
        return Z.priceOf(a).final - Z.priceOf(b).final;
      }).slice(0, 3);

      out.innerHTML = (relaxed ? '<p class="form-note">' + Z.esc(relaxed) + '</p>' : '') +
        '<div class="quiz-results">' + list.map(function (p) {
          var pr = Z.priceOf(p);
          var url = 'product.html?p=' + encodeURIComponent(p.slug);
          return '<article class="quiz-card">' +
            '<img src="' + Z.esc(p.image || 'assets/products/farah-box.webp') + '" alt="' + Z.esc(p.name) + '" loading="lazy">' +
            '<div><b>' + Z.esc(p.name) + '</b>' +
              (p.meta ? '<small>' + Z.esc(p.meta) + '</small>' : '') +
              '<span class="price"><b>' + Z.money(pr.final) + '</b></span>' +
            '</div>' +
            '<a class="btn btn-primary btn-sm" href="' + url + '">اطلب</a>' +
          '</article>';
        }).join('') + '</div>';
      out.hidden = false;
    }

    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    qa('[data-quiz]', form).forEach(function (s) { s.addEventListener('change', run); });
  }

  /* ---------- تقييمات ---------- */
  function starsHTML(n) {
    var k = Math.max(1, Math.min(5, Number(n) || 5)), s = '';
    for (var i = 0; i < 5; i++) s += i < k ? '★' : '☆';
    return '<span class="stars" aria-label="' + k + ' من 5">' + s + '</span>';
  }
  function renderReviews(el, slug, limit) {
    if (!el) return;
    var list = Z.reviews(slug).slice(0, limit || 3);
    if (!list.length) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = '<div class="review-grid">' + list.map(function (r) {
      return '<article class="review-card">' +
        starsHTML(r.stars) +
        '<p>' + Z.esc(r.text) + '</p>' +
        '<small>' + Z.esc(r.name) + (r.date ? ' · ' + Z.esc(r.date) : '') + '</small>' +
      '</article>';
    }).join('') + '</div>' +
    '<p class="form-note">التقييمات دي نصوص تجريبية للعرض — الأسماء والتواريخ والتجارب مبدئية، وبتتغير من لوحة الإدارة.</p>';
  }

  /* ---------- بيانات الهدية في صفحة المنتج ---------- */
  function productGiftFields() {
    var box = q('[data-pd-gift]');
    if (!box) return;
    var g = Z.gift();
    box.innerHTML =
      '<label class="field">اسم المرسل (إنت)<input data-gift="sender" type="text" maxlength="50" placeholder="مثال: محمد" value="' + Z.esc(g.sender) + '"></label>' +
      '<label class="field">اسم المستلم<input data-gift="recipient" type="text" maxlength="50" placeholder="مثال: منة" value="' + Z.esc(g.recipient) + '"></label>' +
      '<label class="field">تليفون المستلم (اختياري)<input data-gift="recipientPhone" type="tel" maxlength="20" placeholder="01xxxxxxxxx" value="' + Z.esc(g.recipientPhone) + '"></label>' +
      '<p class="form-note">البيانات دي بتتحفظ وتلاقيها في السلة، وبتتكتب في رسالة الطلب.</p>';
  }

  /* ---------- صفحة التوصيل ---------- */
  function deliveryPage() {
    var box = q('[data-ship-table]');
    if (!box) return;
    var list = Z.zones();
    if (!list.length) { box.innerHTML = '<p class="form-note">مفيش محافظات مضافة في اللوحة لسه.</p>'; return; }
    box.innerHTML = '<table class="ship"><thead><tr><th>المحافظة</th><th>رسوم التوصيل</th><th>المدة المتوقعة</th></tr></thead><tbody>' +
      list.map(function (z) {
        return '<tr><td><b>' + Z.esc(z.name) + '</b>' + (z.note ? '<small>' + Z.esc(z.note) + '</small>' : '') + '</td>' +
          '<td>' + Z.money(z.price) + '</td><td>' + Z.esc(z.eta) + '</td></tr>';
      }).join('') + '</tbody></table>';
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
    giftQuiz();
    renderReviews(q('[data-reviews-home]'), '', 3);
    shopPage();
    productPage();
    contactPage();
    deliveryPage();
    renderCart();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* تنقل سفلي على الموبايل */
(function () {
  function cartOpen() {
    if (window.lamsaCart && window.lamsaCart.open) return window.lamsaCart.open();
    if (window.BesmakCart && window.BesmakCart.open) return window.BesmakCart.open();
    var b = document.querySelector('#cartBtn, [data-cart-open], .cartBtn, .cart-open');
    if (b) b.click();
  }
  function mount() {
    if (document.querySelector('.bottom-nav')) return;
    var page = (location.pathname.split('/').pop() || 'index.html');
    var nav = document.createElement('nav');
    nav.className = 'bottom-nav';
    nav.setAttribute('aria-label', 'تنقل سريع');
    nav.innerHTML =
      '<a href="index.html" class="' + (page === 'index.html' || page === '' ? 'on' : '') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-6 8 6"/><path d="M6 10v9h12v-9"/></svg><span>الرئيسية</span></a>' +
      '<a href="shop.html" class="' + (/^(shop|product)\.html$/.test(page) ? 'on' : '') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h16l-1.4 11.2a2 2 0 0 1-2 1.8H7.4a2 2 0 0 1-2-1.8L4 8Z"/><path d="M9 8V6.4a3 3 0 0 1 6 0V8"/></svg><span>المتجر</span></a>' +
      '<a href="#" data-bn-cart><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.5L20 7H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg><span>السلة</span><i class="bn-count" hidden>0</i></a>' +
      '<a href="contact.html" class="' + (page === 'contact.html' ? 'on' : '') + '"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.74.46 3.44 1.32 4.94L2 22l5.36-1.44a9.9 9.9 0 0 0 4.68 1.2h.01c5.44 0 9.84-4.4 9.84-9.84S17.48 2 12.04 2Zm5.74 13.9c-.24.68-1.4 1.3-1.92 1.36-.5.06-1.1.08-1.74-.1-.4-.12-.9-.3-1.56-.58-2.74-1.18-4.54-3.94-4.68-4.12-.14-.18-1.12-1.48-1.12-2.84 0-1.36.72-2.02.96-2.3.24-.28.54-.34.72-.34h.5c.16 0 .4-.06.62.48.24.56.8 1.94.86 2.08.06.14.1.3.02.48-.08.18-.14.3-.28.46l-.42.48c-.14.14-.28.3-.12.58.16.28.7 1.16 1.52 1.88 1.04.92 1.92 1.2 2.2 1.34.28.14.44.12.6-.06.16-.18.7-.82.88-1.1.18-.28.38-.22.64-.14.26.1 1.64.78 1.92.92.28.14.46.2.54.32.08.12.08.7-.16 1.38Z"/></svg><span>تواصل</span></a>';
    document.body.appendChild(nav);
    nav.addEventListener('click', function (e) {
      var a = e.target.closest('[data-bn-cart]');
      if (a) { e.preventDefault(); cartOpen(); }
    });
    var src = document.querySelector('#cartCount, [data-cart-count], .cart-count, #cartBadge');
    var dst = nav.querySelector('.bn-count');
    if (src && dst) {
      function sync() {
        var n = parseInt((src.textContent || '').trim(), 10);
        if (!isNaN(n) && n > 0) { dst.hidden = false; dst.textContent = n; }
        else { dst.hidden = true; }
      }
      sync();
      new MutationObserver(sync).observe(src, { childList: true, characterData: true, subtree: true });
      document.addEventListener('cart:change', function () { setTimeout(sync, 30); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
