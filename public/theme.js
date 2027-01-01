(function () {
  var theme = 'light';
  try {
    if (localStorage.getItem('speqs-reading') === 'large')
      document.documentElement.dataset.reading = 'large';
    var saved = localStorage.getItem('speqs-theme');
    if (saved === 'dark' || saved === 'light') {
      theme = saved;
    } else if (
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      theme = 'dark';
    }
  } catch (e) {
    theme = 'light';
  }
  document.documentElement.dataset.theme = theme;
  // Start the main photograph while the application loads. Respect both
  // the visitor's preference and the browser's data-saving default.
  var script = document.currentScript;
  if (script && script.hasAttribute('data-programme')) {
    var media = null;
    try {
      media = localStorage.getItem('speqs-data');
    } catch (e) { /* Storage is optional. */ }
    if (media !== 'limited' && (media || !navigator.connection?.saveData)) {
      var preload = document.createElement('link');
      preload.rel = 'preload';
      preload.as = 'image';
      preload.href = new URL('images/pengajian.webp', script.src).href;
      document.head.appendChild(preload);
    }
  }
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta)
    meta.setAttribute('content', theme === 'dark' ? '#2b2d31' : '#d9dadc');
})();
