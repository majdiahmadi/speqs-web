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
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta)
    meta.setAttribute('content', theme === 'dark' ? '#0e2330' : '#0d3043');
})();
