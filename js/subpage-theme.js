/* 子页面主题切换：与首页共用 localStorage key => 记忆/同步深浅色状态 */
(function () {
  var STORAGE_KEY = 'setutime_dark_mode';
  var root = document.documentElement;
  var buttonId = 'darkModeToggle';

  function readStored() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function writeStored(value) {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch (error) {
      /* localStorage 不可用时仅在当前页生效 */
    }
  }

  function getThemeColorMeta() {
    var meta = document.getElementById('meta-theme-color');
    if (!meta) {
      meta = document.createElement('meta');
      meta.id = 'meta-theme-color';
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    return meta;
  }

  function systemPrefersDark() {
    try {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch (error) {
      return false;
    }
  }

  function syncMetaThemeColor() {
    var isDark = root.classList.contains('dark-theme');
    getThemeColorMeta().setAttribute('content', isDark ? '#111827' : '#fafafa');
  }

  function applyTheme(isDark) {
    root.classList.toggle('dark-theme', !!isDark);
    syncMetaThemeColor();
  }

  function toggleTheme() {
    var next = !root.classList.contains('dark-theme');
    applyTheme(next);
    writeStored(next ? 'true' : 'false');
  }

  function createToggleButton() {
    if (document.getElementById(buttonId)) return;

    var button = document.createElement('button');
    button.type = 'button';
    button.id = buttonId;
    button.className = 'dark-mode-toggle';
    button.title = '切换主题';
    button.setAttribute('aria-label', '切换深浅色主题');
    button.innerHTML =
      '<svg class="sun-icon" viewBox="0 0 24 24" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="5"></circle>' +
        '<line x1="12" y1="1" x2="12" y2="3"></line>' +
        '<line x1="12" y1="21" x2="12" y2="23"></line>' +
        '<line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>' +
        '<line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>' +
        '<line x1="1" y1="12" x2="3" y2="12"></line>' +
        '<line x1="21" y1="12" x2="23" y2="12"></line>' +
        '<line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>' +
        '<line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>' +
      '</svg>' +
      '<svg class="moon-icon" viewBox="0 0 24 24" aria-hidden="true">' +
        '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>' +
      '</svg>';

    button.addEventListener('click', toggleTheme);
    document.body.appendChild(button);
  }

  function watchStorageSync() {
    window.addEventListener('storage', function (event) {
      if (event.key !== STORAGE_KEY) return;
      if (event.newValue === null) {
        applyTheme(systemPrefersDark());
        return;
      }
      applyTheme(event.newValue === 'true');
    });
  }

  function watchSystemTheme() {
    try {
      var media = window.matchMedia('(prefers-color-scheme: dark)');
      if (!media.addEventListener) return;
      media.addEventListener('change', function (event) {
        if (readStored() !== null) return;
        applyTheme(event.matches);
      });
    } catch (error) {
      /* ignore */
    }
  }

  function init() {
    /* theme-init.js 已在首帧前加好 dark-theme，这里只做兜底 */
    var stored = readStored();
    if (stored === 'true' || (stored === null && systemPrefersDark())) {
      root.classList.add('dark-theme');
    } else {
      root.classList.remove('dark-theme');
    }
    syncMetaThemeColor();
    createToggleButton();
    watchStorageSync();
    watchSystemTheme();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
