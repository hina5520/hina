/* ==========================================================================
   HINA ARCHIVE · 背景音乐
   - 默认静音：在用户主动点击右上角音乐按钮之前，不会自动播放任何声音；
   - 首页第一次开启：先播放开场语音「ブルーアーカイブ。」，结束后循环播放 Midnight Trip；
   - 故事背景 / 日奈图库页开启：直接播放 Midnight Trip；
   - 用户开启后跨页面保持曲目与进度；右上角图标随时开启 / 暂停。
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
  /* 预加载交给 HTML 的 preload="none"：默认静音时不提前下载音频 */
  bgm.volume = 0.55;
  if (opening) opening.volume = 1;

  var activeKind = null; // 'intro' | 'bgm' | null
  var introDone = !opening;
  var lastSavedAt = 0;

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
      if (!a) {
        sessionStorage.removeItem(STATE_KEY);
        lastSavedAt = Date.now();
        return;
      }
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

  function handlePlayError() {
    updateUI();
  }

  /* ---------- 播放控制 ---------- */
  function onIntroPlaying() {
    if (activeKind !== 'intro') return;
    updateUI();
    saveStateNow();
  }

  function onBgmPlaying() {
    if (activeKind !== 'bgm') return;
    updateUI();
    saveStateNow();
  }

  function playOpening() {
    activeKind = 'intro';
    updateUI();
    try {
      var p = opening.play();
      if (p && p.then) p.then(onIntroPlaying).catch(handlePlayError);
    } catch (err) { handlePlayError(); }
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
    } catch (err) { handlePlayError(); }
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

  /* ---------- 初始化（恢复同一次会话中的进度；不主动出声） ---------- */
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
  } else if (saved && saved.kind === 'intro' && !saved.introDone) {
    if (!opening) {
      introDone = true;
      activeKind = 'bgm';
      restoreTimeOn(bgm, 0, function () {
        if (saved.playing) playBgm();
        else updateUI();
      });
    } else {
      activeKind = 'intro';
      introDone = false;
      restoreTimeOn(opening, saved.time, function () {
        if (saved.playing) playOpening();
        else updateUI();
      });
    }
  } else if (saved && saved.kind === 'intro' && saved.introDone) {
    introDone = true;
    activeKind = 'bgm';
    restoreTimeOn(bgm, saved.time, function () {
      if (saved.playing) playBgm();
      else updateUI();
    });
  } else {
    activeKind = null;
    introDone = !opening;
    updateUI();
  }
})();
