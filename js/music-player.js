/* ==========================================================================
   HINA ARCHIVE · 背景音乐
   - 首页首次进入：先播放开场语音「ブルーアーカイブ。」，结束后循环播放 Midnight Trip；
   - 故事背景 / 日奈图库页：直接播放 Midnight Trip；跨页面保持进度与暂停状态；
   - 右上角音乐图标：点击关闭 / 开启声音；
   - 若浏览器拦截自动播放，会在用户第一次点击或按键后恢复。
   ========================================================================== */
(function () {
  'use strict';

  var STATE_KEY = 'hina-bgm-state';
  var BGM_FILE = 'audio/bgm/midnight-trip.mp3';

  var player = document.getElementById('bgmPlayer');
  var toggle = document.getElementById('bgmToggle');
  var bgm = document.getElementById('bgmAudio');
  var opening = document.getElementById('openingVoice');
  if (!player || !bgm) return;

  if (!bgm.getAttribute('src')) bgm.setAttribute('src', BGM_FILE);
  bgm.loop = true;
  bgm.preload = 'auto';
  bgm.volume = 0.55;
  if (opening) opening.volume = 1;

  var activeKind = null; // 'intro' | 'bgm'
  var introDone = !opening;
  var blocked = false;
  var gestureInstalled = false;
  var lastSavedAt = 0;
  var audioHint = null;

  function getAudioHint() {
    if (audioHint) return audioHint;
    audioHint = document.createElement('p');
    audioHint.className = 'audio-hint';
    audioHint.id = 'audioHint';
    audioHint.setAttribute('role', 'status');
    audioHint.setAttribute('aria-live', 'polite');
    audioHint.textContent = '点击页面任意位置或右上角音乐按钮开启声音';
    audioHint.hidden = true;
    document.body.appendChild(audioHint);
    return audioHint;
  }

  function showAudioHint() {
    getAudioHint().hidden = false;
  }

  function hideAudioHint() {
    if (audioHint) audioHint.hidden = true;
  }

  function activeAudio() {
    if (activeKind === 'intro' && opening) return opening;
    if (activeKind === 'bgm') return bgm;
    return null;
  }

  function isPlaying() {
    var a = activeAudio();
    return !!a && !a.paused && !a.ended;
  }

  function updateUI() {
    var playing = isPlaying();
    player.classList.toggle('is-playing', playing);
    player.classList.toggle('needs-gesture', blocked);
    if (toggle) {
      var label = playing ? '关闭背景音乐' : '开启背景音乐';
      toggle.setAttribute('aria-pressed', String(playing));
      toggle.setAttribute('aria-label', label);
      toggle.setAttribute('title', label + '：Midnight Trip');
    }
  }

  /* ---------- 跨页面保持音乐进度与开关状态 ---------- */
  function saveStateNow() {
    try {
      var a = activeAudio();
      if (!a) return;
      sessionStorage.setItem(STATE_KEY, JSON.stringify({
        kind: activeKind,
        introDone: introDone,
        time: a.currentTime || 0,
        playing: !a.paused && !a.ended
      }));
      lastSavedAt = Date.now();
    } catch (err) { /* 本地文件环境下忽略存储异常 */ }
  }

  function maybeSaveState() {
    if (Date.now() - lastSavedAt < 700) return;
    saveStateNow();
  }

  function readState() {
    try {
      var raw = sessionStorage.getItem(STATE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      return data && typeof data === 'object' ? data : null;
    } catch (err) {
      return null;
    }
  }

  /* ---------- 自动播放被拦截时的兜底 ---------- */
  function handlePlayError(err) {
    if (err && err.name === 'AbortError') return;
    if (err && err.name === 'NotAllowedError') {
      blocked = true;
      installGestureListeners();
      updateUI();
      showAudioHint();
      return;
    }
    updateUI();
  }

  function onFirstGesture(e) {
    if (e.target && e.target.closest && e.target.closest('#bgmPlayer')) return;
    removeGestureListeners();
    resumeBlocked();
  }

  function onFirstKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target && e.target.closest && e.target.closest('#bgmPlayer')) return;
    removeGestureListeners();
    resumeBlocked();
  }

  function installGestureListeners() {
    if (gestureInstalled) return;
    gestureInstalled = true;
    document.addEventListener('pointerdown', onFirstGesture, true);
    document.addEventListener('keydown', onFirstKey, true);
  }

  function removeGestureListeners() {
    if (!gestureInstalled) return;
    gestureInstalled = false;
    document.removeEventListener('pointerdown', onFirstGesture, true);
    document.removeEventListener('keydown', onFirstKey, true);
  }

  function resumeBlocked() {
    blocked = false;
    removeGestureListeners();
    if (activeKind === 'intro' && opening && !introDone) {
      if (opening.paused) playOpening();
      else onIntroPlaying();
    } else if (activeKind === 'bgm') {
      if (bgm.paused) playBgm();
      else onBgmPlaying();
    } else if (opening && !introDone) {
      startIntro();
    } else {
      startBgm(0);
    }
  }

  /* ---------- 播放控制 ---------- */
  function onIntroPlaying() {
    if (activeKind !== 'intro') return;
    blocked = false;
    removeGestureListeners();
    hideAudioHint();
    updateUI();
    saveStateNow();
  }

  function onBgmPlaying() {
    if (activeKind !== 'bgm') return;
    blocked = false;
    removeGestureListeners();
    hideAudioHint();
    updateUI();
    saveStateNow();
  }

  function playOpening() {
    activeKind = 'intro';
    updateUI();
    try {
      var p = opening.play();
      if (p && p.then) p.then(onIntroPlaying).catch(handlePlayError);
    } catch (err) { handlePlayError(err); }
  }

  function startIntro() {
    if (!opening || introDone) { startBgm(0); return; }
    activeKind = 'intro';
    try { opening.currentTime = 0; } catch (err) { /* 尚未加载完成 */ }
    playOpening();
  }

  function playBgm() {
    activeKind = 'bgm';
    updateUI();
    try {
      var p = bgm.play();
      if (p && p.then) p.then(onBgmPlaying).catch(handlePlayError);
    } catch (err) { handlePlayError(err); }
  }

  function startBgm(time) {
    activeKind = 'bgm';
    introDone = true;
    if (opening && !opening.paused) opening.pause();
    var t = Math.max(0, Number(time) || 0);
    var go = function () {
      if (t > 0) {
        try {
          if (!isFinite(bgm.duration) || t < bgm.duration) bgm.currentTime = t;
        } catch (err) { /* 忽略 */ }
      }
      playBgm();
    };
    if (t > 0 && bgm.readyState < 1) {
      bgm.addEventListener('loadedmetadata', go, { once: true });
      try { bgm.load(); } catch (err) { updateUI(); }
    } else {
      go();
    }
  }

  function togglePlayback() {
    if (blocked) { resumeBlocked(); return; }
    if (activeKind === 'intro' && opening && !introDone) {
      if (opening.paused) {
        playOpening();
      } else {
        opening.pause();
        saveStateNow();
        updateUI();
      }
      return;
    }
    if (activeKind === 'bgm') {
      if (bgm.paused) {
        if (bgm.ended) { try { bgm.currentTime = 0; } catch (err) { /* 忽略 */ } }
        playBgm();
      } else {
        bgm.pause();
        saveStateNow();
        updateUI();
      }
      return;
    }
    if (opening && !introDone) startIntro();
    else startBgm(0);
  }

  /* ---------- 事件绑定 ---------- */
  if (opening) {
    opening.addEventListener('ended', function () {
      if (activeKind !== 'intro') return;
      introDone = true;
      startBgm(0);
    });
    opening.addEventListener('timeupdate', function () {
      if (activeKind === 'intro') maybeSaveState();
    });
    opening.addEventListener('error', function () {
      if (activeKind !== 'intro') return;
      introDone = true;
      startBgm(0);
    });
  }

  bgm.addEventListener('ended', function () {
    if (activeKind !== 'bgm') return;
    try { bgm.currentTime = 0; } catch (err) { /* 忽略 */ }
    playBgm();
  });
  bgm.addEventListener('timeupdate', function () {
    if (activeKind === 'bgm') maybeSaveState();
  });

  if (toggle) toggle.addEventListener('click', togglePlayback);

  window.addEventListener('pagehide', saveStateNow);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') saveStateNow();
  });

  /* ---------- 初始化 ---------- */
  var saved = readState();

  function restoreTimeOn(audio, time, callback) {
    var t = Math.max(0, Number(time) || 0);
    var apply = function () {
      if (t > 0) {
        try {
          if (!isFinite(audio.duration) || t < audio.duration) audio.currentTime = t;
        } catch (err) { /* 忽略 */ }
      }
      callback();
    };
    if (t > 0 && audio.readyState < 1) {
      audio.addEventListener('loadedmetadata', apply, { once: true });
      try { audio.load(); } catch (err) { updateUI(); }
    } else {
      apply();
    }
  }

  if (saved && saved.kind === 'bgm') {
    introDone = true;
    activeKind = 'bgm';
    restoreTimeOn(bgm, saved.time, function () {
      if (saved.playing) playBgm();
      else updateUI();
    });
  } else if (saved && saved.kind === 'intro' && !saved.introDone && opening) {
    activeKind = 'intro';
    introDone = false;
    restoreTimeOn(opening, saved.time, function () {
      if (saved.playing) playOpening();
      else updateUI();
    });
  } else if (opening && !introDone) {
    startIntro();
  } else {
    startBgm(0);
  }

  updateUI();
})();
