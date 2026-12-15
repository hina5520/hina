/* ============================================================
   common.js · 全站通用小效果
   1. 滚动时给页头加阴影
   2. 回到页面顶部按钮
   3. 滚动到可视区域时显现内容（.reveal）
   ============================================================ */
(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var backToTop = document.querySelector('.back-to-top');

  /* 1 & 2：监听滚动 */
  function handleScroll() {
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop;

    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 16);
    }

    if (backToTop) {
      backToTop.classList.toggle('is-visible', scrollTop > 480);
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* 3：滚动显现 */
  var revealItems = document.querySelectorAll('.reveal');
  var prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 旧浏览器或不希望有动画时，直接显示所有内容
  if (!('IntersectionObserver' in window) || prefersReducedMotion) {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
    return;
  }

  var observer = new IntersectionObserver(
    function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
  );

  revealItems.forEach(function (item) {
    observer.observe(item);
  });
})();
