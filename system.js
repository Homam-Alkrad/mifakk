(function () {
  const $ = s => document.querySelector(s), T = L.t, read = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } };
  const rows = [
    [['page_view'], ['فتح الصفحة', 'Page opened'], 'page_view', 'PageView', 'Pageview', 'PAGE_VIEW'],
    [['select_problem', 'select_service'], ['اختيار الخدمة', 'Service chosen'], 'select_problem', '', '', ''],
    [['form_start'], ['بدء تعبئة الطلب', 'Request started'], 'form_start', '', '', ''],
    [['generate_lead'], ['إرسال الطلب', 'Request sent'], 'generate_lead', 'Lead', 'SubmitForm', 'SIGN_UP'],
    [['whatsapp_click'], ['فتح واتساب', 'WhatsApp opened'], 'whatsapp_click', 'Contact', 'Contact', ''],
    [['call_click'], ['الاتصال الهاتفي', 'Phone call tapped'], 'call_click', 'Contact', 'Contact', ''],
    [['scroll'], ['عمق التصفح', 'Scroll depth'], 'scroll', '', '', '']
  ];
  function draw() {
    const ev = read('mf.events') || [], none = `<span class="no">${T('لا يُرسل', 'Not sent')}</span>`;
    $('#evs').innerHTML = rows.map(([k, n, ...p]) => { const c = ev.filter(e => k.includes(e.name)).length; return `<tr><th scope="row">${T(...n)}</th>${p.map(x => `<td>${x ? `<code dir="ltr">${x}</code>` : none}</td>`).join('')}<td class="cnt">${c}</td></tr>` }).join('');
    const c = read('mf.consent');
    $('#state').textContent = c === 'yes' ? T(`التتبع مفعّل في متصفحك، وعدد الأحداث المسجلة: ${ev.length}.`, `Tracking is on in your browser. Events recorded: ${ev.length}.`) : c === 'no' ? T('رفضت التتبع، لذلك لا يُسجَّل أي شيء.', 'You declined tracking, so nothing is recorded.') : T('لم تزر الموقع التجريبي بعد. افتحه ووافق على التتبع لتظهر الأعداد هنا.', 'You have not visited the demo site yet. Open it and accept tracking to see counts here.');
    document.title = T('نظام تتبع الإعلانات | شرح وتجربة', 'Ad tracking system | Overview and demo');
  }
  addEventListener('lang', draw); addEventListener('storage', draw);
})();
