(function () {
  function locale() {
    return document.documentElement.lang && document.documentElement.lang.indexOf('en') === 0
      ? 'en'
      : 'zh-CN';
  }

  function theme() {
    return document.documentElement.dataset.themePick || 'dark';
  }

  function update() {
    var currentLocale = locale();
    var currentTheme = theme();
    document.querySelectorAll('[data-ciphermail-prefs] .pref-label').forEach(function (label) {
      label.textContent = currentLocale === 'en' ? 'Language' : '语言';
    });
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

  function close(except) {
    document.querySelectorAll('[data-ciphermail-prefs]').forEach(function (button) {
      if (button === except) return;
      button.setAttribute('aria-expanded', 'false');
      var pop = button.parentElement.querySelector('.prefs-pop');
      if (pop) pop.hidden = true;
    });
  }

  function init() {
    update();
    document.addEventListener('click', function (event) {
      var button = event.target.closest('[data-ciphermail-prefs]');
      if (button) {
        event.stopPropagation();
        var open = button.getAttribute('aria-expanded') !== 'true';
        close(button);
        button.setAttribute('aria-expanded', open ? 'true' : 'false');
        var pop = button.parentElement.querySelector('.prefs-pop');
        if (pop) pop.hidden = !open;
        update();
        return;
      }
      if (!event.target.closest('.prefs')) close();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') close();
    });
    document.addEventListener('ciphermail-theme-change', update);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
