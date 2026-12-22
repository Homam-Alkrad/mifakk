/* العربية مكتوبة في الصفحة، والإنجليزية في data-en */
(function () {
  const d = document.documentElement;
  let l = /[?&]lang=(ar|en)/.exec(location.search)?.[1];
  try { l = l || localStorage.getItem('mf.lang') } catch {}
  const L = window.L = { now: l === 'en' ? 'en' : 'ar', t: (ar, en) => L.now === 'ar' ? ar : en, set(v) {
    L.now = v; d.lang = v; d.dir = v === 'ar' ? 'rtl' : 'ltr';
    try { localStorage.setItem('mf.lang', v) } catch {}
    document.querySelectorAll('[data-en]').forEach(e => { e.dataset.ar ??= e.textContent; e.textContent = e.dataset[v] });
    document.querySelectorAll('[data-en-aria]').forEach(e => { e.dataset.arAria ??= e.getAttribute('aria-label'); e.setAttribute('aria-label', v === 'ar' ? e.dataset.arAria : e.dataset.enAria) });
    document.querySelectorAll('[data-en-ph]').forEach(e => { e.dataset.arPh ??= e.placeholder; e.placeholder = v === 'ar' ? e.dataset.arPh : e.dataset.enPh });
    dispatchEvent(new Event('lang'));
  } };
  document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => L.set(L.now === 'ar' ? 'en' : 'ar'));
  addEventListener('DOMContentLoaded', () => L.set(L.now));
})();
