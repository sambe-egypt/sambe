/* الرئيسية: السلايدر الإعلاني فوق + جدول مواعيد الطلب.
   الاتنين بيقروا من إعدادات الداشبورد، فلو تيتو غيّر «الأوردر قبلها بكام يوم» الجدول بيتظبط لوحده. */
(function () {
  'use strict';

  var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  /* ترتيب العرض: أسبوع مصري يبدأ بالسبت */
  var WEEK = [6, 0, 1, 2, 3, 4, 5];
  var EVERY = 6500;

  document.addEventListener('DOMContentLoaded', function () {
    slider();
    timing();
  });

  /* ---------------- السلايدر ---------------- */
  function slider() {
    var show = document.getElementById('show');
    if (!show) return;
    var slides = [].slice.call(show.querySelectorAll('.slide'));
    var dotsBox = document.getElementById('showDots');
    if (slides.length < 2 || !dotsBox) return;

    var i = 0, timer = null;
    var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    slides.forEach(function (s, n) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'dot' + (n === 0 ? ' on' : '');
      b.setAttribute('aria-label', 'السلايد ' + (n + 1));
      b.addEventListener('click', function () { go(n); restart(); });
      dotsBox.appendChild(b);
    });

    function go(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) {
        s.classList.toggle('is-on', k === i);
        s.setAttribute('aria-hidden', k === i ? 'false' : 'true');
      });
      [].forEach.call(dotsBox.children, function (d, k) { d.classList.toggle('on', k === i); });
    }

    function step(dir) { go(i + dir); restart(); }
    function play() { if (!reduced && !timer) timer = setInterval(function () { go(i + 1); }, EVERY); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function restart() { stop(); play(); }

    [].forEach.call(show.querySelectorAll('[data-dir]'), function (b) {
      b.addEventListener('click', function () { step(Number(b.dataset.dir) || 1); });
    });

    show.addEventListener('mouseenter', stop);
    show.addEventListener('mouseleave', play);
    show.addEventListener('focusin', stop);
    show.addEventListener('focusout', play);

    var x0 = null;
    show.addEventListener('touchstart', function (e) {
      x0 = e.touches[0].clientX; stop();
    }, { passive: true });
    show.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 40) step(dx > 0 ? -1 : 1); else play();
    });

    go(0);
    play();
  }

  /* ---------------- جدول مواعيد الطلب ---------------- */
  function timing() {
    var list = document.getElementById('days');
    if (!list) return;
    var title = document.getElementById('timingTitle');
    var lead = document.getElementById('timingLead');
    var note = document.getElementById('timingNote');
    var S = window.SAMBE;

    function paint(st) {
      var d = Math.max(0, Number((st || {}).leadDays) || 0);
      if (!d) {
        if (title) title.textContent = 'الطلب في نفس اليوم';
        if (lead) lead.textContent = 'مفيش أيام انتظار. اطلب وبنظبط معاك على واتساب.';
        list.innerHTML = '';
        if (note) note.hidden = true;
        return;
      }
      var word = d === 1 ? 'يوم' : d === 2 ? 'يومين' : d + ' أيام';
      if (title) title.textContent = 'اطلب قبلها ' + word;
      var monday = (1 - d + 7) % 7, thursday = (4 - d + 7) % 7;
      if (lead) {
        lead.textContent = 'عايزها ' + DAYS[1] + '؟ اطلبها ' + DAYS[monday] + '. ' +
          'عايزها ' + DAYS[4] + '؟ اطلبها ' + DAYS[thursday] + '.';
      }
      list.innerHTML = WEEK.map(function (want) {
        var order = (want - d + 7) % 7;
        return '<li><span class="dw">عايزها</span><b>' + DAYS[want] + '</b>' +
          '<span class="do">اطلبها ' + DAYS[order] + '</span></li>';
      }).join('');
      if (note) {
        note.hidden = false;
        var fee = Number((st || {}).sameDayFee) || 0;
        note.textContent = 'بنشتغل على الطلب، فالحساب بيبدأ من يوم ما تبعت الأوردر.' +
          (fee > 0 ? ' ويوم أقل من كده متاح برسوم إضافية، بنأكدها معاك على واتساب.' : '');
      }
    }

    paint({ leadDays: 2 });
    if (S && S.getSettings) {
      S.getSettings().then(paint).catch(function () {});
    }
  }
})();
