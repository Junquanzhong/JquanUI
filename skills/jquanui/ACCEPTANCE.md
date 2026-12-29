# 交付自检

生成完成不等于交付完成。按下面顺序过，任何一项没过就回去改，不要用"看起来没问题"顶上。

## 一、结构

- [ ] 有 `header` / `nav` / `main` / `footer`，`main` 只有一个。
- [ ] 一页一个 `h1`，`h2` / `h3` 不跳级。
- [ ] 列表用 `ul` / `ol`，表格用 `table` 加 `caption`（可 `sr-only`）。
- [ ] 所有交互元素可聚焦：`button` 带 `type`，`a` 有 `href`。
- [ ] 表单控件有 `label`（`for` 或包裹），错误用 `aria-describedby` 关联。
- [ ] 有跳到主内容的链接（`sr-only focus:not-sr-only`）。

## 二、样式

- [ ] 没有 `<style>`，没有 `style=""`（CSS 变量注入除外）。
- [ ] 没有 `!important`。
- [ ] 同一区块字号、圆角、阴影各只有一档。
- [ ] 任意值占比 ≤10%，每处都有注释说明原因。
- [ ] 颜色只用语义角色，页面里搜不到品牌色十六进制。
- [ ] `img` 都有 `width` / `height` / `alt`，首屏图有 `fetchpriority="high"`。

## 三、状态

- [ ] 每个数据区有 `loading`（骨架，行高与真实行一致）、`empty`（一句解释 + 主操作）、`error`（原因 + 重试）。
- [ ] 提交类操作有 `disabled` / `busy` 态，且重复点击不会发两次请求。
- [ ] 空输入、超长文本、缺图三种情况都不塌布局。

## 四、键盘与可读性

- [ ] Tab 顺序符合视觉顺序，焦点环可见（2px + 2px offset）。
- [ ] Esc 只关最上层浮层，关闭后焦点回到触发元素。
- [ ] 对比度 ≥4.5:1（大字号 3:1），暗色模式单独测。
- [ ] 390 / 768 / 1440 三档无横向滚动、无遮挡、无孤字换行。

## 五、动效

- [ ] 只动 `transform` / `opacity` / `filter` / `color` 类属性，没有动 `width` / `height` / `top` / `left`。
- [ ] 退场期间节点仍在 DOM 里，靠 `phase === 'closing'` 判断结束，不用 `setTimeout`。
- [ ] `prefers-reduced-motion: reduce` 下无位移；`data-motion="none"` 下完全静止。
- [ ] 快速连点、连开连关，终态与单次操作一致。

## 六、内容与抓取

- [ ] 正文在初始 HTML 里，关掉 JS 仍可读。
- [ ] `title` / `description` / `canonical` 各一份；路由切换后是新值。
- [ ] 结构化数据与可见内容一致，`JSON.parse` 不报错。
- [ ] 答案段在内容块开头 40–60 字内。

## 可跑命令

```bash
npx jquan-lint .                    # 4.76 起随包提供；error 必须为 0
npx jquan-extract --doctor .        # 类名解析体检，查未知类与失败规则
npx jquan-migrate --source ./src --dark-audit --format markdown --output ./reports/dark-audit.md
npm run check:motion                # 仓库内：动效属性与时长采样
npm run check:seo                   # 仓库内：JSON-LD 与 llms.txt 确定性
```

看控制台：`JquanUI.debug()` 查未解析类、失败规则、插件状态；`JquanUI.getMetrics()` 看解析总数与预算告警，它不触发额外扫描。

## 静态检查通过 ≠ 页面正确

下面四种情况 lint 全绿但页面是坏的，必须人眼或运行时验证：

1. **组件缺依赖静默不挂载**：`select` 这类声明 `requires` 的组件，缺 `overlayManager` 时 `use()` 抛错被吞，页面上只剩原生控件。装完看一眼是不是真挂上了。
2. **变体"解析通过但没生效"**：`JquanUI.resolve('data-[state=open]:block')` 返回规则，不等于页面上属性真的匹配。用浏览器查计算样式。
3. **运行时文案没有词条**：组件和脚本自己生成的文案（提示、分页、空态）不进 `data-i18n` 扫描，静态扫源码永远是"零残留"，页面却半中半英。切一次英文实测。
4. **按钮重置吃掉背景**：`<button>` 上的背景渐变可能被组件重置为 `none`，宽高生效、背景静默消失。给按钮上背景后看一眼计算值。

## 判定口径

- "脚本跑过了"不算过，要看到脚本覆盖的是本轮改动的那一块。
- "和上一版一样"不算过，除非跑过截图对比。
- "本地能开"不算过，构建产物要再开一次。
- 拿不准的项标"未验证"写进交付说明，不要写成"通过"。
