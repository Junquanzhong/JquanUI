// JquanUI component documentation: videoBg
export default {
  "id": "videoBg",
  "title": "VideoBg",
  "chinese": "视频背景",
  "category": "内容与媒体",
  "kind": "ui",
  "version": "1.0.0",
  "file": "dist/components/videoBg.js",
  "api": "JquanUIComponents.videoBgApi",
  "summary": "为首屏或横幅铺设静音视频。进入视口后才加载，播放受限时使用海报，海报缺失时露出容器背景。",
  "install": "const api = await JquanUI.import('videoBg');",
  "declarative": "<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<section class=\"relative h-80 overflow-hidden bg-slate-800\">\n  <div jq-video-bg data-video-bg-src=\"./examples/video-bg-lake.webm\"\n       data-video-bg-poster=\"./examples/video-bg-lake.webp\"\n       data-video-bg-overlay=\"rgb(3 20 36 / .35)\"></div>\n  <h2 class=\"relative z-10 p-8 text-3xl text-white\">暮色入湖</h2>\n</section>\n<script type=\"module\">\n  await JquanUI.import('videoBg');\n</script>",
  "imperative": "// 页面中放置独立的 <div id=\"lake\" class=\"relative h-80 overflow-hidden bg-slate-800\"></div>\nconst api = await JquanUI.import('videoBg', {install:false});\nconst view = api.mount('#lake', {\n  src: './examples/video-bg-lake.webm',\n  poster: './examples/video-bg-lake.webp',\n  autoplay: false\n});\nview?.play();\naddEventListener('pagehide', e => { if (!e.persisted) view?.destroy(); });",
  "attrs": [
    [
      "`jq-video-bg`",
      "声明式背景层。父容器需定位、设置高度和 overflow-hidden。前景内容另设 relative z-10。"
    ],
    [
      "`src / data-video-bg-src`",
      "必填，浏览器原生可播放的 URL。"
    ],
    [
      "`poster / data-video-bg-poster`",
      "可选，静态海报 URL。"
    ],
    [
      "`overlay / data-video-bg-overlay`",
      "可选，可信 CSS 颜色或渐变。"
    ],
    [
      "`mobile / data-video-bg-mobile`",
      "默认 poster。宽度小于 Core 的 md 断点（默认 768px）时不加载视频，传 play 仅放开宽度限制。"
    ],
    [
      "`autoplay、loop / data-video-bg-autoplay、data-video-bg-loop`",
      "默认均为 true，属性写 false 可分别关闭自动播放和循环。"
    ],
    [
      "`timeout / data-video-bg-timeout`",
      "启动或等待缓冲的超时毫秒数，默认 8000，最低 1000。"
    ]
  ],
  "methods": [
    [
      "`mount(target, options?) / get(target)`",
      "传选择器或元素。重复挂载返回原句柄，找不到节点或缺少视频地址时挂载返回 null。get 仅查询。显式参数优先于属性。"
    ],
    [
      "`play() / pause()`",
      "更新播放意愿，返回是否接受。play 可在加载失败后重试，受系统及网络策略约束。手动暂停后滚动或切换标签页仍保持暂停。"
    ],
    [
      "`state() / element()`",
      "返回状态快照或挂载节点。status 为 idle、loading、playing、paused、ended 或 fallback。mode 为 video、poster 或 background。reason 给出暂停或回退原因。requested 和 visible 分别表示播放意愿和视口可见性。销毁后均返回 null。"
    ],
    [
      "`api.destroy(target) / handle.destroy()`",
      "停止播放、释放源、移除监听和自建图层，保留宿主内容。成功返回 true，重复销毁返回 false。"
    ]
  ],
  "events": [
    [
      "`jquan:video-bg:loading / playing / paused / ended / fallback`",
      "在宿主上冒泡，detail 为状态快照。fallback 原因包括 mobile、reduced-motion、offline、network、blocked、timeout、decode 和 error。"
    ]
  ],
  "notes": [
    "效果预览使用仓库中的湖景视频与 poster，提供播放/暂停及状态查看。组件会按 reduced-motion、网络、视口与移动断点控制背景媒体；页面隐藏或销毁时清理监听与媒体资源。",
    "示例见 examples/video-bg.html。为持续动画提供可访问的暂停按钮。背景层不接收指针事件，重要信息同时提供文字。",
    "无必需插件，按需加载。减弱动效、离线、省流量和 2G 使用静态背景。浏览器未提供网络信息时只使用可用信号。原生视频仅静音播放，无 HLS 适配、弹层或画布回调。",
    "命令式挂载需自行定位容器。更换源时先 destroy 再 mount。声明式移除节点时由 Core 负责清理。"
  ],
  "examples": [
    {
      "id": "declarative",
      "title": "静音背景与封面",
      "language": "html",
      "preview": false,
      "code": "<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<section class=\"relative h-80 overflow-hidden bg-slate-800\">\n  <div jq-video-bg data-video-bg-src=\"./examples/video-bg-lake.webm\"\n       data-video-bg-poster=\"./examples/video-bg-lake.webp\"\n       data-video-bg-overlay=\"rgb(3 20 36 / .35)\"></div>\n  <h2 class=\"relative z-10 p-8 text-3xl text-white\">暮色入湖</h2>\n</section>\n<script type=\"module\">\n  await JquanUI.import('videoBg');\n</script>"
    },
    {
      "id": "imperative",
      "title": "手动播放和卸载",
      "language": "javascript",
      "preview": false,
      "code": "// 页面中放置独立的 <div id=\"lake\" class=\"relative h-80 overflow-hidden bg-slate-800\"></div>\nconst api = await JquanUI.import('videoBg', {install:false});\nconst view = api.mount('#lake', {\n  src: './examples/video-bg-lake.webm',\n  poster: './examples/video-bg-lake.webp',\n  autoplay: false\n});\nview?.play();\naddEventListener('pagehide', e => { if (!e.persisted) view?.destroy(); });"
    }
  ]
};
