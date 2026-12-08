/* تواصل: بيتملى من إعدادات الداشبورد. أي حاجة لسه ما اتظبطتش بتظهر بشكل هادي. */
(function () {
  'use strict';
  var UI = window.SAMBE_UI, S = window.SAMBE, L = window.SAMBE_LOGIC;

  var ICON = {
    wa: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.3-4.3A8.5 8.5 0 1 1 20.5 11.7z"/><path d="M8.8 8.2c.4-.1.8 0 1 .4l.7 1.3c.1.3 0 .6-.2.8l-.5.4c.5 1 1.3 1.8 2.3 2.3l.4-.5c.2-.2.5-.3.8-.2l1.3.7c.4.2.5.6.4 1-.3.8-1.1 1.3-2 1.2-2.7-.3-4.8-2.4-5.1-5.1-.1-.9.4-1.7 1.2-2z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h3l1.6 4-2 1.5a11 11 0 0 0 4.9 4.9L16 12.4 20 14v3a2 2 0 0 1-2.2 2A15 15 0 0 1 5 6.2 2 2 0 0 1 7 4z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-5.8 7-11a7 7 0 1 0-14 0c0 5.2 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    card: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10.5h18"/></svg>',
    bike: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="17" r="2.6"/><circle cx="18" cy="17" r="2.6"/><path d="M8.6 17h6.8M15.4 17 13 8h-2.6"/></svg>'
  };

  document.addEventListener('DOMContentLoaded', function () {
    UI.mount('contact');
    load();
  });

  function telHref(p) { return 'tel:' + L.digitsOnly(p); }

  async function load() {
    var st = await S.getSettings().catch(function () { return {}; });
    var wa = L.waLink(st.whatsapp, 'مساء الخير، عايز أطلب سمبوسة');

    document.getElementById('ctiles').innerHTML = [
      tile(ICON.wa, 'واتساب', st.whatsapp || 'لسه ما اتظبطش', wa || ''),
      tile(ICON.phone, 'تليفون المكان', st.phone || 'لسه ما اتظبطش', st.phone ? telHref(st.phone) : ''),
      tile(ICON.pin, 'العنوان', st.address || 'لسه ما اتظبطش', ''),
      tile(ICON.clock, 'المواعيد', st.hours || 'لسه ما اتظبطش', ''),
      tile(ICON.card, 'إنستا باي', st.instapay || 'لسه ما اتظبطش', ''),
      tile(ICON.bike, 'التوصيل', st.deliveryNote || 'بيتحدد حسب المنطقة', '')
    ].join('');

    var socials = [
      ['فيسبوك', st.facebook],
      ['إنستجرام', st.instagram],
      ['تيك توك', st.tiktok]
    ].filter(function (s) { return s[1]; });

    document.getElementById('socials').innerHTML = socials.length
      ? socials.map(function (s) {
          return '<a href="' + UI.esc(s[1]) + '" target="_blank" rel="noopener">' + s[0] + '</a>';
        }).join('')
      : '<p class="note">صفحات السوشيال هتظهر هنا أول ما تتعمل.</p>';
  }

  function tile(icon, label, val, href) {
    var inner = '<div class="ic">' + icon + '</div><div>' + label + '<small>' + UI.esc(val) + '</small></div>';
    return href
      ? '<a class="ctile" href="' + UI.esc(href) + '"' + (href.indexOf('http') === 0 ? ' target="_blank" rel="noopener"' : '') + '>' + inner + '</a>'
      : '<div class="ctile off">' + inner + '</div>';
  }
})();
