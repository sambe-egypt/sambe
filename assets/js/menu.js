/* القائمة: كل قسم في صفحته، وكروت، وشريط سلة ثابت. */
(function () {
  'use strict';
  var UI = window.SAMBE_UI, S = window.SAMBE, L = window.SAMBE_LOGIC;
  var all = [];
  var single = document.body.dataset.cat || '';
  var bestOnly = document.body.dataset.best === '1';

  /* اسم القسم ← صفحته. أي قسم جديد يتضاف من الداشبورد بيظهر في صفحة القائمة الكبيرة. */
  var PAGE = {
    'تاخدها وتسويها عندك': 'take-cook.html',
    'جاهز للتقديم': 'ready.html',
    'حلويات': 'sweets.html',
    'إضافات': 'extras.html'
  };

  document.addEventListener('DOMContentLoaded', function () {
    document.body.dataset.cartbar = '1';
    UI.mount('menu');
    load();
  });

  async function load() {
    var grid = document.getElementById('grid');
    var lead = document.getElementById('leadNote');
    try { all = await S.listItems(); }
    catch (e) { grid.innerHTML = UI.emptyBlock('مش قادر أحمّل القائمة دلوقتي'); return; }

    try {
      var st = await S.getSettings();
      var note = L.leadNote(st);
      if (note && lead) {
        lead.innerHTML = UI.esc(note) +
          ((window.SAMBE_CONFIG || {}).preview ? ' <span class="tag-ph">مبدئي</span>' : '');
        lead.hidden = false;
      }
    } catch (e) { /* التنبيه مش أساسي */ }

    drawNav();
    render();
    drawBar();

    document.querySelector('main').addEventListener('click', function (e) {
      var b = e.target.closest('[data-add]');
      if (!b) return;
      var it = all.find(function (x) { return x.id === b.dataset.add; });
      if (!it) return;
      S.addToCart(it, 1);
      UI.badge();
      drawBar();
      UI.toast('اتضاف: ' + it.name);
    });
  }

  function cats() {
    var out = [];
    all.forEach(function (i) { if (i.category && out.indexOf(i.category) < 0) out.push(i.category); });
    return out;
  }

  function drawNav() {
    var nav = document.getElementById('catnav');
    if (!nav) return;
    var links = [['menu.html', 'كل الأصناف', !single && !bestOnly]];
    cats().forEach(function (c) { links.push([PAGE[c] || 'menu.html', c, single === c]); });
    links.push(['bestsellers.html', 'الأكثر مبيعاً', bestOnly]);
    nav.innerHTML = links.map(function (l) {
      return '<a href="' + l[0] + '"' + (l[2] ? ' class="on"' : '') + '>' + UI.esc(l[1]) + '</a>';
    }).join('');
  }

  function render() {
    var grid = document.getElementById('grid');
    if (bestOnly) {
      var best = all.filter(function (i) { return i.best; });
      grid.innerHTML = best.length
        ? '<div class="grid">' + best.map(UI.itemCard).join('') + '</div>'
        : UI.emptyBlock('لسه مفيش أصناف متعلّمة «الأكثر مبيعاً».');
      return;
    }
    if (single) {
      var list = all.filter(function (i) { return i.category === single; });
      grid.innerHTML = list.length
        ? '<div class="grid">' + list.map(UI.itemCard).join('') + '</div>'
        : UI.emptyBlock('مفيش أصناف في القسم ده');
      return;
    }
    var html = cats().map(function (c) {
      var list = all.filter(function (i) { return i.category === c; });
      return '<section class="catsec">' +
        '<div class="catsec-h"><h2>' + UI.esc(c) + '</h2>' +
          (PAGE[c] ? '<a href="' + PAGE[c] + '">صفحة القسم</a>' : '') +
        '</div>' +
        '<div class="grid">' + list.map(UI.itemCard).join('') + '</div></section>';
    }).join('');
    grid.innerHTML = html || UI.emptyBlock('القائمة فاضية دلوقتي');
  }

  function drawBar() {
    var cart = S.getCart();
    var bar = document.getElementById('cartbar');
    if (!cart.length) { bar.innerHTML = ''; UI.badge(); return; }
    bar.innerHTML = '<div class="in"><div><div class="t">' + L.cartCount(cart) + ' قطعة في السلة</div>' +
      '<div class="s">الإجمالي ' + L.formatPrice(L.cartTotal(cart)) + '</div></div>' +
      '<a class="btn" href="checkout.html">كمّل الأوردر</a></div>';
    UI.badge();
  }
})();
