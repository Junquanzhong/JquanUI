// JquanUI component documentation: infiniteScroll
export default {
  "id": "infiniteScroll",
  "title": "InfiniteScroll",
  "chinese": "无缝滚动",
  "category": "内容与媒体",
  "version": "1.0.1",
  "file": "dist/components/infiniteScroll.js",
  "api": "JquanUIComponents.infiniteScrollApi",
  "summary": "用于 logo wall、公告流、品牌列表等循环滚动场景。",
  "install": "JquanUI.use(JquanUIComponents.infiniteScroll);",
  "declarative": "<section jq-infinite-scroll id=\"demo-marquee\">\n  <ul jq-infinite-scroll-content><li>Vue</li><li>React</li><li>Svelte</li></ul>\n</section>",
  "imperative": "const scroller = JquanUIComponents.infiniteScrollApi.mount('#demo-marquee', {\n  speed: 1.2\n});\n\nscroller.pause();\nscroller.setSpeed(2);",
  "attrs": [
    [
      "`jq-infinite-scroll`",
      "根节点"
    ],
    [
      "`jq-infinite-scroll-item`",
      "滚动项"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载实例"
    ],
    [
      "`play / pause`",
      "播放控制"
    ],
    [
      "`setSpeed(target, speed)`",
      "动态修改速度"
    ],
    [
      "`getState(target)`",
      "读取方向、速度、播放状态"
    ]
  ],
  "notes": [
    "自动滚动按经过的时间计算位移。speed 维持原来的标尺（约为 60Hz 下每帧的像素数，范围 0.2–12）。减弱动效时停止自动滚动，仍可手动拖动；关闭减弱动效后，仅在没有手动暂停等阻挡时恢复。pause() 不会因移出鼠标、拖动结束或页面重新可见而被解除。路由卸载时调用 destroy()。",
    "比 carousel 更适合连续滚动展示。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-infinite-scroll id=\"demo-marquee\">\n  <ul jq-infinite-scroll-content><li>Vue</li><li>React</li><li>Svelte</li></ul>\n</section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const scroller = JquanUIComponents.infiniteScrollApi.mount('#demo-marquee', {\n  speed: 1.2\n});\n\nscroller.pause();\nscroller.setSpeed(2);",
      "preview": false
    }
  ]
};
