/* لوحة التحكم: الأصناف، الأوردرات، الإعدادات. صفحة مخفية، مش مربوطة في أي منيو. */
(function () {
  'use strict';
  var UI = window.SAMBE_UI, S = window.SAMBE, L = window.SAMBE_LOGIC, CFG = window.SAMBE_CONFIG;
  var items = [], orders = [], st = {}, tab = 'items', editing = null;

  document.addEventListener('DOMContentLoaded', boot);

  async function boot() {
    if (UI.mountPreviewBar) UI.mountPreviewBar();
    var u = await S.currentUser().catch(function () { return null; });
    if (!u) return renderLogin();
    start();
  }

  /* ---------------- login ---------------- */
  function renderLogin() {
    var isLocal = S.mode === 'local';
    document.getElementById('app').innerHTML =
      '<form class="login" id="loginForm">' +
        '<h1>لوحة SAMBÈ</h1>' +
        '<p>الصفحة دي لصاحب الموقع بس.</p>' +
        (isLocal ? '' : '<div class="field"><label for="email">الإيميل</label><input id="email" type="email" autocomplete="username"></div>') +
        '<div class="field"><label for="pass">كلمة السر</label><input id="pass" type="password" autocomplete="current-password"></div>' +
        '<button class="btn block" type="submit">دخول</button>' +
        '<p class="hint" id="loginErr" style="color:var(--red)"></p>' +
        (isLocal ? '<p class="hint">وضع محلي: كلمة السر التجريبية ' + UI.esc(CFG.demoPassword) + '. بتتغيّر وقت النشر على Firebase.</p>' : '') +
      '</form>';
    document.getElementById('loginForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var email = isLocal ? '' : document.getElementById('email').value;
      var pass = document.getElementById('pass').value;
      try {
        await S.signIn(email, pass);
        document.getElementById('app').innerHTML = shell();
        start();
      } catch (err) {
        document.getElementById('loginErr').textContent = 'مش عارف أدخّلك: ' + (err.message || err);
      }
    });
  }

  /* ---------------- shell ---------------- */
  function shell() {
    var logo = (window.SAMBE_CONFIG || {}).logo;
    return '<div class="admin-top"><div class="in">' +
        (logo ? '<img src="' + UI.esc(logo) + '" alt="SAMBÈ">' : '<b>SAMBÈ</b>') +
        '<b>لوحة التحكم</b>' +
        '<button class="out" id="logout">خروج</button>' +
      '</div></div>' +
      '<div class="admin">' +
      '<div class="banner" id="modeBanner" hidden></div>' +
      '<div class="tabs">' +
        '<button data-tab="items">الأصناف</button>' +
        '<button data-tab="orders">الأوردرات</button>' +
        '<button data-tab="settings">الإعدادات</button>' +
      '</div>' +
      '<div id="panel"></div>' +
    '</div>';
  }

  async function start() {
    if (!document.getElementById('panel')) document.getElementById('app').innerHTML = shell();
    var banner = document.getElementById('modeBanner');
    if (S.mode === 'local') {
      banner.hidden = false;
      banner.textContent = 'وضع محلي: كل اللي بتعدّله بيتحفظ في المتصفح ده بس، ومش منشور على النت.';
    }
    document.getElementById('logout').onclick = async function () { await S.signOut(); location.reload(); };
    var h = (location.hash || '').replace('#', '');
    if (h === 'items' || h === 'orders' || h === 'settings') tab = h;
    document.querySelector('.tabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-tab]');
      if (!b) return;
      tab = b.dataset.tab;
      history.replaceState(null, '', '#' + tab);
      paint();
    });
    await reload();
    paint();
  }

  async function reload() {
    var res = await Promise.all([
      S.listItems().catch(function () { return []; }),
      S.listOrders().catch(function () { return []; }),
      S.getSettings().catch(function () { return {}; })
    ]);
    items = res[0]; orders = res[1]; st = res[2];
  }

  function paint() {
    document.querySelectorAll('.tabs button').forEach(function (b) {
      b.classList.toggle('on', b.dataset.tab === tab);
    });
    if (tab === 'items') renderItems();
    else if (tab === 'orders') renderOrders();
    else renderSettings();
  }

  /* ---------------- items ---------------- */
  function renderItems() {
    var p = document.getElementById('panel');
    p.innerHTML =
      '<div id="editor"></div>' +
      '<button class="btn amber sm" id="newItem" style="margin-bottom:12px">+ صنف جديد</button>' +
      '<div class="card-list">' + (items.length ? items.map(itemRow).join('') : '<p class="note">مفيش أصناف لسه.</p>') + '</div>';
    document.getElementById('newItem').onclick = function () { openEditor(null); };
    p.onclick = onItemClick;
    p.onchange = onItemChange;
  }

  function itemRow(it) {
    var th = it.image
      ? '<img src="' + UI.esc(it.image) + '" alt="">'
      : '<span class="ph-empty" style="font-size:10px">صورة</span>';
    return '<div class="arow" data-id="' + UI.esc(it.id) + '">' +
      '<div class="th">' + th + '</div>' +
      '<div class="mn">' +
        '<div class="ttl"><b>' + UI.esc(it.name) + '</b>' +
          (it.category ? '<span class="pill">' + UI.esc(it.category) + '</span>' : '') +
          (it.best ? '<span class="pill">الأكثر مبيعاً</span>' : '') +
          (it.available === false ? '<span class="pill r">مخفي</span>' : '<span class="pill g">ظاهر</span>') +
        '</div>' +
        '<div class="meta" style="display:flex;align-items:center;gap:7px;margin-top:4px;flex-wrap:wrap">السعر' +
          '<input class="pricein" type="number" min="0" step="1" value="' + (Number(it.price) || 0) + '" data-price="' + UI.esc(it.id) + '"> ج.م' +
          (CFG.preview ? '<span class="tag-ph">مبدئي</span>' : '') +
        '</div>' +
        '<div class="acts">' +
          '<button data-edit="' + UI.esc(it.id) + '">تعديل</button>' +
          '<button data-toggle="' + UI.esc(it.id) + '">' + (it.available === false ? 'إظهار' : 'إخفاء') + '</button>' +
          '<button class="del" data-del="' + UI.esc(it.id) + '">حذف</button>' +
        '</div>' +
      '</div></div>';
  }

  async function onItemClick(e) {
    var ed = e.target.closest('[data-edit]');
    var tg = e.target.closest('[data-toggle]');
    var dl = e.target.closest('[data-del]');
    if (ed) return openEditor(items.find(function (x) { return x.id === ed.dataset.edit; }));
    if (tg) {
      var it = items.find(function (x) { return x.id === tg.dataset.toggle; });
      it.available = it.available === false;
      await S.saveItem(it); await reload(); paint(); UI.toast('اتحدّث');
      return;
    }
    if (dl) {
      var d = items.find(function (x) { return x.id === dl.dataset.del; });
      if (!confirm('تحذف «' + d.name + '» خالص؟')) return;
      await S.deleteItem(d.id); await reload(); paint(); UI.toast('اتحذف');
    }
  }

  async function onItemChange(e) {
    var inp = e.target.closest('[data-price]');
    if (!inp) return;
    var it = items.find(function (x) { return x.id === inp.dataset.price; });
    if (!it) return;
    it.price = Number(inp.value) || 0;
    await S.saveItem(it);
    UI.toast('السعر بقى ' + L.formatPrice(it.price));
  }

  function openEditor(it) {
    editing = it ? Object.assign({}, it) : { name: '', category: uniqCats()[0] || 'تاخدها وتسويها عندك', price: 0, desc: '', image: '', available: true, best: false, sort: items.length + 1 };
    var box = document.getElementById('editor');
    box.innerHTML =
      '<div class="panel" id="edPanel">' +
        '<h2>' + (it ? 'تعديل صنف' : 'صنف جديد') + '</h2>' +
        '<div class="form-grid">' +
          '<div class="field"><label>الاسم</label><input id="fName" value="' + UI.esc(editing.name) + '"></div>' +
          '<div class="field"><label>القسم</label><input id="fCat" list="catList" value="' + UI.esc(editing.category) + '">' +
            '<datalist id="catList">' + uniqCats().map(function (c) { return '<option value="' + UI.esc(c) + '">'; }).join('') + '</datalist></div>' +
          '<div class="field"><label>السعر (ج.م)</label><input id="fPrice" type="number" min="0" value="' + (Number(editing.price) || 0) + '"></div>' +
          '<div class="field"><label>الترتيب</label><input id="fSort" type="number" min="0" value="' + (Number(editing.sort) || 0) + '"></div>' +
          '<div class="field full"><label>وصف قصير</label><input id="fDesc" value="' + UI.esc(editing.desc || '') + '"></div>' +
          '<div class="field full"><label>الصورة</label>' +
            '<div class="img-pick"><div class="prev" id="prev">' + (editing.image ? '<img src="' + UI.esc(editing.image) + '">' : '<span class="ph-empty" style="font-size:10px">صورة</span>') + '</div>' +
            '<div style="flex:1"><label class="btn line sm" for="fImg" style="display:inline-flex">اختار صورة</label>' +
            '<input type="file" id="fImg" accept="image/*" class="sr">' +
            '<p class="hint" id="imgHint">من كاميرا الموبايل. بنصغّرها لوحدنا.</p></div></div>' +
          '</div>' +
          '<div class="field full"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="fAvail" ' + (editing.available === false ? '' : 'checked') + ' style="width:auto"> ظاهر في القائمة</label></div>' +
          '<div class="field full"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="fBest" ' + (editing.best ? 'checked' : '') + ' style="width:auto"> يظهر في «الأكثر مبيعاً»</label></div>' +
        '</div>' +
        '<div class="row-btns">' +
          '<button class="btn amber" id="saveItem">حفظ</button>' +
          '<button class="btn line" id="cancelEdit">إلغاء</button>' +
        '</div>' +
      '</div>';
    document.getElementById('fImg').onchange = function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      shrink(f, function (dataUrl) {
        editing.image = dataUrl;
        document.getElementById('prev').innerHTML = '<img src="' + dataUrl + '">';
        var hint = document.getElementById('imgHint');
        if (hint) hint.textContent = 'الصورة اتظبطت. اضغط حفظ.';
      });
    };
    document.getElementById('cancelEdit').onclick = function () { box.innerHTML = ''; };
    document.getElementById('saveItem').onclick = async function () {
      var name = document.getElementById('fName').value.trim();
      if (!name) { UI.toast('اكتب اسم الصنف'); return; }
      var payload = {
        id: editing.id,
        name: name,
        category: document.getElementById('fCat').value.trim() || 'تاخدها وتسويها عندك',
        price: Number(document.getElementById('fPrice').value) || 0,
        sort: Number(document.getElementById('fSort').value) || 0,
        desc: document.getElementById('fDesc').value.trim(),
        image: editing.image || '',
        available: document.getElementById('fAvail').checked,
        best: document.getElementById('fBest').checked
      };
      await S.saveItem(payload);
      await reload(); paint(); UI.toast('اتحفظ');
    };
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function uniqCats() {
    var out = [];
    items.forEach(function (i) { if (i.category && out.indexOf(i.category) < 0) out.push(i.category); });
    return out;
  }

  function shrink(file, cb) {
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      var max = 900, w = img.width, h = img.height;
      if (w > max || h > max) { var r = Math.min(max / w, max / h); w = Math.round(w * r); h = Math.round(h * r); }
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      cb(c.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = function () { URL.revokeObjectURL(url); UI.toast('الصورة مش مقروءة'); };
    img.src = url;
  }

  /* ---------------- orders ---------------- */
  function renderOrders() {
    var p = document.getElementById('panel');
    var today = new Date().toISOString().slice(0, 10);
    var t = orders.filter(function (o) { return (o.createdAt || '').slice(0, 10) === today; });
    var sum = t.reduce(function (a, o) { return a + (Number(o.total) || 0); }, 0);
    var fresh = orders.filter(function (o) { return (o.status || 'new') === 'new'; }).length;

    p.innerHTML =
      '<div class="kpis">' +
        '<div class="kpi"><b>' + t.length + '</b><span>أوردر النهاردة</span></div>' +
        '<div class="kpi"><b>' + L.formatPrice(sum) + '</b><span>قيمة النهاردة</span></div>' +
        '<div class="kpi"><b>' + fresh + '</b><span>محتاج تأكيد</span></div>' +
      '</div>' +
      '<div class="card-list">' + (orders.length ? orders.map(orderCard).join('') : '<p class="note">مفيش أوردرات لسه.</p>') + '</div>';
    p.onclick = onOrderClick;
  }

  function orderCard(o) {
    var c = o.customer || {};
    var when = '';
    if (o.createdAt) {
      try { when = new Date(o.createdAt).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short', numberingSystem: 'latn' }); }
      catch (e) { when = new Date(o.createdAt).toLocaleString(); }
    }
    var pill = (o.status === 'done') ? '<span class="pill g">تم</span>'
      : (o.status === 'canceled') ? '<span class="pill r">ملغي</span>'
      : '<span class="pill">جديد</span>';
    var lines = (o.lines || []).map(function (l) { return '<li>' + l.qty + ' × ' + UI.esc(l.name) + ' — ' + L.formatPrice(l.price * l.qty) + '</li>'; }).join('');
    var wa = L.waLink(c.phone, 'أهلاً ' + (c.name || '') + '، بخصوص أوردر SAMBÈ رقم ' + o.id);
    return '<div class="order-card" data-id="' + UI.esc(o.id) + '">' +
      '<div class="oh"><b>' + UI.esc(o.id) + '</b>' + pill +
        '<span class="meta" style="margin-inline-start:auto">' + UI.esc(when) + '</span></div>' +
      '<div class="who"><span>الاسم:</span> ' + UI.esc(c.name || '-') + '<br>' +
        '<span>الموبايل:</span> ' + UI.esc(c.phone || '-') + '<br>' +
        '<span>العنوان:</span> ' + UI.esc(c.address || '-') +
        (c.notes ? '<br><span>ملاحظات:</span> ' + UI.esc(c.notes) : '') +
        '<br><span>التوصيل:</span> ' + UI.esc(L.formatDateAr(o.deliveryDate) || '-') + (o.urgent ? ' <span class="pill">نفس اليوم</span>' : '') +
        '<br><span>الدفع:</span> ' + L.paymentLabel(o.payment) + '</div>' +
      '<ul>' + lines + '</ul>' +
      '<div class="who"><b>الإجمالي: ' + L.formatPrice(o.total) + '</b>' +
        (o.fee ? ' <span class="meta">(منهم رسوم نفس اليوم ' + L.formatPrice(o.fee) + ')</span>' : '') + '</div>' +
      '<div class="acts" style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">' +
        (wa ? '<a class="btn sm line" href="' + UI.esc(wa) + '" target="_blank" rel="noopener">واتساب</a>' : '') +
        '<a class="btn sm line" href="tel:' + L.digitsOnly(c.phone) + '">تليفون</a>' +
        '<button class="btn sm line" data-done="' + UI.esc(o.id) + '">تم</button>' +
        '<button class="btn sm line" data-cancel="' + UI.esc(o.id) + '">ملغي</button>' +
        '<button class="btn sm danger" data-delorder="' + UI.esc(o.id) + '">حذف</button>' +
      '</div></div>';
  }

  async function onOrderClick(e) {
    var d = e.target.closest('[data-done]'), c = e.target.closest('[data-cancel]'), x = e.target.closest('[data-delorder]');
    if (d) { await S.updateOrder(d.dataset.done, { status: 'done' }); await reload(); paint(); UI.toast('اتعلّم تم'); }
    if (c) { await S.updateOrder(c.dataset.cancel, { status: 'canceled' }); await reload(); paint(); UI.toast('اتعلّم ملغي'); }
    if (x) {
      if (!confirm('تحذف الأوردر نهائي؟')) return;
      await S.deleteOrder(x.dataset.delorder); await reload(); paint(); UI.toast('اتحذف');
    }
  }

  /* ---------------- settings ---------------- */
  function renderSettings() {
    var p = document.getElementById('panel');
    function f(id, label, val, type, hint) {
      return '<div class="field"><label for="' + id + '">' + label + '</label>' +
        '<input id="' + id + '" type="' + (type || 'text') + '" value="' + UI.esc(val || '') + '" placeholder="' + UI.esc(hint || '') + '"></div>';
    }
    p.innerHTML =
      '<div class="panel">' +
        '<h2>أرقام المكان</h2>' +
        '<div class="form-grid">' +
          f('sWhatsapp', 'رقم الواتساب (الأوردرات توصله)', st.whatsapp, 'tel', '01xxxxxxxxx') +
          f('sPhone', 'تليفون المكان', st.phone, 'tel', '01xxxxxxxxx') +
          f('sInstapay', 'إنستا باي (رقم أو حساب)', st.instapay, 'text', '01xxxxxxxxx') +
          f('sAddress', 'العنوان', st.address, 'text', 'المنطقة والشارع') +
          f('sHours', 'المواعيد', st.hours, 'text', 'من ١٢ لـ ١٢') +
          '<div class="field"><label for="sLead">الأوردر قبلها بكام يوم</label><input id="sLead" type="number" min="0" value="' + (Number(st.leadDays) || 0) + '"></div>' +
          '<div class="field"><label for="sFee">رسوم نفس اليوم (ج.م) <span class="tag-ph">مبدئي</span></label><input id="sFee" type="number" min="0" value="' + (Number(st.sameDayFee) || 0) + '"><p class="hint">الرقم ده مبدئي — حطّ رقمك انت.</p></div>' +
          '<div class="field"><label for="sMin">أقل قيمة أوردر (0 = مفيش حد)</label><input id="sMin" type="number" min="0" value="' + (Number(st.minOrder) || 0) + '"></div>' +
          '<div class="field full"><label for="sDel">كلام التوصيل</label><input id="sDel" value="' + UI.esc(st.deliveryNote || '') + '"></div>' +
        '</div>' +
        '<h2 style="margin-top:16px">صفحات السوشيال</h2>' +
        '<div class="form-grid">' +
          f('sFb', 'فيسبوك', st.facebook, 'url', 'https://facebook.com/...') +
          f('sIg', 'إنستجرام', st.instagram, 'url', 'https://instagram.com/...') +
          f('sTt', 'تيك توك', st.tiktok, 'url', 'https://tiktok.com/@...') +
        '</div>' +
        '<button class="btn amber sm" id="saveSettings" style="margin-top:8px">حفظ الإعدادات</button>' +
        '<p class="hint">رقم الواتساب هو اللي بيتبعت عليه الأوردر. لو فاضي، الأوردر بيتسجل في الداشبورد بس.</p>' +
      '</div>';
    document.getElementById('saveSettings').onclick = async function () {
      await S.saveSettings({
        whatsapp: document.getElementById('sWhatsapp').value.trim(),
        phone: document.getElementById('sPhone').value.trim(),
        instapay: document.getElementById('sInstapay').value.trim(),
        address: document.getElementById('sAddress').value.trim(),
        hours: document.getElementById('sHours').value.trim(),
        leadDays: Number(document.getElementById('sLead').value) || 0,
        sameDayFee: Number(document.getElementById('sFee').value) || 0,
        minOrder: Number(document.getElementById('sMin').value) || 0,
        deliveryNote: document.getElementById('sDel').value.trim(),
        facebook: document.getElementById('sFb').value.trim(),
        instagram: document.getElementById('sIg').value.trim(),
        tiktok: document.getElementById('sTt').value.trim()
      });
      await reload(); UI.toast('الإعدادات اتحفظت');
    };
  }
})();
