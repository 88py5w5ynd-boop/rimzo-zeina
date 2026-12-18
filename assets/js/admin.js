/* زينة — لوحة التحكم */
(function () {
  var Z = window.Z;
  var D = Z.data();
  var q = function (s, r) { return (r || document).querySelector(s); };
  var qa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var SESSION = 'zeina.admin.session';
  var search = '';

  function toast(msg) {
    var t = q('#toast'), tx = q('#toastText');
    if (!t) return;
    tx.textContent = msg;
    t.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('on'); }, 2400);
  }
  function commit(msg) {
    D = Z.save(D);
    renderAll();
    toast(msg || 'تم الحفظ');
  }
  function catOrder(id) {
    var c = D.categories.filter(function (x) { return x.id === id; })[0];
    return c ? Number(c.order) || 0 : 99;
  }
  function sortedProducts() {
    return D.products.slice().sort(function (a, b) {
      return catOrder(a.cat) - catOrder(b.cat) || (Number(a.order) || 0) - (Number(b.order) || 0);
    });
  }
  function catName(id) { return Z.catName(id) || 'بدون قسم'; }

  /* ---------- مودال ---------- */
  function openModal(html) {
    var m = q('#modal');
    q('#modalCard').innerHTML = html;
    m.classList.add('on');
    document.body.classList.add('no-scroll');
    var first = m.querySelector('input,select,textarea');
    if (first) setTimeout(function () { first.focus(); }, 60);
  }
  function closeModal() {
    q('#modal').classList.remove('on');
    q('#modalCard').innerHTML = '';
    document.body.classList.remove('no-scroll');
  }

  /* ---------- صور ---------- */
  function compressImage(file, cb) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 900;
        var scale = Math.min(1, max / Math.max(img.width, img.height));
        var cw = Math.round(img.width * scale), ch = Math.round(img.height * scale);
        var c = document.createElement('canvas');
        c.width = cw; c.height = ch;
        var ctx = c.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, cw, ch);
        ctx.drawImage(img, 0, 0, cw, ch);
        cb(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = function () { toast('الصورة مش مقروءة، جرّب صورة تانية'); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  /* ---------- المنتجات ---------- */
  function renderProducts() {
    var box = q('[data-p-list]');
    var list = sortedProducts();
    if (search) list = list.filter(function (p) { return (p.name + ' ' + p.meta).indexOf(search) !== -1; });
    q('[data-p-count]').textContent = '(' + D.products.length + ' منتج)';
    if (!list.length) {
      box.innerHTML = '<div class="empty">مفيش منتجات مطابقة.</div>';
      return;
    }
    box.innerHTML = list.map(function (p) {
      var pr = Z.priceOf(p);
      return '<div class="row' + (p.active === false ? ' off' : '') + '" data-slug="' + Z.esc(p.slug) + '">' +
        '<img src="' + Z.esc(p.image || 'assets/products/farah-box.webp') + '" alt="">' +
        '<div><b>' + Z.esc(p.name) + (p.active === false ? '<span class="pill">موقوف</span>' : '') + '</b>' +
          '<small>' + Z.esc(catName(p.cat)) + ' · ' + Z.money(pr.final) + (pr.off > 0 ? ' · عليه عرض' : '') + ' · ترتيب ' + (p.order || 0) + '</small></div>' +
        '<div class="row-tools">' +
          '<button class="mini" data-move="up" aria-label="فوق" title="فوق">▲</button>' +
          '<button class="mini" data-move="down" aria-label="تحت" title="تحت">▼</button>' +
          '<button class="mini' + (p.active === false ? '' : ' on') + '" data-toggle aria-label="تفعيل أو إيقاف" title="تفعيل/إيقاف">' + (p.active === false ? '⏸' : '✓') + '</button>' +
          '<button class="mini" data-edit aria-label="تعديل" title="تعديل">✎</button>' +
          '<button class="mini danger" data-del aria-label="مسح" title="مسح">✕</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function productModal(slug) {
    var isNew = !slug;
    var p = isNew
      ? { slug: '', name: '', cat: (D.categories[0] || {}).id || '', price: 0, oldPrice: 0, order: D.products.length + 1, active: true, image: '', meta: '', desc: '' }
      : D.products.filter(function (x) { return x.slug === slug; })[0];
    if (!p) return;
    var opts = D.categories.map(function (c) {
      return '<option value="' + Z.esc(c.id) + '"' + (c.id === p.cat ? ' selected' : '') + '>' + Z.esc(c.name) + '</option>';
    }).join('');
    openModal(
      '<div class="modal-head"><h3>' + (isNew ? 'منتج جديد' : 'تعديل منتج') + '</h3>' +
        '<button class="icon-btn" type="button" data-close aria-label="قفل">✕</button></div>' +
      '<div class="modal-grid two">' +
        '<div class="field"><label for="f-name">اسم المنتج</label><input id="f-name" type="text" value="' + Z.esc(p.name) + '" placeholder="مثال: توزيعة ميلاد بالبالونات"></div>' +
        '<div class="field"><label for="f-cat">القسم</label><select id="f-cat">' + opts + '</select></div>' +
        '<div class="field"><label for="f-price">السعر (ج.م)</label><input id="f-price" type="number" min="0" step="5" value="' + (p.price || 0) + '"></div>' +
        '<div class="field"><label for="f-old">السعر قبل الخصم (اختياري)</label><input id="f-old" type="number" min="0" step="5" value="' + (p.oldPrice || 0) + '"></div>' +
        '<div class="field"><label for="f-order">الترتيب جوه القسم</label><input id="f-order" type="number" min="1" step="1" value="' + (p.order || 1) + '"></div>' +
        '<div class="field"><label for="f-meta">سطر مختصر</label><input id="f-meta" type="text" value="' + Z.esc(p.meta) + '" placeholder="مثال: ١٢ علبة + ٦ بالونات"></div>' +
      '</div>' +
      '<div class="field"><label>الهدية دي لمين؟ (بتستخدم في «هدية في دقيقة»)</label><div class="chk-row">' +
        D.audiences.map(function (a) {
          var on = (p.audience || []).indexOf(a.id) > -1;
          return '<label class="chk"><input type="checkbox" data-f-aud value="' + Z.esc(a.id) + '"' + (on ? ' checked' : '') + '> ' + Z.esc(a.name) + '</label>';
        }).join('') +
      '</div></div>' +
      '<div class="field"><label>الباكدج: مكوّنات البوكس (اختياري)</label>' +
        '<div class="bundle-list" data-f-bundle-list></div>' +
        '<div class="bundle-add"><select data-f-bundle-pick>' + D.products.filter(function (x) { return x.slug !== p.slug; }).map(function (x) {
          return '<option value="' + Z.esc(x.slug) + '">' + Z.esc(x.name) + ' — ' + Z.money(x.price) + '</option>';
        }).join('') + '</select>' +
        '<input data-f-bundle-qty type="number" min="1" max="20" value="1" aria-label="الكمية">' +
        '<button class="btn btn-ghost btn-sm" type="button" data-f-bundle-add>ضيف مكوّن</button></div>' +
        '<p class="help">لو المنتج بوكس فيه حاجات تانية، ضيف مكوّناته وحط سعره أقل من مجموعهم. سيبها فاضية لو منتج عادي.</p>' +
      '</div>' +
      '<div class="field"><label for="f-desc">الوصف</label><textarea id="f-desc" rows="4" placeholder="اكتب وصف المنتج للعميل">' + Z.esc(p.desc) + '</textarea></div>' +
      '<div class="field"><label>الصورة</label>' +
        '<div class="img-drop">' +
          '<img id="f-preview" src="' + Z.esc(p.image || 'assets/products/farah-box.webp') + '" alt="">' +
          '<div style="flex:1"><label class="btn btn-ghost btn-sm file-btn">ارفع صورة من الموبايل<input id="f-file" type="file" accept="image/*"></label>' +
          '<small>بتتصغّر أوتوماتيك وبتتحفظ مع البيانات.</small></div>' +
        '</div>' +
        '<input id="f-image" type="hidden" value="' + Z.esc(p.image) + '">' +
      '</div>' +
      '<label class="switch"><input id="f-active" type="checkbox"' + (p.active === false ? '' : ' checked') + '> ظاهر في المتجر</label>' +
      '<div class="modal-foot">' +
        '<button class="btn btn-ghost" type="button" data-close>إلغاء</button>' +
        '<button class="btn btn-primary" type="button" id="f-save">حفظ المنتج</button>' +
      '</div>'
    );

    q('#f-file').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      compressImage(f, function (dataUrl) {
        q('#f-image').value = dataUrl;
        q('#f-preview').src = dataUrl;
      });
    });

    /* مكوّنات الباكدج */
    var bundle = (p.bundle || []).map(function (b) { return { slug: b.slug, qty: b.qty }; });
    function paintBundle() {
      var box = q('[data-f-bundle-list]');
      if (!box) return;
      if (!bundle.length) { box.innerHTML = '<p class="help">مفيش مكوّنات — المنتج ده بيتعامل كمنتج عادي.</p>'; return; }
      box.innerHTML = bundle.map(function (b, i) {
        var c = Z.product(b.slug);
        return '<div class="bundle-row"><span>' + Z.esc(c ? c.name : 'منتج محذوف') + ' × ' + b.qty + '</span>' +
          '<span>' + Z.money(c ? c.price * b.qty : 0) + '</span>' +
          '<button class="mini danger" type="button" data-f-bundle-del="' + i + '" aria-label="مسح المكوّن">✕</button></div>';
      }).join('') + '<p class="help">مجموع المكوّنات: ' + Z.money(bundle.reduce(function (s2, b) { var c = Z.product(b.slug); return s2 + (c ? c.price * b.qty : 0); }, 0)) + '</p>';
    }
    paintBundle();
    q('[data-f-bundle-add]').addEventListener('click', function () {
      var slug = q('[data-f-bundle-pick]').value;
      var qty = Math.max(1, Math.min(20, Number(q('[data-f-bundle-qty]').value) || 1));
      if (!slug) return;
      var found = bundle.filter(function (b) { return b.slug === slug; })[0];
      if (found) found.qty = Math.min(99, found.qty + qty); else bundle.push({ slug: slug, qty: qty });
      paintBundle();
    });
    q('[data-f-bundle-list]').addEventListener('click', function (e) {
      var b = e.target.closest('[data-f-bundle-del]');
      if (!b) return;
      bundle.splice(Number(b.getAttribute('data-f-bundle-del')), 1);
      paintBundle();
    });

    q('#f-save').addEventListener('click', function () {
      var name = q('#f-name').value.trim();
      var price = Number(q('#f-price').value);
      if (!name) { toast('اكتب اسم المنتج الأول'); return; }
      if (!(price >= 0)) { toast('السعر مش مظبوط'); return; }
      var patch = {
        name: name,
        cat: q('#f-cat').value,
        price: price,
        oldPrice: Math.max(0, Number(q('#f-old').value) || 0),
        order: Math.max(1, Number(q('#f-order').value) || 1),
        meta: q('#f-meta').value.trim(),
        desc: q('#f-desc').value.trim(),
        image: q('#f-image').value,
        active: q('#f-active').checked,
        audience: qa('[data-f-aud]').filter(function (c) { return c.checked; }).map(function (c) { return c.value; }),
        bundle: bundle.slice()
      };
      if (isNew) {
        patch.slug = 'p' + Date.now().toString(36);
        D.products.push(patch);
        commit('تمت إضافة المنتج');
      } else {
        var i = D.products.findIndex(function (x) { return x.slug === slug; });
        if (i > -1) D.products[i] = Object.assign({}, D.products[i], patch);
        commit('تم تعديل المنتج');
      }
      closeModal();
    });
  }

  function moveProduct(slug, dir) {
    var p = D.products.filter(function (x) { return x.slug === slug; })[0];
    if (!p) return;
    var sibs = D.products.filter(function (x) { return x.cat === p.cat; })
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    var i = sibs.indexOf(p);
    var j = dir === 'up' ? i - 1 : i + 1;
    if (j < 0 || j >= sibs.length) return;
    var other = sibs[j];
    var tmp = p.order;
    p.order = other.order;
    other.order = tmp;
    if (p.order === other.order) { p.order = (dir === 'up' ? other.order - 1 : other.order + 1); }
    commit('تم تغيير الترتيب');
  }

  /* ---------- الأقسام ---------- */
  function renderCats() {
    var box = q('[data-c-list]');
    var list = D.categories.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    q('[data-c-count]').textContent = '(' + list.length + ' قسم)';
    box.innerHTML = list.map(function (c) {
      var n = D.products.filter(function (p) { return p.cat === c.id; }).length;
      return '<div class="row" data-cid="' + Z.esc(c.id) + '">' +
        '<div style="width:56px;height:56px;border-radius:10px;background:var(--plum);color:var(--brass-2);display:grid;place-items:center;font-family:\'Reem Kufi\',sans-serif">' + Z.esc(c.name.slice(0, 2)) + '</div>' +
        '<div><b>' + Z.esc(c.name) + '</b><small>' + n + ' منتج · ' + Z.esc(c.note || '') + '</small></div>' +
        '<div class="row-tools">' +
          '<button class="mini" data-cmove="up" aria-label="فوق">▲</button>' +
          '<button class="mini" data-cmove="down" aria-label="تحت">▼</button>' +
          '<button class="mini" data-cedit aria-label="تعديل">✎</button>' +
          '<button class="mini danger" data-cdel aria-label="مسح">✕</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function catModal(id) {
    var isNew = !id;
    var c = isNew ? { id: '', name: '', note: '', order: D.categories.length + 1 }
      : D.categories.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    openModal(
      '<div class="modal-head"><h3>' + (isNew ? 'قسم جديد' : 'تعديل قسم') + '</h3>' +
        '<button class="icon-btn" type="button" data-close aria-label="قفل">✕</button></div>' +
      '<div class="field"><label for="c-name">اسم القسم</label><input id="c-name" type="text" value="' + Z.esc(c.name) + '" placeholder="مثال: ميلاد"></div>' +
      '<div class="field"><label for="c-note">وصف قصير (يظهر تحت الاسم)</label><input id="c-note" type="text" value="' + Z.esc(c.note || '') + '" placeholder="مثال: بالونات وتوزيعات بتفرح"></div>' +
      '<div class="field"><label for="c-order">الترتيب</label><input id="c-order" type="number" min="1" step="1" value="' + (c.order || 1) + '"></div>' +
      '<div class="modal-foot"><button class="btn btn-ghost" type="button" data-close>إلغاء</button>' +
        '<button class="btn btn-primary" type="button" id="c-save">حفظ القسم</button></div>'
    );
    q('#c-save').addEventListener('click', function () {
      var name = q('#c-name').value.trim();
      if (!name) { toast('اكتب اسم القسم'); return; }
      if (isNew) {
        D.categories.push({ id: 'c' + Date.now().toString(36), name: name, note: q('#c-note').value.trim(), order: Number(q('#c-order').value) || (D.categories.length + 1) });
        commit('تمت إضافة القسم');
      } else {
        var i = D.categories.findIndex(function (x) { return x.id === id; });
        if (i > -1) {
          D.categories[i].name = name;
          D.categories[i].note = q('#c-note').value.trim();
          D.categories[i].order = Number(q('#c-order').value) || D.categories[i].order;
        }
        commit('تم تعديل القسم');
      }
      closeModal();
    });
  }

  function moveCat(id, dir) {
    var list = D.categories.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    var i = list.findIndex(function (c) { return c.id === id; });
    var j = dir === 'up' ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= list.length) return;
    var a = list[i], b = list[j];
    var tmp = a.order; a.order = b.order; b.order = tmp;
    if (a.order === b.order) a.order = dir === 'up' ? b.order - 1 : b.order + 1;
    commit('تم تغيير الترتيب');
  }

  /* ---------- العروض ---------- */
  function offerLabel(o) {
    if (o.type === 'product') {
      var p = D.products.filter(function (x) { return x.slug === o.targetId; })[0];
      return 'خصم ' + o.value + '٪ على ' + (p ? p.name : 'منتج');
    }
    if (o.type === 'category') return 'خصم ' + o.value + '٪ على قسم ' + catName(o.targetId);
    return 'اشتري ٢ والتالت هدية' + (o.targetId === 'all' ? ' (كل الأقسام)' : ' — ' + catName(o.targetId));
  }

  function renderOffers() {
    var box = q('[data-o-list]');
    q('[data-o-count]').textContent = '(' + D.offers.length + ' عرض)';
    if (!D.offers.length) { box.innerHTML = '<div class="empty">مفيش عروض. ضيف عرض من الزرار فوق.</div>'; return; }
    box.innerHTML = D.offers.map(function (o) {
      return '<div class="row' + (o.active === false ? ' off' : '') + '" data-oid="' + Z.esc(o.id) + '">' +
        '<div style="width:56px;height:56px;border-radius:10px;background:var(--brass-3);display:grid;place-items:center;font-size:20px">%</div>' +
        '<div><b>' + Z.esc(offerLabel(o)) + (o.active === false ? '<span class="pill">موقوف</span>' : '') + '</b>' +
          '<small>' + Z.esc(o.note || '') + '</small></div>' +
        '<div class="row-tools">' +
          '<button class="mini' + (o.active === false ? '' : ' on') + '" data-otoggle aria-label="تفعيل أو إيقاف">' + (o.active === false ? '⏸' : '✓') + '</button>' +
          '<button class="mini" data-oedit aria-label="تعديل">✎</button>' +
          '<button class="mini danger" data-odel aria-label="مسح">✕</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function offerModal(id) {
    var isNew = !id;
    var o = isNew ? { id: '', type: 'category', targetId: (D.categories[0] || {}).id || '', value: 10, active: true, note: '' }
      : D.offers.filter(function (x) { return x.id === id; })[0];
    if (!o) return;
    var catOpts = D.categories.map(function (c) {
      return '<option value="' + Z.esc(c.id) + '">' + Z.esc(c.name) + '</option>';
    }).join('');
    var prodOpts = D.products.map(function (p) {
      return '<option value="' + Z.esc(p.slug) + '">' + Z.esc(p.name) + '</option>';
    }).join('');
    openModal(
      '<div class="modal-head"><h3>' + (isNew ? 'عرض جديد' : 'تعديل عرض') + '</h3>' +
        '<button class="icon-btn" type="button" data-close aria-label="قفل">✕</button></div>' +
      '<div class="field"><label for="o-type">نوع العرض</label><select id="o-type">' +
        '<option value="category">خصم على قسم</option><option value="product">خصم على منتج</option><option value="b2g3">اشتري ٢ والتالت هدية</option>' +
      '</select></div>' +
      '<div class="field" id="o-target-wrap"><label for="o-target">على إيه؟</label><select id="o-target"></select></div>' +
      '<div class="field" id="o-value-wrap"><label for="o-value">نسبة الخصم (٪)</label><input id="o-value" type="number" min="1" max="90" step="1" value="' + (o.value || 10) + '"></div>' +
      '<div class="field"><label for="o-note">جملة العرض (تظهر في الرئيسية)</label><input id="o-note" type="text" value="' + Z.esc(o.note || '') + '" placeholder="مثال: خصم ١٠٪ على توزيعات الميلاد"></div>' +
      '<label class="switch"><input id="o-active" type="checkbox"' + (o.active === false ? '' : ' checked') + '> العرض شغّال</label>' +
      '<div class="modal-foot"><button class="btn btn-ghost" type="button" data-close>إلغاء</button>' +
        '<button class="btn btn-primary" type="button" id="o-save">حفظ العرض</button></div>'
    );

    function syncTargets() {
      var type = q('#o-type').value;
      var tw = q('#o-target-wrap'), vw = q('#o-value-wrap'), sel = q('#o-target');
      if (type === 'b2g3') {
        sel.innerHTML = '<option value="all">كل الأقسام</option>' + catOpts;
        vw.style.display = 'none';
      } else if (type === 'product') {
        sel.innerHTML = prodOpts;
        vw.style.display = '';
      } else {
        sel.innerHTML = catOpts;
        vw.style.display = '';
      }
      if (o.targetId) {
        var has = Array.prototype.some.call(sel.options, function (op) { return op.value === o.targetId; });
        if (has) sel.value = o.targetId;
      }
      tw.style.display = '';
    }
    q('#o-type').value = o.type;
    syncTargets();
    q('#o-type').addEventListener('change', function () { o.targetId = ''; syncTargets(); });

    q('#o-save').addEventListener('click', function () {
      var type = q('#o-type').value;
      var patch = {
        type: type,
        targetId: q('#o-target').value,
        value: type === 'b2g3' ? 0 : Math.max(1, Math.min(90, Number(q('#o-value').value) || 0)),
        note: q('#o-note').value.trim(),
        active: q('#o-active').checked
      };
      if (isNew) {
        patch.id = 'o' + Date.now().toString(36);
        D.offers.push(patch);
        commit('تمت إضافة العرض');
      } else {
        var i = D.offers.findIndex(function (x) { return x.id === id; });
        if (i > -1) D.offers[i] = Object.assign({}, D.offers[i], patch);
        commit('تم تعديل العرض');
      }
      closeModal();
    });
  }

  /* ---------- الشحن ---------- */
  function renderShipping() {
    var box = q('[data-s-list]');
    q('[data-s-count]').textContent = '(' + D.shipping.length + ' محافظة)';
    if (!D.shipping.length) { box.innerHTML = '<div class="empty">مفيش محافظات. ضيف محافظة من الزرار فوق.</div>'; return; }
    box.innerHTML = D.shipping.map(function (z) {
      return '<div class="row" data-zid="' + Z.esc(z.id) + '">' +
        '<div style="width:56px;height:56px;border-radius:10px;background:var(--sand);display:grid;place-items:center;font-size:18px">🚚</div>' +
        '<div><b>' + Z.esc(z.name) + '</b><small>' + Z.money(z.price) + ' · ' + Z.esc(z.eta) + (z.note ? ' · ' + Z.esc(z.note) : '') + '</small></div>' +
        '<div class="row-tools">' +
          '<button class="mini" data-zedit aria-label="تعديل">✎</button>' +
          '<button class="mini danger" data-zdel aria-label="مسح">✕</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function zoneModal(id) {
    var isNew = !id;
    var z = isNew ? { id: '', name: '', price: 0, eta: '', note: '' } : D.shipping.filter(function (x) { return x.id === id; })[0];
    if (!z) return;
    openModal(
      '<div class="modal-head"><h3>' + (isNew ? 'محافظة جديدة' : 'تعديل محافظة') + '</h3>' +
        '<button class="icon-btn" type="button" data-close aria-label="قفل">✕</button></div>' +
      '<div class="modal-grid two">' +
        '<div class="field"><label for="z-name">اسم المحافظة</label><input id="z-name" type="text" value="' + Z.esc(z.name) + '" placeholder="مثال: القاهرة"></div>' +
        '<div class="field"><label for="z-price">رسوم التوصيل (ج.م)</label><input id="z-price" type="number" min="0" step="5" value="' + (z.price || 0) + '"></div>' +
      '</div>' +
      '<div class="field"><label for="z-eta">المدة المتوقعة</label><input id="z-eta" type="text" value="' + Z.esc(z.eta) + '" placeholder="مثال: ١–٢ يوم عمل"></div>' +
      '<div class="field"><label for="z-note">ملاحظة (اختياري)</label><input id="z-note" type="text" value="' + Z.esc(z.note) + '" placeholder="مثال: توصيل لحد باب البيت"></div>' +
      '<div class="modal-foot"><button class="btn btn-ghost" type="button" data-close>إلغاء</button>' +
        '<button class="btn btn-primary" type="button" id="z-save">حفظ المحافظة</button></div>'
    );
    q('#z-save').addEventListener('click', function () {
      var name = q('#z-name').value.trim();
      if (!name) { toast('اكتب اسم المحافظة'); return; }
      var patch = {
        name: name,
        price: Math.max(0, Number(q('#z-price').value) || 0),
        eta: q('#z-eta').value.trim(),
        note: q('#z-note').value.trim()
      };
      if (isNew) {
        patch.id = 'z' + Date.now().toString(36);
        D.shipping.push(patch);
        commit('تمت إضافة المحافظة');
      } else {
        var i = D.shipping.findIndex(function (x) { return x.id === id; });
        if (i > -1) D.shipping[i] = Object.assign({}, D.shipping[i], patch);
        commit('تم تعديل المحافظة');
      }
      closeModal();
    });
  }

  /* ---------- التقييمات ---------- */
  function renderReviews() {
    var box = q('[data-r-list]');
    q('[data-r-count]').textContent = '(' + D.reviews.length + ' تقييم)';
    if (!D.reviews.length) { box.innerHTML = '<div class="empty">مفيش تقييمات. ضيف تقييم من الزرار فوق.</div>'; return; }
    box.innerHTML = D.reviews.map(function (r) {
      var prod = r.product ? Z.product(r.product) : null;
      return '<div class="row' + (r.active === false ? ' off' : '') + '" data-rid="' + Z.esc(r.id) + '">' +
        '<div style="width:56px;height:56px;border-radius:10px;background:var(--brass-3);display:grid;place-items:center;font-weight:700">' + r.stars + '★</div>' +
        '<div><b>' + Z.esc(r.name) + (r.active === false ? '<span class="pill">موقوف</span>' : '') + '</b>' +
          '<small>' + Z.esc(r.date || '') + ' · ' + (prod ? Z.esc(prod.name) : 'تقييم عام') + '</small>' +
          '<small>' + Z.esc(r.text).slice(0, 70) + '</small></div>' +
        '<div class="row-tools">' +
          '<button class="mini' + (r.active === false ? '' : ' on') + '" data-rtoggle aria-label="تفعيل أو إيقاف">' + (r.active === false ? '⏸' : '✓') + '</button>' +
          '<button class="mini" data-redit aria-label="تعديل">✎</button>' +
          '<button class="mini danger" data-rdel aria-label="مسح">✕</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function reviewModal(id) {
    var isNew = !id;
    var r = isNew ? { id: '', name: '', date: '', stars: 5, product: '', text: '', active: true }
      : D.reviews.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    openModal(
      '<div class="modal-head"><h3>' + (isNew ? 'تقييم جديد' : 'تعديل تقييم') + '</h3>' +
        '<button class="icon-btn" type="button" data-close aria-label="قفل">✕</button></div>' +
      '<div class="modal-grid two">' +
        '<div class="field"><label for="r-name">اسم العميل</label><input id="r-name" type="text" value="' + Z.esc(r.name) + '" placeholder="مثال: منة ع."></div>' +
        '<div class="field"><label for="r-date">التاريخ (زي ما يظهر)</label><input id="r-date" type="text" value="' + Z.esc(r.date) + '" placeholder="مثال: نوفمبر ٢٠٢٦"></div>' +
        '<div class="field"><label for="r-stars">النجوم</label><select id="r-stars">' + [5, 4, 3, 2, 1].map(function (n) {
          return '<option value="' + n + '"' + (Number(r.stars) === n ? ' selected' : '') + '>' + n + ' من 5</option>';
        }).join('') + '</select></div>' +
        '<div class="field"><label for="r-prod">على منتج معين؟</label><select id="r-prod"><option value="">تقييم عام على المحل</option>' +
          D.products.map(function (x) { return '<option value="' + Z.esc(x.slug) + '"' + (r.product === x.slug ? ' selected' : '') + '>' + Z.esc(x.name) + '</option>'; }).join('') +
        '</select></div>' +
      '</div>' +
      '<div class="field"><label for="r-text">نص التقييم</label><textarea id="r-text" rows="4">' + Z.esc(r.text) + '</textarea></div>' +
      '<label class="switch"><input id="r-active" type="checkbox"' + (r.active === false ? '' : ' checked') + '> ظاهر في الموقع</label>' +
      '<div class="modal-foot"><button class="btn btn-ghost" type="button" data-close>إلغاء</button>' +
        '<button class="btn btn-primary" type="button" id="r-save">حفظ التقييم</button></div>'
    );
    q('#r-save').addEventListener('click', function () {
      var name = q('#r-name').value.trim();
      var text = q('#r-text').value.trim();
      if (!name || !text) { toast('اكتب الاسم ونص التقييم'); return; }
      var patch = {
        name: name, text: text,
        date: q('#r-date').value.trim(),
        stars: Number(q('#r-stars').value) || 5,
        product: q('#r-prod').value,
        active: q('#r-active').checked
      };
      if (isNew) {
        patch.id = 'rv' + Date.now().toString(36);
        D.reviews.push(patch);
        commit('تمت إضافة التقييم');
      } else {
        var i = D.reviews.findIndex(function (x) { return x.id === id; });
        if (i > -1) D.reviews[i] = Object.assign({}, D.reviews[i], patch);
        commit('تم تعديل التقييم');
      }
      closeModal();
    });
  }

  /* ---------- الإعدادات ---------- */
  function fillSettings() {
    var s = D.settings;
    ['shopName', 'tagline', 'phone', 'phoneIntl', 'address', 'hours', 'delivery', 'adminPassword'].forEach(function (k) {
      var el = q('#s-' + ({ shopName: 'name', tagline: 'tag', phone: 'phone', phoneIntl: 'intl', address: 'addr', hours: 'hours', delivery: 'deliv', adminPassword: 'pw' })[k]);
      if (el) el.value = s[k] || '';
    });
  }

  /* ---------- نسخ ---------- */
  function exportJson() {
    var payload = {
      app: 'zeina-store',
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: Object.assign({}, D.settings, { adminPassword: undefined }),
      categories: D.categories,
      products: D.products,
      offers: D.offers,
      shipping: D.shipping,
      audiences: D.audiences,
      reviews: D.reviews
    };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    var d = new Date();
    a.href = URL.createObjectURL(blob);
    a.download = 'zeina-backup-' + d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    toast('تم تصدير النسخة');
  }

  function importJson(file) {
    var reader = new FileReader();
    reader.onload = function () {
      var parsed;
      try { parsed = JSON.parse(reader.result); } catch (e) { toast('الملف مش JSON صالح'); return; }
      if (!parsed || !Array.isArray(parsed.products)) { toast('الملف مش نسخة من بيانات زينة'); return; }
      if (!window.confirm('الاستيراد هيمسح البيانات الحالية ويحل محلها. تكمل؟')) return;
      parsed.settings = Object.assign({}, parsed.settings, {adminPassword: D.settings.adminPassword});
      D = Z.save({
        settings: parsed.settings,
        categories: parsed.categories,
        products: parsed.products,
        offers: parsed.offers,
        shipping: parsed.shipping || D.shipping,
        audiences: parsed.audiences || D.audiences,
        reviews: parsed.reviews || D.reviews
      });
      renderAll();
      toast('تم استيراد النسخة');
    };
    reader.readAsText(file);
  }

  /* ---------- عرض ---------- */
  function renderAll() {
    renderProducts();
    renderCats();
    renderOffers();
    renderShipping();
    if (q('[data-r-list]')) renderReviews();
    fillSettings();
  }

  function showApp(loggedIn) {
    q('#loginView').hidden = loggedIn;
    q('#appView').hidden = !loggedIn;
    q('#logoutBtn').hidden = !loggedIn;
    if (loggedIn) renderAll();
  }

  /* ---------- ربط ---------- */
  function bind() {
    q('#loginForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = q('#pw').value;
      if (v === String(D.settings.adminPassword)) {
        sessionStorage.setItem(SESSION, '1');
        q('#loginErr').hidden = true;
        showApp(true);
        toast('أهلاً بيك في اللوحة');
      } else {
        q('#loginErr').hidden = false;
      }
    });

    q('#logoutBtn').addEventListener('click', function () {
      sessionStorage.removeItem(SESSION);
      showApp(false);
      q('#pw').value = '';
    });

    qa('.tab').forEach(function (t) {
      t.addEventListener('click', function () {
        var name = t.getAttribute('data-tab');
        qa('.tab').forEach(function (x) { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', x === t ? 'true' : 'false'); });
        qa('.panel').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-panel') === name); });
      });
    });

    q('#pSearch').addEventListener('input', function (e) { search = e.target.value.trim(); renderProducts(); });
    q('#pAdd').addEventListener('click', function () { productModal(null); });
    q('#cAdd').addEventListener('click', function () { catModal(null); });
    q('#oAdd').addEventListener('click', function () { offerModal(null); });
    q('#sAddZone').addEventListener('click', function () { zoneModal(null); });
    if (q('#rAdd')) q('#rAdd').addEventListener('click', function () { reviewModal(null); });

    q('[data-s-list]').addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      var row = e.target.closest('.row');
      if (!btn || !row) return;
      var id = row.getAttribute('data-zid');
      var z = D.shipping.filter(function (x) { return x.id === id; })[0];
      if (!z) return;
      if (btn.hasAttribute('data-zedit')) zoneModal(id);
      else if (btn.hasAttribute('data-zdel')) {
        if (window.confirm('تمسح محافظة "' + z.name + '"؟')) {
          D.shipping = D.shipping.filter(function (x) { return x.id !== id; });
          commit('تم مسح المحافظة');
        }
      }
    });

    var rListEl = q('[data-r-list]'); if (rListEl) rListEl.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      var row = e.target.closest('.row');
      if (!btn || !row) return;
      var id = row.getAttribute('data-rid');
      var r = D.reviews.filter(function (x) { return x.id === id; })[0];
      if (!r) return;
      if (btn.hasAttribute('data-redit')) reviewModal(id);
      else if (btn.hasAttribute('data-rtoggle')) { r.active = r.active === false; commit(r.active ? 'التقييم رجع ظاهر' : 'التقييم اتوقف'); }
      else if (btn.hasAttribute('data-rdel')) {
        if (window.confirm('تمسح تقييم "' + r.name + '"؟')) {
          D.reviews = D.reviews.filter(function (x) { return x.id !== id; });
          commit('تم مسح التقييم');
        }
      }
    });

    q('[data-p-list]').addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      var row = e.target.closest('.row');
      if (!btn || !row) return;
      var slug = row.getAttribute('data-slug');
      var p = D.products.filter(function (x) { return x.slug === slug; })[0];
      if (!p) return;
      if (btn.hasAttribute('data-edit')) productModal(slug);
      else if (btn.hasAttribute('data-move')) moveProduct(slug, btn.getAttribute('data-move'));
      else if (btn.hasAttribute('data-toggle')) { p.active = p.active === false; commit(p.active ? 'المنتج رجع ظاهر' : 'المنتج اتوقف'); }
      else if (btn.hasAttribute('data-del')) {
        if (window.confirm('تمسح "' + p.name + '" نهائي؟')) {
          D.products = D.products.filter(function (x) { return x.slug !== slug; });
          commit('تم مسح المنتج');
        }
      }
    });

    q('[data-c-list]').addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      var row = e.target.closest('.row');
      if (!btn || !row) return;
      var id = row.getAttribute('data-cid');
      var c = D.categories.filter(function (x) { return x.id === id; })[0];
      if (!c) return;
      if (btn.hasAttribute('data-cedit')) catModal(id);
      else if (btn.hasAttribute('data-cmove')) moveCat(id, btn.getAttribute('data-cmove'));
      else if (btn.hasAttribute('data-cdel')) {
        var n = D.products.filter(function (p) { return p.cat === id; }).length;
        if (n > 0) { toast('القسم فيه ' + n + ' منتج. انقلهم لقسم تاني الأول.'); return; }
        if (window.confirm('تمسح قسم "' + c.name + '"؟')) {
          D.categories = D.categories.filter(function (x) { return x.id !== id; });
          commit('تم مسح القسم');
        }
      }
    });

    q('[data-o-list]').addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      var row = e.target.closest('.row');
      if (!btn || !row) return;
      var id = row.getAttribute('data-oid');
      var o = D.offers.filter(function (x) { return x.id === id; })[0];
      if (!o) return;
      if (btn.hasAttribute('data-oedit')) offerModal(id);
      else if (btn.hasAttribute('data-otoggle')) { o.active = o.active === false; commit(o.active ? 'العرض اتشغّل' : 'العرض اتوقف'); }
      else if (btn.hasAttribute('data-odel')) {
        if (window.confirm('تمسح العرض؟')) {
          D.offers = D.offers.filter(function (x) { return x.id !== id; });
          commit('تم مسح العرض');
        }
      }
    });

    q('#settingsForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var map = { shopName: 's-name', tagline: 's-tag', phone: 's-phone', phoneIntl: 's-intl', address: 's-addr', hours: 's-hours', delivery: 's-deliv', adminPassword: 's-pw' };
      Object.keys(map).forEach(function (k) {
        var el = q('#' + map[k]);
        if (el) D.settings[k] = el.value.trim();
      });
      if (!D.settings.adminPassword) D.settings.adminPassword = 'zeina2026';
      commit('تم حفظ البيانات');
    });

    q('#exportBtn').addEventListener('click', exportJson);
    q('#importFile').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (f) importJson(f);
      e.target.value = '';
    });
    q('#resetBtn').addEventListener('click', function () {
      if (!window.confirm('هترجع كل المنتجات والأقسام والعروض للبيانات الأصلية، وأي تعديل هيتشال. تكمل؟')) return;
      D = Z.reset();
      renderAll();
      toast('رجعنا للبيانات الأصلية');
    });

    q('#modal').addEventListener('click', function (e) {
      if (e.target.id === 'modal' || e.target.closest('[data-close]')) closeModal();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  }

  bind();
  showApp(sessionStorage.getItem(SESSION) === '1');
})();
