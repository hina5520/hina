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

  function heroItems() {
    return slides.map(function (slide) {
      var img = slide.querySelector('img');
      return {
        src: img ? (img.currentSrc || img.src) : '',
        alt: img ? img.alt : '',
        title: slide.getAttribute('data-title') || '',
        desc: slide.getAttribute('data-desc') || '',
        credit: '© NEXON Games / Yostar · 官方立绘'
      };
    });
  }

  function openLightbox(index, trigger) {
    if (!window.HinaLightbox) return;
    lightboxOpen = true;
    clearTimer();
    window.HinaLightbox.open(heroItems(), index, {
      trigger: trigger,
      onChange: function (nextIndex) {
        if (nextIndex !== current) render(nextIndex);
      },
      onClose: function () {
        lightboxOpen = false;
        schedule();
      }
    });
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
        openLightbox(i, button);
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

  slides.forEach(function (slide) {
    var img = slide.querySelector('img');
    if (img) img.loading = 'eager';
  });

  render(0);
  schedule();
})();
