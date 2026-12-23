// Explained in src/components/LanguageSwitch.astro. Kept small, because every page loads it.
(() => {
  const key = 'site-language';
  const openChosen = () => {
    try {
      const other = document.querySelector('link[hreflang]');
      if (localStorage.getItem(key) === other.hreflang) location.replace(other.href + location.hash);
    } catch {}
  };
  openChosen();
  addEventListener('pageshow', (event) => event.persisted && openChosen());
  addEventListener('click', (event) => {
    const link = event.target.closest('.language-switch a');
    if (!link) return;
    try {
      localStorage.setItem(key, link.lang);
    } catch {}
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    location.replace(link.href + location.hash);
  });
})();
