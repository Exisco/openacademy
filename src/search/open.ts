// Every page loads this, so it is only the button. The window and the list of lessons load on the first tap.
document.getElementById('search')!.addEventListener('click', async () => (await import('./dialog')).open());
