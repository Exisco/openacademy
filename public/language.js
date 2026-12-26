// Explained in src/components/LanguageSwitch.astro. Kept small, because every page loads it.
(() => {
  const key = 'site-language';
  const openChosen = () => {
    try {
      const chosen = localStorage.getItem(key);
      const page = chosen !== document.documentElement.lang && document.querySelector(`link[hreflang="${chosen}"]`);
      // Only the path, because the link names our main address, and the site also opens at others.
      if (page) location.replace(new URL(page.href).pathname + location.hash);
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
