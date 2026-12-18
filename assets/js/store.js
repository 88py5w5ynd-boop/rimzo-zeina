/* زينة — طبقة التخزين والحسابات (localStorage) */
(function () {
  var DATA_KEY = 'zeina.data.v1';
  var CART_KEY = 'zeina.cart.v1';
  var GIFT_KEY = 'zeina.gift.v1';
  var state = null;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function defaults() { return clone(window.ZEINA_DEFAULTS); }
  function byOrder(a, b) { return (Number(a.order) || 0) - (Number(b.order) || 0); }

  function normalize(d) {
    var base = defaults();
    if (!d || typeof d !== 'object') return base;
    var out = {
      settings: Object.assign({}, base.settings, d.settings || {}),
      categories: Array.isArray(d.categories) ? d.categories : base.categories,
      products: Array.isArray(d.products) ? d.products : base.products,
      offers: Array.isArray(d.offers) ? d.offers : base.offers
    };
    out.categories = out.categories.map(function (c, i) {
      return { id: String(c.id || ('c' + i)), name: String(c.name || 'قسم'), order: Number(c.order) || (i + 1), note: c.note || '' };
    }).sort(byOrder);
    out.products = out.products.map(function (p, i) {
      return {
        slug: String(p.slug || ('p' + i + Date.now())),
        name: String(p.name || 'منتج'),
        cat: String(p.cat || (out.categories[0] && out.categories[0].id) || ''),
        price: Math.max(0, Number(p.price) || 0),
        oldPrice: p.oldPrice ? Math.max(0, Number(p.oldPrice) || 0) : 0,
        order: Number(p.order) || (i + 1),
        active: p.active !== false,
        image: /^(?:assets\/(?:img|products)\/[a-z0-9-]+\.(?:svg|jpg)|data:image\/jpeg;base64,[a-z0-9+/=]+)$/i.test(String(p.image || '')) ? p.image : '',
        meta: String(p.meta || ''),
        desc: String(p.desc || ''),
        audience: Array.isArray(p.audience) ? p.audience.map(String) : [],
        bundle: Array.isArray(p.bundle) ? p.bundle.filter(function (b) { return b && b.slug && Number(b.qty) > 0; })
          .map(function (b) { return { slug: String(b.slug), qty: Math.max(1, Math.min(99, Number(b.qty) || 1)) }; }) : []
      };
    }).sort(byOrder);
    out.offers = out.offers.map(function (o, i) {
      return { id: String(o.id || ('o' + i + Date.now())), type: o.type || 'category', targetId: o.targetId || 'all', value: Number(o.value) || 0, active: o.active !== false, note: o.note || '' };
    });
    out.shipping = (Array.isArray(d.shipping) ? d.shipping : base.shipping).map(function (z, i) {
      return { id: String(z.id || ('z' + i)), name: String(z.name || 'محافظة'), price: Math.max(0, Number(z.price) || 0), eta: String(z.eta || ''), note: String(z.note || '') };
    });
    out.audiences = (Array.isArray(d.audiences) ? d.audiences : base.audiences).map(function (a, i) {
      return { id: String(a.id || ('a' + i)), name: String(a.name || 'مستلم') };
    });
    out.reviews = (Array.isArray(d.reviews) ? d.reviews : base.reviews).map(function (r, i) {
      return {
        id: String(r.id || ('rv' + i + Date.now())),
        name: String(r.name || 'عميل'),
        date: String(r.date || ''),
        stars: Math.max(1, Math.min(5, Number(r.stars) || 5)),
        product: String(r.product || ''),
        text: String(r.text || ''),
        active: r.active !== false
      };
    });
    return out;
  }

  function data() {
    if (!state) {
      var raw = null;
      try { raw = localStorage.getItem(DATA_KEY); } catch (e) { raw = null; }
      if (raw) raw = raw.replace(/assets\/products\/([\w-]+)\.jpg/g, 'assets/products/$1.webp');
      if (raw) {
        try { state = normalize(JSON.parse(raw)); } catch (e) { state = defaults(); }
      } else {
        state = defaults();
      }
    }
    return state;
  }

  function save(next) {
    state = normalize(next);
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(state));
    } catch (e) {
      window.alert('مساحة التخزين في المتصفح اتملت. جرّب تصغّر الصور أو تصدّر نسخة احتياطية وتمسح منتجات قديمة.');
      throw e;
    }
    return state;
  }

  function reset() {
    try { localStorage.removeItem(DATA_KEY); } catch (e) {}
    state = defaults();
    return state;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function money(n) {
    var v = Math.round(Number(n) || 0);
    return v.toLocaleString('en-US') + ' ' + 'جنيه';
  }

  function catName(id) {
    var c = data().categories.filter(function (x) { return x.id === id; })[0];
    return c ? c.name : '';
  }

  function activeOffers() {
    return data().offers.filter(function (o) { return o.active !== false; });
  }

  function priceOf(p) {
    var best = { off: 0, label: '' };
    activeOffers().forEach(function (o) {
      if (o.value > 0 && ((o.type === 'product' && o.targetId === p.slug) || (o.type === 'category' && o.targetId === p.cat))) {
        var off = p.price * (Number(o.value) / 100);
        if (off > best.off) best = { off: off, label: o.type === 'product' ? 'خصم ' + o.value + '٪' : 'خصم ' + o.value + '٪ على ' + catName(p.cat) };
      }
    });
    var final = Math.max(0, Math.round(p.price - best.off));
    return { base: p.price, final: final, off: Math.round(best.off), label: best.label, pct: best.off > 0 ? Math.round(best.off / p.price * 100) : 0 };
  }

  function product(slug) {
    return data().products.filter(function (p) { return p.slug === slug; })[0] || null;
  }

  /* ------- الشحن والمستلمين والتقييمات ------- */
  function zones() {
    return data().shipping.filter(function (z) { return z.active !== false; });
  }
  function zone(id) {
    return zones().filter(function (z) { return z.id === id; })[0] || null;
  }
  function bundleSum(p) {
    if (!p || !p.bundle || !p.bundle.length) return 0;
    return p.bundle.reduce(function (sum, b) {
      var c = product(b.slug);
      return sum + (c ? c.price * b.qty : 0);
    }, 0);
  }
  function bundleItems(p) {
    if (!p || !p.bundle || !p.bundle.length) return [];
    return p.bundle.map(function (b) {
      var c = product(b.slug);
      return c ? { product: c, qty: b.qty } : null;
    }).filter(Boolean);
  }
  function reviewList(slug) {
    return data().reviews.filter(function (r) {
      if (r.active === false) return false;
      if (!slug) return true;
      return !r.product || r.product === slug;
    });
  }

  /* ------- تفاصيل الهدية (بتفضل محفوظة بين الصفحات) ------- */
  var GIFT_FIELDS = ['wrap', 'card', 'sender', 'recipient', 'recipientPhone', 'date', 'area', 'zone', 'note'];
  function giftDetails() {
    var g = {};
    try { g = JSON.parse(localStorage.getItem(GIFT_KEY) || '{}') || {}; } catch (e) { g = {}; }
    var out = {};
    GIFT_FIELDS.forEach(function (k) { out[k] = typeof g[k] === 'string' ? g[k] : ''; });
    return out;
  }
  function setGift(patch) {
    var g = giftDetails();
    Object.keys(patch || {}).forEach(function (k) {
      if (GIFT_FIELDS.indexOf(k) > -1) g[k] = String(patch[k] == null ? '' : patch[k]);
    });
    try { localStorage.setItem(GIFT_KEY, JSON.stringify(g)); } catch (e) {}
    return g;
  }

  function products(opts) {
    opts = opts || {};
    var list = data().products.filter(function (p) { return p.active !== false; });
    if (opts.cat && opts.cat !== 'all') list = list.filter(function (p) { return p.cat === opts.cat; });
    var sort = opts.sort || 'order';
    if (sort === 'price-asc') list.sort(function (a, b) { return priceOf(a).final - priceOf(b).final; });
    else if (sort === 'price-desc') list.sort(function (a, b) { return priceOf(b).final - priceOf(a).final; });
    else if (sort === 'name') list.sort(function (a, b) { return a.name.localeCompare(b.name, 'ar'); });
    else list.sort(byOrder);
    return list;
  }

  /* ------- السلة ------- */
  function readCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (i) { return i && i.slug && Number(i.qty) > 0; })
        .map(function (i) { return { slug: String(i.slug), qty: Math.max(1, Math.min(99, Number(i.qty) || 1)) }; });
    } catch (e) { return []; }
  }
  function writeCart(items) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch (e) {}
    document.dispatchEvent(new CustomEvent('zeina:cart', { detail: items }));
  }
  function addToCart(slug, qty) {
    var items = readCart();
    var found = items.filter(function (i) { return i.slug === slug; })[0];
    if (found) found.qty = Math.min(99, found.qty + (Number(qty) || 1));
    else items.push({ slug: slug, qty: Math.max(1, Math.min(99, Number(qty) || 1)) });
    writeCart(items);
  }
  function setQty(slug, qty) {
    var items = readCart().map(function (i) {
      if (i.slug === slug) i.qty = Math.max(0, Math.min(99, Number(qty) || 0));
      return i;
    }).filter(function (i) { return i.qty > 0; });
    writeCart(items);
  }
  function removeFromCart(slug) { writeCart(readCart().filter(function (i) { return i.slug !== slug; })); }
  function clearCart() { writeCart([]); }
  function cartCount() { return readCart().reduce(function (s, i) { return s + i.qty; }, 0); }

  function summary() {
    var lines = [];
    readCart().forEach(function (it) {
      var p = product(it.slug);
      if (!p || p.active === false) return;
      var pr = priceOf(p);
      lines.push({ product: p, qty: it.qty, unit: pr.final, base: pr.base, label: pr.label, total: pr.final * it.qty });
    });
    var subtotal = lines.reduce(function (s, l) { return s + l.total; }, 0);
    var gift = 0;
    var categoryGift = 0;
    var seen = new Set();
    activeOffers().filter(function (o) { return o.type === 'b2g3'; }).forEach(function (o) {
      if (seen.has(o.targetId)) return;
      seen.add(o.targetId);
      var pool = [];
      lines.forEach(function (l) {
        if (o.targetId === 'all' || l.product.cat === o.targetId) {
          for (var k = 0; k < l.qty; k++) pool.push(l.unit);
        }
      });
      if (pool.length >= 3) {
        pool.sort(function (a, b) { return a - b; });
        var free = Math.floor(pool.length / 3);
        var amount = pool.slice(0, free).reduce(function (a, b) { return a + b; }, 0);
        if (o.targetId === 'all') gift = amount;
        else categoryGift += amount;
      }
    });
    gift = Math.max(gift, categoryGift);
    var g = giftDetails();
    var shipZone = g.zone ? zone(g.zone) : null;
    var shipping = shipZone ? shipZone.price : 0;
    var count = lines.reduce(function (s, l) { return s + l.qty; }, 0);
    var afterGift = Math.max(0, Math.round(subtotal - gift));
    return {
      lines: lines, subtotal: subtotal, gift: Math.round(gift), shipping: shipping,
      zone: shipZone, total: afterGift + shipping, count: count
    };
  }

  function waUrl(text) {
    var num = String(data().settings.phoneIntl || '').replace(/\D/g, '');
    return 'https://wa.me/' + (num === '201000000000' ? '' : num) + '?text=' + encodeURIComponent(text || '');
  }

  window.Z = {
    data: data, save: save, reset: reset, esc: esc, money: money,
    catName: catName, product: product, products: products, priceOf: priceOf,
    activeOffers: activeOffers, summary: summary, waUrl: waUrl,
    zones: zones, zone: zone, bundleSum: bundleSum, bundleItems: bundleItems, reviews: reviewList,
    gift: giftDetails, setGift: setGift,
    cart: { read: readCart, add: addToCart, setQty: setQty, remove: removeFromCart, clear: clearCart, count: cartCount }
  };
})();
