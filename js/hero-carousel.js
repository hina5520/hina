/* 首屏三套立绘轮播：自动切换、箭头/圆点手动切换、点击查看大图 */
(function () {
  'use strict';

  var carousel = document.getElementById('heroCarousel');
  if (!carousel) return;

  var slides = Array.prototype.slice.call(carousel.querySelectorAll('.hero-slide'));
  if (!slides.length) return;

  var dots = Array.prototype.slice.call(carousel.querySelectorAll('.hero-dot'));
  var track = carousel.querySelector('.hero-track');
  var prevBtn = document.getElementById('heroPrev');
  var nextBtn = document.getElementById('heroNext');
  var kickerEl = carousel.querySelector('.hero-slide-kicker');
  var titleEl = carousel.querySelector('.hero-slide-title');

  var lightbox = document.getElementById('heroLightbox');
  var lightboxImg = document.getElementById('heroLightboxImg');
  var lightboxTitle = document.getElementById('heroLightboxTitle');
  var lightboxDesc = document.getElementById('heroLightboxDesc');
  var lightboxClose = document.getElementById('heroLightboxClose');

  var current = 0;
  var INTERVAL = 4500;
  var timer = null;
  var hoverPaused = false;
  var focusPaused = false;
  var keyboardFocus = false;
  var lightboxOpen = false;
  var prefersReduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function render(index) {
    current = (index + slides.length) % slides.length;
    if (track) track.style.transform = 'translateX(-' + current * 100 + '%)';

    slides.forEach(function (slide, i) {
      var active = i === current;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      if ('inert' in slide) slide.inert = !active;
      var button = slide.querySelector('.hero-slide-button');
      if (button) button.tabIndex = active ? 0 : -1;
    });

    dots.forEach(function (dot, i) {
      var active = i === current;
      dot.classList.toggle('is-active', active);
      if (active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });

    var slide = slides[current];
    if (kickerEl) kickerEl.textContent = slide.getAttribute('data-kicker') || '';
    if (titleEl) titleEl.textContent = slide.getAttribute('data-title') || '';
  }

  function canAutoPlay() {
    return !prefersReduced && !hoverPaused && !focusPaused && !lightboxOpen && !document.hidden;
  }

  function clearTimer() {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  }

  function preload(index) {
    var img = slides[(index + slides.length) % slides.length].querySelector('img');
    if (!img) return;
    var pre = new Image();
    pre.src = img.currentSrc || img.src;
  }

  function schedule() {
    clearTimer();
    if (!canAutoPlay()) return;
    preload(current + 1);
    timer = setTimeout(function () {
      show(current + 1);
    }, INTERVAL);
  }

  function show(index) {
    render(index);
    schedule();
  }

  function openLightbox(index) {
    if (!lightbox || !lightboxImg || typeof lightbox.showModal !== 'function') return;
    var slide = slides[index];
    var img = slide && slide.querySelector('img');
    if (!img) return;

    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || '';
    if (lightboxTitle) lightboxTitle.textContent = slide.getAttribute('data-title') || '';
    if (lightboxDesc) lightboxDesc.textContent = slide.getAttribute('data-desc') || '';

    lightboxOpen = true;
    clearTimer();
    document.body.classList.add('is-lightbox-open');
    lightbox.showModal();
  }

  function closeLightbox() {
    if (lightbox && lightbox.open) lightbox.close();
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      show(current - 1);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      show(current + 1);
    });
  }

  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function () {
      show(i);
    });
  });

  slides.forEach(function (slide, i) {
    var button = slide.querySelector('.hero-slide-button');
    if (button) {
      button.addEventListener('click', function () {
        if (i !== current) render(i);
        openLightbox(i);
      });
    }
  });

  carousel.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      show(current - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      show(current + 1);
    }
  });

  carousel.addEventListener('mouseenter', function () {
    hoverPaused = true;
    clearTimer();
  });
  carousel.addEventListener('mouseleave', function () {
    hoverPaused = false;
    schedule();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Tab') keyboardFocus = true;
  });
  document.addEventListener('pointerdown', function () {
    keyboardFocus = false;
  }, true);
  carousel.addEventListener('focusin', function () {
    if (keyboardFocus) {
      focusPaused = true;
      clearTimer();
    }
  });
  carousel.addEventListener('focusout', function (e) {
    if (!carousel.contains(e.relatedTarget)) {
      focusPaused = false;
      schedule();
    }
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) clearTimer();
    else schedule();
  });

  if (lightbox) {
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener('close', function () {
      lightboxOpen = false;
      document.body.classList.remove('is-lightbox-open');
      schedule();
    });
  }

  slides.forEach(function (slide) {
    var img = slide.querySelector('img');
    if (img) img.loading = 'eager';
  });

  render(0);
  schedule();
})();
