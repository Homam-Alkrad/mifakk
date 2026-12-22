/* Mifakk tracking layer: ad attribution, consent, GA4, Google Ads, Meta, TikTok and Snap events, local event log, optional server.
   Names and phone numbers never go to the dataLayer; they stay in the lead record only. */
(function () {
  const cfg = window.MF_CONFIG || {}, DAY = 864e5, WINDOW = 90 * DAY, listeners = [];
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
  const id = () => Math.random().toString(36).slice(2, 8).toUpperCase();

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { dataLayer.push(arguments) };
  const state = v => ({ ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });
  gtag('consent', 'default', state('denied'));

  // 1) من أين جاء الزائر؟ نحفظ أول مصدر وآخر مصدر خلال 90 يومًا
  const q = new URLSearchParams(location.search), touch = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid', 'fbclid', 'ttclid', 'ScCid']
    .forEach(k => { const v = q.get(k); if (v) touch[k] = v.slice(0, 200) });
  if (!touch.utm_source) for (const [k, v] of [['gclid', 'google'], ['gbraid', 'google'], ['wbraid', 'google'], ['fbclid', 'facebook'], ['ttclid', 'tiktok'], ['ScCid', 'snapchat']]) if (touch[k]) { touch.utm_source = v; break }
  let consent = read('mf.consent', null), from = read('mf.from', null), first = read('mf.first', null);
  if (first && Date.now() - first.at > WINDOW) first = null;
  if (from && Date.now() - from.at > WINDOW) from = null;
  if (Object.keys(touch).length) from = { ...touch, at: Date.now() };
  else if (!from && document.referrer && !document.referrer.startsWith(location.origin)) {
    from = { utm_source: new URL(document.referrer).hostname, utm_medium: 'referral', at: Date.now() };
  }

  first ??= from;
  const save = () => { if (from) write('mf.from', from); if (first) write('mf.first', first) };

  let session = id(), memory = [];
  try { session = sessionStorage.getItem('mf.s') || session; sessionStorage.setItem('mf.s', session) } catch {}

  // 2) تحميل وسوم المنصات بعد الموافقة فقط
  // أسماء الأحداث في كل منصة. رقم الحدث نفسه يُرسل معها لمنع التكرار.
  const MAP = {
    generate_lead: { meta: 'Lead', tiktok: 'SubmitForm', snap: 'SIGN_UP' },
    whatsapp_click: { meta: 'Contact', tiktok: 'Contact' },
    call_click: { meta: 'Contact', tiktok: 'Contact' }
  };
  function pixels(add) {
    if (cfg.meta && !window.fbq) {
      const f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments) };
      window._fbq ??= f; f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
      add('https://connect.facebook.net/en_US/fbevents.js'); fbq('init', cfg.meta); fbq('track', 'PageView');
    }
    if (cfg.tiktok && !window.ttq) {
      window.TiktokAnalyticsObject = 'ttq';
      const q = window.ttq = [], url = 'https://analytics.tiktok.com/i18n/pixel/events.js', put = m => { q[m] = function () { q.push([m, ...arguments]) } };
      ['page', 'track', 'identify', 'ready', 'on', 'off', 'once'].forEach(put);
      q._i = { [cfg.tiktok]: Object.assign([], { _u: url }) }; q._t = { [cfg.tiktok]: +new Date() }; q._o = { [cfg.tiktok]: {} };
      add(url + '?sdkid=' + encodeURIComponent(cfg.tiktok) + '&lib=ttq'); ttq.page();
    }
    if (cfg.snap && !window.snaptr) {
      const s = window.snaptr = function () { s.handleRequest ? s.handleRequest.apply(s, arguments) : s.queue.push(arguments) }; s.queue = [];
      add('https://sc-static.net/scevent.min.js'); snaptr('init', cfg.snap); snaptr('track', 'PAGE_VIEW');
    }
  }
  function social(e) {
    const m = MAP[e.name]; if (!m) return;
    const eid = e.p.transaction_id || e.id, v = e.p.value ? { value: e.p.value, currency: e.p.currency } : {};
    if (cfg.meta && window.fbq) fbq('track', m.meta, v, { eventID: eid });
    if (cfg.tiktok && window.ttq) ttq.track(m.tiktok, v, { event_id: eid });
    if (cfg.snap && m.snap && window.snaptr) snaptr('track', m.snap, { client_dedup_id: eid });
  }

  let loaded = false;
  function load() {
    if (loaded) return; loaded = true;
    const add = src => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s) };
    gtag('consent', 'update', state('granted')); pixels(add);
    if (cfg.gtm) { dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' }); add('https://www.googletagmanager.com/gtm.js?id=' + cfg.gtm) }
    else if (cfg.ga4 || cfg.ads) {
      add('https://www.googletagmanager.com/gtag/js?id=' + (cfg.ga4 || cfg.ads));
      gtag('js', new Date()); if (cfg.ga4) gtag('config', cfg.ga4); if (cfg.ads) gtag('config', cfg.ads);
    }
  }

  // 3) تسجيل الحدث: محليًا للوحة، وإلى الخادم والمنصات الموصولة
  const post = body => { if (!cfg.server) return; const u = cfg.server + '/api/collect', b = JSON.stringify(body); if (!navigator.sendBeacon?.(u, b)) fetch(u, { method: 'POST', body: b, keepalive: true }).catch(() => {}) };
  function send(e) {
    post({ event: e }); social(e);
    if (cfg.gtm || !(cfg.ga4 || cfg.ads)) { dataLayer.push({ event: e.name, ...e.p }); return }
    if (cfg.ga4) gtag('event', e.name, { ...e.p, send_to: cfg.ga4 });
    const label = cfg.adsLabels?.[e.name];
    if (cfg.ads && label) gtag('event', 'conversion', { send_to: cfg.ads + '/' + label, value: e.p.value, currency: e.p.currency, transaction_id: e.p.transaction_id });
  }
  const queue = [];
  function event(name, p = {}) {
    const e = { id: id(), name, p, at: Date.now(), s: session, c: from?.utm_campaign || '', src: from?.utm_source || '' };
    memory.push(e);
    if (consent === 'yes') { write('mf.events', [...read('mf.events', []), e].slice(-800)); send(e) } else if (!consent) queue.push(e);
    listeners.forEach(f => f(e));
    return e;
  }
  function setConsent(v) {
    consent = v; write('mf.consent', v);
    if (v === 'yes') {
      save();
      write('mf.events', [...read('mf.events', []), ...queue].slice(-800)); load(); queue.forEach(send);
    } else { try { ['mf.from', 'mf.first', 'mf.events'].forEach(k => localStorage.removeItem(k)) } catch {} }
    queue.length = 0;
  }
  if (consent === 'yes') { save(); load() }

  // 4) طلب جديد: رقم مرجعي واحد يمنع احتساب الطلب مرتين
  function lead(data) {
    const ref = 'MF-' + id(), ok = consent === 'yes';
    const l = { ...data, value: 0, ref, at: Date.now(), st: 'new', c: ok && from?.utm_campaign || '', src: ok && from?.utm_source || '', first: ok && first?.utm_source || '', firstC: ok && first?.utm_campaign || '', gclid: ok && from?.gclid || '' };
    if (ok) write('mf.leads', [...read('mf.leads', []), l]);
    post({ lead: l }); // الطلب يصل دائمًا، أما مصدر الإعلان فبعد الموافقة فقط
    event('generate_lead', { service: data.service, area: data.area, method: 'whatsapp', value: data.value, currency: cfg.currency, transaction_id: ref });
    return ref;
  }

  window.MF = { event, lead, setConsent, read, write, get consent() { return consent }, get from() { return from }, get events() { return memory }, on: f => listeners.push(f) };
})();
