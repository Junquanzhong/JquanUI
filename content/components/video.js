// JquanUI component documentation: video
export default {
  "id": "video",
  "title": "Video",
  "chinese": "视频播放器",
  "category": "内容与媒体",
  "version": "1.0.1",
  "file": "dist/components/video.js",
  "api": "JquanUIComponents.videoApi",
  "summary": "基于原生 video 的轻量播放器，支持播放/暂停、静音、进度、音量、全屏和画中画。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('video');\n// 手动 script：加载组件脚本后 JquanUI.use(JquanUIComponents.video);",
  "declarative": "<section jq-video class=\"grid gap-2\">\n  <video jq-video-media src=\"/media/demo.mp4\" controls></video>\n  <button type=\"button\" jq-video-play>Play</button>\n  <input jq-video-progress aria-label=\"播放进度\" type=\"range\" min=\"0\" max=\"100\" value=\"0\">\n  <button type=\"button\" jq-video-mute>Mute</button>\n</section>",
  "imperative": "const component = await JquanUI.import('video');\nconst player = component.mount('#demo-video', { autoplay: false, muted: false, loop: false });\nplayer?.seek(3.5);\nplayer?.setVolume(0.4);\n// 在用户操作中调用 play 并处理 Promise 拒绝；卸载前 pause，再 destroy。",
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
      "返回 { id, paused, muted, currentTime, duration, volume, src }；时间/音量为两位小数字符串，duration 非有限数为 null，src 可为 null。"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "移除根 click、媒体事件及进度/音量 input 监听，清理实例 id。成功 true，API 无实例 false；保留 DOM、状态属性、src 与媒体属性，不暂停媒体。"
    ]
  ],
  "notes": [
    "1.0.1 优先复用 DOM 1.3 resolveElement；JquanUI.import 自动加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 无该方法时保留原生回退，晚加载后复用；requires 不变。",
    "target 为 CSS 选择器或元素；未命中/falsy/非元素节点返回 null（destroy 为 false），非法选择器抛 SyntaxError，无 id/root 回退。参数化挂载根节点不要同时添加 jq 自动增强入口，以免提前采用默认配置。卸载时主动 destroy；业务数据/权限由调用方提供。",
    "options：autoplay/muted/loop 默认 false、playsInline 默认 true，挂载时写入原生媒体属性；根本身是媒体节点不匹配，需包装根及媒体后代。控件必须在 mount 前存在，替换控件请销毁后重挂。",
    "根冒泡 jquan:video:play/pause/timeupdate/volumechange/ready/ended，detail 为当前 state；loadedmetadata 映射 ready。原生 durationchange 只同步控件，不发自定义事件。",
    "支持原生媒体和控件，不提供解码器、流媒体引擎或业务授权；play 受浏览器自动播放策略限制。destroy 不暂停、不清空 src，不恢复旧属性；业务离开页面时先 pause 再 destroy，旧句柄停用后不要再调用。",
    "全屏/画中画通过 jq-video-fullscreen / jq-video-pip 按钮调用原生接口，取决于浏览器支持和用户手势。与 mediaPicker/路由组合时显式更新资源及清理；布局使用原子类。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-video class=\"grid gap-2\">\n  <video jq-video-media src=\"/media/demo.mp4\" controls></video>\n  <button type=\"button\" jq-video-play>Play</button>\n  <input jq-video-progress aria-label=\"播放进度\" type=\"range\" min=\"0\" max=\"100\" value=\"0\">\n  <button type=\"button\" jq-video-mute>Mute</button>\n</section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const component = await JquanUI.import('video');\nconst player = component.mount('#demo-video', { autoplay: false, muted: false, loop: false });\nplayer?.seek(3.5);\nplayer?.setVolume(0.4);\n// 在用户操作中调用 play 并处理 Promise 拒绝；卸载前 pause，再 destroy。",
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
