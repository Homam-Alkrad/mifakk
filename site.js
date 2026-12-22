(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], S = SERVICES, t = a => a[L.now === 'ar' ? 0 : 1];
  const keys = Object.keys(S);
  const wa = text => 'https://wa.me/' + MF_CONFIG.whatsapp + '?text=' + encodeURIComponent(text);
  const jod = n => L.t(n + ' د.أ', 'JOD ' + n);
  let picked = '';

  // عنوان الصفحة يطابق الإعلان الذي جاء منه الزائر
  const camp = MF.from?.utm_campaign || '', adKey = keys.find(k => S[k].camp === camp);

  function draw() {
    $('#h1').textContent = adKey ? t(S[adKey].ad) : L.t('صيانة منزلية بموعد محدد وسعر معلن', 'Home maintenance at a set time and a stated price');
    $('#sub').textContent = L.t('فنيون للسباكة والكهرباء والتكييف والنجارة في عمّان وإربد والزرقاء والسلط. تعرف رسوم الكشف قبل الحجز.', 'Technicians for plumbing, electrical, air conditioning and carpentry in Amman, Irbid, Zarqa and Salt. You know the inspection fee before you book.');
    document.title = L.t('مفكّ | صيانة منزلية بموعد محدد وسعر معلن', 'Mifakk | Home maintenance at a set time and a stated price');
    const cur = picked || adKey || keys[0];
    $('#pick').innerHTML = keys.map(k => `<button type="button" data-s="${k}"><span>${t(S[k].n)}</span><span>${L.t('الكشف', 'Inspection')} ${jod(S[k].p)}</span></button>`).join('');
    $('#list').innerHTML = `<thead><tr>${[L.t('الخدمة', 'Service'), L.t('تشمل', 'Includes'), L.t('المدة المعتادة', 'Usual duration'), L.t('رسوم الكشف', 'Inspection fee'), ''].map(h => h ? `<th scope="col">${h}</th>` : '<td></td>').join('')}</tr></thead><tbody>` + keys.map(k => `<tr><td>${t(S[k].n)}</td><td class="ds">${t(S[k].d)}</td><td class="tm">${t(S[k].time)}</td><td class="fee">${jod(S[k].p)}</td><td><a class="txt" href="#book" data-pick="${k}" aria-label="${L.t('احجز', 'Book')} ${t(S[k].n)}">${L.t('احجز', 'Book')}</a></td></tr>`).join('') + '</tbody>';
    $('#chips').innerHTML = keys.map(k => `<label><input type="radio" name="service" value="${k}" ${(picked || adKey) === k ? 'checked' : ''}><span>${t(S[k].n)}</span></label>`).join('') + '<em role="alert"></em>';
    const hi = L.t('مرحبًا، أود الاستفسار عن خدمة صيانة منزلية.', 'Hello, I would like to ask about a home maintenance service.');
    $('#heroWa').href = $('#dockWa').href = wa(hi);
    light(cur); sum(); spy();
  }
  function light(k) {
    $$('.sys').forEach(g => g.classList.toggle('on', g.dataset.s === k));
    $$('#pick button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === k));
    $('#capn').textContent = t(S[k].sys); $('#caps').textContent = t(S[k].d);
  }
  function sum() {
    const el = $('#form').elements, k = $('#chips input:checked')?.value, v = n => el[n].selectedOptions[0].textContent, none = L.t('لم تُحدد', 'Not chosen');
    $('#sum').innerHTML = [[L.t('الخدمة', 'Service'), k ? t(S[k].n) : none], [L.t('المنطقة', 'Area'), v('area')], [L.t('الموعد', 'Time'), v('when')], [L.t('المدة المعتادة', 'Usual duration'), k ? t(S[k].time) : none]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('') + `<div class="tot"><dt>${L.t('رسوم الكشف', 'Inspection fee')}</dt><dd>${k ? jod(S[k].p) : none}</dd></div>`;
  }
  function choose(k) { picked = k; const r = $(`#chips [value=${k}]`); if (r) r.checked = true; light(k); sum() }
  $('#pick').onclick = e => { const k = e.target.closest('button')?.dataset.s; if (k && k !== picked) { choose(k); MF.event('select_problem', { service: k }) } };

  document.addEventListener('click', e => {
    const p = e.target.closest('[data-pick]'); if (p) { choose(p.dataset.pick); MF.event('select_service', { service: p.dataset.pick }) }
    const a = e.target.closest('[data-track]'); if (a) MF.event(a.dataset.track, { place: a.dataset.place });
  });

  // عمق التمرير
  const marks = [25, 50, 75, 90], hit = new Set();
  let tick = false;
  function scroll() {
    tick = false;
    const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(100, scrollY / max * 100) : 0;
    marks.forEach(m => { if (p >= m && !hit.has(m)) { hit.add(m); MF.event('scroll', { percent_scrolled: m }) } });
  }
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(scroll) } }, { passive: true });

  // النموذج
  const form = $('#form'); let started = false;
  form.addEventListener('change', e => { if (e.target.name === 'service') choose(e.target.value); else sum() });
  form.addEventListener('input', e => { if (!started) { started = true; MF.event('form_start', { form_id: 'booking' }) } const l = e.target.closest('label'); if (l && !e.target.closest('.chips')) mark(e.target, ''); else $('#chips em').textContent = '' });
  const mark = (el, msg) => { const m = el.closest('label')?.querySelector('em'); if (m) { m.textContent = msg; el.setAttribute('aria-invalid', msg ? 'true' : 'false') } };
  const digits = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d+]/g, '');
  form.onsubmit = e => {
    e.preventDefault();
    const f = new FormData(form), k = f.get('service'), name = f.get('name').trim(), phone = digits(f.get('phone')).replace(/^(\+|00)?962/, '0').replace(/^00/, '0'), bad = [];
    if (!k) { $('#chips em').textContent = L.t('اختر الخدمة المطلوبة.', 'Choose a service.'); bad.push($('#chips input')) }
    if (!name) { mark(form.elements.name, L.t('أدخل اسمك ليتمكن الفني من التواصل معك.', 'Enter your name so the technician can ask for you.')); bad.push(form.elements.name) }
    if (!/^07[789]\d{7}$/.test(phone)) { mark(form.elements.phone, L.t('أدخل رقمًا أردنيًا من 10 خانات يبدأ بـ 07.', 'Enter a 10-digit Jordanian number starting with 07.')); bad.push(form.elements.phone) }
    if (bad.length) { bad[0].focus(); MF.event('form_error', { form_id: 'booking', fields: bad.map(b => b.name).join(',') }); return }
    const txt = n => form.elements[n].selectedOptions[0].textContent, note = f.get('note').trim();
    const ref = MF.lead({ service: k, area: f.get('area'), when: f.get('when'), name, phone, value: S[k].p });
    const msg = L.t(`طلب صيانة ${ref}\nالخدمة: ${t(S[k].n)}\nالمنطقة: ${txt('area')}\nالموعد: ${txt('when')}\nالاسم: ${name}\nالهاتف: ${phone}`, `Maintenance request ${ref}\nService: ${t(S[k].n)}\nArea: ${txt('area')}\nWhen: ${txt('when')}\nName: ${name}\nMobile: ${phone}`) + (note ? '\n' + L.t('تفاصيل: ', 'Details: ') + note : '');
    const url = wa(msg), d = $('#done');
    d.hidden = false; d.innerHTML = L.t(`طلبك <bdi>${ref}</bdi> جاهز في واتساب. اضغط إرسال ليصل إلينا. `, `Request <bdi>${ref}</bdi> is ready in WhatsApp. Press send there so it reaches us. `) + `<a href="${url}" target="_blank" rel="noopener">${L.t('فتح واتساب مرة أخرى', 'Open WhatsApp again')}</a>`;
    open(url, '_blank', 'noopener');
  };

  // سجل التتبع
  const say = { page_view: ['فتح الصفحة', 'Opened the page'], scroll: ['وصل إلى', 'Scrolled to'], select_problem: ['اختار خدمة', 'Chose a service'], select_service: ['اختار من جدول الرسوم', 'Chose from the fees table'], form_start: ['بدأ تعبئة الطلب', 'Started the form'], form_error: ['طلب غير مكتمل', 'Missed a field'], generate_lead: ['أرسل طلبًا', 'Sent a request'], whatsapp_click: ['فتح واتساب', 'Tapped WhatsApp'], call_click: ['اختار الاتصال', 'Tapped call'] };
  function spy() {
    if (!MF_CONFIG.demo) return;
    $('#spy').hidden = false; const ev = MF.events;
    $('#spyn').textContent = ev.length;
    const src = adKey ? L.t('إعلان جوجل: ', 'Google ad: ') + t(S[adKey].cn) : MF.from ? (MF.from.utm_campaign || MF.from.utm_source) : L.t('مباشر', 'Direct, no ad');
    $('#spyfrom').textContent = L.t('مصدر الزيارة: ', 'Visit source: ') + src;
    $('#spylog').innerHTML = ''; ev.slice(-7).reverse().forEach(e => { const li = document.createElement('li'); li.className = e.name === 'generate_lead' ? 'win' : ''; const x = e.p.service ? ' ' + t(S[e.p.service].n) : e.p.percent_scrolled ? ' ' + e.p.percent_scrolled + '%' : ''; li.innerHTML = `<span>${t(say[e.name] || [e.name, e.name])}${x}</span><time>${new Date(e.at).toLocaleTimeString('en-GB')}</time>`; $('#spylog').append(li) });
  }
  MF.on(spy);
  $('#spybtn').onclick = () => { const b = $('#spybox'); b.hidden = !b.hidden; $('#spybtn').setAttribute('aria-expanded', !b.hidden) };

  new IntersectionObserver(([e]) => $('#spy').classList.toggle('away', e.isIntersecting), { rootMargin: '-30% 0px -10% 0px' }).observe(form);

  // الموافقة على التتبع
  const ask = $('#ask'); ask.hidden = !!MF.consent; $('#recon').onclick = () => { ask.hidden = false; ask.querySelector('button').focus() };
  ask.onclick = e => { const v = e.target.dataset.c; if (v) { MF.setConsent(v); ask.hidden = true } };

  addEventListener('lang', draw);
  MF.event('page_view', { page: 'landing' });
})();
