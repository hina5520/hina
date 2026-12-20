/* ==========================================================================
   HINA ARCHIVE · 全站通用大图查看（原生 dialog）
   - 首页立绘轮播与图库页共用一套弹窗、样式与键盘操作；
   - 支持上一张 / 下一张、Esc 关闭、点击遮罩关闭、焦点回归。
   ========================================================================== */
(function () {
  'use strict';

  var dialog = null;
  var imgEl = null;
  var titleEl = null;
  var descEl = null;
  var creditEl = null;
  var countEl = null;
  var prevBtn = null;
  var nextBtn = null;
  var closeBtn = null;

  var items = [];
  var current = 0;
  var lastTrigger = null;
  var changeCb = null;
  var closeCb = null;
  var openCb = null;

  function padTwo(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function preloadAround(index) {
    if (!items.length) return;
    [-1, 1].forEach(function (delta) {
      var item = items[(index + delta + items.length) % items.length];
      if (item && item.src) {
        var preload = new Image();
        preload.src = item.src;
      }
    });
  }

  function ensureDialog() {
    if (dialog) return;

    dialog = document.createElement('dialog');
    dialog.className = 'lightbox';
    dialog.id = 'siteLightbox';
    dialog.setAttribute('aria-labelledby', 'lightboxTitle');
    dialog.innerHTML =
      '<button class="lightbox-close" type="button" aria-label="关闭大图" title="关闭">×</button>' +
      '<button class="lightbox-arrow lightbox-prev" type="button" aria-label="上一张" title="上一张（←）">‹</button>' +
      '<figure class="lightbox-figure">' +
        '<img class="lightbox-img" alt="">' +
        '<figcaption class="lightbox-caption">' +
          '<span class="lightbox-count"></span>' +
          '<h3 id="lightboxTitle"></h3>' +
          '<p class="lightbox-desc"></p>' +
          '<p class="lightbox-credit"></p>' +
        '</figcaption>' +
      '</figure>' +
      '<button class="lightbox-arrow lightbox-next" type="button" aria-label="下一张" title="下一张（→）">›</button>';

    document.body.appendChild(dialog);

    imgEl = dialog.querySelector('.lightbox-img');
    titleEl = dialog.querySelector('#lightboxTitle');
    descEl = dialog.querySelector('.lightbox-desc');
    creditEl = dialog.querySelector('.lightbox-credit');
    countEl = dialog.querySelector('.lightbox-count');
    prevBtn = dialog.querySelector('.lightbox-prev');
    nextBtn = dialog.querySelector('.lightbox-next');
    closeBtn = dialog.querySelector('.lightbox-close');

    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', function () { step(-1); });
    nextBtn.addEventListener('click', function () { step(1); });

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) close();
    });

    dialog.addEventListener('close', onClosed);

    document.addEventListener('keydown', function (event) {
      if (!dialog || !dialog.open) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        step(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        step(1);
      }
    });
  }

  function render() {
    var item = items[current];
    if (!item || !imgEl) return;

    imgEl.src = item.src || '';
    imgEl.alt = item.alt || '';
    if (item.width) imgEl.width = item.width;
    else imgEl.removeAttribute('width');
    if (item.height) imgEl.height = item.height;
    else imgEl.removeAttribute('height');

    if (titleEl) titleEl.textContent = item.title || '';
    if (descEl) descEl.textContent = item.caption || item.desc || '';
    if (creditEl) {
      creditEl.textContent = '';
      if (item.credit) {
        if (item.creditUrl) {
          var link = document.createElement('a');
          link.href = item.creditUrl;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = item.credit;
          creditEl.appendChild(link);
        } else {
          creditEl.textContent = item.credit;
        }
        creditEl.hidden = false;
      } else {
        creditEl.hidden = true;
      }
    }

    if (countEl) countEl.textContent = padTwo(current + 1) + ' / ' + padTwo(items.length);

    var many = items.length > 1;
    if (prevBtn) prevBtn.hidden = !many;
    if (nextBtn) nextBtn.hidden = !many;
    preloadAround(current);
  }

  function open(list, index, options) {
    ensureDialog();
    items = Array.isArray(list) ? list.slice() : [];
    if (!items.length) return;

    var len = items.length;
    current = ((Number(index) || 0) % len + len) % len;
    options = options || {};
    lastTrigger = options.trigger || document.activeElement;
    changeCb = typeof options.onChange === 'function' ? options.onChange : null;
    closeCb = typeof options.onClose === 'function' ? options.onClose : null;
    openCb = typeof options.onOpen === 'function' ? options.onOpen : null;

    render();
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    document.body.classList.add('is-lightbox-open');
    if (closeBtn) closeBtn.focus();
    if (openCb) openCb(current);
  }

  function step(delta) {
    if (!dialog || !dialog.open || items.length < 2) return;
    current = (current + delta + items.length) % items.length;
    render();
    if (changeCb) changeCb(current);
  }

  function close() {
    if (!dialog) return;
    if (dialog.open && typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      onClosed();
    }
  }

  function onClosed() {
    document.body.classList.remove('is-lightbox-open');
    var cb = closeCb;
    closeCb = null;
    changeCb = null;
    openCb = null;
    if (cb) cb();
    if (lastTrigger && typeof lastTrigger.focus === 'function' && document.contains(lastTrigger)) {
      try { lastTrigger.focus({ preventScroll: true }); } catch (err) { lastTrigger.focus(); }
    }
    lastTrigger = null;
  }

  window.HinaLightbox = {
    open: open,
    close: close,
    isOpen: function () { return !!dialog && dialog.open; }
  };
})();
