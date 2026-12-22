(function () {
  const $ = s => document.querySelector(s), S = SERVICES, DAY = 864e5, t = a => a[L.now === 'ar' ? 0 : 1], T = L.t;
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const read = k => { try { return JSON.parse(localStorage.getItem(k)) || [] } catch { return [] } };
  const num = (n, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }), jod = (n, d = 0) => T(num(n, d) + ' د.أ', 'JOD ' + num(n, d));
  const start = x => new Date(x).setHours(0, 0, 0, 0), today = start(Date.now()), dayAt = i => { const d = new Date(today); d.setDate(d.getDate() - i); return +d };
  const sum = (a, k) => a.reduce((n, r) => n + (r[k] || 0), 0);
  let src = /[?&]mine=1/.test(location.search) ? 'mine' : 'demo', days = 30, camp = '';

  /* بيانات تجريبية ثابتة: مولّد بنفس البذرة، كل المجاميع محسوبة من نفس الصفوف */
  let seed = 41; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, bin = (n, p) => { let c = 0; while (n--) if (rnd() < p) c++; return c };
  const demo = { rows: [], leads: [] };
  for (let i = 29; i >= 0; i--) for (const { c, src: ps, s: k, mix } of CAMPAIGNS) {
    const [n, cpc, cv, jr, val] = mix, clicks = Math.max(1, Math.round(n * (.65 + rnd() * .7))), leads = bin(clicks, cv), begun = Math.min(clicks, leads + bin(clicks - leads, .16)), pick = Math.min(clicks, begun + bin(clicks - begun, .45));
    let jobs = 0, rev = 0;
    for (let j = 0; j < leads; j++) { const done = rnd() < jr && i > 0, v = done ? Math.round(val * (.7 + rnd() * .7)) : 0; if (done) { jobs++; rev += v }
      demo.leads.push({ ref: 'MF-' + (36 ** 5 + Math.floor(rnd() * 35 * 36 ** 5)).toString(36).toUpperCase(), service: k, at: i ? dayAt(i) + (8 + rnd() * 11) * 36e5 : today + rnd() * (Date.now() - today), c, src: ps, first: ps === 'google' && rnd() < .22 ? 'instagram' : ps, st: done ? 'done' : i < 2 ? 'new' : 'lost', value: v, gclid: ps === 'google' ? 'demo-' + demo.leads.length : '' }) }
    demo.rows.push({ day: dayAt(i), c, src: ps, clicks, pick, begun, leads, jobs, rev, cost: clicks * cpc * (.85 + rnd() * .3) });
  }
  const words = [['سباك قريب مني', 'plumber near me', 'plumbing', .34, .3], ['إصلاح تسريب مياه', 'water leak repair', 'plumbing', .24, .28], ['كهربائي منازل', 'home electrician', 'electric', .42, .6], ['تنظيف مكيفات', 'AC cleaning', 'ac', .38, .5], ['مكيف مستعمل للبيع', 'used AC for sale', 'ac', .17, 0], ['دورة سباكة', 'plumbing course', 'plumbing', .11, 0], ['غرف نوم خشب', 'wooden bedrooms', 'carpentry', .52, 0]];

  let all_ = { events: [], leads: [] }, key = ''; try { key = sessionStorage.getItem('mf.key') || '' } catch {}
  const mine = () => build(read('mf.events'), read('mf.leads'));
  function build(ev, leads) {
    const m = {}, seen = new Set();
    const row = (at, c, src) => m[start(at) + '|' + c + '|' + src] ??= { day: start(at), c, src: src || '', clicks: 0, pick: 0, begun: 0, leads: 0, jobs: 0, rev: 0, cost: null };
    const once = (e, k) => { const id = k + e.s + e.c + start(e.at); if (!seen.has(id)) { seen.add(id); row(e.at, e.c, e.src)[k]++ } };
    ev.forEach(e => { if (e.name === 'page_view') once(e, 'clicks'); if (/^select_/.test(e.name)) once(e, 'pick'); if (e.name === 'form_start') once(e, 'begun') });
    leads.forEach(l => { const r = row(l.at, l.c, l.src); r.leads++; if (l.st === 'done') { r.jobs++; r.rev += +l.value || 0 } });
    return { rows: Object.values(m), leads };
  }
  const cname = c => { const k = CAMPAIGNS.find(k => k.c === c); return k ? t(k.n) : c || T('بدون إعلان', 'No ad') }, pname = p => Object.hasOwn(PLATFORMS, p) ? t(PLATFORMS[p]) : p || T('مباشر', 'Direct');
  const icon = { good: '<svg viewBox="0 0 22 22"><circle cx="11" cy="11" r="11" fill="#1A7F4B"/><path d="M6 11.5l3.4 3.4L16 8" fill="none" stroke="#fff" stroke-width="2.6"/></svg>', ok: '<svg viewBox="0 0 22 22"><rect width="22" height="22" rx="5" fill="#51646A"/><path d="M6 11h10" stroke="#fff" stroke-width="2.6"/></svg>', bad: '<svg viewBox="0 0 22 22"><path d="M11 0l11 21H0z" fill="#A92B1D"/><path d="M11 8v6M11 16v2.4" stroke="#fff" stroke-width="2.6"/></svg>' };

  function draw() {
    const data = src === 'demo' ? demo : src === 'mine' ? mine() : build(all_.events, all_.leads), from = dayAt(days - 1), all = data.rows.filter(r => r.day >= from), camps = [...new Set([...(src === 'demo' ? CAMPAIGNS.map(k => k.c) : []), ...all.map(r => r.c)])];
    if (camp && !camps.includes(camp)) camp = '';
    const rows = camp ? all.filter(r => r.c === camp) : all, paid = src === 'demo';
    document.querySelectorAll('[data-src]').forEach(b => b.setAttribute('aria-pressed', b.dataset.src === src));
    $('#camp').innerHTML = `<option value="">${T('كل الإعلانات', 'All ads')}</option>` + camps.filter(Boolean).map(c => `<option value="${esc(c)}" ${c === camp ? 'selected' : ''}>${esc(cname(c))}</option>`).join('');
    const tot = Object.fromEntries(['clicks', 'pick', 'begun', 'leads', 'jobs', 'rev', 'cost'].map(k => [k, sum(rows, k)]));
    const stats = camps.map(c => { const a = all.filter(r => r.c === c), o = { c, src: a[0]?.src || '' }; ['clicks', 'leads', 'jobs', 'rev', 'cost'].forEach(k => o[k] = sum(a, k)); o.cpl = o.leads ? o.cost / o.leads : null; return o }).sort((a, b) => paid ? (a.cpl ?? 1e9) - (b.cpl ?? 1e9) : b.leads - a.leads);
    const lost = stats.filter(s => s.rev < s.cost), best = stats[0];

    // الجواب أولًا
    if (paid) {
      $('#say').textContent = T(`متوسط تكلفة الطلب ${jod(tot.cost / tot.leads, 2)}`, `Average cost per request: ${jod(tot.cost / tot.leads, 2)}`);
      if (!tot.leads) $('#say').textContent = T('لا توجد طلبات مقابل هذا الإنفاق', 'No requests for this spend');
      $('#why').textContent = camp ? T(`البيانات خاصة بإعلان «${cname(camp)}».`, `These numbers cover the ad "${cname(camp)}" only.`)
        : T(`أفضل أداء: إعلان «${cname(best.c)}».`, `Best performer: "${cname(best.c)}".`) + (lost.length ? T(` إعلان «${cname(lost.at(-1).c)}» تجاوز إنفاقه دخله ويحتاج إلى مراجعة.`, ` "${cname(lost.at(-1).c)}" spent more than it earned and needs review.`) : '');
    } else {
      $('#say').textContent = tot.clicks ? T(`الطلبات: ${num(tot.leads)}، والزيارات: ${num(tot.clicks)}`, `Requests: ${num(tot.leads)}, visits: ${num(tot.clicks)}`) : T('لا توجد زيارات مسجلة', 'No visits recorded yet');
      $('#why').textContent = tot.clicks ? src === 'all' ? T('كل الزوار، وتُحدَّث كل 15 ثانية.', 'All visitors, updated every 15 seconds.') : T('زياراتك من هذا المتصفح، وتُحدَّث أثناء تصفحك للموقع.', 'These are your own visits in this browser. They update while you use the site.') : T('افتح الموقع من أحد روابط الإعلانات أدناه ووافق على التتبع لتبدأ.', 'Open the site from one of the ad links below, accept tracking, and start.');
    }
    const n = paid ? [[T('الإنفاق', 'Spent'), jod(tot.cost)], [T('الطلبات', 'Requests'), num(tot.leads)], [T('الأعمال المنجزة', 'Completed jobs'), num(tot.jobs)], [T('الدخل', 'Income'), jod(tot.rev)]] : [[T('الزيارات', 'Visits'), num(tot.clicks)], [T('الطلبات', 'Requests'), num(tot.leads)], [T('الأعمال المنجزة', 'Completed jobs'), num(tot.jobs)], [T('الدخل', 'Income'), jod(tot.rev)]];
    $('#nums').innerHTML = n.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');

    // المنصات
    const ps = [...new Set(rows.map(r => r.src))].map(p => { const a = rows.filter(r => r.src === p), o = { p }; ['clicks', 'leads', 'rev', 'cost'].forEach(k => o[k] = sum(a, k)); return o }).sort((a, b) => b.leads - a.leads);
    const PH = [T('المنصة', 'Platform'), T('الزيارات', 'Visits'), T('الطلبات', 'Requests'), T('نسبة الطلب', 'Request rate'), ...(paid ? [T('الإنفاق', 'Spent')] : []), T('الدخل', 'Income'), ...(paid ? [T('الدخل لكل دينار', 'Income per dinar')] : [])];
    $('#plats').innerHTML = `<thead><tr>${PH.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>` + (ps.length ? ps.map(o => '<tr>' + [esc(pname(o.p)), num(o.clicks), num(o.leads), o.clicks ? num(Math.min(100, o.leads / o.clicks * 100), 1) + '%' : '0%', ...(paid ? [jod(o.cost)] : []), jod(o.rev), ...(paid ? [jod(o.cost ? o.rev / o.cost : 0, 2)] : [])].map((c, i) => `<td data-l="${PH[i]}">${c}</td>`).join('') + '</tr>').join('') : `<tr><td class="none" colspan="${PH.length}">${T('لا توجد بيانات في هذه الفترة.', 'No data in this period.')}</td></tr>`) + '</tbody>';

    // الإعلانات
    const max = Math.max(...stats.map(s => s.cpl || 0), .01), H = [T('الإعلان', 'Ad'), T('المنصة', 'Platform'), T('الزيارات', 'Visits'), T('الطلبات', 'Requests'), ...(paid ? [T('تكلفة الطلب', 'Cost per request'), T('الإنفاق', 'Spent')] : []), T('الدخل', 'Income'), ...(paid ? [T('التوصية', 'Recommendation')] : [])];
    const verdict = s => s.rev < s.cost ? ['bad', T('إيقاف أو تعديل', 'Stop or revise')] : s === best ? ['good', T('زيادة الميزانية', 'Increase budget')] : ['ok', T('إبقاء كما هو', 'Keep as is')];
    $('#ads').innerHTML = `<thead><tr>${H.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>` + (stats.length ? stats.map(s => { const v = verdict(s), cells = [esc(cname(s.c)), esc(pname(s.src)), num(s.clicks), num(s.leads), ...(paid ? [`<span class="cpl"><i style="width:${(s.cpl || 0) / max * 130}px"></i>${s.cpl ? jod(s.cpl, 2) : T('لا طلبات', 'No requests')}</span>`, jod(s.cost)] : []), jod(s.rev), ...(paid ? [`<span class="v">${icon[v[0]]}${v[1]}</span>`] : [])]; return '<tr>' + cells.map((c, i) => `<td data-l="${H[i]}" ${/class="(cpl|v)"/.test(c) ? 'class="w"' : ''}>${c}</td>`).join('') + '</tr>' }).join('') : `<tr><td class="none" colspan="${H.length}">${T('لا توجد بيانات في هذه الفترة.', 'No data in this period.')}</td></tr>`) + '</tbody>';

    chart(rows); funnel(tot);

    // كلمات البحث
    $('#words').hidden = !paid;
    if (paid) { const kw = words.map(w => { const wc = CAMPAIGNS.find(k => k.s === w[2] && k.src === 'google').c, a = all.filter(r => r.c === wc); return { n: t(w), c: wc, cost: sum(a, 'cost') * w[3], leads: Math.round(sum(a, 'leads') * w[4]) } }).filter(w => !camp || w.c === camp).sort((a, b) => b.leads - a.leads || b.cost - a.cost);
      $('#kw').innerHTML = `<thead><tr><th scope="col">${T('كلمة البحث', 'Search')}</th><th scope="col">${T('الإنفاق', 'Spent')}</th><th scope="col">${T('الطلبات', 'Requests')}</th><th scope="col">${T('التوصية', 'Recommendation')}</th></tr></thead><tbody>` + kw.map(w => `<tr><td>${w.n}</td><td>${jod(w.cost)}</td><td>${w.leads}</td><td><span class="v">${w.leads ? icon.good + T('إبقاء', 'Keep') : icon.bad + T('استبعاد', 'Exclude')}</span></td></tr>`).join('') + '</tbody>' }

    // الطلبات
    const ls = data.leads.filter(l => l.at >= from && (!camp || l.c === camp)).sort((a, b) => b.at - a.at), st = { new: T('جديد', 'New'), done: T('منجز', 'Done'), lost: T('لم يكتمل', 'Not completed') };
    $('#leads').innerHTML = ls.length ? `<thead><tr>${[T('الرقم', 'Ref'), T('الخدمة', 'Service'), T('من إعلان', 'From ad'), T('الوقت', 'Time'), T('الحالة', 'Status'), T('القيمة', 'Value')].map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>` + ls.slice(0, 8).map(l => `<tr><td><bdi>${esc(l.ref)}</bdi></td><td>${S[l.service] ? t(S[l.service].n) : ''}</td><td>${esc(cname(l.c))}${l.first && l.first !== l.src ? `<small>${T('أول زيارة: ', 'First visit: ') + esc(pname(l.first))}</small>` : ''}</td><td><bdi>${stamp(l.at).slice(5, 16)}</bdi></td><td>` + (paid ? st[l.st] : `<select data-ref="${esc(l.ref)}" aria-label="${T('الحالة', 'Status')}">${Object.entries(st).map(([k, v]) => `<option value="${k}" ${k === l.st ? 'selected' : ''}>${v}</option>`).join('')}</select>`) + `</td><td>${paid ? (l.value ? jod(l.value) : T('لا توجد', 'None')) : `<input type="number" min="0" max="99999" value="${+l.value || ''}" data-val="${esc(l.ref)}" aria-label="${T('القيمة', 'Value')}">`}</td></tr>`).join('') + '</tbody>' : `<tbody><tr><td class="none">${T('لا توجد طلبات بعد. أرسل طلبًا من الموقع ليظهر هنا.', 'No requests yet. Try sending one from the site.')}</td></tr></tbody>`;

    $('#links').innerHTML = CAMPAIGNS.map(k => `<li><a class="btn line" target="_blank" href="./?utm_source=${k.src}&utm_medium=${k.src === 'google' ? 'cpc' : 'paid_social'}&utm_campaign=${k.c}${k.src === 'google' ? '&gclid=demo-' + k.s : ''}${document.documentElement.classList.contains('share') ? '&share=1' : ''}">${t(PLATFORMS[k.src])}: ${t(k.n)}</a></li>`).join('');
    $('#foot').textContent = src === 'all' ? T('البيانات من خادم التتبع وتشمل كل الزوار الذين وافقوا على التتبع.', 'Data from the tracking server, covering every visitor who accepted tracking.') : paid ? T('جميع البيانات تجريبية ولا تخص شركة حقيقية. في المشاريع الفعلية تأتي من حساب إعلانات جوجل.', 'All numbers here are samples, not a real company. In your project they come from your Google Ads account.') : T('بيانات زياراتك محفوظة في هذا المتصفح فقط.', 'Your visits are stored in this browser only.');
  }

  function chart(rows) {
    const W = Math.max(300, $('#chart').clientWidth), HH = 270, pad = 30, ds = Array.from({ length: days }, (_, i) => dayAt(days - 1 - i)), v = ds.map(d => sum(rows.filter(r => r.day === d), 'leads'));
    const step = Math.max(1, Math.ceil(Math.max(...v, 1) / 4)), top = step * Math.ceil(Math.max(...v, 4 * (step === 1)) / step), y = n => HH - 28 - n / top * (HH - 44), bw = (W - pad) / days, w = Math.min(24, bw - 2), f = d => new Date(d).toLocaleDateString(L.now === 'ar' ? 'ar-JO-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'short' });
    let s = ''; for (let n = 0; n <= top; n += step) s += `<path d="M${pad} ${y(n)}H${W}" stroke="#CFDADB" stroke-width="${n ? 1 : 2}"/><text x="${pad - 9}" y="${y(n) + 5}" text-anchor="end">${n}</text>`;
    ds.forEach((d, i) => { const x = pad + i * bw + (bw - w) / 2, h = y(0) - y(v[i]), r = Math.min(4, w / 2, h); const by = [...new Set(rows.filter(q => q.day === d && q.leads).map(q => q.c))].map(c => `${esc(cname(c))}: ${sum(rows.filter(q => q.day === d && q.c === c), 'leads')}`);
      s += `<g tabindex="0" role="img" aria-label="${f(d)}: ${v[i]}" data-tip="${esc(`<b>${f(d)}: ${v[i]}</b>` + by.map(b => '<br>' + b).join(''))}">` + (h ? `<path class="m" d="M${x} ${y(0)}v${-(h - r)}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z"/>` : '') + `<rect class="hit" x="${pad + i * bw}" y="0" width="${bw}" height="${HH - 28}"/></g>`;
      const every = days === 7 ? 1 : W < 480 ? 10 : 7; if ((days - 1 - i) % every === 0 && (days > 7 || W > 420 || i % 2 === 0)) s += `<text x="${i === days - 1 ? W : pad + (i + .5) * bw}" y="${HH - 6}" text-anchor="${i === days - 1 ? 'end' : 'middle'}">${f(d)}</text>` });
    $('#chart').innerHTML = `<svg viewBox="0 0 ${W} ${HH}" role="group" aria-label="${T('الطلبات اليومية', 'Requests per day')}">${s}</svg>`;
    $('#daytable').innerHTML = `<thead><tr><th scope="col">${T('اليوم', 'Day')}</th><th scope="col">${T('الطلبات', 'Requests')}</th></tr></thead><tbody>` + ds.map((d, i) => `<tr><td>${f(d)}</td><td>${v[i]}</td></tr>`).reverse().join('') + '</tbody>';
  }
  function funnel(o) {
    const st = [[T('فتح الموقع', 'Opened the site'), o.clicks], [T('اختار الخدمة', 'Chose a service'), o.pick], [T('بدأ الطلب', 'Started the request'), o.begun], [T('أرسل الطلب', 'Sent the request'), o.leads], [T('اكتمل العمل', 'Job completed'), o.jobs]], m = Math.max(o.clicks, 1);
    $('#funnel').innerHTML = st.map(([a, b]) => `<li><div><span>${a}</span><b>${num(b)}</b></div><i style="width:${Math.min(100, b / m * 100)}%"></i></li>`).join('');
    const gone = st.slice(1, 4).map(([a, b], i) => [st[i][0], a, st[i][1] - b]).sort((a, b) => b[2] - a[2])[0];
    $('#drop').textContent = src === 'demo' && gone[2] > 0 ? T(`أكبر تراجع بين «${gone[0]}» و«${gone[1]}»: ${num(gone[2])} زائرًا.`, `The largest drop is between "${gone[0]}" and "${gone[1]}": ${num(gone[2])} visitors.`) : '';
  }

  const p2 = n => String(n).padStart(2, '0'), stamp = x => { const d = new Date(x); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}` };
  $('#csv').onclick = () => {
    const ok = (src === 'demo' ? demo : src === 'mine' ? mine() : all_).leads.filter(l => l.st === 'done' && l.gclid && l.at >= dayAt(days - 1) && (!camp || l.c === camp));
    if (!ok.length) { $('#csvmsg').textContent = T('لا توجد أعمال منجزة مصدرها إعلان جوجل. غيّر حالة أحد الطلبات إلى «منجز» أولًا.', 'No finished job from a Google ad yet. Change a request to Done first.'); return }
    const o = -new Date().getTimezoneOffset(), z = (o < 0 ? '-' : '+') + p2(Math.abs(o) / 60 | 0) + p2(Math.abs(o) % 60);
    const csv = [`Parameters:TimeZone=${z}`, 'Google Click ID,Conversion Name,Conversion Time,Conversion Value,Conversion Currency', ...ok.map(l => [String(l.gclid).replace(/[^\w-]/g, ''), 'Job done', stamp(l.at), +l.value || 0, MF_CONFIG.currency].join(','))].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = src === 'demo' ? 'mifakk-sample-conversions.csv' : 'mifakk-conversions.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
    $('#csvmsg').textContent = T(`تم تنزيل الملف. عدد الأعمال المنجزة فيه: ${ok.length}.`, `Downloaded with ${ok.length} finished jobs.`);
  };
  $('#leads').onchange = e => { const id = e.target.dataset.ref || e.target.dataset.val; if (!id) return; const a = src === 'all' ? all_.leads : read('mf.leads'), l = a.find(x => x.ref === id); if (!l) return; if (e.target.dataset.ref) l.st = e.target.value; else { l.value = Math.max(0, +e.target.value || 0); if (l.value) l.st = 'done' } if (src === 'all') api('/api/lead', { ref: id, st: l.st, value: l.value }).catch(() => pull()); else localStorage.setItem('mf.leads', JSON.stringify(a)); draw() };

  // خادم التتبع: كل الزوار
  const base = MF_CONFIG.server, api = async (path, body) => { const x = await fetch(base + path, { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + key }, body: body && JSON.stringify(body) }); if (!x.ok) throw x.status; return x.json() };
  async function pull() {
    if (src !== 'all') return; const m = $('#keymsg');
    if (!key) { $('#keybox').hidden = false; return }
    try { all_ = await api('/api/data'); $('#keybox').hidden = true; m.textContent = ''; try { sessionStorage.setItem('mf.key', key) } catch {} if (!$('#leads').contains(document.activeElement)) draw() }
    catch (e) { if (e === 401) { key = ''; $('#keybox').hidden = false; m.textContent = T('المفتاح غير صحيح.', 'The key is not correct.') } else { $('#keybox').hidden = false; m.textContent = T('تعذّر الاتصال بالخادم. تأكد من تشغيله ثم أعد المحاولة.', 'Could not reach the server. Check that it is running, then try again.') } }
  }
  $('[data-src=all]').hidden = !base;
  $('#keybox').onsubmit = e => { e.preventDefault(); key = e.target.elements.key.value.trim(); pull() };
  setInterval(() => { if (!document.hidden && key) pull() }, 15e3);
  document.querySelectorAll('[data-src]').forEach(b => b.onclick = () => { src = b.dataset.src; camp = ''; $('#csvmsg').textContent = ''; $('#keybox').hidden = true; draw(); pull() });
  $('#days').onchange = e => { days = +e.target.value; draw() }; $('#camp').onchange = e => { camp = e.target.value; draw() };
  $('#wipe').onclick = () => { ['mf.events', 'mf.leads', 'mf.from', 'mf.first', 'mf.consent'].forEach(k => localStorage.removeItem(k)); src = 'mine'; draw(); scrollTo(0, 0) };
  $('#build').onsubmit = async e => { e.preventDefault(); const f = e.target.elements, [a, m] = f.s.value.split('|'), c = f.c.value.trim().toLowerCase().replace(/[^\w]+/g, '-').replace(/^-|-$/g, ''); if (!c) { $('#copied').textContent = T('أدخل اسم الحملة بأحرف إنجليزية.', 'Type the campaign name in English letters.'); f.c.focus(); return }
    const u = new URL('./', location.href); u.search = new URLSearchParams({ utm_source: a, utm_medium: m, utm_campaign: c }); $('#out').textContent = u; try { await navigator.clipboard.writeText(u); $('#copied').textContent = T('تم نسخ الرابط.', 'Link copied.') } catch { $('#copied').textContent = T('حدّد الرابط وانسخه.', 'Select the link and copy it.') } };
  const tip = $('#tip'), show = g => { tip.innerHTML = g.dataset.tip; tip.hidden = false; const r = g.getBoundingClientRect(), w = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.top = Math.max(8, r.top - tip.offsetHeight + 20) + 'px' };
  $('#chart').addEventListener('pointerover', e => { const g = e.target.closest('g'); g ? show(g) : tip.hidden = true }); $('#chart').addEventListener('pointerleave', () => tip.hidden = true);
  $('#chart').addEventListener('focusin', e => { const g = e.target.closest('g'); if (g) show(g) }); $('#chart').addEventListener('focusout', () => tip.hidden = true); addEventListener('scroll', () => tip.hidden = true, { passive: true });
  addEventListener('storage', e => { if (/^mf\.(events|leads)/.test(e.key || 'mf.events') && src === 'mine') draw() }); addEventListener('lang', draw);
  let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(draw, 120) });
})();
