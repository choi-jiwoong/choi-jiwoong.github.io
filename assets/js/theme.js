(function () {
  const root = document.documentElement;
  const button = document.querySelector('.theme-toggle');
  const system = matchMedia('(prefers-color-scheme: dark)');
  if (!button) return;
  let manual = false;
  try { manual = ['dark','light'].includes(localStorage.getItem('theme')); } catch (_) {}

  function apply(theme) {
    root.dataset.theme = theme;
    const dark = theme === 'dark';
    button.setAttribute('aria-pressed', String(dark));
    const code = root.lang.split('-')[0];
    button.setAttribute('aria-label', ({ja:'ダークモード',en:'Dark mode'})[code] || '다크 모드');
    button.title = code === 'ja' ? 'テーマの切り替え' : code === 'en' ? 'Toggle theme' : dark ? '밝은 테마로 전환' : '어두운 테마로 전환';
    button.querySelector('.theme-icon').textContent = dark ? '☾' : '☀';
  }
  apply(root.dataset.theme);
  button.addEventListener('click', () => {
    manual = true;
    apply(root.dataset.theme === 'dark' ? 'light' : 'dark');
    try { localStorage.setItem('theme', root.dataset.theme); } catch (_) {}
  });
  system.addEventListener('change', () => {
    if (!manual) apply(system.matches ? 'dark' : 'light');
  });
})();
