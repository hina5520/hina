# HINA ARCHIVE · 空崎日奈角色资讯站

《蔚蓝档案》（Blue Archive，玩家常称《碧蓝档案》）角色 **空崎日奈** 的非商业粉丝向资讯网站。

本站是纯静态网站，使用原生 **HTML + CSS + JavaScript** 编写，不依赖任何框架、第三方库、构建工具或后端服务，直接打开 `index.html` 即可浏览。

**在线预览：** [https://hina5520.github.io/hina/](https://hina5520.github.io/hina/)

## 一、快速开始

1. 直接双击 `index.html`（推荐 Microsoft Edge 或 Chrome）。
2. 也可以在项目根目录启动任意静态服务器，例如：

   ```text
   python -m http.server 8000
   ```

   然后访问 `http://127.0.0.1:8000/index.html`。

> 如果下载的是压缩包，请先完整解压后再打开 `index.html`。在压缩包预览中直接双击会导致 `css/`、`js/`、`images/`、`audio/` 无法加载。
>
> 在线版（GitHub Pages）使用页内切换，换页时背景音乐不会中断；本地直接双击 `file://` 打开时受浏览器限制会使用普通多页跳转，并通过 `sessionStorage` 在会话中恢复曲目与进度。

### 在线地址与部署

- 在线预览：[https://hina5520.github.io/hina/](https://hina5520.github.io/hina/)
- 仓库使用 GitHub Actions 自动部署（`.github/workflows/pages.yml`）：推送到 `main` 后自动构建并发布到 GitHub Pages。
- 工作流只把网站运行所需的 `index.html`、`story.html`、`gallery.html`、`css/`、`js/`、`audio/`、`images/` 与 `.nojekyll` 打包为站点产物，README、LICENSE 等文档不会发布到线上站点。
- 如需在另一个仓库部署：推荐启用同样的 Actions 工作流，并在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。

## 二、页面一览

| 页面 | 文件 | 主要内容 |
| --- | --- | --- |
| 首页 | `index.html` | 首屏三套立绘轮播、基本资料、角色档案、“三面日奈”、官方夏日插画、Q版表情、精选图集与故事入口 |
| 故事背景 | `story.html` | 游戏世界观、作品小档案、主线剧情章节与人物关系 |
| 日奈图库 | `gallery.html` | 21 张图片、7 个分类筛选、画师署名与出处链接、分类/单图直达、统一大图弹窗 |

三个页面共用统一的页头导航、右上角音乐开关和页脚，当前页面在导航栏高亮显示。

## 三、功能与实现

- **首屏立绘轮播**：默认制服、星夜礼服、海边泳装三套官方立绘自动轮播（间隔 4.5 秒），支持左右箭头、下方三个圆点与键盘方向键切换；鼠标悬停、键盘聚焦、打开大图或标签页隐藏时暂停，恢复后继续；点击立绘打开全站统一的大图弹窗。
- **图库**：`js/gallery.js` 保存 21 张图片的数据并在运行时生成卡片，每张卡片下方标注画师、版权方或“待核实”状态，可点击跳转 Pixiv / X / bilibili 等出处。支持“全部 / 立绘 / 礼服 / 泳装 / 官方插画 / 日常 / Q版”筛选，计数同步为 21 / 5 / 5 / 1 / 1 / 7 / 2；筛选状态使用 `aria-pressed`。
- **分类与单图直达**：图库支持 `gallery.html?category=dress` 按分类打开，也支持 `gallery.html?photo=hina-rose` 直接打开指定大图。首页的 3 个“查看大图”和 8 个精选图集卡片都带有 `?photo=` 参数，不再只是跳到图库页顶部。
- **统一大图弹窗**：`js/lightbox.js` 提供全站唯一的原生 `<dialog>` 大图组件，支持上一张 / 下一张、关闭按钮、点击遮罩、`Esc` 关闭、键盘 `←` / `→`、焦点回归与页面滚动锁定；当筛选结果只有 1 张图片时隐藏左右箭头。图库数据中手写的 `caption` 详细说明会优先显示在大图下方。首页与图库共用同一套弹窗与样式。
- **开场语音与背景音乐**：默认静音，不监听整页点击或键盘，不会自动发出声音。点击右上角音乐图标后：在首页首次开启时先播放开场语音「ブルーアーカイブ。」，结束后循环播放《Midnight Trip》；在其他页面开启时直接播放《Midnight Trip》。在线版（http/https）通过 `js/router.js` 在页内切换页面内容，切换页面时背景音乐不会中断；直接双击 `file://` 打开时会退回多页跳转，并通过 `sessionStorage` 在同一次会话中恢复曲目与进度。再次点击右上角图标可暂停 / 继续。
- **响应式与无障碍**：CSS 的响应式规则统一归档在 980 / 760 / 520 像素断点及 `prefers-reduced-motion` 中；提供跳到主要内容链接、可见的键盘焦点样式、图片替代文本、`aria-*` 状态、语义化标题与 `prefers-reduced-motion` 减少动效。
- **页内导航**：在线版（http/https）由 `js/router.js` 只替换 `<main>` 内容并同步导航高亮、标题与焦点，页头与背景音乐保持连续；`file://` 本地打开时自动使用普通多页跳转。
- **其他**：返回顶部按钮、页头 sensei 纸签、页脚老师徽章、Q版表情展示与出处标注。

## 四、项目结构

```text
.
├─ index.html                  首页
├─ story.html                  故事背景页
├─ gallery.html                日奈图库页
├─ css/
│  └─ style.css                全站样式表（含统一大图弹窗与响应式断点）
├─ js/
│  ├─ lightbox.js              全站通用大图弹窗（原生 dialog）
│  ├─ music-player.js          默认静音的开场语音与背景音乐、跨页状态
│  ├─ hero-carousel.js         首页三套立绘轮播
│  ├─ gallery.js               图库数据、筛选、署名与 ?photo=/?category= 直达
│  └─ router.js                在线版页内切换（不打断背景音乐）
├─ audio/
│  ├─ hina-title.ogg           开场语音「ブルーアーカイブ。」
│  └─ bgm/
│     └─ midnight-trip.mp3     背景音乐《Midnight Trip》
├─ images/                     立绘、插画、Q版表情、老师涂鸦与 favicon（26 个文件）
├─ LICENSE                     MIT 代码许可（仅代码）
├─ NOTICE                      素材版权声明
├─ .github/
│  └─ workflows/pages.yml      GitHub Actions 自动部署
├─ .gitignore
├─ .nojekyll
└─ README.md
```

## 五、测试记录

使用 Microsoft Edge（Chromium 内核）自动化测试，最近一次完整验证通过：

| 测试项 | 结果 |
| --- | --- |
| 桌面与移动端布局 | 1440×900、768×900、390×844、320×720 下 `index / story / gallery` 均无横向溢出 |
| 图库渲染 | 21 张卡片均为 `article > figure` 与图片按钮结构，无非法嵌套；21 张图片加载成功；21 条署名完整，其中 13 条带可点击出处链接；点击出处链接不会误开大图 |
| 图库筛选 | 全部 21 / 立绘 5 / 礼服 5 / 泳装 1 / 官方插画 1 / 日常 7 / Q版 2，计数、`aria-pressed` 与 `?category=` 同步正确 |
| 图库大图 | 打开显示 `01 / 21`，下一张 / 上一张 / 方向键正确，`Esc` 关闭并恢复滚动与焦点；单类仅 1 张时左右箭头隐藏；手写 `caption` 详细说明正常显示 |
| 分类/单图直达 | `?category=dress` 显示 5 张；`?photo=hina-rose` 直接打开“暗夜玫瑰”、显示画师 ayahosiyuki 与 Pixiv 链接，背景保持 21 张“全部”列表；关闭后不被困在子分类，URL 参数清理正常 |
| 首页链接 | 11 个“查看大图 / 精选图集”链接全部带 `?photo=` 参数，指向图库中存在的 11 个图片 ID；首页“三面日奈”第一张与 `?photo=hina-portrait` 图片一致 |
| 首页轮播 | 3 张立绘、3 个圆点、左右箭头存在；4.9 秒内从第 1 张自动切换到下一张；点击立绘弹出全站统一大图弹窗 |
| 页内导航（http/https） | 首页 → 故事 → 图库 → 浏览器后退 → 首页 → 图库单图直达全程未整页刷新（页面标记保持），导航高亮、标题同步更新，背景音乐使用同一个 audio 元素连续播放（≥3 秒）且无中断；返回首页后轮播重新初始化并正常自动切换 |
| 本地 file:// 兼容 | 图库筛选、大图与 `caption`、首页轮播与大图、`?photo=` 直达、`?category=` 直达均正常；音频 `preload="none"`，未点击按钮时不发音频请求、不播放 |
| 音乐（允许自动播放策略） | 未点击按钮时保持静音且无音频请求；点击右上角按钮后开场语音播放（1.54 秒）并切换到《Midnight Trip》，`aria-pressed` 与图标状态正确 |
| 音乐（默认浏览器策略） | 页面加载后静音；点击页面空白处不会触发播放；点击右上角音乐按钮后才开始播放，语音结束后背景音乐正常开始 |
| 资源与脚本错误 | 三个页面均无缺失图片、无 404；所有测试阶段页面脚本错误与控制台报错均为 0 |

## 六、素材来源与署名

本站为非商业学习与展示作品，与 NEXON Games、Yostar、bilibili 等官方及发行方无关。角色、图片与音乐等版权归各自原作者或版权方所有。以下署名来自公开网络检索；无法确认出处的图片已如实标注为“待核实”。

| 图片 | 分类 | 画师 / 版权与出处 |
| --- | --- | --- |
| 风纪委员长，参上 | 立绘 | © NEXON Games / Yostar · 官方立绘（角色设计：DoReMi） |
| 黄昏的侧脸 | 日常 | 作者与出处待核实（网络公开分享） |
| 星夜礼服 | 礼服 | © NEXON Games / Yostar · 官方礼服立绘 |
| 礼物 | 日常 | [画师：meoyo（Pixiv）](https://www.pixiv.net/artworks/116198114) |
| 日奈委员长的暑假 | 官方插画 | [画师：にじはしそら（X：@sola_no_crayon）· 官方 Fankit](https://x.com/sola_no_crayon) |
| 暗夜玫瑰 | 礼服 | [画师：ayahosiyuki（Pixiv）](https://www.pixiv.net/artworks/129005918) |
| 礼服日奈 | 礼服 | [画师：ayahosiyuki（Pixiv）](https://www.pixiv.net/artworks/141857440) |
| 镜头里的赖床时刻 | 日常 | [画师：deyui（X：@xdeyuix）](https://twitter.com/xdeyuix/status/1844875627486200292) |
| 紫电日奈 | 立绘 | 作者与出处待核实（网络公开分享） |
| 海边的委员长 | 泳装 | © NEXON Games / Yostar · 官方泳装立绘 |
| 委员长的办公桌 | 日常 | © NEXON Games / Yostar · 国服半周年官方插画 |
| 休息日的午后 | 日常 | © NEXON Games / Yostar · 回忆大厅官方 CG |
| 礼服双人 | 礼服 | [画师：kobayashi_yoshitaka（Pixiv）](https://www.pixiv.net/artworks/121366487) |
| Q版 · 出发 | Q版 | [画师：にじはしそら（X：@sola_no_crayon）· 官方 Fankit](https://x.com/sola_no_crayon) |
| 星空下的舞步 | 礼服 | [画师：lushi_jin_up（bilibili）](https://t.bilibili.com/893382652498804752) |
| 睡衣日奈 | 日常 | [画师：korkordraws（Pixiv）](https://www.pixiv.net/artworks/129618695) |
| 战术装备 | 立绘 | [画师：nekoya / nekodayo_22（Pixiv）](https://www.pixiv.net/artworks/127962436) |
| 战场上的委员长 | 立绘 | [画师：Dusk Ming（X：@dusk51026470249）](https://twitter.com/dusk51026470249/status/1815659164527624482) |
| 蒙娜丽日奈 | 立绘 | [画师：ayahosiyuki（Pixiv）](https://www.pixiv.net/artworks/138516591) |
| 樱花树下 | 日常 | [画师：ayahosiyuki（Pixiv）](https://www.pixiv.net/artworks/128960636) |
| Q版 · 猫耳小恶魔 | Q版 | 作者与出处待核实（网络公开分享） |

补充说明：

- 开场语音「ブルーアーカイブ。」：公开音频资源（Moegirl Commons）。
- 背景音乐《Midnight Trip》：来源于《蔚蓝档案》官方原声的公开分享版本。
- Q版表情卡片及图库中的介绍文案为本站编写，并非游戏原文。
- 如果您是图片作者或发现署名有误 / 遗漏，欢迎联系更正或删除。

## 七、许可

- 本仓库中的网页代码（HTML、CSS、JavaScript）采用 MIT License，详见 [LICENSE](LICENSE)。
- 图片、音频、角色形象与《蔚蓝档案》相关素材版权归 NEXON Games / Yostar 及各原作者所有，**不包含在 MIT 许可范围内**，仅用于非商业学习与展示，详见 [NOTICE](NOTICE)。
