# 4.75 组件动效覆盖

覆盖组件注册清单中的 54 项。动画服务于开合方向、选中反馈和空间连续性，不延迟操作结果。数据服务、实时内容和原生控件不强行增加动画。下表记录源码审查类别；专项回归验证组内有代表性的行为，不等同于逐个设备上的人工视觉验收。

| 类别 | 组件 | 处理原则 |
| --- | --- | --- |
| 展开与浮层（9） | accordion、dialog、drawer、dropdown、modal、popover、select、tagInput、dateTimePicker | 单一开合轨迹或原地淡入；定位、焦点与交互不等动画。原生 Dialog 保留原生行为。 |
| 退场与补位（3） | msg、toast、tooltip | 退场不截断；通知连续补位从当前画面接续。 |
| 切换与连续移动（3） | carousel、tabs、infiniteScroll | 方向与操作一致；拖动、动画接续和暂停互不冲突。持续滚动按经过时间计速。 |
| 轻量反馈（12） | button、codeBlock、contentOutlinePanel、mdViewer、notificationCenterPanel、numberInput、pagination、quickActionLauncher、reviewMode、schemaForm、table、tree | 仅过渡必要的颜色或透明度，焦点与编辑、选中、分页等状态即时更新。 |
| 原生媒体与反馈（5） | audio、video、videoBg、favicon、formValidator | 尊重系统或浏览器策略；视频背景和图标动画考虑减弱动效，错误定位在该模式下跳过平滑滚动。 |
| 即时更新与非视觉服务（22） | assetFolderTree、cookie、copy、crud、dom、export、filePreview、http、i18n、iframeBridge、localStorage、map、mdBlocks、overlayManager、permission、print、router、sessionStorage、storage、template、upload、watermark | 保留即时状态、原生渲染或宿主控制；不把任务耗时、进度更新、路由事务误作动画。 |

## 本地验收

- 全库收尾专项：`node scripts/check-core-distribution.cjs --probe --probe-script scripts/component-motion-probe.js`
- 通知和手势专项：同一入口分别用 `scripts/notification-motion-probe.js` 与 `scripts/carousel-gesture-probe.js`。
- 浮层、切换和主题：`npm run check:semantic-theme`、`npm run check:semantic-overlays`；开合、键盘和销毁另见对应组件的生命周期回归。
- 手动体验：[组件交互预览页](../examples/component-interaction.html)。检查常规及减弱动效、快速重复操作、键盘焦点；日期面板淡入使用 `@starting-style`，标签建议使用 Web Animations，不支持时立即显示。
