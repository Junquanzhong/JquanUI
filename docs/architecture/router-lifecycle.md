# Router 生命周期契约

2026-11-18，Router 1.2.0。B4 当前切片，Core 仍为 CSS 引擎；Router、AppShell、DOM 均独立。DOM/Permission 保持 optional，Full 清单及依赖边不变。完整参数、默认值与可运行示例见 `content/components/router.js`。

```js
const routerApi = await JquanUI.import('router');
const router = routerApi.create({root:'#view', routes:[
  {path:'/', component:'首页'},
  {path:'/detail', async component(target, handle) {
    const node = document.createElement('article');
    node.textContent = '详情';
    return {content:node, destroy() { /* 释放本视图的组件、监听和计时器 */ }};
  }}
]});
const result = await router.replace('/detail');
// result: 当前记录；false: 守卫拒绝；null: 更新请求或销毁取消；异常 reject。
router.destroy();
```

每个实例只有一个有效导航任务。守卫、异步视图、DOM 构造、旧视图清理及 loading/afterEach 等回调返回后均核对任务与实例归属。新导航、销毁和匹配的缓存清理会让旧 Promise 尽快解析 null；旧异步输出晚到时调用自己的 destroy，过期异常被消费。既有 `(target, handle)` 签名保持；fetch 不会自动中止，业务自行管理 AbortController。

缓存条目和非缓存视图均记录清理回调，移除/退休条目后才执行回调，自建包装节点先移除。回调可同步导航或创建同 id 实例，旧操作不能清空新实例或新缓存。清理错误不阻断其余视图的释放，完成后抛出一个清理异常。清理回调应释放资源，不承担恢复先前 DOM 的职责。

create/get 返回稳定存活句柄。同 id create 先销毁旧实例；若其清理回调已创建替代实例，外层 create 返回替代句柄。旧句柄 current/resolve 返回 null、routes 返回空数组、push/replace 解析 null、clearCache/destroy 返回 false。destroy 解绑监听、取消任务并清理缓存/非缓存视图，保留根节点及不属于 Router 的 DOM。仍建议一个 Router 管理一个根；AppShell 自身句柄隔离另有边界，按组件页说明销毁后停用。

loading(true) 开始后，成功/失败/取消/销毁均发送一次 false，使用该任务的 to/from。取消阶段 false 回调异常被隔离；当前请求正常阶段回调异常可 reject。afterEach 只在有效提交并结束 loading 后执行。重定向沿用当前任务，最多32轮，循环以 RangeError 结束。cacheLimit 转有限整数、至少1，非有限回退12。clearCache(path) 同时取消匹配的待建缓存任务，返回是否移除已有条目；全清返回 true，并取消当前任务。

初次导航仍后台执行，错误被捕获，没有初始 ready Promise。需要完成/错误时 await push/replace。URL 仍先于守卫写入，拒绝不回滚；hash push 的配套 hashchange 会去重，外部 hash/popstate 继续支持。无 notFound 的404现在也是自建视图，并更新 current 为 route:null 的记录。current 与路由条目仍非深快照。

`npm run check:router-lifecycle` 使用 Node 与 Chromium（JQUAN_BROWSER 可指定），在 Core/min/Full/Components 顺序验证。基线与独立回退沿用 `--snapshot baseline|rollback-copy`，退出0表示预期观测通过，失败非零；浏览器和本地服务在结束时关闭。专项控制 Promise 完成顺序，覆盖真实 DOM/历史事件、缓存、监听与清理回调；不声称物理输入延迟或渲染性能提升。原生调用计数见生成的 DOM 边界报告，降低计数不等于测得提速。

复用提示词：`路由视图用现有 Router，返回 {content,destroy} 管理资源；处理记录/false/null/reject 四类导航结果。验证晚到结果、重复ID、清理回调重入、缓存清空及AppShell卸载；同步组件文档与skill，运行check:router-lifecycle和相关回归。`

验收、原始哈希和隔离回退见 [VERIFICATION.txt](../../verification/router-lifecycle-2026-11-18/VERIFICATION.txt)。其他 B4 消费者及 B1 剩余五个解析消费者仍待继续整改。

组合回归备注：Review 编辑测试的单次 `runReviewChecks()` 包含整套目录、历史和组件断言，本机跟踪表明20秒时仍在正常推进。该整套调用使用60秒有界等待，单条CDP命令仍为20秒；断言、运行时实现及性能检查不变。失败跟踪和测试脚本原始哈希随本批证据保存。
