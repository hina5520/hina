/* ============================================================
   home.js · 首页 Q 版小剧场
   点击 Q 版表情按钮，切换对话气泡里的日语和中文台词
   ============================================================ */
(function () {
  'use strict';

  var buttons = document.querySelectorAll('.chibi-choice');
  var bubble = document.getElementById('chibi-bubble');
  var jpText = document.getElementById('chibi-jp');
  var cnText = document.getElementById('chibi-cn');

  if (!buttons.length || !bubble || !jpText || !cnText) {
    return;
  }

  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      // 1. 把其他按钮恢复为未选中
      buttons.forEach(function (item) {
        item.classList.remove('is-active');
        item.setAttribute('aria-pressed', 'false');
      });

      // 2. 当前按钮设为选中
      button.classList.add('is-active');
      button.setAttribute('aria-pressed', 'true');

      // 3. 更新对话气泡文字
      jpText.textContent = button.getAttribute('data-jp') || '';
      cnText.textContent = button.getAttribute('data-cn') || '';

      // 4. 重新播放气泡动画
      bubble.classList.remove('is-bouncing');
      void bubble.offsetWidth; // 读取布局，让动画可以重新触发
      bubble.classList.add('is-bouncing');
    });
  });
})();
