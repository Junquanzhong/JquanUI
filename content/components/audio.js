// JquanUI component documentation: audio
export default {
  "id": "audio",
  "title": "Audio",
  "chinese": "音频播放器",
  "category": "内容与媒体",
  "version": "1.1.0",
  "file": "dist/components/audio.js",
  "api": "JquanUIComponents.audioApi",
  "summary": "以原生音频控制栏为默认界面，提供倍速、播放控制及业务状态接口。文档演示提供本地音频、状态反馈与倍速切换。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('audio');\n// 手动 script：加载组件脚本后 JquanUI.use(JquanUIComponents.audio);",
  "declarative": "<section jq-audio class=\"w-full max-w-lg\">\n  <audio jq-audio-media class=\"block w-full\" src=\"/media/demo.wav\" controls preload=\"metadata\"></audio>\n</section>",
  "imperative": "const component = await JquanUI.import('audio');\nconst player = component.mount('#demo-audio', { autoplay: false, muted: false, loop: false });\nplayer?.setPlaybackRate(1.25);\nplayer?.seek(3.5);\nplayer?.setVolume(0.4);\n// 在用户操作中调用 play 并处理 Promise 拒绝；卸载前 pause，再 destroy。",
  "attrs": [
    [
      "`jq-audio`",
      "根节点"
    ],
    [
      "`jq-audio-media`",
      "audio 媒体节点"
    ],
    [
      "`jq-audio-play`",
      "播放/暂停触发器"
    ],
    [
      "`jq-audio-progress`",
      "进度条 range"
    ],
    [
      "`jq-audio-volume`",
      "音量条 range"
    ],
    [
      "`jq-audio-mute`",
      "静音按钮"
    ],
    [
      "`jq-audio-current / jq-audio-duration`",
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
    "可在 examples/component-interaction.html 本地试听或试看原生控制栏。",
    "1.0.1 优先复用 DOM 1.3 resolveElement；JquanUI.import 自动加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 无该方法时保留原生回退，晚加载后复用；requires 不变。",
    "target 为 CSS 选择器或元素；未命中/falsy/非元素节点返回 null（destroy 为 false），非法选择器抛 SyntaxError，无 id/root 回退。参数化挂载根节点不要同时添加 jq 自动增强入口，以免提前采用默认配置。卸载时主动 destroy；业务数据/权限由调用方提供。",
    "布尔选项 autoplay、muted、loop 仅显式传入时覆盖原生属性；video 的 playsInline 默认开启。包装根需含原生媒体节点；自定义控件需在挂载前存在。",
    "根冒泡 jquan:audio:play/pause/timeupdate/volumechange/ready/ended/durationchange，detail 为当前 state；loadedmetadata 映射 ready。",
    "支持原生媒体和控件，不提供解码器、流媒体引擎或业务授权；play 受浏览器自动播放策略限制。destroy 不暂停、不清空 src；业务离开页面时先 pause 再 destroy，旧句柄停用后不要再调用。",
    "与 媒体列表/列表/Data 组合时由调用方选择资源、独立管理每个播放器；布局使用原子类。",
    "默认保留已有的 controls；没有自定义控件时自动启用原生栏。通过 data-audio-controls=\"native|custom\" 或 mount({ nativeControls }) 选模式。自定义模式需宿主提供并标注控件；不要同时放两套控制栏。",
    "新增冒泡事件 jquan:audio:ratechange/waiting/playing/error；自定义播放按钮失败时发送 playerror，detail 含 message。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-audio class=\"w-full max-w-lg\">\n  <audio jq-audio-media class=\"block w-full\" src=\"/media/demo.wav\" controls preload=\"metadata\"></audio>\n</section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const component = await JquanUI.import('audio');\nconst player = component.mount('#demo-audio', { autoplay: false, muted: false, loop: false });\nplayer?.setPlaybackRate(1.25);\nplayer?.seek(3.5);\nplayer?.setVolume(0.4);\n// 在用户操作中调用 play 并处理 Promise 拒绝；卸载前 pause，再 destroy。",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<section id=\"output-root\" class=\"grid gap-2\">\n  <audio src=\"/media/demo.wav\" controls></audio>\n  <button type=\"button\" id=\"play-output\">播放</button>\n  <p id=\"output-status\" role=\"status\"></p>\n</section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('audio');\n  const handle = component.mount('#output-root', { autoplay: false });\n  const button = document.getElementById('play-output');\n  const play = () => { handle?.play().catch(error => { document.getElementById('output-status').textContent = error.message; }); };\n  button.addEventListener('click', play);\n  window.addEventListener('pagehide', () => {\n    button.removeEventListener('click', play);\n    handle?.pause();\n    handle?.destroy();\n  }, { once: true });\n</script>",
      "preview": false
    }
  ]
};
