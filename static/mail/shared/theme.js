(function () {
  var key = 'ciphermail-theme';

  function read() {
    try {
      return localStorage.getItem(key + '-explicit') === '1'
        ? localStorage.getItem(key) || 'light'
        : 'light';
    } catch (_) {
      return 'light';
    }
  }

  function apply(theme) {
    var dark = theme !== 'light';
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme-pick', dark ? 'dark' : 'light');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#000000' : '#ffffff');
    try {
      localStorage.setItem(key, dark ? 'dark' : 'light');
      localStorage.setItem(key + '-explicit', '1');
    } catch (_) {}
  }

  function set(theme) {
    apply(theme);
    document.dispatchEvent(
      new CustomEvent('ciphermail-theme-change', { detail: { theme: theme } }),
    );
  }

  window.CipherMailTheme = { set: set, get: read };

  function init() {
    apply(read());
    document.addEventListener('click', function (event) {
      var option = event.target.closest('[data-ciphermail-theme-set]');
      if (option) {
        set(option.dataset.ciphermailThemeSet);
        return;
      }
      var toggle = event.target.closest('[data-ciphermail-theme]');
      if (toggle) set(read() === 'light' ? 'dark' : 'light');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
