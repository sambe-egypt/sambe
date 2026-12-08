/* إعدادات الموقع. الحاجة الوحيدة اللي بتتغيّر وقت النشر هي firebase. */
window.SAMBE_CONFIG = {
  brand: { latin: 'SAMBÈ', ar: 'سامبي' },
  currency: 'ج.م',
  // مسار اللوجو لما تيتو يبعته (مثال: 'assets/img/logo.png'). فاضي = الاسم بالحروف بس، من غير أي علامة.
  logo: 'assets/img/logo.png',
  // true = الموقع بيعلّم على كل سعر ورسوم نفس اليوم إنهم أرقام مبدئية.
  // بتتحوّل false بعد ما تيتو يدّي أسعاره ورسومه الحقيقية.
  preview: true,
  // سيبها null لحد ما نعمل حساب Firebase. الموقع بيشتغل من غيرها (وضع محلي).
  firebase: null,
  // مثال بعد ما نعمل المشروع:
  // firebase: { apiKey:'...', authDomain:'...firebaseapp.com', projectId:'...', storageBucket:'...', messagingSenderId:'...', appId:'...' },
  adminEmail: '',        // إيميل الأدمن في Firebase Auth
  demoPassword: 'sambo-demo' // للوضع المحلي بس
};
