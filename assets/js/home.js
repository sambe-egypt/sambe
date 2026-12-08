/* الرئيسية: الأكثر طلبًا من نفس بيانات القائمة. */
(function () {
  'use strict';
  var UI = window.SAMBE_UI, S = window.SAMBE;

  document.addEventListener('DOMContentLoaded', function () {
    UI.mount('home');
    load();
  });

  async function load() {
    var box = document.getElementById('featured');
    try {
      var items = await S.listItems();
      var live = items.filter(function (i) { return i.available !== false && i.best; });
      if (!live.length) live = items.filter(function (i) { return i.available !== false; });
      live = live.slice(0, 4);
      box.innerHTML = live.length ? live.map(UI.itemCard).join('') : UI.emptyBlock('القائمة فاضية دلوقتي');
      box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-add]');
        if (!b) return;
        var it = live.find(function (x) { return x.id === b.dataset.add; });
        if (!it) return;
        S.addToCart(it, 1);
        UI.badge();
        UI.toast('اتضاف: ' + it.name);
      });
      var wa = document.getElementById('hero-wa');
      var st = await S.getSettings();
      if (wa) {
        var link = window.SAMBE_LOGIC.waLink(st.whatsapp, 'مساء الخير، عايز أطلب سمبوسة');
        wa.href = link || 'contact.html';
        if (!link) wa.textContent = 'كلّمنا';
      }
    } catch (err) {
      box.innerHTML = UI.emptyBlock('مش قادر أحمّل القائمة دلوقتي');
    }
  }
})();
