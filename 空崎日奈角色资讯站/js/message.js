/* ============================================================
   message.js · 应援留言表单
   1. 自定义表单验证（称呼、身份、形态、留言、同意须知）
   2. 字符计数
   3. 验证通过后，把留言添加到应援墙（纯前端演示，不保存数据）
   ============================================================ */
(function () {
  'use strict';

  var form = document.getElementById('message-form');

  if (!form) {
    return;
  }

  var successBox = document.getElementById('form-success');
  var wall = document.getElementById('message-wall');

  var nicknameInput = document.getElementById('nickname');
  var favoriteSelect = document.getElementById('favorite');
  var messageInput = document.getElementById('message');
  var agreeInput = document.getElementById('agree');
  var charCount = document.getElementById('char-count');
  var resetButton = form.querySelector('button[type="reset"]');

  var identityInputs = Array.prototype.slice.call(
    form.querySelectorAll('input[name="identity"]')
  );
  var choiceLabels = Array.prototype.slice.call(form.querySelectorAll('.choice'));

  var fieldElements = {
    nickname: form.querySelector('[data-field="nickname"]'),
    identity: form.querySelector('[data-field="identity"]'),
    favorite: form.querySelector('[data-field="favorite"]'),
    message: form.querySelector('[data-field="message"]'),
    agree: form.querySelector('[data-field="agree"]')
  };

  var errorElements = {
    nickname: document.getElementById('nickname-error'),
    identity: document.getElementById('identity-error'),
    favorite: document.getElementById('favorite-error'),
    message: document.getElementById('message-error'),
    agree: document.getElementById('agree-error')
  };

  var focusTargets = {
    nickname: nicknameInput,
    identity: identityInputs[0],
    favorite: favoriteSelect,
    message: messageInput,
    agree: agreeInput
  };

  /* 读取当前选中的身份 */
  function getIdentity() {
    var checked = identityInputs.filter(function (input) {
      return input.checked;
    })[0];

    return checked ? checked.value : '';
  }

  /* 每个字段的验证规则：返回空字符串表示通过，否则返回提示文字 */
  var validators = {
    nickname: function () {
      var value = nicknameInput.value.trim();

      if (!value) {
        return '请先填写你的称呼。';
      }
      if (value.length < 2) {
        return '称呼至少需要 2 个字符。';
      }
      if (value.length > 12) {
        return '称呼最多 12 个字符。';
      }
      return '';
    },

    identity: function () {
      return getIdentity() ? '' : '请选择你的身份。';
    },

    favorite: function () {
      return favoriteSelect.value ? '' : '请选择一个最喜欢的形态。';
    },

    message: function () {
      var value = messageInput.value.trim();

      if (!value) {
        return '请写下你的应援留言。';
      }
      if (value.length < 10) {
        return '留言至少需要 10 个字符。';
      }
      if (value.length > 200) {
        return '留言不能超过 200 个字符。';
      }
      return '';
    },

    agree: function () {
      return agreeInput.checked ? '' : '请先勾选确认留言须知。';
    }
  };

  /* 显示或清除某一个字段的错误 */
  function showError(key, message) {
    if (fieldElements[key]) {
      fieldElements[key].classList.toggle('is-invalid', Boolean(message));
    }
    if (errorElements[key]) {
      errorElements[key].textContent = message;
    }
  }

  function validateField(key) {
    var message = validators[key]();
    showError(key, message);
    return message === '';
  }

  /* 验证整个表单，并让光标停在第一个出错的位置 */
  function validateAll() {
    var firstInvalidKey = '';

    Object.keys(validators).forEach(function (key) {
      var valid = validateField(key);
      if (!valid && !firstInvalidKey) {
        firstInvalidKey = key;
      }
    });

    if (firstInvalidKey) {
      var target = focusTargets[firstInvalidKey];
      if (target) {
        target.focus();
      }
      return false;
    }

    return true;
  }

  /* 清除所有错误提示 */
  function clearAllErrors() {
    Object.keys(validators).forEach(function (key) {
      showError(key, '');
    });
  }

  /* 更新“身份”胶囊按钮的选中外观 */
  function syncChoices() {
    choiceLabels.forEach(function (label) {
      var radio = label.querySelector('input[type="radio"]');
      if (radio) {
        label.classList.toggle('is-checked', radio.checked);
      }
    });
  }

  /* 更新字数统计 */
  function updateCounter() {
    if (charCount) {
      charCount.textContent = String(messageInput.value.length);
    }
  }

  /* 防止把用户输入当成 HTML 执行 */
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[character];
    });
  }

  /* 在应援墙最前面插入一张新的留言卡片 */
  function addMessageCard() {
    if (!wall) {
      return;
    }

    var nickname = nicknameInput.value.trim();
    var identity = getIdentity();
    var favorite = favoriteSelect.value;
    var text = messageInput.value.trim();
    var firstCharacter = nickname.charAt(0) || '应';

    var card = document.createElement('article');
    card.className = 'message-card is-new';
    card.innerHTML =
      '<header class="message-head">' +
        '<span class="message-avatar" aria-hidden="true">' + escapeHTML(firstCharacter) + '</span>' +
        '<div class="message-person">' +
          '<h3>' + escapeHTML(nickname) + ' <span class="role-chip">' + escapeHTML(identity) + '</span></h3>' +
          '<p>刚刚提交 · 来自本页表单</p>' +
        '</div>' +
      '</header>' +
      '<p class="message-text">' + escapeHTML(text) + '</p>' +
      '<div class="message-foot">' +
        '<span class="message-tag"># ' + escapeHTML(favorite) + '</span>' +
        '<span>本次演示</span>' +
      '</div>';

    wall.insertBefore(card, wall.firstChild);
  }

  /* 表单事件 */
  nicknameInput.addEventListener('blur', function () {
    validateField('nickname');
  });

  nicknameInput.addEventListener('input', function () {
    if (fieldElements.nickname.classList.contains('is-invalid')) {
      validateField('nickname');
    }
  });

  identityInputs.forEach(function (input) {
    input.addEventListener('change', function () {
      syncChoices();
      validateField('identity');
    });
  });

  favoriteSelect.addEventListener('change', function () {
    validateField('favorite');
  });

  messageInput.addEventListener('input', function () {
    updateCounter();

    if (fieldElements.message.classList.contains('is-invalid')) {
      validateField('message');
    }
  });

  messageInput.addEventListener('blur', function () {
    validateField('message');
  });

  agreeInput.addEventListener('change', function () {
    validateField('agree');
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    if (successBox) {
      successBox.hidden = true;
    }

    if (!validateAll()) {
      return;
    }

    addMessageCard();

    // 把留言加到墙上后，清空表单
    form.reset();
    clearAllErrors();
    updateCounter();
    syncChoices();

    if (successBox) {
      successBox.hidden = false;
      successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  form.addEventListener('reset', function () {
    // 等浏览器完成重置后，再清理错误提示和计数
    window.setTimeout(function () {
      clearAllErrors();
      updateCounter();
      syncChoices();
    }, 0);
  });

  // 只有用户主动点击“清空重写”时才收起成功提示；
  // 提交成功后也会调用 form.reset()，但那时应继续显示成功提示。
  if (resetButton) {
    resetButton.addEventListener('click', function () {
      if (successBox) {
        successBox.hidden = true;
      }
    });
  }

  // 页面刚打开时初始化
  updateCounter();
  syncChoices();
})();
