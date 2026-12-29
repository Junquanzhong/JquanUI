# 反模式

每条给"错/对"两段可复制代码和一个规则号。`jquan-lint` 命中规则号即报 error，验收按号打回。

## 1. 页面级样式代替原子类 · JQ-001

自己的 `<style>` 和 `style=""` 一旦开始，后面所有页面都会各写一套。

```html
<!-- 错 -->
<style>.card { padding: 13px; border-radius: 7px; }</style>
<div class="card">…</div>
<div style="padding:13px">…</div>

<!-- 对 -->
<div class="p-3 rounded-lg border border-border bg-surface">…</div>
```

13px 进 `p-3`（12px），7px 进 `rounded-lg`（8px）。差 1px 不算理由，光学修正要写注释并接受 lint 的任意值占比统计。

## 2. 自定义 CSS 与原子类抢同一属性 · JQ-002

```css
/* 错：组件里已有 p-4，这里又来一条 */
.panel { padding: 24px; }
```

```html
<!-- 对：只在 HTML 侧决定，且只留一套来源 -->
<div class="p-6">…</div>
```

同一个盒子的 `padding` 只能有一个来源。要改就改类，不要叠加覆盖。

## 3. `div` 冒充按钮 · JQ-003

```html
<!-- 错 -->
<div class="rounded-md px-4 py-2 hover:bg-slate-100" onclick="save()">保存</div>

<!-- 对 -->
<button type="button" class="rounded-md px-4 py-2 hover:bg-surface-muted" data-action="save">保存</button>
```

`div` 不可聚焦、不响应 Enter/Space、读屏不播报。事件用 `data-action` 加事件委托，不要写 `onclick` 内联。

## 4. 绝对定位硬凑布局 · JQ-004

```html
<!-- 错 -->
<div class="relative h-24"><div class="absolute left-0 w-1/3">左</div><div class="absolute left-1/3 w-2/3">右</div></div>

<!-- 对 -->
<div class="grid grid-cols-3 gap-4"><div class="col-span-1">左</div><div class="col-span-2">右</div></div>
```

绝对定位只用于装饰层、角标、浮层锚点。常规分栏用 `grid` / `flex`。

## 5. 自造第三套圆角或字号 · JQ-005

```html
<!-- 错：同页出现 6px / 7px / 10px 三种圆角，13 / 15 / 17px 三种字号 -->
<div class="rounded-[6px] text-[13px]">A</div>
<div class="rounded-[7px] text-[15px]">B</div>
<div class="rounded-[10px] text-[17px]">C</div>

<!-- 对：一个区块只用一档 -->
<div class="rounded-lg text-sm">A</div>
<div class="rounded-lg text-sm">B</div>
```

档位见 [ATOMS.md](./ATOMS.md) 的语义近似规则。同一页的字号档不超过三档，圆角不超过两档。

## 6. 一页两套主色 · JQ-006

```html
<!-- 错 -->
<a class="bg-[#6366f1]">购买</a>
<a class="bg-[#4f46e5]">咨询</a>

<!-- 对 -->
<a class="bg-accent">购买</a>
<a class="border border-accent text-accent">咨询</a>
```

品牌色进 `theme.extend.colors` 一次，页面只用语义角色。`bg-accent` 和描边版是同色系，不会出现两种紫。

## 7. 图标尺寸无规则 · JQ-007

```html
<!-- 错：同一条工具栏里 16 / 18 / 20 混排 -->
<button class="p-2"><i class="ph ph-pencil text-[18px]"></i></button>
<button class="p-2"><i class="ph ph-trash text-[16px]"></i></button>

<!-- 对：行内 16、按钮 20、导航 24 -->
<button class="p-2"><i class="ph ph-pencil text-xl"></i></button>
<button class="p-2"><i class="ph ph-trash text-xl"></i></button>
```

图标与文字基线对齐时用 `-mt-px` 一类光学修正，并在注释里写原因。

## 8. `!important` 修样式 · JQ-008

```html
<!-- 错 -->
<div class="!p-0 bg-white">…</div>

<!-- 对：换结构，或换一个不冲突的层级 -->
<div class="p-0">…</div>
```

`!important` 会把后续所有覆盖变成军备竞赛。只允许出现在第三方库无法从外部覆盖的极端情况，且必须注释来源。

## 9. 卡片三层嵌套 · JQ-009

```html
<!-- 错 -->
<div class="rounded-xl border p-4"><div class="rounded-lg border p-3"><div class="rounded-md border p-2">内容</div></div></div>

<!-- 对：最多两层，第三层用分隔线 -->
<div class="rounded-xl border p-4">
  <div class="border-b border-border pb-3">标题</div>
  <div class="pt-3">内容</div>
</div>
```

## 10. 组件里写死文案 · JQ-010

```js
// 错
toast.show({ content: '保存成功' });
```

```js
// 对
toast.show({ content: i18n.t('common.saved') });
```

业务文案走 `data-i18n` 或 `i18n.t()`，组件只负责呈现。

## 11. 图片缺尺寸与替代文本 · JQ-011

```html
<!-- 错：布局抖动 + 读屏空白 -->
<img src="/hero.jpg" class="w-full">

<!-- 对 -->
<img src="/hero.jpg" width="1600" height="900" alt="车间装配线" class="w-full" fetchpriority="high">
```

装饰图用 `alt=""`，不要省 `alt`。首屏图加 `fetchpriority="high"`，其余 `loading="lazy"`。

## 12. JS 拼 class 字符串 · JQ-012

```js
// 错：拼出来的类名无法被静态提取，上线后样式丢失
el.className = 'rounded-md p-' + size;
```

```html
<!-- 对：类名静态写全，状态交给 data-* 变体 -->
<div data-size="lg" class="rounded-md p-2 data-[size=lg]:p-4">…</div>
```

必须动态时，把完整类名进 `safelist`，或调用 `JquanUI.addSafelist()`。

## 13. 数据区只有成功态 · JQ-013

```html
<!-- 错：加载时一片空白，失败时也一片空白 -->
<div id="list"></div>
```

```html
<!-- 对：三态并存，靠 hidden 切换 -->
<div id="list" class="space-y-2">
  <div data-state="loading" class="space-y-2">
    <div class="h-10 animate-pulse rounded-md bg-surface-muted"></div>
    <div class="h-10 animate-pulse rounded-md bg-surface-muted"></div>
  </div>
  <div data-state="empty" class="hidden rounded-lg border border-dashed border-border p-8 text-center">
    <p class="text-sm text-text-muted">还没有内容</p>
    <a href="/new" class="mt-3 inline-block rounded-md bg-accent px-4 py-2 text-sm text-white">新建</a>
  </div>
  <div data-state="error" class="hidden rounded-lg border border-red-600/40 p-4 text-sm text-red-600">
    加载失败 <button type="button" class="ml-2 underline">重试</button>
  </div>
</div>
```

空态必须给主操作，错误态必须给重试。只给"暂无数据"四个字等于没做。
