/* الهيدر والفوتر والتوست وكارت الصنف — في مكان واحد عشان الصفحات تفضل متسقة. */
window.SAMBE_UI = (function () {
  'use strict';
  var L = window.SAMBE_LOGIC;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function brandHtml() {
    var logo = (window.SAMBE_CONFIG || {}).logo;
    return '<a class="brand" href="index.html" aria-label="SAMBÈ">' +
      (logo ? '<img class="logo" src="' + esc(logo) + '" alt="SAMBÈ">'
            : '<span class="wordmark">SAMBÈ</span>') + '</a>';
  }

  function headHtml(active) {
    function a(href, label, key) {
      return '<a href="' + href + '"' + (active === key ? ' class="on"' : '') + '>' + label + '</a>';
    }
    return '<div class="head-in">' +
      brandHtml() +
      '<nav class="nav">' +
        a('index.html', 'الرئيسية', 'home') +
        a('menu.html', 'القائمة', 'menu') +
        a('contact.html', 'تواصل', 'contact') +
        '<a class="cart-pill" href="checkout.html">السلة <span data-cart-count>0</span></a>' +
      '</nav></div>';
  }

  function footHtml() {
    return '<div class="foot-in">' +
      brandHtml() +
      '<div class="lnks">' +
        '<a href="menu.html">القائمة</a>' +
        '<a href="take-cook.html">تاخدها وتسويها عندك</a>' +
        '<a href="ready.html">جاهز للتقديم</a>' +
        '<a href="sweets.html">حلويات</a>' +
        '<a href="bestsellers.html">الأكثر مبيعاً</a>' +
        '<a href="contact.html">تواصل</a>' +
      '</div>' +
      '<div class="copy">SAMBÈ — سمبوسة تاخدها وتقليها في البيت. الموقع في مرحلة معاينة.</div>' +
      '</div>';
  }

  function badge() {
    var n = L.cartCount(window.SAMBE.getCart());
    var els = document.querySelectorAll('[data-cart-count]');
    for (var i = 0; i < els.length; i++) els[i].textContent = n;
    document.body.classList.toggle('has-cart', n > 0 && document.body.dataset.cartbar === '1');
  }

  function mountPreviewBar() {
    if (!(window.SAMBE_CONFIG || {}).preview) return;
    if (document.querySelector('.preview-bar')) return;
    var d = document.createElement('div');
    d.className = 'preview-bar';
    d.innerHTML = 'نسخة معاينة — <b>الأسعار ورسوم نفس اليوم أرقام مبدئية</b>، والطلب لسه مش متفعّل';
    document.body.insertBefore(d, document.body.firstChild);
  }

  function mount(active) {
    mountPreviewBar();
    var h = document.querySelector('[data-head]');
    if (h) h.innerHTML = headHtml(active);
    var f = document.querySelector('[data-foot]');
    if (f) f.innerHTML = footHtml();
    badge();
  }

  var tEl = null, tTimer = null;
  function toast(msg) {
    if (!tEl) { tEl = document.createElement('div'); tEl.className = 'toast'; document.body.appendChild(tEl); }
    tEl.textContent = msg;
    requestAnimationFrame(function () { tEl.classList.add('show'); });
    clearTimeout(tTimer);
    tTimer = setTimeout(function () { tEl.classList.remove('show'); }, 2200);
  }

  function itemCard(item) {
    var price = '<span class="price">' + (Number(item.price) || 0) + ' <small>ج.م</small></span>' +
      ((window.SAMBE_CONFIG || {}).preview ? '<span class="tag-ph">مبدئي</span>' : '');
    var add = item.available === false ? '' : '<button class="add" data-add="' + esc(item.id) + '">أضِف</button>';
    var off = item.available === false ? ' off' : '';

    if (!item.image) {
      return '<article class="item noimg' + off + '">' +
        '<div class="bd">' +
          '<h3>' + esc(item.name) + '</h3>' +
          (item.desc ? '<p class="d">' + esc(item.desc) + '</p>' : '') +
          '<div class="row">' + price + add + '</div>' +
        '</div></article>';
    }
    return '<article class="item' + off + '">' +
      '<div class="ph"><img src="' + esc(item.image) + '" alt="' + esc(item.name) + '" loading="lazy">' +
        (item.available === false ? '<span class="tag-off">خلص دلوقتي</span>' : '') + '</div>' +
      '<div class="bd">' +
        '<h3>' + esc(item.name) + '</h3>' +
        (item.desc ? '<p class="d">' + esc(item.desc) + '</p>' : '') +
        '<div class="row">' + price + add + '</div>' +
      '</div></article>';
  }

  /* الأصناف اللي لسه من غير صور بتتعرض كسطور قائمة، واللي ليها صورة ككروت. */
  function itemsBlock(items) {
    var anyImg = false;
    for (var i = 0; i < items.length; i++) if (items[i].image) { anyImg = true; break; }
    return '<div class="' + (anyImg ? 'grid' : 'list') + '">' + items.map(itemCard).join('') + '</div>';
  }

  function emptyBlock(text) {
    return '<div class="empty"><p>' + esc(text) + '</p></div>';
  }

  return { esc: esc, mount: mount, mountPreviewBar: mountPreviewBar, toast: toast, badge: badge, itemCard: itemCard, itemsBlock: itemsBlock, emptyBlock: emptyBlock };
})();
