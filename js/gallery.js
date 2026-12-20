/* ==========================================================================
   HINA ARCHIVE · 日奈图库
   - 渲染 21 张图片并支持分类筛选；
   - 点击卡片打开原生 dialog 大图预览，支持上一张 / 下一张 / Esc / 方向键；
   - 不依赖任何第三方库。
   ========================================================================== */
(function () {
  'use strict';

  var ITEMS = [
  {
    "category": "portrait",
    "src": "images/hina-portrait.webp",
    "width": 1400,
    "height": 927,
    "alt": "空崎日奈手持机枪的默认立绘",
    "tag": "立绘",
    "title": "风纪委员长，参上",
    "desc": "默认立绘 · 格黑娜学园风纪委员会",
    "caption": "黑色制服、风纪袖章与机枪“终幕：毁灭者”。这是格黑娜最令人安心的背影。"
  },
  {
    "category": "daily",
    "src": "images/hina-sunset.jpg",
    "width": 1080,
    "height": 611,
    "alt": "夕阳下，白发紫瞳的日奈侧脸望向远方，发间别着白色花饰",
    "tag": "日常",
    "title": "黄昏的侧脸",
    "desc": "黄昏时刻",
    "caption": "夕阳把天空染成粉紫色，她侧过脸，白色花饰和长发被晚风轻轻吹起。"
  },
  {
    "category": "dress",
    "src": "images/hina-dress.webp",
    "width": 968,
    "height": 1292,
    "alt": "日奈穿着缀满星光的礼服立绘",
    "tag": "礼服",
    "title": "星夜礼服",
    "desc": "礼服日奈 · 星夜般的晚会",
    "caption": "格黑娜晚会上的特别装扮。星点坠入裙摆，也照亮了她不常示人的一面。"
  },
  {
    "category": "daily",
    "src": "images/hina-gift.jpg",
    "width": 900,
    "height": 1580,
    "alt": "日奈在彩带中抱着鱼形图案的礼盒和一束红玫瑰",
    "tag": "日常",
    "title": "礼物",
    "desc": "同人插画 · 礼盒与玫瑰",
    "caption": "抱着鱼形礼盒与红玫瑰的日奈，眉眼间带着一点不知所措的可爱。"
  },
  {
    "category": "official",
    "src": "images/hina-summer.jpg",
    "width": 1920,
    "height": 1080,
    "alt": "日奈穿着泳装靠在游泳圈上，头顶是晴朗的蓝天",
    "tag": "官方插画",
    "title": "日奈委员长的暑假",
    "desc": "官方活动贺图",
    "caption": "官方 Fankit 活动贺图。蓝天、白云与一只旧旧的游泳圈，记录了委员长难得的假期。"
  },
  {
    "category": "dress",
    "src": "images/hina-rose.jpg",
    "width": 1259,
    "height": 1803,
    "alt": "日奈盘起白发，穿黑色露肩礼服，怀抱红玫瑰花束",
    "tag": "礼服",
    "title": "暗夜玫瑰",
    "desc": "礼服",
    "caption": "黑色礼服、盘起的白发，与怀里的红玫瑰一起沉在夜色里。"
  },
  {
    "category": "dress",
    "src": "images/hina-wine.jpg",
    "width": 1080,
    "height": 1756,
    "alt": "日奈穿紫色露背礼服，回头举着一杯红酒",
    "tag": "礼服",
    "title": "礼服日奈",
    "desc": "礼服",
    "caption": "紫色礼服衬着背影，她举着酒杯回头，像在晚会中途悄悄离席。"
  },
  {
    "category": "daily",
    "src": "images/hina-camera.jpg",
    "width": 1920,
    "height": 1440,
    "alt": "日奈趴在粉色白点的靠垫上，抬眼看向镜头，画面带有摄像机取景框",
    "tag": "日常",
    "title": "镜头里的赖床时刻",
    "desc": "休息日",
    "caption": "趴在粉色白点的靠垫上，她抬起眼看向镜头，像被抓住了一次偷懒。"
  },
  {
    "category": "portrait",
    "src": "images/hina-purple.jpg",
    "width": 1578,
    "height": 1080,
    "alt": "日奈正面近景，金环发饰、黑手套，背景是紫色分裂光影",
    "tag": "立绘",
    "title": "紫电日奈",
    "desc": "同人插画",
    "caption": "正面的凝视、金圆环发饰与黑手套，气场全开的委员长。"
  },
  {
    "category": "swimsuit",
    "src": "images/hina-hero-swimsuit.webp",
    "width": 780,
    "height": 1280,
    "alt": "日奈穿着泳装、抱着游泳圈的立绘",
    "tag": "泳装",
    "title": "海边的委员长",
    "desc": "泳装日奈 · 夏日假期",
    "caption": "泳装、游泳圈，还有藏不住的害羞。即使是夏天，她也没有忘记风纪委员长的责任。"
  },
  {
    "category": "daily",
    "src": "images/hina-desk.jpg",
    "width": 1080,
    "height": 1919,
    "alt": "日奈穿黑色制服托腮坐在办公桌前，桌上放着文件和手机",
    "tag": "日常",
    "title": "委员长的办公桌",
    "desc": "日常",
    "caption": "托腮坐在文件前，头顶的光环与身后的角，是格黑娜最熟悉的风景。"
  },
  {
    "category": "daily",
    "src": "images/hina-lobby.jpg",
    "width": 1280,
    "height": 960,
    "alt": "午后的窗边，日奈侧躺着闭目休息",
    "tag": "日常",
    "title": "休息日的午后",
    "desc": "回忆大厅 · 难得安静的时光",
    "caption": "阳光落在窗边，她难得什么都不用想。睡觉和休息，是委员长最重要的“兴趣”。"
  },
  {
    "category": "dress",
    "src": "images/hina-duo.jpg",
    "width": 1200,
    "height": 854,
    "alt": "两位穿紫色礼服的日奈并排出现，周围有气泡和彩色装饰",
    "tag": "礼服",
    "title": "礼服双人",
    "desc": "同人插画",
    "caption": "两位穿紫色礼服的日奈同框，气泡与彩带把画面填得很满。"
  },
  {
    "category": "chibi",
    "src": "images/hina-chibi-go.png",
    "width": 310,
    "height": 310,
    "alt": "Q版日奈认真准备出发的表情",
    "tag": "Q版",
    "title": "Q版 · 出发",
    "desc": "官方 Fankit 社团表情",
    "caption": "“行こう。”——手套戴好，眼神一凛。委员长要出发去处理麻烦了。"
  },
  {
    "category": "dress",
    "src": "images/hina-dress-smile.jpg",
    "width": 1600,
    "height": 2263,
    "alt": "日奈穿白紫色礼服站在云霞前，微笑着伸出手",
    "tag": "礼服",
    "title": "星空下的舞步",
    "desc": "礼服",
    "caption": "她伸出手，裙摆像夜空一样铺开，笑容比光环更亮。"
  },
  {
    "category": "daily",
    "src": "images/hina-pajama.jpg",
    "width": 1130,
    "height": 1920,
    "alt": "日奈穿粉色白点睡衣坐在窗边，长发垂落，表情放松",
    "tag": "日常",
    "title": "睡衣日奈",
    "desc": "日常",
    "caption": "坐在窗边发呆的日奈，难得没有制服，也没有紧急任务。"
  },
  {
    "category": "portrait",
    "src": "images/hina-tactical.jpg",
    "width": 1080,
    "height": 1522,
    "alt": "日奈穿黑色紧身战术服坐着，头顶紫色光环，紫白长发垂落",
    "tag": "立绘",
    "title": "战术装备",
    "desc": "同人插画",
    "caption": "黑色战术服、紫白长发与悬浮光环，利落得像一次夜间出动。"
  },
  {
    "category": "portrait",
    "src": "images/hina-battle.jpg",
    "width": 1920,
    "height": 1178,
    "alt": "日奈在战斗中持枪俯身，头顶紫色光环，身后有风纪袖章",
    "tag": "立绘",
    "title": "战场上的委员长",
    "desc": "动画截图",
    "caption": "持枪俯身、金色发饰与“风纪”袖章，战斗中的日奈依旧冷静。"
  },
  {
    "category": "portrait",
    "src": "images/hina-uniform.jpg",
    "width": 1280,
    "height": 1916,
    "alt": "日奈穿黑色制服站在金色天光下，手臂戴着风纪袖章",
    "tag": "立绘",
    "title": "蒙娜丽日奈",
    "desc": "名画风格同人插画",
    "caption": "似乎还原了某大师的经典之作，恬静中也蕴含着优雅！"
  },
  {
    "category": "daily",
    "src": "images/hina-sakura.jpg",
    "width": 1356,
    "height": 1920,
    "alt": "日奈穿白蓝裙站在樱花树下，闭眼微笑，手里提着浅绿色小包",
    "tag": "日常",
    "title": "樱花树下",
    "desc": "日常",
    "caption": "是春天里难得的轻松时刻。"
  },
  {
    "category": "chibi",
    "src": "images/hina-chibi-cat.jpg",
    "width": 1080,
    "height": 1080,
    "alt": "Q版日奈有大大的紫色眼睛、兽耳和尾巴，手里拿着小物件",
    "tag": "Q版",
    "title": "Q版 · 猫耳小恶魔",
    "desc": "同人Q版",
    "caption": "兽耳、尾巴和一副没睡醒的表情，是画师笔下的软萌日奈。"
  }
];

  var grid = document.getElementById('galleryGrid');
  var countEl = document.getElementById('galleryCount');
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var lightbox = document.getElementById('galleryLightbox');
  if (!grid || !lightbox) return;

  var lbImage = document.getElementById('lightboxImage');
  var lbTitle = document.getElementById('lightboxTitle');
  var lbDesc = document.getElementById('lightboxDesc');
  var lbCount = document.getElementById('lightboxCount');
  var btnPrev = document.getElementById('lightboxPrev');
  var btnNext = document.getElementById('lightboxNext');
  var btnClose = document.getElementById('lightboxClose');

  var filter = 'all';
  var visible = [];
  var current = 0;
  var lastTrigger = null;

  function toneClass(category) {
    if (category === 'chibi') return 'tone-light';
    if (category === 'daily' || category === 'official') return 'tone-photo';
    return 'tone-dark';
  }

  function makeCard(item) {
    var figure = document.createElement('figure');
    figure.className = 'gallery-card';
    figure.setAttribute('data-category', item.category);

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'gallery-open ' + toneClass(item.category);
    button.setAttribute('aria-label', '放大查看：' + item.title);

    var img = document.createElement('img');
    img.src = item.src;
    img.width = item.width;
    img.height = item.height;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.alt = item.alt;
    button.appendChild(img);
    button.addEventListener('click', function () {
      openLightbox(visible.indexOf(item), button);
    });

    var meta = document.createElement('figcaption');
    meta.className = 'gallery-meta';
    var tag = document.createElement('span');
    tag.className = 'gallery-tag';
    tag.textContent = item.tag;
    var title = document.createElement('h3');
    title.textContent = item.title;
    var desc = document.createElement('p');
    desc.textContent = item.desc;
    meta.appendChild(tag);
    meta.appendChild(title);
    meta.appendChild(desc);

    figure.appendChild(button);
    figure.appendChild(meta);
    return figure;
  }

  function applyFilter(next) {
    filter = next;
    visible = ITEMS.filter(function (item) {
      return filter === 'all' || item.category === filter;
    });

    var fragment = document.createDocumentFragment();
    visible.forEach(function (item) {
      fragment.appendChild(makeCard(item));
    });
    grid.replaceChildren(fragment);

    if (countEl) countEl.textContent = '共 ' + visible.length + ' 张图片';
    filterBtns.forEach(function (btn) {
      var active = btn.getAttribute('data-filter') === filter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function padTwo(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function preloadAround(index) {
    if (!visible.length) return;
    [-1, 1].forEach(function (delta) {
      var item = visible[(index + delta + visible.length) % visible.length];
      if (item) {
        var preload = new Image();
        preload.src = item.src;
      }
    });
  }

  function renderLightbox() {
    var item = visible[current];
    if (!item) return;
    lbImage.src = item.src;
    lbImage.alt = item.alt;
    lbImage.width = item.width;
    lbImage.height = item.height;
    lbTitle.textContent = item.title;
    lbDesc.textContent = item.caption || item.desc;
    lbCount.textContent = padTwo(current + 1) + ' / ' + padTwo(visible.length);
    preloadAround(current);
  }

  function openLightbox(index, trigger) {
    if (index < 0 || !visible.length) return;
    current = index;
    lastTrigger = trigger || null;
    renderLightbox();
    if (typeof lightbox.showModal === 'function') {
      if (!lightbox.open) lightbox.showModal();
    } else {
      lightbox.setAttribute('open', '');
    }
    document.body.classList.add('is-lightbox-open');
    if (btnClose) btnClose.focus();
  }

  function closeLightbox() {
    if (typeof lightbox.close === 'function' && lightbox.open) lightbox.close();
    else lightbox.removeAttribute('open');
    document.body.classList.remove('is-lightbox-open');
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  }

  function stepLightbox(delta) {
    if (!lightbox.open || !visible.length) return;
    current = (current + delta + visible.length) % visible.length;
    renderLightbox();
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyFilter(btn.getAttribute('data-filter') || 'all');
    });
  });

  if (btnPrev) btnPrev.addEventListener('click', function () { stepLightbox(-1); });
  if (btnNext) btnNext.addEventListener('click', function () { stepLightbox(1); });
  if (btnClose) btnClose.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', function (event) {
    if (event.target === lightbox) closeLightbox();
  });

  lightbox.addEventListener('close', function () {
    document.body.classList.remove('is-lightbox-open');
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  });

  document.addEventListener('keydown', function (event) {
    if (!lightbox.open) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepLightbox(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepLightbox(1);
    }
  });

  applyFilter('all');
})();
