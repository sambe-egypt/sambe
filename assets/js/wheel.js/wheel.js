/* عجلة الحظ. العجلة بتقف على «١٠٪ خصم» دايمًا — الباقي عرض بصري بس.
   لفة واحدة لكل زائر (localStorage)، وبعدها بتظهر كخصم فعّال. */
(function () {
  'use strict';

  var KEY = 'sambe_luck_v1';
  var CODE = 'SAMBÈ10';
  var PCT = 10;
  var SEG = 72;          /* درجة كل قطاع */
  var WIN = 0;           /* القطاع اللي بتقف عليه: ١٠٪ */
  var SPIN_MS = 4700;

  function read() {
    try { var v = localStorage.getItem(KEY); return v ? JSON.parse(v) : null; }
    catch (e) { return null; }
  }
  function save(v) {
    try { localStorage.setItem(KEY, JSON.stringify(v)); return true; }
    catch (e) { return false; }
  }
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[Number(d)]; });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var box = document.getElementById('luckBox');
    if (!box) return;
    var played = read();
    if (played && played.played) { winCard(box, played); return; }
    bind(box);
  });

  function bind(box) {
    var face = document.getElementById('wheelFace');
    var live = document.getElementById('luckLive');
    var spinning = false;

    function spin() {
      if (spinning || !face) return;
      spinning = true;
      var btns = box.querySelectorAll('[data-spin]');
      for (var i = 0; i < btns.length; i++) btns[i].disabled = true;

      /* لفات كاملة + وقفة جوه قطاع الـ١٠٪ (القطاع من -٣٦ لـ+٣٦ درجة) */
      var turns = 5 + Math.floor(Math.random() * 3);
      var jitter = Math.round(Math.random() * 44 - 22);
      face.style.transform = 'rotate(' + (turns * 360 - WIN * SEG + jitter) + 'deg)';

      setTimeout(function () {
        var won = { played: true, pct: PCT, code: CODE, at: new Date().toISOString() };
        save(won);
        winCard(box, won);
        if (live) live.textContent = 'مبروك، كسبت ' + ar(PCT) + '٪ خصم. الكود ' + CODE + '.';
        if (window.SAMBE_UI && window.SAMBE_UI.toast) {
          window.SAMBE_UI.toast('مبروك، كسبت ' + ar(PCT) + '٪ خصم');
        }
      }, SPIN_MS);
    }

    var spinners = box.querySelectorAll('[data-spin]');
    for (var i = 0; i < spinners.length; i++) spinners[i].addEventListener('click', spin);
  }

  function winCard(box, won) {
    var pct = Number(won.pct) || PCT;
    var code = won.code || CODE;
    box.classList.add('is-won');
    box.innerHTML =
      '<div class="luck-win">' +
        '<span class="luck-badge">مبروك</span>' +
        '<h3>كسبت ' + ar(pct) + '٪ خصم</h3>' +
        '<p>الكود بتاعك: <b class="luck-code">' + esc(code) + '</b></p>' +
        '<p class="luck-note">اكتب الكود في رسالة الأوردر على واتساب، والخصم بيتحسب على أوردرك.</p>' +
      '</div>';
  }
})();
