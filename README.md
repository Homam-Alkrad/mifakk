# مفكّ | Mifakk

موقع خدمات صيانة منزلية مع نظام تتبع للإعلانات ولوحة نتائج. علامة تجريبية من تصميم وبرمجة [همام الكراد](https://homam-alkrad.github.io).

[افتح الموقع](https://homam-alkrad.github.io/mifakk/) | [افتح لوحة النتائج](https://homam-alkrad.github.io/mifakk/dashboard.html)

![مفكّ](cover.jpg)

## الفكرة

الزائر يضغط على العطل داخل البيت، يشوف السعر، ويرسل طلبًا جاهزًا على واتساب. صاحب الشركة يعرف أي إعلان جاب الطلب، وكم كلّفه، وأي إعلان لازم يوقفه.

![لوحة النتائج](dashboard.jpg)

## ماذا يفعل

- **صفحة الهبوط:** عربي وإنجليزي، للموبايل أولًا. العنوان يتغيّر ليطابق الإعلان الذي ضغط عليه الزائر.
- **التتبع:** يحفظ مصدر الزائر (`utm_*` و`gclid` وغيرها) لمدة 90 يومًا، ويسجل اختيار العطل وبدء الطلب وإرساله وضغطات واتساب والاتصال ونسبة التمرير.
- **الخصوصية:** لا تُحمّل وسوم جوجل قبل الموافقة، والاسم ورقم الموبايل لا يُرسلان إلى جوجل.
- **منع التكرار:** لكل طلب رقم مرجعي يُرسل كـ `transaction_id`.
- **اللوحة:** تكلفة الطلب لكل إعلان، والطلبات اليومية، وأين يخرج الزائر، وكلمات البحث الضائعة، وملف تحويلات جاهز لاستيراد إعلانات جوجل.

## التركيب في مشروع حقيقي

عدّل [`config.js`](config.js) فقط:

| الخيار | القيمة |
|---|---|
| `whatsapp` | رقم الشركة |
| `gtm` | معرّف Tag Manager، أو استخدم `ga4` و`ads` مباشرة |
| `adsLabels` | رموز التحويل من حساب إعلانات جوجل |
| `endpoint` | رابط يستقبل كل طلب بصيغة JSON |
| `demo` | `false` لإخفاء لوحة الشرح عن الزوار |

أضف `?share=1` للرابط عند مشاركته في منصة تمنع وسائل التواصل، فيختفي الرقم والروابط الشخصية.

الأسعار والخدمات في [`services.js`](services.js).

## حدود النسخة التجريبية

- أرقام "أرقام تجريبية" في اللوحة مولّدة، وليست لشركة حقيقية.
- "زياراتي أنا" تقرأ من متصفحك فقط. لجمع طلبات كل الزوار استخدم `endpoint` أو حساب GA4.
- "أرسل الطلب" يعني أن الزائر فتح واتساب والرسالة جاهزة. واتساب لا يخبر الموقع إن ضغط إرسال.

## English

A demo landing page for a home repair company, with ad attribution, consent-gated GA4 / Google Ads / GTM events, de-duplicated conversions, and a results dashboard that says which ad to raise and which to stop. Plain HTML, CSS and JavaScript with no build step. Set your IDs in `config.js`. Dashboard sample numbers are generated.

```
python -m http.server 4173
```

Rubik font: [SIL Open Font License](https://openfontlicense.org).
