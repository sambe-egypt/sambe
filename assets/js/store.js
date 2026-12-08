/* طبقة البيانات. وضعين:
   - local: التخزين في المتصفح (للشغل والتجربة من غير أي حساب).
   - firebase: Firestore + Firebase Auth، بيتفعّل لوحده لما SAMBE_CONFIG.firebase يتظبط.
   نفس الدوال في الوضعين، فالصفحات مش بتعرف الفرق. */
(function () {
  'use strict';
  var CFG = window.SAMBE_CONFIG || {};
  var L = window.SAMBE_LOGIC;
  var K = { items: 'sambe_items', orders: 'sambe_orders', settings: 'sambe_settings', cart: 'sambe_cart', auth: 'sambe_auth' };

  var mode = (CFG.firebase && CFG.firebase.projectId) ? 'firebase' : 'local';

  function read(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { return false; }
  }

  /* ---------- firebase (بيتحمّل عند أول استخدام بس) ---------- */
  var _fb = null;
  function fb() {
    if (_fb) return _fb;
    var base = 'https://www.gstatic.com/firebasejs/10.12.2/';
    _fb = Promise.all([
      import(base + 'firebase-app.js'),
      import(base + 'firebase-firestore.js'),
      import(base + 'firebase-auth.js')
    ]).then(function (m) {
      var app = m[0].initializeApp(CFG.firebase);
      return { app: app, fs: m[1], au: m[2], db: m[1].getFirestore(app), auth: m[2].getAuth(app) };
    });
    return _fb;
  }

  /* ---------- items ---------- */
  async function listItems() {
    if (mode === 'local') {
      var items = read(K.items, null);
      if (!items) { items = (window.SAMBE_SEED || {}).items || []; write(K.items, items); }
      return items.slice().sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); });
    }
    var f = await fb();
    var snap = await f.fs.getDocs(f.fs.collection(f.db, 'items'));
    var out = [];
    snap.forEach(function (d) { var o = d.data(); o.id = d.id; out.push(o); });
    return out.sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); });
  }

  async function saveItem(item) {
    var it = Object.assign({}, item);
    if (!it.id) it.id = 'itm-' + Date.now().toString(36);
    it.price = Number(it.price) || 0;
    it.sort = Number(it.sort) || 0;
    if (mode === 'local') {
      var items = await listItems();
      var i = items.findIndex(function (x) { return x.id === it.id; });
      if (i >= 0) items[i] = Object.assign({}, items[i], it); else items.push(it);
      write(K.items, items);
      return it;
    }
    var f = await fb();
    var ref = f.fs.doc(f.db, 'items', it.id);
    var patch = Object.assign({}, it);
    delete patch.id;
    await f.fs.setDoc(ref, patch, { merge: true });
    return it;
  }

  async function deleteItem(id) {
    if (mode === 'local') {
      var items = (await listItems()).filter(function (x) { return x.id !== id; });
      write(K.items, items);
      return true;
    }
    var f = await fb();
    await f.fs.deleteDoc(f.fs.doc(f.db, 'items', id));
    return true;
  }

  /* ---------- orders ---------- */
  async function listOrders() {
    if (mode === 'local') {
      return read(K.orders, []).slice().sort(function (a, b) { return (b.createdAt || '').localeCompare(a.createdAt || ''); });
    }
    var f = await fb();
    var snap = await f.fs.getDocs(f.fs.collection(f.db, 'orders'));
    var out = [];
    snap.forEach(function (d) { var o = d.data(); o.id = d.id; out.push(o); });
    return out.sort(function (a, b) { return (b.createdAt || '').localeCompare(a.createdAt || ''); });
  }

  async function placeOrder(order) {
    if (mode === 'local') {
      var orders = read(K.orders, []);
      orders.push(order);
      write(K.orders, orders);
      return order;
    }
    var f = await fb();
    var body = Object.assign({}, order);
    delete body.id;
    await f.fs.setDoc(f.fs.doc(f.db, 'orders', order.id), body);
    return order;
  }

  async function updateOrder(id, patch) {
    if (mode === 'local') {
      var orders = read(K.orders, []);
      var i = orders.findIndex(function (o) { return o.id === id; });
      if (i >= 0) { orders[i] = Object.assign({}, orders[i], patch); write(K.orders, orders); }
      return true;
    }
    var f = await fb();
    await f.fs.setDoc(f.fs.doc(f.db, 'orders', id), patch, { merge: true });
    return true;
  }

  async function deleteOrder(id) {
    if (mode === 'local') {
      write(K.orders, read(K.orders, []).filter(function (o) { return o.id !== id; }));
      return true;
    }
    var f = await fb();
    await f.fs.deleteDoc(f.fs.doc(f.db, 'orders', id));
    return true;
  }

  /* ---------- settings ---------- */
  function defaultSettings() { return Object.assign({}, (window.SAMBE_SEED || {}).settings || {}); }

  async function getSettings() {
    if (mode === 'local') {
      var s = read(K.settings, null);
      if (!s) { s = defaultSettings(); write(K.settings, s); }
      return Object.assign(defaultSettings(), s);
    }
    var f = await fb();
    var snap = await f.fs.getDoc(f.fs.doc(f.db, 'settings', 'main'));
    return Object.assign(defaultSettings(), snap.exists() ? snap.data() : {});
  }

  async function saveSettings(patch) {
    var cur = await getSettings();
    var next = Object.assign(cur, patch || {});
    if (mode === 'local') { write(K.settings, next); return next; }
    var f = await fb();
    await f.fs.setDoc(f.fs.doc(f.db, 'settings', 'main'), next, { merge: true });
    return next;
  }

  /* ---------- auth ---------- */
  async function signIn(email, password) {
    if (mode === 'local') {
      if (!CFG.demoPassword) throw new Error('الوضع المحلي مقفول على النسخة دي');
      if (password === CFG.demoPassword) { write(K.auth, { at: Date.now() }); return true; }
      throw new Error('كلمة السر غلط');
    }
    var f = await fb();
    await f.au.signInWithEmailAndPassword(f.auth, email, password);
    return true;
  }

  async function signOut() {
    if (mode === 'local') { write(K.auth, null); return true; }
    var f = await fb();
    await f.au.signOut(f.auth);
    return true;
  }

  async function currentUser() {
    if (mode === 'local') return read(K.auth, null) ? { local: true } : null;
    var f = await fb();
    return f.au.getAuth(f.auth).currentUser || null;
  }

  /* ---------- cart (محلي دايمًا) ---------- */
  function getCart() { return read(K.cart, []); }
  function setCart(c) { write(K.cart, c || []); return getCart(); }
  function addToCart(item, qty) {
    var cart = getCart();
    var found = cart.find(function (x) { return x.itemId === item.id; });
    if (found) found.qty += (qty || 1);
    else cart.push({ itemId: item.id, name: item.name, price: Number(item.price) || 0, qty: qty || 1 });
    return setCart(cart);
  }
  function setQty(itemId, qty) {
    var cart = getCart();
    if (qty <= 0) cart = cart.filter(function (x) { return x.itemId !== itemId; });
    else { var f = cart.find(function (x) { return x.itemId === itemId; }); if (f) f.qty = qty; }
    return setCart(cart);
  }
  function clearCart() { return setCart([]); }

  window.SAMBE = {
    mode: mode,
    listItems: listItems,
    saveItem: saveItem,
    deleteItem: deleteItem,
    listOrders: listOrders,
    placeOrder: placeOrder,
    updateOrder: updateOrder,
    deleteOrder: deleteOrder,
    getSettings: getSettings,
    saveSettings: saveSettings,
    signIn: signIn,
    signOut: signOut,
    currentUser: currentUser,
    getCart: getCart,
    setCart: setCart,
    addToCart: addToCart,
    setQty: setQty,
    clearCart: clearCart
  };
})();
