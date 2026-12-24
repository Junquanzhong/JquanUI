// JquanUI component documentation: video
export default {
  "id": "video",
  "title": "Video",
  "chinese": "视频播放器",
  "category": "内容与媒体",
  "version": "1.1.1",
  "file": "dist/components/video.js",
  "api": "JquanUIComponents.videoApi",
  "summary": "以原生视频控制栏为默认界面，可叠加业务状态、倍速、全屏和画中画入口。文档演示提供本地媒体、状态反馈与倍速切换。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('video');\n// 手动 script：加载组件脚本后 JquanUI.use(JquanUIComponents.video);",
  "declarative": "<section jq-video class=\"overflow-hidden rounded-2xl bg-black\">\n  <video jq-video-media class=\"block aspect-video w-full object-contain\" src=\"./examples/video-bg-lake.webm\" controls preload=\"metadata\" playsinline></video>\n</section>",
  "imperative": "const component = await JquanUI.import('video');\nconst player = component.mount('#demo-video', { autoplay: false, muted: false, loop: false });\nplayer?.setPlaybackRate(1.25);\nplayer?.seek(3.5);\nplayer?.setVolume(0.4);\n// 在用户操作中调用 play 并处理 Promise 拒绝；卸载前 pause，再 destroy。",
  "attrs": [
    [
      "`jq-video`",
      "根节点"
    ],
    [
      "`jq-video-media`",
      "video 媒体节点"
    ],
    [
      "`jq-video-play`",
      "播放/暂停触发器"
    ],
    [
      "`jq-video-progress`",
      "进度条 range"
    ],
    [
      "`jq-video-volume`",
      "音量条 range"
    ],
    [
      "`jq-video-mute / fullscreen / pip`",
      "静音、全屏、画中画控制"
    ],
    [
      "`jq-video-current / jq-video-duration`",
      "当前时间/总时长的文本节点；progress/volume 控件取值 0–100。"
    ]
  ],
  "methods": [
    [
      "`mount(target, options?)`",
      "根需包含原生媒体后代，空根返回 null；重复 mount 返回稳定原句柄。"
    ],
    [
      "`handle.play() / pause() / toggle()`",
      "play 返回原生 Promise，失败由调用方处理；pause 返回 true；toggle 播放时返回 Promise、暂停时 true。"
    ],
    [
      "`handle.seek(seconds)`",
      "秒数钳制到 0–duration（未知时上限 MAX_SAFE_INTEGER），返回 state。"
    ],
    [
      "`handle.setVolume(value) / mute(force?)`",
      "音量钳制 0–1 且解除静音；mute 省略参数为 true。返回 state。"
    ],
    [
      "`handle.setSource(src)`",
      "设置 src 并调用原生 load，返回 state。"
    ],
    [
      "`handle.state()`",
      "返回 { id, paused, muted, currentTime, duration, volume, src }；时间/音量为两位小数字符串，duration 非有限数为 null，src 可为 null。 另有 playbackRate（数字）、nativeControls、ended（布尔值）、error（原生媒体错误码或 null）。"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "解绑组件监听并退休实例，恢复由组件接管的 controls，不会停止播放或清空资源。"
    ],
    [
      "`handle.setPlaybackRate(rate)`",
      "接受 0.25–4 内的有限数字；无效输入抛 RangeError，返回当前 state。"
    ]
  ],
  "notes": [
    "自定义全屏：安装 video 后，在 jq-video 内依次放置 video（可包一层容器）和控制栏，把 jq-video-fullscreen 按钮放在控制栏内。点击后视频等比适配剩余高度，控制栏按内容占高；再次点击或按 Esc 恢复页面布局。需要浏览器支持 Fullscreen API，嵌入页需获准使用全屏。",
    "可在 examples/component-interaction.html 本地试听或试看原生控制栏。",
    "1.0.1 优先复用 DOM 1.3 resolveElement；JquanUI.import 自动加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 无该方法时保留原生回退，晚加载后复用；requires 不变。",
    "target 为 CSS 选择器或元素；未命中/falsy/非元素节点返回 null（destroy 为 false），非法选择器抛 SyntaxError，无 id/root 回退。参数化挂载根节点不要同时添加 jq 自动增强入口，以免提前采用默认配置。卸载时主动 destroy；业务数据/权限由调用方提供。",
    "布尔选项 autoplay、muted、loop 仅显式传入时覆盖原生属性；video 的 playsInline 默认开启。包装根需含原生媒体节点；自定义控件需在挂载前存在。",
    "根冒泡 jquan:video:play/pause/timeupdate/volumechange/ready/ended，detail 为当前 state；loadedmetadata 映射 ready。原生 durationchange 只同步控件，不发自定义事件。",
    "支持原生媒体和控件，不提供解码器、流媒体引擎或业务授权；play 受浏览器自动播放策略限制。destroy 不暂停、不清空 src；业务离开页面时先 pause 再 destroy，旧句柄停用后不要再调用。",
    "全屏/画中画通过 jq-video-fullscreen / jq-video-pip 按钮调用原生接口，取决于浏览器支持和用户手势。与 媒体列表/路由组合时显式更新资源及清理；布局使用原子类。",
    "默认保留已有的 controls；没有自定义控件时自动启用原生栏。通过 data-video-controls=\"native|custom\" 或 mount({ nativeControls }) 选模式。自定义模式需宿主提供并标注控件；不要同时放两套控制栏。",
    "新增冒泡事件 jquan:video:ratechange/waiting/playing/error；自定义播放按钮失败时发送 playerror，detail 含 message。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-video class=\"overflow-hidden rounded-2xl bg-black\">\n  <video jq-video-media class=\"block aspect-video w-full object-contain\" src=\"./examples/video-bg-lake.webm\" controls preload=\"metadata\" playsinline></video>\n</section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const component = await JquanUI.import('video');\nconst player = component.mount('#demo-video', { autoplay: false, muted: false, loop: false });\nplayer?.setPlaybackRate(1.25);\nplayer?.seek(3.5);\nplayer?.setVolume(0.4);\n// 在用户操作中调用 play 并处理 Promise 拒绝；卸载前 pause，再 destroy。",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<section id=\"output-root\" class=\"grid gap-2\">\n  <video src=\"/media/demo.mp4\" controls></video>\n  <button type=\"button\" id=\"play-output\">播放</button>\n  <p id=\"output-status\" role=\"status\"></p>\n</section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('video');\n  const handle = component.mount('#output-root', { autoplay: false });\n  const button = document.getElementById('play-output');\n  const play = () => { handle?.play().catch(error => { document.getElementById('output-status').textContent = error.message; }); };\n  button.addEventListener('click', play);\n  window.addEventListener('pagehide', () => {\n    button.removeEventListener('click', play);\n    handle?.pause();\n    handle?.destroy();\n  }, { once: true });\n</script>",
      "preview": false
    }
  ]
};
