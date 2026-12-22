// كل ما يحتاج صاحب الموقع لتغييره موجود هنا.
// Everything a site owner needs to change lives here.
window.MF_CONFIG = {
  whatsapp: '962791089960', // رقم واتساب بالصيغة الدولية بدون +
  gtm: '',        // GTM-XXXXXXX  (إذا وُجد، تُدار كل الوسوم من Tag Manager)
  ga4: '',        // G-XXXXXXXXXX (بدون Tag Manager)
  ads: '',        // AW-XXXXXXXXX (بدون Tag Manager)
  meta: '',       // Meta Pixel: فيسبوك وإنستغرام
  tiktok: '',     // TikTok Pixel
  snap: '',       // Snap Pixel
  adsLabels: { generate_lead: '', whatsapp_click: '', call_click: '' }, // Conversion labels
  server: '',     // رابط خادم التتبع (server/server.mjs) لجمع بيانات كل الزوار. يُضبط تلقائيًا عند تشغيل الموقع منه.
  currency: 'JOD',
  demo: true      // يعرض لوحة "ما الذي يُسجَّل الآن" للزائر. أوقفها في الموقع الحقيقي.
};

// رابط ?share=1 للمنصات التي تمنع وسائل التواصل: يخفي الرقم والروابط الشخصية، وواتساب يفتح بلا رقم.
(function () {
  let on = /[?&]share=1/.test(location.search);
  try { on = on || sessionStorage.getItem('mf.share') === '1'; if (on) sessionStorage.setItem('mf.share', '1') } catch {}
  if (!on) return;
  MF_CONFIG.whatsapp = '';
  document.documentElement.classList.add('share');
  document.querySelectorAll('[href^="tel:"], [data-own]').forEach(e => e.remove());
})();
