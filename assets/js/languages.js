(() => {
  const menu = document.querySelector('.languages');
  if (!menu) return;
  const key = 'sea4.language';
  const save = code => { try { localStorage.setItem(key, code); } catch {} };
  document.addEventListener('click', e => {
    const link = e.target.closest('[data-choice]');
    if (link) save(link.dataset.choice);
    if (!menu.contains(e.target)) menu.open = false;
  });
  menu.addEventListener('keydown', e => {
    if (e.key === 'Escape') { menu.open = false; menu.querySelector('summary').focus(); }
  });
  if (document.documentElement.lang.split('-')[0] !== 'ko') return;
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  const pref = saved || (navigator.languages || [navigator.language]).map(x => x.split('-')[0]).find(x => ['ko','ja','en'].includes(x)) || 'en';
  if (!['ja','en'].includes(pref)) return;
  const alternate = document.querySelector('link[hreflang="' + pref + '"]');
  if (!alternate) return;
  const target = new URL(alternate.href);
  if (saved && location.pathname === '/' && !location.hash && !location.search && target.origin === location.origin && target.pathname === '/' + pref + '/') {
    location.replace(target.href);
    return;
  }
  const bar = document.getElementById('language-tip');
  bar.lang = pref;
  const a = bar.querySelector('a');
  a.dataset.choice = pref;
  a.href = target.href;
  a.textContent = pref === 'ja' ? '日本語で読む →' : 'Read in English →';
  bar.querySelector('button').onclick = () => { save('ko'); bar.hidden = true; };
  bar.hidden = false;
})();