# نظام تتبع الإعلانات | Ad tracking system

نظام يربط كل إعلان بالطلبات والدخل الناتج عنه، من جوجل وفيسبوك وإنستغرام وتيك توك وسناب شات. مطبّق هنا على شركة صيانة تجريبية باسم «مفكّ». من تصميم وبرمجة [همام الكراد](https://homam-alkrad.github.io).

[شرح النظام](https://homam-alkrad.github.io/mifakk/system.html) | [لوحة النتائج](https://homam-alkrad.github.io/mifakk/dashboard.html) | [الموقع التجريبي](https://homam-alkrad.github.io/mifakk/)

![لوحة النتائج](dashboard.jpg)

## ما هو نظام التتبع؟

الشركة تدفع على إعلانات في أكثر من منصة، ثم تصلها طلبات ولا تعرف أي إعلان أحضرها. نظام التتبع يجيب عن هذا السؤال:

1. يضغط الزائر على إعلان، فيحفظ النظام اسم المنصة والحملة.
2. يتصفح الموقع، فيسجّل النظام خطواته: اختيار الخدمة، وبدء الطلب، وإرساله.
3. يأخذ الطلب رقمًا مرجعيًا مرتبطًا بالإعلان.
4. يسجّل صاحب الشركة قيمة العمل بعد إنجازه.
5. تعرض اللوحة تكلفة الطلب ودخل كل إعلان، وتوصي بزيادة ميزانيته أو إيقافه.

## المكونات

- **ربط المنصات:** Google Ads وGA4 وTag Manager وMeta Pixel وTikTok Pixel وSnap Pixel.
- **أول مصدر وآخر مصدر:** يعرض أين رآك العميل أول مرة، ومن أين حجز، خلال 90 يومًا.
- **منع التكرار:** يُرسل الرقم المرجعي نفسه مع كل طلب إلى المنصات.
- **لوحة النتائج:** أداء المنصات والإعلانات، والطلبات اليومية، وأين يغادر الزائر، وكلمات البحث بلا عائد.
- **ملف إعلانات جوجل:** يصدّر الأعمال المنجزة وقيمتها.
- **خادم التتبع:** يجمع بيانات كل الزوار في قاعدة بيانات تملكها الشركة، والقراءة بمفتاح.
- **الخصوصية:** لا تُحمّل وسوم المنصات قبل الموافقة، ولا يُرسل إليها الاسم أو رقم الهاتف.

## الأحداث

| الحدث | Google | Meta | TikTok | Snapchat |
|---|---|---|---|---|
| فتح الصفحة | `page_view` | `PageView` | `Pageview` | `PAGE_VIEW` |
| إرسال الطلب | `generate_lead` | `Lead` | `SubmitForm` | `SIGN_UP` |
| فتح واتساب | `whatsapp_click` | `Contact` | `Contact` | |
| الاتصال الهاتفي | `call_click` | `Contact` | `Contact` | |

تُرسل إلى جوجل أيضًا: `select_problem` و`select_service` و`form_start` و`form_error` و`scroll`.

## التركيب

عدّل [`config.js`](config.js):

| الخيار | القيمة |
|---|---|
| `whatsapp` | رقم الشركة |
| `gtm` | معرّف Tag Manager، أو استخدم `ga4` و`ads` مباشرة |
| `adsLabels` | رموز التحويل من حساب إعلانات جوجل |
| `meta` و`tiktok` و`snap` | رقم البكسل في كل منصة |
| `server` | رابط خادم التتبع إذا كان على نطاق آخر |
| `demo` | `false` لإخفاء لوحة الشرح عن الزوار |

الخدمات والأسعار والحملات في [`services.js`](services.js). إذا كان البكسل مضافًا داخل Tag Manager فاترك خانته هنا فارغة حتى لا يُحمّل مرتين.

## تشغيل خادم التتبع

يحتاج Node.js 24 أو أحدث، بلا مكتبات إضافية. يعرض الموقع ويجمع البيانات معًا:

```
ADMIN_KEY=ضع-مفتاحًا-طويلًا node server/server.mjs
node server/test.mjs
```

في PowerShell: `$env:ADMIN_KEY="..."; node server/server.mjs`

افتح اللوحة واختر «كل الزوار» وأدخل المفتاح. الخيارات الأخرى: `PORT` و`HOST` و`DB_FILE` و`ALLOW_ORIGIN`. عند النشر شغّله خلف HTTPS. حد الطلبات محسوب لكل عنوان متصل، فإذا كان خلف وسيط (proxy) فاضبط الحد في الوسيط.

## حدود النسخة التجريبية

- أرقام «بيانات تجريبية» مولّدة، وليست لشركة حقيقية.
- النسخة المنشورة على GitHub Pages بلا خادم، لذلك تعرض «زياراتي» من متصفحك فقط.
- فُحص محتوى الأحداث محليًا بأرقام حسابات وهمية. قبل التسليم يجب فحصها بأداة الاختبار داخل كل حساب إعلاني حقيقي.
- الإرسال إلى المنصات يتم من المتصفح. الربط من الخادم (Conversions API) غير مضاف.
- «أرسل الطلب» يعني أن الزائر فتح واتساب والرسالة جاهزة. واتساب لا يخبر الموقع إن ضغط إرسال.

أضف `?share=1` للرابط عند مشاركته في منصة تمنع وسائل التواصل، فيختفي الرقم والروابط الشخصية.

## English

An ad tracking system that links each ad to the requests and income it brings, applied to a demo home repair company. It captures first and last ad source, sends consent-gated events to Google, Meta, TikTok and Snap with a shared reference ID for de-duplication, and reports cost and income per platform and ad. An optional zero-dependency Node server stores all visitors' data in SQLite behind a key. Plain HTML, CSS and JavaScript with no build step. Set your IDs in `config.js`. Sample numbers are generated, and event payloads were checked with placeholder IDs, not live ad accounts. Server-side Conversions APIs are not included.

IBM Plex Sans Arabic font: [SIL Open Font License](https://openfontlicense.org).
