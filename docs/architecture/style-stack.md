# 文档样式与 CSS Extras

[样式登记](../../config/docs-style-stack.json) 统一管理 index.html、components.html、admin-blocks.html 和 ex.html。四个入口依次加载 assets/phosphor/regular/style.css、css/app.css 和当前 Core。共享 CSS 只处理滚动条、代码块和导航过渡。

只有 [CSS Extras](../../ex.html) 默认按需加载额外样式。业务页面需要文字特效或加载环时，可以显式引入，也可以在 Core 前通过配置让 Core 注入同源 EX。

```html
<style>@import url("css/JquanUIex@3.0.css") layer(extras);</style>
<span class="text-chromatic">Spectrum</span>
```

```html
<script>window.JQUAN_CONFIG = { ex: true };</script>
<script src="./dist/core/JquanUI@Core.js"></script>
```

`ex: true` 会按 Core 的发行路径推导 `css/JquanUIex@3.0.css`；也可以写成
`ex: { source: 'jsdelivr' }`、`ex: { source: 'unpkg' }` 或 `ex: { href: './css/JquanUIex@3.0.css', media: 'screen' }`。
EX 仍然是独立样式表，不会进入 Core 的原子提取结果。需要动态启用时调用 `JquanUI.loadEx()`。

保持字体相对路径，保留旧文件中已有的全局规则。普通未分层规则可覆盖普通分层规则，带 !important 的声明需要单独核对。使用 Tooltip 时由组件接管 data-tips。仅使用原子类或 JS 组件的页面无需引入 EX。

运行 npm run check:styles 检查四个入口、测试异常导入、验证代码块透明背景和桌面端及移动端样式。examples/dom-resolver.html 和 examples/file-preview.html 作为独立示例，检查它们没有加载文档样式。需要截图时将 JQUAN_STYLE_SHOTS 指向输出目录。

## EX 分组与迁移

