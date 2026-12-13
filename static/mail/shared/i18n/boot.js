(function () {
  var key = 'ciphermail-locale';
  var locale = 'zh-CN';
  try {
    var params = new URLSearchParams(location.search);
    var saved = localStorage.getItem(key);
    var candidate = params.get('lang') || saved || 'zh-CN';
    locale = /^zh/i.test(candidate) ? 'zh-CN' : /^en/i.test(candidate) ? 'en' : 'zh-CN';
  } catch (_) {}
  document.documentElement.lang = locale;
  window.__CIPHERMAIL_LOCALE__ = locale;
})();
