/* بيانات البداية: أول ما الموقع يفتح محليًا بيتزرع منها. أي تعديل بعد كده من الداشبورد.
   الأسعار والوصف مبدئية — تتغيّر من الداشبورد قبل النشر.
   best: true = الصنف بيظهر في صفحة «الأكثر مبيعاً». */
window.SAMBE_SEED = {
  settings: {
    // كل الأرقام واللينكات دي بتتظبط من الداشبورد، والفاضي منها بيظهر في الموقع كـ«لسه ما اتظبطش».
    whatsapp: '',      // رقم الواتساب اللي الأوردرات توصله (يتظبط من الداشبورد)
    phone: '',         // رقم المكان
    instapay: '',      // حساب / رقم إنستا باي
    address: '',       // عنوان المكان
    hours: '',         // مواعيد الشغل
    facebook: '',
    instagram: '',
    tiktok: '',
    deliveryNote: 'التوصيل بيتحدد حسب المنطقة، وبنأكد معاك على واتساب.',
    leadDays: 2,        // الأوردر قبلها بكام يوم
    sameDayFee: 35,     // رسوم نفس اليوم — رقم مبدئي، يتغيّر من الداشبورد
    minOrder: 0,
    open: true
  },
  items: [
    /* القسم الأول: العميل بياخدها ويتقليها في البيت */
    { id: 'itm-lahma',  name: 'سمبوسة لحمة',  category: 'تاخدها وتسويها عندك', price: 8,  desc: 'لحمة مفرومة متبّلة مع بصل. تتقلي في البيت.', available: true, best: true,  sort: 1, image: '' },
    { id: 'itm-farakh', name: 'سمبوسة فراخ',  category: 'تاخدها وتسويها عندك', price: 7,  desc: 'فراخ متبّلة بلمسة شطة. تتقلي في البيت.', available: true, best: false, sort: 2, image: '' },
    { id: 'itm-gibna',  name: 'سمبوسة جبنة',  category: 'تاخدها وتسويها عندك', price: 6,  desc: 'جبنة بتسيح على طول. تتقلي في البيت.', available: true, best: true,  sort: 3, image: '' },
    { id: 'itm-khudar', name: 'سمبوسة خضار',  category: 'تاخدها وتسويها عندك', price: 5,  desc: 'بطاطس وبسلة وجزر بتوابل بيتي. تتقلي في البيت.', available: true, best: false, sort: 4, image: '' },

    /* القسم التاني: جاهز على السفرة */
    { id: 'itm-pack10', name: 'باكدج ١٠ قطع', category: 'جاهز للتقديم', price: 65, desc: 'مقلية وجاهزة على السفرة. اختار النوع أو خلّط.', available: true, best: true,  sort: 5, image: '' },
    { id: 'itm-pack20', name: 'باكدج ٢٠ قطعة', category: 'جاهز للتقديم', price: 120, desc: 'للعزومات واللمة، وتوفير عن القطعة.', available: true, best: false, sort: 6, image: '' },

    /* الحلويات */
    { id: 'itm-sweet1', name: 'حلويات مشكّلة — علبة صغيرة', category: 'حلويات', price: 45, desc: 'بتتظبط على الأوردر مع باقي الطلب.', available: true, best: true,  sort: 7, image: '' },
    { id: 'itm-sweet2', name: 'حلويات مشكّلة — علبة كبيرة', category: 'حلويات', price: 80, desc: 'بتتظبط على الأوردر مع باقي الطلب.', available: true, best: false, sort: 8, image: '' },

    /* الإضافات */
    { id: 'itm-hot',    name: 'صوص حار',      category: 'إضافات', price: 5,  desc: 'شطة بيتي، حارة بجد.', available: true, best: false, sort: 9, image: '' },
    { id: 'itm-toum',   name: 'تومية',        category: 'إضافات', price: 5,  desc: 'تومية بيتي، خفيفة على المعدة.', available: true, best: false, sort: 10, image: '' }
  ]
};
