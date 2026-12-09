/* الأوردر: مراجعة السلة + ميعاد التوصيل + البيانات + الدفع → واتساب + تسجيل في الداشبورد. */
(function () {
  'use strict';
  var UI = window.SAMBE_UI, S = window.SAMBE, L = window.SAMBE_LOGIC;
  var st = {}, cart = [], today = '';

  document.addEventListener('DOMContentLoaded', init);

  async function init() {
    UI.mount('');
    st = await S.getSettings().catch(function () { return {}; });
    cart = S.getCart();
    today = L.dateISO(new Date());

    if (!(window.SAMBE_CONFIG || {}).preview) {
      var pt = document.getElementById('phTag');
      if (pt) pt.remove();
      var pn = document.getElementById('previewNote');
      if (pn) pn.remove();
    }

    var dn = document.getElementById('deliveryNote');
    if (dn) dn.textContent = st.deliveryNote || '';

    var lead = document.getElementById('leadNote');
    if (lead) {
      var note = L.leadNote(st);
      lead.innerHTML = UI.esc(note) +
        (note && (window.SAMBE_CONFIG || {}).preview ? ' <span class="tag-ph">مبدئي</span>' : '');
      lead.hidden = !note;
    }

    var dateEl = document.getElementById('delivDate');
    if (dateEl) {
      var earliest = L.earliestStandard(today, st);
      dateEl.min = today;
      dateEl.value = earliest;
      dateEl.addEventListener('change', renderLines);
    }

    renderLines();
    document.getElementById('coForm').addEventListener('submit', submit);
    document.getElementById('lines').addEventListener('click', onQty);
    document.getElementById('done').addEventListener('click', onDoneClick);
  }

  function chosenDate() {
    var el = document.getElementById('delivDate');
    return el ? el.value : '';
  }

  function renderLines() {
    var box = document.getElementById('lines');
    var btn = document.getElementById('submitBtn');
    if (!cart.length) {
      box.innerHTML = '<p class="note">السلة فاضية. <a href="menu.html" style="font-weight:800;color:var(--amber-d)">روح للقائمة</a></p>';
      document.getElementById('total').textContent = '0 ج.م';
      btn.disabled = true;
      return;
    }
    btn.disabled = false;
    box.innerHTML = cart.map(function (c) {
      return '<div class="line">' +
        '<div class="qty"><button type="button" data-dec="' + UI.esc(c.itemId) + '" aria-label="أقل">−</button>' +
        '<span>' + c.qty + '</span><button type="button" data-inc="' + UI.esc(c.itemId) + '" aria-label="أكتر">+</button></div>' +
        '<div class="nm">' + UI.esc(c.name) + '</div>' +
        '<div class="amt">' + L.formatPrice(c.price * c.qty) + '</div></div>';
    }).join('');

    var sub = L.cartTotal(cart);
    var fee = L.feeFor(chosenDate(), today, st);
    document.getElementById('subtotal').textContent = L.formatPrice(sub);
    var feeRow = document.getElementById('feeRow');
    if (fee > 0) {
      feeRow.hidden = false;
      document.getElementById('feeVal').textContent = L.formatPrice(fee);
      document.getElementById('urgentNote').hidden = false;
      document.getElementById('urgentNote').textContent = 'الميعاد اللي اخترته أقل من ' + L.leadDays(st) + ' يوم، فالرسوم دي بتتضاف' +
        ((window.SAMBE_CONFIG || {}).preview ? ' (الرقم مبدئي).' : '.');
    } else {
      feeRow.hidden = true;
      document.getElementById('urgentNote').hidden = true;
    }
    document.getElementById('total').textContent = L.formatPrice(sub + fee);

    var payNote = document.getElementById('payNote');
    if (st.minOrder > 0 && sub < st.minOrder) {
      payNote.hidden = false;
      payNote.textContent = 'أقل قيمة أوردر ' + L.formatPrice(st.minOrder) + '.';
    } else {
      payNote.hidden = true;
    }
  }

  function onQty(e) {
    var inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
    if (!inc && !dec) return;
    var id = (inc || dec).dataset.inc || (inc || dec).dataset.dec;
    var cur = cart.find(function (x) { return x.itemId === id; });
    if (!cur) return;
    cart = S.setQty(id, cur.qty + (inc ? 1 : -1));
    UI.badge();
    renderLines();
  }

  function setErr(id, msg) {
    var el = document.getElementById(id);
    if (!el) return;
    var field = el.closest('.field');
    field.classList.toggle('err', !!msg);
    var small = field.querySelector('.errmsg');
    if (!small) { small = document.createElement('small'); small.className = 'errmsg'; field.appendChild(small); }
    small.textContent = msg || '';
  }

  function submit(e) {
    e.preventDefault();
    var customer = {
      name: document.getElementById('name').value,
      phone: document.getElementById('phone').value,
      address: document.getElementById('address').value,
      notes: document.getElementById('notes').value
    };
    var errs = L.validateCustomer(customer);
    setErr('name', errs.name); setErr('phone', errs.phone); setErr('address', errs.address);

    var date = chosenDate();
    var dateMsg = '';
    if (!date) dateMsg = 'اختار يوم التوصيل';
    else if (date < today) dateMsg = 'الميعاد ده فات';
    setErr('delivDate', dateMsg);

    if (Object.keys(errs).length || dateMsg) { UI.toast('كمّل البيانات الناقصة'); return; }
    if (!cart.length) { UI.toast('السلة فاضية'); return; }

    var payment = (document.querySelector('input[name=payment]:checked') || {}).value || 'cash';
    var urgent = L.isUrgent(date, today, st);
    var order = L.orderFromCart(cart, customer, payment, { date: date, urgent: urgent, fee: L.feeFor(date, today, st) });
    var text = L.orderText(order);
    var link = L.waLink(st.whatsapp, text);

    /* الواتساب الأول وبضغطة المستخدم نفسه، عشان المتصفح ميمنعش النافذة */
    if (link) window.open(link, '_blank');

    S.placeOrder(order).catch(function (err) { console.error('order save failed', err); });

    S.clearCart();
    UI.badge();
    showDone(order, text, link);
  }

  function showDone(order, text, link) {
    var co = document.querySelector('.co');
    if (co) co.remove();
    var title = document.querySelector('.page-title');
    if (title) title.textContent = 'تم';
    var done = document.getElementById('done');
    done.innerHTML =
      '<div class="panel">' +
        '<h2 style="font-size:20px">تمام، أوردرك اتسجل</h2>' +
        '<p class="note" style="font-size:14px">رقم الأوردر <b>' + UI.esc(order.id) + '</b> — الإجمالي <b>' + L.formatPrice(order.total) + '</b></p>' +
        '<p class="note" style="font-size:14px">التوصيل: <b>' + UI.esc(L.formatDateAr(order.deliveryDate)) + '</b>' + (order.urgent ? ' (نفس اليوم)' : '') + '</p>' +
        (link
          ? '<p class="note" style="font-size:14px">لو صفحة الواتساب ما فتحتش، اضغط الزرار ده:</p>'
          : '<div class="banner" style="margin-top:12px">رقم الواتساب لسه ما اتظبطش في الموقع، فالأوردر اتسجل عندنا بس. انسخ الأوردر وابعتهولنا.</div>') +
        (link ? '<a class="btn amber block" style="margin-top:10px" href="' + UI.esc(link) + '" target="_blank" rel="noopener">افتح الواتساب وابعت الأوردر</a>' : '') +
        '<button class="btn line block" style="margin-top:8px" data-copy="1">انسخ نص الأوردر</button>' +
        '<a class="btn ghost block" style="margin-top:8px" href="menu.html">أوردر جديد</a>' +
        '<pre id="orderText" style="white-space:pre-wrap;font-family:inherit;font-size:13px;color:var(--ink2);background:var(--cream);border-radius:12px;padding:12px;margin-top:12px;display:none"></pre>' +
      '</div>';
    document.getElementById('orderText').textContent = text;
    done.dataset.text = text;
  }

  function onDoneClick(e) {
    var b = e.target.closest('[data-copy]');
    if (!b) return;
    var text = document.getElementById('done').dataset.text || '';
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(function () { UI.toast('اتنسخ'); }, showPre);
    } else showPre();
  }

  function showPre() {
    var pre = document.getElementById('orderText');
    pre.style.display = 'block';
    UI.toast('انسخ النص من تحت');
  }
})();
