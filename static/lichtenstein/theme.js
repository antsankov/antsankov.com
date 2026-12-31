(() => {
  const storageKey = 'lichtenstein-theme';
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  let preference;
  try {
    preference = localStorage.getItem(storageKey);
  } catch {
    // The switch still works when browser storage is unavailable.
  }

  function applyTheme() {
    const theme = preference === 'light' || preference === 'dark'
      ? preference
      : systemTheme.matches ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    document.getElementById('dark-mode')?.setAttribute('aria-checked', String(theme === 'dark'));
  }

  applyTheme();
  systemTheme.addEventListener('change', applyTheme);
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme();
    document.getElementById('dark-mode').addEventListener('click', () => {
      preference = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      try {
        localStorage.setItem(storageKey, preference);
      } catch {
        // Keep this choice for the current visit.
      }
    });
  });
})();
