/* ============================================================
   gallery.js · 图库分类筛选与大图预览（灯箱）
   1. 点击分类按钮，筛选图片
   2. 点击图片进入大图模式
   3. 支持上一张 / 下一张、Esc 关闭、点击空白关闭
   ============================================================ */
(function () {
  'use strict';

  var cards = Array.prototype.slice.call(document.querySelectorAll('.gallery-card'));
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var countEl = document.getElementById('gallery-count');
  var lightbox = document.getElementById('lightbox');

  if (!cards.length || !lightbox) {
    return;
  }

  var lightboxImage = document.getElementById('lightbox-image');
  var lightboxTitle = document.getElementById('lightbox-title');
  var lightboxDesc = document.getElementById('lightbox-desc');
  var lightboxCount = document.getElementById('lightbox-count');
  var closeButton = lightbox.querySelector('.lightbox-close');
  var prevButton = lightbox.querySelector('.lightbox-prev');
  var nextButton = lightbox.querySelector('.lightbox-next');

  var visibleCards = cards.slice();
  var currentIndex = 0;
  var lastFocused = null;

  /* 更新“共 X 张图片” */
  function updateCount() {
    if (countEl) {
      countEl.textContent = '共 ' + visibleCards.length + ' 张图片';
    }
  }

  /* 根据当前筛选结果，重新收集可见图片 */
  function refreshVisibleCards() {
    visibleCards = cards.filter(function (card) {
      return !card.hidden;
    });
    updateCount();
  }

  /* 显示指定序号的图片 */
  function showImage(index) {
    if (!visibleCards.length) {
      return;
    }

    currentIndex = (index + visibleCards.length) % visibleCards.length;

    var card = visibleCards[currentIndex];
    var image = card.querySelector('img');
    var title = card.getAttribute('data-title') || '';
    var desc = card.getAttribute('data-desc') || '';
    var fullImage = card.getAttribute('data-full') || (image ? image.getAttribute('src') : '');

    lightboxImage.src = fullImage;
    lightboxImage.alt = title;
    lightboxTitle.textContent = title;
    lightboxDesc.textContent = desc;
    lightboxCount.textContent = (currentIndex + 1) + ' / ' + visibleCards.length;
  }

  /* 打开灯箱 */
  function openLightbox(index) {
    if (!visibleCards.length) {
      return;
    }

    lastFocused = document.activeElement;
    showImage(index);
    lightbox.hidden = false;
    document.body.classList.add('no-scroll');
    closeButton.focus();
  }

  /* 关闭灯箱 */
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.classList.remove('no-scroll');

    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  function showPrevious() {
    showImage(currentIndex - 1);
  }

  function showNext() {
    showImage(currentIndex + 1);
  }

  /* 分类筛选 */
  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var filter = button.getAttribute('data-filter') || 'all';

      filterButtons.forEach(function (item) {
        var isActive = item === button;
        item.classList.toggle('is-active', isActive);
        item.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });

      cards.forEach(function (card) {
        var show = filter === 'all' || card.getAttribute('data-category') === filter;
        card.hidden = !show;
      });

      refreshVisibleCards();

      if (!lightbox.hidden) {
        closeLightbox();
      }
    });
  });

  /* 点击图片打开灯箱 */
  cards.forEach(function (card) {
    var openButton = card.querySelector('.gallery-open');

    if (!openButton) {
      return;
    }

    openButton.addEventListener('click', function () {
      refreshVisibleCards();
      openLightbox(visibleCards.indexOf(card));
    });
  });

  /* 灯箱按钮事件 */
  closeButton.addEventListener('click', closeLightbox);
  prevButton.addEventListener('click', showPrevious);
  nextButton.addEventListener('click', showNext);

  lightbox.addEventListener('click', function (event) {
    // 点击深色背景时关闭；点击图片或文字时不关闭
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  /* 键盘：Esc 关闭，← → 切换 */
  document.addEventListener('keydown', function (event) {
    if (lightbox.hidden) {
      return;
    }

    if (event.key === 'Escape') {
      closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      showPrevious();
    } else if (event.key === 'ArrowRight') {
      showNext();
    }
  });

  refreshVisibleCards();
})();