[主题预览](../../ex.html#theme) 提供 22 个标准主题和 18 个中式主题。给容器添加一个主题类，例如 `theme-red`。主色来自 `red-500`，次要色与强调色分别取 `indigo-500` 和 `amber-500`。切换时替换容器上的主题类，子元素继承三个 RGB 变量 `--primary`、`--secondary`、`--accent`。主题示例使用 `solid-primary`、`solid-secondary`、`solid-accent` 同时设置前景与背景。主题页可预览和复制 12 个语义类。主色使用 `bg-primary`、`text-primary`、`border-primary`、`solid-primary`，后缀也可选 `secondary` 或 `accent`。边框宽度使用 Core 的 `border-2`。若修改色值，请复核对应的 `--on-*` 前景色。

```html
<section class="theme-red">
  <button class="solid-primary">保存</button>
  <span class="solid-secondary">草稿</span>
  <span class="solid-accent">新建</span>
</section>
```

中式色阶已从当前 Core 和 Full 迁入 EX。原有页面使用这些类时需要保留 EX 样式表。每组包括 50、100 到 900 共十档。背景页的 500 档提供短别名，例如 `placergold` 和 `bg-placergold` 都等价于 `bg-placergold-500`。需要同时设置文字颜色时使用 `solid-placergold-500`。直接使用完整静态类名。Core 的提取器不会自动生成这些扩展类，也不会自动处理扩展类的变体或斜杠透明度。

| 用途 | 示例 |
|---|---|
| 背景 | `bg-placergold-500` |
| 文本 | `text-jadegreen-700` |
| 实心块 | `solid-skyazure-500` |
| 边框 | `border-2 border-coralorange-400` |
| 环 | `ring-2 ring-royalblue-500` |

边框和环的宽度由 Core 设置，EX 对边框色和环色变量使用重要声明以覆盖基础重置。避免在同一元素叠加其他边框或环颜色类。

### 效果与字体

[字体](../../ex.html#fonts) 独立列出 20 个字体类。旧版 `text-monoton`、`text-iceland`、`text-pacifico`、`text-pressstart`、`text-audiowide`、`text-vampiroone`、`text-fredokaone`、`text-dawning`、`text-sniglet` 继续使用原类名。它们使用拉丁字形，中文会回退到系统字体。后三款使用 Fontsource 5.3.1 的 Latin 400 WOFF2，许可随字体保存在对应子目录。部署时保留与 css 同级的 fonts 目录。项目未附带阿里妈妈数黑体，`font-ali-bold` 优先使用本机字体，随后回退到 MiSans VF 和系统无衬线体。4.75 将 MiSans、Mona Sans 迁到 fonts/ex-vf/faces.css，保留 EX 类名，按 unicode-range 分片；构建与路径迁移见[4.75 CSS](../4.75-css.md)。[文字特效](../../ex.html#type) 仅展示文字效果。

[经典渐变 V1.3](../../ex.html#classic) 提供 11 组配色和对应的发光效果。保留基础类 `bg-gradient`，在同一元素上追加 `glowing` 启用光晕。请给外侧阴影留出空间。Core 的方向渐变仍在 CSS 文档。[按钮](../../ex.html#buttons) 同样需要基础类 `btn`，可叠加颜色、描边和尺寸。

```html
<div class="bg-gradient bg-seasalt glowing h-24 rounded-xl"></div>
<button type="button" class="btn btn-indigo btn-outline btn-sm">保存</button>
<div class="theme-indigo relative isolate h-40 overflow-hidden">
  <div class="deco-morninglight absolute inset-0 z-0 overflow-hidden rounded-[inherit] pointer-events-none w-full h-full"></div>
</div>
<div class="loader-whirlwind" role="status" aria-label="正在加载"></div>
```

[动态背景](../../ex.html#motion) 和[装饰器](../../ex.html#deco) 可展开复制完整结构。`bg-vortexfade` 需要有高度的容器，内含 shadows、drive 两组列表，每组十个 li。`bg-clouds` 由黄、青、品红三层 SVG 径向渐变移动、旋转叠加。复制多个实例时请同步修改渐变 id 和 `url(#…)` 引用，保证每个 id 唯一。`bg-abstract-spin bg-primary` 使用四条 SVG 路径，分别绕左上、右下两个中心旋转。复制时请保留 SVG 和父容器的高度。上述两种背景、涡流和旋风加载器遵循减少动态效果偏好。云渐变使用远程图片并提供 CSS 回退。

### 代码和 Tips

[代码块](../../ex.html#code) 与 Tips 各有独立示例，行内代码用 `<span class="code">JquanUI.import()</span>`。其他样式索引仅在出现未归类的独立类时显示，省略兼容旧组件的内部类、状态和动画子元素。代码块使用 `data-ex-code` 指定亮色配色。EX 的 main 容器使用 `theme-indigo`。替换为 `theme-red` 等主题类可以局部换色，无需给 `:root` 写颜色。容器右上角的光晕读取 `--primary-hue-500`，未配置时采用 `99 102 241`。原始 HTML 可放入 `script[type="text/plain"]`，由 `data-code-source` 指定来源，尖括号可直接书写。含脚本结束标签的动态源码请用 `textContent` 写入。组件挂载后会替换 pre 的 class，保留该属性。静态页面仍可使用 `pre.ex-code.code-block`。文档按需引入 codeBlock，负责行号、复制与语法高亮。外部高亮资源不可用时显示纯文本。切换内容前调用 `handle?.destroy()`，再移除旧节点。

```html
<script type="text/plain" id="sample-source"><button>保存</button></script>
<pre data-ex-code data-language="html" data-code-source="#sample-source"></pre>
<script type="module">
  const api = await JquanUI.import('codeBlock', { install: false });
  const handle = await api.mount(document.querySelector('pre[data-ex-code]'));
</script>
```

[Tips](../../ex.html#tips) 通过悬停或聚焦显示，位置可选 top、bottom、left、right。纯 CSS 提示无需销毁。Tooltip 挂载后由组件接管。

```html
<button type="button" data-tips="保存当前草稿" data-tips-pos="bottom">保存</button>
```

### 静态 UI 迁移

[UI 展示页](../../admin-blocks.html) 的「基础样式」提供可直接复制的 HTML 和 Core 原子类。旧页面依赖以下 EX 选择器时，请替换对应结构。分页链接需按业务路由赋值，只读星级仅显示分数。无需加载 EX、注册组件或销毁实例。

| 原 EX 样式 | UI 示例 |
|---|---|
| `.breadcrumb` 及其变体 | [面包屑](../../admin-blocks.html#breadcrumb) |
| `.pages`、`.pages-1` | [数字分页和紧凑分页](../../admin-blocks.html#pages) |
| `.tags` | [标签组](../../admin-blocks.html#tags) |
| 全局表格样式和 `.striped` | [条纹表格](../../admin-blocks.html#stripedTable) |
| `.rater-stars` 等旧样式 | [只读星级](../../admin-blocks.html#starRating) |
| `.card`、`.card-front`、`.card-back`、`.hover-3d-flip` | [基础卡片和双面翻转](../../admin-blocks.html#card) |
| `.imghover` | [图片条纹遮罩](../../admin-blocks.html#imghover) |

卡片和遮罩示例使用本地图片 `examples/video-bg-lake.webp`，复制时按需替换图片及链接。悬停或用 Tab 聚焦可预览，系统开启减少动态效果时直接切换状态。原 `.card-decoration` 的定位和裁切改用上文的装饰器原子类。

EX 已移除旧选项卡、轮播图和图片滚动样式。需要交互时使用组件文档中的对应组件。旧 `mt--0.5` 改用 `-mt-0.5`。状态用 Core 变体，例如 `hover:text-green-500` 和 `group-hover:opacity-100`。对 EX 专属颜色或复合渐变可使用叠层加透明度变化，Core 不会自动为这些类生成悬停规则。
