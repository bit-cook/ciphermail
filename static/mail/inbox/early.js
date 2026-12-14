(function () {
  var d = document.documentElement;
  var get = function (k) {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  };
  var mq = function (q) {
    return window.matchMedia && matchMedia(q).matches;
  };
  d.setAttribute('data-look', 'b');
  var theme =
    get('ciphermail-theme-explicit') === '1' ? get('ciphermail-theme') || 'light' : 'light';
  d.setAttribute(
    'data-theme',
    theme === 'system'
      ? mq('(prefers-color-scheme: light)')
        ? 'light'
        : 'dark'
      : theme === 'light'
        ? 'light'
        : 'dark',
  );
  d.setAttribute('data-theme-pick', theme);
  var a = get('foldoy-accent');
  if (a) d.setAttribute('data-accent', a);
  d.setAttribute('data-pane', get('foldoy-pane') === 'right' ? 'right' : 'full');
  var touch = mq('(max-width: 1023px) and (hover: none)'),
    pref = get('foldoy-rail');
  d.classList.add('noanim');
  if (!touch && get('foldoy-pane') !== 'right' && /^#\/(f|s)\/[^/]+\/[^/]+/.test(location.hash)) {
    d.setAttribute('data-boot-open', '');
    setTimeout(function () {
      d.removeAttribute('data-boot-open');
    }, 5000);
  }
  if (/^#\/(settings|aliases)/.test(location.hash)) {
    d.setAttribute('data-boot-view', '');
    setTimeout(function () {
      d.removeAttribute('data-boot-view');
    }, 5000);
  }
  d.setAttribute(
    'data-rail',
    !touch && (pref ? pref === 'min' : mq('(max-width: 1180px)')) ? 'min' : 'full',
  );
  var en = d.lang === 'en';
  var names = en
    ? {
        drafts: 'Drafts',
        sent: 'Sent',
        starred: 'Starred',
        snoozed: 'Snoozed',
        scheduled: 'Scheduled',
        archive: 'Archive',
        junk: 'Junk',
        trash: 'Trash',
        all: 'All mail',
      }
    : {
        drafts: '草稿',
        sent: '已发送',
        starred: '星标',
        snoozed: '稍后处理',
        scheduled: '定时发送',
        archive: '归档',
        junk: '垃圾邮件',
        trash: '废纸篓',
        all: '所有邮件',
      };
  var m = location.hash.match(/^#\/f\/([a-z]+)/),
    title = /^#\/s\//.test(location.hash)
      ? en
        ? 'Search'
        : '搜索'
      : /^#\/settings/.test(location.hash)
        ? en
          ? 'Settings'
          : '设置'
        : /^#\/aliases/.test(location.hash)
          ? en
            ? 'Aliases'
            : '别名'
          : m && names[m[1]];
  if (document.querySelector('meta[name="foldoy-fast-boot"]') && window.fetch && window.Promise) {
    var ask = function (path) {
      return fetch('/mail/api/' + path, {
        method: 'GET',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
      }).then(
        function (r) {
          return r
            .json()
            .catch(function () {
              return {};
            })
            .then(function (j) {
              return { early: true, ok: r.ok, status: r.status, j: j };
            });
        },
        function () {
          return null;
        },
      );
    };
    var early = { session: ask('session'), folders: ask('folders') };
    if (!location.hash || /^#\/f\/inbox\/?$/.test(location.hash))
      early['messages?folder=inbox'] = ask('messages?folder=inbox');
    window.__foldoyEarly = early;
  }
  if (title) {
    var mo = new MutationObserver(function () {
      var h = document.querySelector('#list .lh h1');
      if (h && h.textContent) {
        if (h.textContent === (en ? 'Inbox' : '收件箱')) h.textContent = title;
        mo.disconnect();
      }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(function () {
      mo.disconnect();
    }, 4000);
  }
})();
