/* 站内页内切换（http/https）：只替换 <main> 内容，让导航与背景音乐保持连续。
   file:// 本地双击打开时浏览器不允许 fetch 本地文件，自动退回普通多页跳转。 */
(function () {
  'use strict';

  if (!/^https?:$/.test(window.location.protocol)) return;

  var PAGES = { 'index.html': 'index', 'story.html': 'story', 'gallery.html': 'gallery' };
  var token = 0;

  function baseDir() {
    return window.location.pathname.replace(/[^/]*$/, '');
  }

  function pageFor(url) {
    if (url.origin !== window.location.origin) return null;
    var base = baseDir();
    if (url.pathname === base) return 'index';
    if (url.pathname.indexOf(base) !== 0) return null;
    var file = url.pathname.slice(base.length);
    return PAGES[file] || null;
  }

  function syncNav(page) {
    var links = document.querySelectorAll('.main-nav a');
    Array.prototype.forEach.call(links, function (link) {
      var key = pageFor(new URL(link.getAttribute('href'), window.location.href));
      var active = key === page;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function closeLightbox() {
    if (window.HinaLightbox && window.HinaLightbox.isOpen && window.HinaLightbox.isOpen()) {
      window.HinaLightbox.close();
    }
  }

  function navigate(url, options) {
    options = options || {};
    var myToken = ++token;

    closeLightbox();

    fetch(url.href, { credentials: 'same-origin' })
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.text();
      })
      .then(function (html) {
        if (myToken !== token) return;
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var newMain = doc.querySelector('main#main');
        var currentMain = document.getElementById('main');
        if (!newMain || !currentMain) throw new Error('main not found');

        if (options.push !== false) {
          window.history.pushState({ hinaRoute: true }, '', url.href);
        }

        currentMain.innerHTML = newMain.innerHTML;

        var newTitle = doc.querySelector('title');
        if (newTitle) document.title = newTitle.textContent || document.title;
        var newDesc = doc.querySelector('meta[name="description"]');
        var oldDesc = document.querySelector('meta[name="description"]');
        if (newDesc && oldDesc) oldDesc.setAttribute('content', newDesc.getAttribute('content') || '');

        syncNav(pageFor(new URL(window.location.href)));

        document.dispatchEvent(new CustomEvent('hina:pagechange', {
          detail: { url: window.location.href, page: pageFor(new URL(window.location.href)) }
        }));

        var hashTarget = null;
        if (url.hash) {
          try { hashTarget = document.getElementById(decodeURIComponent(url.hash.slice(1))); }
          catch (err) { hashTarget = null; }
        }
        if (hashTarget) hashTarget.scrollIntoView();
        else window.scrollTo(0, 0);

        currentMain.setAttribute('tabindex', '-1');
        try { currentMain.focus({ preventScroll: true }); } catch (err) { currentMain.focus(); }
      })
      .catch(function () {
        if (myToken !== token) return;
        window.location.href = url.href;
      });
  }

  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    var link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!link) return;
    if (link.target && link.target !== '_self') return;
    if (link.hasAttribute('download')) return;

    var raw = link.getAttribute('href') || '';
    if (!raw || raw.charAt(0) === '#') return;

    var url = new URL(link.href, window.location.href);
    if (!pageFor(url)) return;

    if (url.pathname === window.location.pathname && url.search === window.location.search) {
      if (url.hash) return;
      event.preventDefault();
      closeLightbox();
      window.scrollTo(0, 0);
      return;
    }

    event.preventDefault();
    navigate(url);
  });

  window.addEventListener('popstate', function () {
    navigate(new URL(window.location.href), { push: false });
  });
})();
