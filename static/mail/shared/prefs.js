(function () {
  function locale() {
    return document.documentElement.lang && document.documentElement.lang.indexOf('en') === 0
      ? 'en'
      : 'zh-CN';
  }

  function theme() {
    return document.documentElement.dataset.themePick || 'light';
  }

  function update() {
    var currentLocale = locale();
    var currentTheme = theme();
    document.querySelectorAll('[data-ciphermail-locale]').forEach(function (button) {
      button.setAttribute(
        'aria-checked',
        button.dataset.ciphermailLocale === currentLocale ? 'true' : 'false',
      );
    });
    document.querySelectorAll('[data-ciphermail-theme-set]').forEach(function (button) {
      button.setAttribute(
        'aria-checked',
        button.dataset.ciphermailThemeSet === currentTheme ? 'true' : 'false',
      );
    });
  }

  function init() {
    update();
    document.addEventListener('ciphermail-theme-change', update);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
