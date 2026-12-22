(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], S = SERVICES, t = a => a[L.now === 'ar' ? 0 : 1];
  const keys = Object.keys(S), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wa = text => 'https://wa.me/' + MF_CONFIG.whatsapp + '?text=' + encodeURIComponent(text);
  const jod = n => L.t(n + ' د.أ', 'JOD ' + n);
  let picked = '', fixed = new Set();

  // الإعلان يغيّر العنوان ليطابق ما بحث عنه الزائر
  const camp = MF.from?.utm_campaign || '', adKey = keys.find(k => S[k].camp === camp);

  function draw() {
    $('#h1').textContent = adKey ? t(S[adKey].ad) : L.t('شو خربان عندك؟', "What's broken?");
    $('#sub').textContent = L.t('اضغط على العطل في البيت، ونرسل لك الفني المناسب بسعر تعرفه قبل الزيارة.', 'Tap the problem in the house and we send the right technician, at a price you know before the visit.');
    document.title = L.t('مفكّ | سباكة وكهرباء وتكييف ونجارة لبيتك', 'Mifakk | Plumbing, electrical, AC and carpentry');
    $('#list').innerHTML = keys.map(k => `<li style="--c:${S[k].c}"><a href="#book" data-pick="${k}"><i></i><h3>${t(S[k].n)}</h3><p>${t(S[k].d)}</p><b><small>${L.t('الكشف', 'Visit')}</small> ${jod(S[k].p)}</b></a></li>`).join('');
    const was = picked || adKey || '';
    $('#chips').innerHTML = keys.map(k => `<label style="--c:${S[k].c}"><input type="radio" name="service" value="${k}" ${was === k ? 'checked' : ''}><span>${t(S[k].n)}</span></label>`).join('') + '<em role="alert"></em>';
    const hi = L.t('مرحبا، عندي عطل في البيت وأحتاج فني.', 'Hi, something is broken at home and I need a technician.');
    $('#heroWa').href = $('#dockWa').href = wa(hi);
    if (picked) ticket(picked);
    spy();
  }
  function ticket(k) {
    $('#hint').hidden = true; $('#picked').hidden = false;
    $('#pname').textContent = t(S[k].fix); $('#pdesc').textContent = L.t('عندك نفس العطل؟ ', 'Same problem at home? ') + t(S[k].d) + '.';
    $('#pprice').textContent = jod(S[k].p); $('#pnote').textContent = L.t('أجرة الكشف، وتُخصم من التصليح', 'visit fee, taken off the repair'); $('#pgo').textContent = t(S[k].who);
    $('#ticket').style.setProperty('--c', S[k].c); $('#ticket').classList.add('on');
  }
  function choose(k) { picked = k; const r = $(`#chips [value=${k}]`); if (r) r.checked = true }
  function fix(k) {
    const first = !fixed.has(k);
    fixed.add(k); choose(k); $$(`.house [data-s=${k}]`).forEach(e => e.classList.add('fixed')); ticket(k);
    if (first) MF.event('select_problem', { service: k });
    if (fixed.size === 4) $('.house').classList.add('all');
  }
  $$('.room').forEach(r => { r.onclick = () => fix(r.dataset.s); r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fix(r.dataset.s) } } });
  $$('.tags [data-s]').forEach(r => r.onclick = () => fix(r.dataset.s));

  document.addEventListener('click', e => {
    const p = e.target.closest('[data-pick]'); if (p) { choose(p.dataset.pick); MF.event('select_service', { service: p.dataset.pick }) }
    const a = e.target.closest('[data-track]'); if (a) MF.event(a.dataset.track, { place: a.dataset.place });
  });

  // شريط المتر: يقيس التمرير ويسجّله
  const marks = [25, 50, 75, 90], hit = new Set(), tape = $('.tape i');
  tape.innerHTML = marks.map(m => `<b style="inset-inline-start:${m}%">${m}</b>`).join('');
  let tick = false;
  function scroll() {
    tick = false;
    const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(100, scrollY / max * 100) : 0;
    tape.style.setProperty('--p', p + '%');
    marks.forEach(m => { if (p >= m && !hit.has(m)) { hit.add(m); MF.event('scroll', { percent_scrolled: m }) } });
  }
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(scroll) } }, { passive: true });

  // النموذج
  const form = $('#form'); let started = false;
  form.addEventListener('input', e => { if (!started) { started = true; MF.event('form_start', { form_id: 'booking' }) } const l = e.target.closest('label'); if (l && !e.target.closest('.chips')) mark(e.target, ''); else $('#chips em').textContent = '' });
  const mark = (el, msg) => { const m = el.closest('label')?.querySelector('em'); if (m) { m.textContent = msg; el.setAttribute('aria-invalid', msg ? 'true' : 'false') } };
  const digits = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d+]/g, '');
  form.onsubmit = e => {
    e.preventDefault();
    const f = new FormData(form), k = f.get('service'), name = f.get('name').trim(), phone = digits(f.get('phone')).replace(/^(\+|00)?962/, '0').replace(/^00/, '0'), bad = [];
    if (!k) { $('#chips em').textContent = L.t('اختر نوع العطل.', 'Choose what needs fixing.'); bad.push($('#chips input')) }
    if (!name) { mark(form.name, L.t('اكتب اسمك ليعرفك الفني.', 'Enter your name so the technician can ask for you.')); bad.push(form.elements.name) }
    if (!/^07[789]\d{7}$/.test(phone)) { mark(form.elements.phone, L.t('اكتب رقمًا أردنيًا من 10 خانات يبدأ بـ 07.', 'Enter a 10-digit Jordanian number starting with 07.')); bad.push(form.elements.phone) }
    if (bad.length) { bad[0].focus(); MF.event('form_error', { form_id: 'booking', fields: bad.map(b => b.name).join(',') }); return }
    const txt = n => form.elements[n].selectedOptions[0].textContent, note = f.get('note').trim();
    const ref = MF.lead({ service: k, area: f.get('area'), when: f.get('when'), name, phone, value: S[k].p });
    const msg = L.t(`طلب فني ${ref}\nالعطل: ${t(S[k].n)}\nالمنطقة: ${txt('area')}\nالموعد: ${txt('when')}\nالاسم: ${name}\nالموبايل: ${phone}`, `Technician request ${ref}\nProblem: ${t(S[k].n)}\nArea: ${txt('area')}\nWhen: ${txt('when')}\nName: ${name}\nMobile: ${phone}`) + (note ? '\n' + L.t('تفاصيل: ', 'Details: ') + note : '');
    const url = wa(msg), d = $('#done');
    d.hidden = false; d.innerHTML = L.t(`طلبك <bdi>${ref}</bdi> جاهز في واتساب. اضغط إرسال هناك ليصلنا. `, `Request <bdi>${ref}</bdi> is ready in WhatsApp. Press send there so it reaches us. `) + `<a href="${url}" target="_blank" rel="noopener">${L.t('افتح واتساب مرة ثانية', 'Open WhatsApp again')}</a>`;
    open(url, '_blank', 'noopener');
  };

  // لوحة "ماذا يرى صاحب الشركة؟"
  const say = { page_view: ['فتح الصفحة', 'Opened the page'], scroll: ['وصل إلى', 'Scrolled to'], select_problem: ['ضغط على عطل', 'Tapped a problem'], select_service: ['اختار من الأسعار', 'Chose from prices'], form_start: ['بدأ يعبّي الطلب', 'Started the form'], form_error: ['نقصت خانة في الطلب', 'Missed a field'], generate_lead: ['أرسل طلبًا', 'Sent a request'], whatsapp_click: ['ضغط واتساب', 'Tapped WhatsApp'], call_click: ['ضغط اتصال', 'Tapped call'] };
  function spy() {
    if (!MF_CONFIG.demo) return;
    $('#spy').hidden = false; const ev = MF.events;
    $('#spyn').textContent = ev.length;
    const src = adKey ? L.t('إعلان جوجل: ', 'Google ad: ') + t(S[adKey].cn) : MF.from ? (MF.from.utm_campaign || MF.from.utm_source) : L.t('مباشرة، بدون إعلان', 'Direct, no ad');
    $('#spyfrom').textContent = L.t('هذا الزائر جاء من: ', 'This visitor came from: ') + src;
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
  if (adKey) { picked = ''; $('.house').dataset.ad = adKey }
})();
