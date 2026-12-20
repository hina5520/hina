/* 首屏三套立绘轮播：自动切换、箭头/圆点手动切换、点击查看大图
   支持页内切换（hina:pagechange）后重新初始化，并清理旧定时器与全局监听 */
(function () {
  'use strict';

  var currentInstance = null;

  function initCarousel() {
    if (currentInstance) {
      currentInstance.destroy();
      currentInstance = null;
    }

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
    var destroyed = false;
    var listeners = [];
    var prefersReduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    function on(target, type, handler, options) {
      if (!target) return;
      target.addEventListener(type, handler, options);
      listeners.push({ target: target, type: type, handler: handler, options: options });
    }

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
      if (destroyed || !canAutoPlay()) return;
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
          if (!destroyed && nextIndex !== current) render(nextIndex);
        },
        onClose: function () {
          lightboxOpen = false;
          if (!destroyed) schedule();
        }
      });
    }

    on(prevBtn, 'click', function () {
      show(current - 1);
    });
    on(nextBtn, 'click', function () {
      show(current + 1);
    });

    dots.forEach(function (dot, i) {
      on(dot, 'click', function () {
        show(i);
      });
    });

    slides.forEach(function (slide, i) {
      var button = slide.querySelector('.hero-slide-button');
      if (button) {
        on(button, 'click', function () {
          if (i !== current) render(i);
          openLightbox(i, button);
        });
      }
    });

    on(carousel, 'keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        show(current - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        show(current + 1);
      }
    });

    on(carousel, 'mouseenter', function () {
      hoverPaused = true;
      clearTimer();
    });
    on(carousel, 'mouseleave', function () {
      hoverPaused = false;
      schedule();
    });
    on(document, 'keydown', function (e) {
      if (e.key === 'Tab') keyboardFocus = true;
    });
    on(document, 'pointerdown', function () {
      keyboardFocus = false;
    }, true);
    on(carousel, 'focusin', function () {
      if (keyboardFocus) {
        focusPaused = true;
        clearTimer();
      }
    });
    on(carousel, 'focusout', function (e) {
      if (!carousel.contains(e.relatedTarget)) {
        focusPaused = false;
        schedule();
      }
    });
    on(document, 'visibilitychange', function () {
      if (document.hidden) clearTimer();
      else schedule();
    });

    slides.forEach(function (slide) {
      var img = slide.querySelector('img');
      if (img) img.loading = 'eager';
    });

    render(0);
    schedule();

    currentInstance = {
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        clearTimer();
        listeners.forEach(function (entry) {
          entry.target.removeEventListener(entry.type, entry.handler, entry.options);
        });
        listeners = [];
        if (lightboxOpen && window.HinaLightbox && window.HinaLightbox.isOpen && window.HinaLightbox.isOpen()) {
          window.HinaLightbox.close();
        }
        if (currentInstance === this) currentInstance = null;
      }
    };
  }

  initCarousel();
  document.addEventListener('hina:pagechange', initCarousel);
})();
