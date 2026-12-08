/* منطق نقي: الإجمالي، ميعاد التوصيل، لينك الواتساب، نص الأوردر. مفيش أي DOM هنا. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.SAMBE_LOGIC = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var CURRENCY = 'ج.م';

  function formatPrice(n) {
    var v = Math.round((Number(n) || 0) * 100) / 100;
    return v + ' ' + CURRENCY;
  }

  function cartCount(cart) {
    var c = 0;
    for (var i = 0; i < (cart || []).length; i++) c += Number(cart[i].qty) || 0;
    return c;
  }

  function cartTotal(cart) {
    var t = 0;
    for (var i = 0; i < (cart || []).length; i++) {
      t += (Number(cart[i].price) || 0) * (Number(cart[i].qty) || 0);
    }
    return Math.round(t * 100) / 100;
  }

  function digitsOnly(s) {
    return String(s == null ? '' : s).replace(/[^\d]/g, '');
  }

  /* 01012345678 -> 201012345678 | +20 101 234 5678 -> 201012345678 | 1012345678 -> 201012345678 */
  function waNumber(raw) {
    var d = digitsOnly(raw);
    if (!d) return '';
    if (d.slice(0, 2) === '00') d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === '0') return '20' + d.slice(1);
    if (d.length === 10 && d.charAt(0) === '1') return '20' + d;
    return d;
  }

  function waLink(raw, text) {
    var n = waNumber(raw);
    if (!n) return '';
    return 'https://wa.me/' + n + (text ? '?text=' + encodeURIComponent(text) : '');
  }

  function orderId(now) {
    var t = (now || Date.now()).toString(36).slice(-5).toUpperCase();
    var r;
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      var b = new Uint8Array(3);
      crypto.getRandomValues(b);
      r = ((b[0] << 16) | (b[1] << 8) | b[2]).toString(36).toUpperCase();
    } else {
      r = Math.floor(Math.random() * 2176782336).toString(36).toUpperCase();
    }
    return 'SB' + t + ('0000' + r).slice(-4);
  }

  function paymentLabel(p) {
    return p === 'instapay' ? 'إنستا باي' : 'كاش عند الاستلام';
  }

  /* ---------- تواريخ التوصيل ---------- */
  function pad(n) { return ('0' + n).slice(-2); }

  function dateISO(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function parseISO(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return null;
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function addDays(iso, n) {
    var d = parseISO(iso);
    if (!d) return '';
    d.setDate(d.getDate() + n);
    return dateISO(d);
  }

  function formatDateAr(iso) {
    var d = parseISO(iso);
    if (!d) return '';
    try {
      return d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', numberingSystem: 'latn' });
    } catch (e) { return iso; }
  }

  function leadDays(st) { return Math.max(0, Number((st || {}).leadDays) || 0); }
  function sameDayFee(st) { return Math.max(0, Number((st || {}).sameDayFee) || 0); }

  function earliestStandard(todayISO, st) { return addDays(todayISO, leadDays(st)); }

  /* أي ميعاد قبل الميعاد العادي = نفس اليوم / مستعجل، وعليه رسوم */
  function isUrgent(iso, todayISO, st) {
    if (!iso) return false;
    return iso < earliestStandard(todayISO, st);
  }

  function feeFor(iso, todayISO, st) {
    return isUrgent(iso, todayISO, st) ? sameDayFee(st) : 0;
  }

  /* سطر التنبيه اللي بيتعرض في القائمة والأوردر */
  function leadNote(st) {
    var d = leadDays(st);
    if (!d) return '';
    var fee = sameDayFee(st);
    var word = d === 1 ? 'يوم' : d === 2 ? 'يومين' : d + ' أيام';
    var s = 'الأوردر بيحتاج ' + word + ' قبل التسليم على الأقل.';
    if (fee > 0) s += ' نفس اليوم متاح بزيادة رسوم توصيل ' + formatPrice(fee) + '.';
    else s += ' نفس اليوم متاح كمان.';
    return s;
  }

  function orderLines(order) {
    var out = [];
    var lines = (order && order.lines) || [];
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i];
      var amount = (Number(l.price) || 0) * (Number(l.qty) || 0);
      out.push(l.qty + ' × ' + l.name + ' — ' + formatPrice(amount));
    }
    return out;
  }

  /* نص الأوردر اللي بيتبعت على واتساب */
  function orderText(order) {
    var o = order || {};
    var c = o.customer || {};
    var rows = [];
    rows.push('أوردر جديد من موقع SAMBÈ');
    rows.push('رقم الأوردر: ' + (o.id || '-'));
    rows.push('');
    rows.push('الاسم: ' + (c.name || '-'));
    rows.push('الموبايل: ' + (c.phone || '-'));
    rows.push('العنوان: ' + (c.address || '-'));
    if (c.notes) rows.push('ملاحظات: ' + c.notes);
    if (o.deliveryDate) rows.push('التوصيل: ' + formatDateAr(o.deliveryDate) + (o.urgent ? ' (نفس اليوم)' : ''));
    rows.push('الدفع: ' + paymentLabel(o.payment));
    rows.push('');
    rows.push('الطلب:');
    var lines = orderLines(o);
    for (var i = 0; i < lines.length; i++) rows.push('• ' + lines[i]);
    rows.push('');
    rows.push('الطلب: ' + formatPrice(o.subtotal));
    if (o.fee) rows.push('رسوم نفس اليوم: ' + formatPrice(o.fee));
    rows.push('الإجمالي: ' + formatPrice(o.total));
    return rows.join('\n');
  }

  function validateCustomer(c) {
    var errs = {};
    c = c || {};
    if (!String(c.name || '').trim() || String(c.name).trim().length < 3) errs.name = 'اكتب اسمك';
    var d = digitsOnly(c.phone);
    if (d.length < 10) errs.phone = 'رقم الموبايل ناقص';
    if (!String(c.address || '').trim() || String(c.address).trim().length < 8) errs.address = 'اكتب العنوان بالتفصيل';
    return errs;
  }

  function orderFromCart(cart, customer, payment, timing, now) {
    timing = timing || {};
    var lines = [];
    for (var i = 0; i < (cart || []).length; i++) {
      var c = cart[i];
      lines.push({ itemId: c.itemId, name: c.name, price: Number(c.price) || 0, qty: Number(c.qty) || 0 });
    }
    var subtotal = cartTotal(lines);
    var fee = Number(timing.fee) || 0;
    return {
      id: orderId(now),
      createdAt: new Date(now || Date.now()).toISOString(),
      customer: {
        name: String((customer || {}).name || '').trim(),
        phone: String((customer || {}).phone || '').trim(),
        address: String((customer || {}).address || '').trim(),
        notes: String((customer || {}).notes || '').trim()
      },
      deliveryDate: timing.date || '',
      urgent: !!timing.urgent,
      lines: lines,
      subtotal: subtotal,
      fee: fee,
      total: Math.round((subtotal + fee) * 100) / 100,
      payment: payment === 'instapay' ? 'instapay' : 'cash',
      status: 'new'
    };
  }

  return {
    CURRENCY: CURRENCY,
    formatPrice: formatPrice,
    cartCount: cartCount,
    cartTotal: cartTotal,
    digitsOnly: digitsOnly,
    waNumber: waNumber,
    waLink: waLink,
    orderId: orderId,
    paymentLabel: paymentLabel,
    dateISO: dateISO,
    addDays: addDays,
    formatDateAr: formatDateAr,
    leadDays: leadDays,
    sameDayFee: sameDayFee,
    earliestStandard: earliestStandard,
    isUrgent: isUrgent,
    feeFor: feeFor,
    leadNote: leadNote,
    orderLines: orderLines,
    orderText: orderText,
    validateCustomer: validateCustomer,
    orderFromCart: orderFromCart
  };
});
