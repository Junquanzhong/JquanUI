import { initCodeHighlighter } from '../js/code-block.mjs';

/**
 * JQ Build Toolchain: 构建时提取、SSR、Vite/PostCSS 与 Design Tokens 文档。
 * 浏览器演示只切换真实可复制的构建入口，不伪造 Node 构建结果。
 */
export default class BuildToolchainDoc {
    static cleanup = [];

    static render() {
        return `
        <div class="container pb-10">
            <ul class="mb-6 flex items-center gap-2 text-sm text-slate-500">
                <li><span class="inline-flex items-center gap-1"><i class="ph ph-cpu"></i>核心能力</span></li>
                <li class="text-slate-300">/</li>
                <li class="font-medium text-slate-800">构建工具链</li>
            </ul>

            <div class="mb-8 max-w-4xl">
                <h1 class="mb-2 text-3xl font-bold tracking-tight text-slate-800">构建工具链</h1>
                <p class="mb-3 text-sm leading-relaxed text-slate-600">介绍与安装页的加载方案按必需依赖去重。导入目录变更时先执行 <code>node scripts/build-component-import.cjs</code>，再执行 <code>npm run build:core</code> 和 <code>npm run build:components</code> 更新压缩包及文档体积表，最后用 <code>npm run check:dist</code> 对账。4.75.0的 componentLoader.source 支持 auto、local、jsdelivr 和 unpkg，自定义目录用 baseURL。</p>
                <p class="leading-relaxed text-slate-600">开发阶段可以直接加载 Core，生产阶段则把已知类名在构建期提取成 CSS，再按需要注入 SSR 关键 CSS。CLI、Vite、PostCSS、SSR 和 W3C Design Tokens 共用同一套解析与排序规则。</p>
                <p class="mt-3 text-sm leading-relaxed text-slate-600">聚合构建使用 <code>npm run build:bundles</code>，一致性校验使用 <code>npm run check:bundles</code>。Full 的 Core 与组件均使用固定版本 Terser 紧凑格式，<code>compress: false</code>、<code>mangle: false</code>，保留许可证注释；不做压缩变换或标识符重命名。独立 Core 源码保留开发注释，压缩 Core 继续由 <code>npm run build:core</code> 生成；构建后按 Core/min/Full 分别验证行为。</p>
                <p class="mt-3 text-sm leading-relaxed text-slate-600">提交前执行 <code>npm run check:version</code>：以 package.json 为当前版本真源，核对 Core/min/Full、迁移 CLI、manifest、发布摘要、README、首页徽章及三个文档入口的 Core URL。成功退出 0；不一致、标记缺失/重复、文件缺失或 JSON 错误退出 2。它只读检查、不自动修复，无参数、无浏览器依赖、无需销毁。更新版本后先同步源码/文档并生成产物，再执行 <code>npm run manifest</code> 与版本检查；历史 core-archive-v4.5 不比较当前版本，但导出和文件必须保留。<code>npm run check:version-contract</code> 在独立临时副本验证 18 种异常与历史入口兼容，完整 check 同时执行两项；静态版本校验不能替代浏览器行为对账。</p>
                <p class="mt-3 text-sm leading-relaxed text-slate-600">当前文档样式栈由 <code>config/docs-style-stack.json</code> 登记：图标 CSS → 文档壳 app.css → 当前 Core。仅 <a href="ex.html" class="underline">CSS Extras</a> 使用 <code>layer(extras)</code> 引入 JquanUIex@3.0.css。业务页面只加载 Core/提取 CSS 与所需组件；不要引入文档壳。<code>npm run check:styles</code> 检查四入口、导入层与八项故障，并用 Chromium 验证主题字体覆盖和 1280/390px 布局；成功 0，失败非零，默认查找 Edge，可设置 JQUAN_BROWSER。重要声明仍按 CSS 分层规则处理，不保证普通原子类覆盖旧 !important。完整用途、加载表、依赖和限制见 docs/architecture/style-stack.md；服务与浏览器在检查结束后关闭。</p>
                <p class="mt-3 text-sm leading-relaxed text-slate-600">组件依赖矩阵见 <code>docs/component-deps.md</code> 与 JSON：方向为消费者 → 依赖，<code>requires</code> 是插件安装前置，<code>load</code> 是 import 自动加载，<code>optional</code> 是业务可选协作。执行 <code>npm run check:component-deps</code> 对账源码静态引用、白名单、依赖环、Core/min/Full 导入目录、两种聚合清单与生成文档，并运行故障注入；成功 0，失败非零。变更时先审 <code>config/component-dependencies.json</code>，再 <code>npm run build:component-deps</code>；该生成命令只写两份矩阵，不重建 runtime，目录漂移时需先按现有构建流程对账。工具依赖 Node 和锁定 Acorn，仅开发期使用，无浏览器全局或持久资源。完整参数、证据与边界见 docs/architecture/component-dependencies.md。</p>
                <p class="mt-3 text-sm leading-relaxed text-slate-600"><code>npm run check:dom-boundary</code> 核对 DOM 服务真实导出与各组件 document 调用的已审查上限，并执行故障注入；成功 0，失败非零。配置为 <code>config/dom-boundary.json</code>，报告为 docs/dom-boundary.md/json。<code>npm run build:dom-boundary</code> 只更新报告，不自动批准新增原生调用。工具使用 Node/Acorn，无浏览器句柄；静态计数不是复用率，也不禁止 Window、AbortSignal 或作用域节点的合理原生调用。当前 API 输入域与迁移裁决见 docs/architecture/dom-boundary.md。</p>
                <p class="mt-3 text-sm leading-relaxed text-slate-600">组件复用登记核对实际子控件调用。运行 <code>node scripts/check-component-reuse.cjs</code> 检查源码和登记，<code>--target</code> 校验覆盖率。口径见 <a href="./docs/architecture/component-dependencies.md#component-reuse" class="text-primary underline">组件依赖契约</a>。</p>
                <p class="mt-3 text-sm leading-relaxed text-slate-600"><code>npm run check:anti-patterns</code> 在组件源码中扫描全局 DOM 查询、浮层坐标、硬编码颜色、重复模板、固定断点和大层级。只读检查通过时退出 0，未登记命中或过期豁免退出 1。局部查询和合理豁免的说明见 <a class="text-primary underline" href="./docs/build-integrations.md#component-anti-patterns">组件反模式检查</a>。</p>
                <p class="mt-3 text-sm leading-relaxed text-slate-600">用 <code>npm run check -- --list</code> 查看回归分组，或用 <code>npm run check -- dom-resolver</code> 单独验收 DOM 解析。<code>npm run build:skill</code> 从 package.json 同步项目 Skill 版本，<code>npm run check:docs</code> 检查版本和活动副本。</p>
                <p class="mt-3 text-sm leading-relaxed text-slate-600">公开版用 <code>npm install jquanui</code> 安装。验收源码改动时，用 <code>npm pack</code> 打包，再在业务目录用 <code>npm install /path/to/jquanui-4.75.0.tgz</code> 安装。<code>npm run smoke:pack</code> 在干净目录验证 CJS、ESM、浏览器与严格 TypeScript。</p>
                <p class="mt-3 text-sm leading-relaxed text-slate-600">CI 快检用 <code>npm run check -- --only quick --jobs 3</code>。浏览器分片用 <code>npm run check -- --only browser --shard 1/3 --retry-browser</code>。<code>npm run check:dist</code> 检查导入目录、压缩 Core 及聚合包漂移。</p>
                <p class="mt-3 text-sm leading-relaxed text-slate-600">高频组件可用 <code>import type { UploadOptions } from 'jquanui/components/upload'</code> 引用类型。<code>await JquanUI.import('upload')</code> 会推断 API。<code>npm run check:types-surface</code> 校验 20 个组件，安装包检查也会编译消费端代码。</p>
                <h2 id="mini-program-wxss" class="mt-6 text-lg font-semibold text-slate-800">微信小程序 WXSS（4.75.0 实验）</h2>
                <p class="mt-2 text-sm leading-relaxed text-slate-600">在 Node 构建中使用 <code>jquanui/postcss</code> 的 <code>target: 'wxss'</code> 扫描 WXML，共享 <code>jquan.config.cjs</code> 的主题令牌，通过 <code>@jquanui utilities;</code> 输出基础原子类。小程序不加载 Core。动态类以完整名称加入 <code>safelist</code>；不支持的规则会进入诊断。默认将 rem 转为 px，rpx 需显式配置。<a href="./docs/build-integrations.md#mini-program-wxss" class="text-primary underline">查看构建示例及验收边界</a>。</p>
                <h2 id="component-scaffold" class="mt-6 text-lg font-semibold text-slate-800">组件脚手架</h2>
                <p class="mt-2 text-sm leading-relaxed text-slate-600"><code>jquan-gen</code> 是独立开发工具，需要 Node.js 18+。在 JquanUI 源码根目录运行，默认预览服务组件，<code>--ui</code> 选用 UI 骨架，<code>--write</code> 写入源码、独立 .d.ts、文档、测试和登记文件。新组件通过 <code>npm run check:component-contract</code> 验收。成功退出 0，参数错误、重名或源码布局不兼容时退出 2。</p>
                <pre><code class="language-bash">npm pack ./packages/jquan-gen
npm exec --yes --offline --package=./jquan-gen-0.1.0.tgz -- jquan-gen component examplePanel --ui
npm exec --yes --offline --package=./jquan-gen-0.1.0.tgz -- jquan-gen component examplePanel --ui --write</code></pre>
                <p class="mt-2 text-sm leading-relaxed text-slate-600">在任意目录可用 <code>jquan-gen --help</code> 和 <code>jquan-gen --version</code>。源码仓库内的 <code>node scripts/scaffold-component.cjs examplePanel --ui</code> 使用同一模板。公开发布后可直接使用 <code>npx jquan-gen@0.1.0 component examplePanel --ui</code>。</p>
                <p class="mt-2 text-sm leading-relaxed text-slate-600">写入后重新生成导入目录、Core 与组件聚合包，再跑 <code>npm run check:scaffold</code>。<a href="./docs/build-integrations.md#component-scaffold" class="text-primary underline">查看完整重建顺序和 UI 挂载示例</a>。</p>
            </div>

            <section class="mb-8 overflow-hidden rounded-xl border border-primary/20 bg-primary/5 shadow-sm">
                <header class="flex items-center justify-between gap-4 border-b border-primary/10 bg-white/60 px-6 py-4">
                    <div class="flex items-center gap-2">
                        <i class="ph ph-package text-xl text-primary"></i>
                        <h2 class="font-bold text-slate-800">生产构建实验室 Playground</h2>
                    </div>
                    <span class="hidden rounded-md border border-primary/20 bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary sm:inline-flex">Interactive</span>
                </header>
                <div class="grid gap-6 p-6 md:p-8 lg:grid-cols-5">
                    <section class="space-y-5 lg:col-span-2">
                        <div>
                            <h3 class="mb-1 text-sm font-bold text-slate-800">选择构建入口</h3>
                            <p class="text-sm leading-relaxed text-slate-600">每个按钮对应真实公开 API 或 CLI 命令。这里不在浏览器里冒充 Node 构建，而是让你先看到正确入口、输出物和适用场景。</p>
                        </div>
                        <div class="grid gap-2 sm:grid-cols-2">
                            <button type="button" data-build-pipeline="cli" class="rounded-lg border border-primary bg-primary/10 px-3 py-2 text-left text-sm font-semibold text-primary transition-colors hover:bg-primary/15">CLI 静态提取</button>
                            <button type="button" data-build-pipeline="vite" class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm font-semibold text-slate-700 transition-colors hover:border-primary hover:text-primary">Vite / PostCSS</button>
                            <button type="button" data-build-pipeline="ssr" class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm font-semibold text-slate-700 transition-colors hover:border-primary hover:text-primary">SSR 关键 CSS</button>
                            <button type="button" data-build-pipeline="tokens" class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm font-semibold text-slate-700 transition-colors hover:border-primary hover:text-primary">Design Tokens</button>
                        </div>
                        <div class="rounded-lg border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-500">
                            <p><strong class="text-slate-700">当前入口：</strong><span id="build-pipeline-label">CLI 静态提取</span></p>
                            <p class="mt-2"><strong class="text-slate-700">输出：</strong><span id="build-pipeline-output">dist/jquan.css + dist/jquan.report.json</span></p>
                        </div>
                        <button type="button" id="build-pipeline-confirm" class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-slate-700 active:scale-95">
                            <i class="ph ph-check-circle"></i>确认查看这条链路
                        </button>
                        <p id="build-pipeline-status" class="min-h-5 text-xs leading-relaxed text-slate-400">等待选择构建入口。</p>
                    </section>

                    <section class="space-y-4 lg:col-span-3">
                        <div class="flex items-center justify-between gap-3">
                            <div>
                                <h3 class="font-bold text-slate-800">可复制的真实配置</h3>
                                <p id="build-pipeline-description" class="mt-1 text-sm text-slate-500">扫描源码中的完整类名，并输出可部署的 CSS。</p>
                            </div>
                            <span id="build-pipeline-badge" class="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">CLI</span>
                        </div>
                        <div id="build-toolchain-code-host">
                            <pre><code class="language-bash">npx jquan-extract --input ./src --output ./dist/jquan.css --report ./dist/jquan.report.json --fail-on-warn</code></pre>
                        </div>
                        <div class="grid gap-3 sm:grid-cols-3">
                            <div class="rounded-lg border border-slate-200 bg-white p-4">
                                <div class="text-xs font-bold uppercase tracking-wider text-slate-400">规则来源</div>
                                <div id="build-rule-source" class="mt-2 text-sm font-semibold text-slate-700">源码类名</div>
                            </div>
                            <div class="rounded-lg border border-slate-200 bg-white p-4">
                                <div class="text-xs font-bold uppercase tracking-wider text-slate-400">首屏策略</div>
                                <div id="build-first-paint" class="mt-2 text-sm font-semibold text-slate-700">静态 CSS</div>
                            </div>
                            <div class="rounded-lg border border-slate-200 bg-white p-4">
                                <div class="text-xs font-bold uppercase tracking-wider text-slate-400">运行时角色</div>
                                <div id="build-runtime-role" class="mt-2 text-sm font-semibold text-slate-700">动态类兜底</div>
                            </div>
                        </div>
                    </section>
                </div>
            </section>

            <div class="mb-8 grid gap-6 lg:grid-cols-2">
                <section class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <header class="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-6 py-4">
                        <i class="ph ph-terminal-window text-xl text-primary"></i>
                        <h2 class="font-bold text-slate-800">CLI 与 Vite / PostCSS</h2>
                    </header>
                    <div class="space-y-5 p-6">
                        <p class="text-sm leading-relaxed text-slate-600"><code class="inline-code">jquan-extract</code> 适合静态站、CI 和一次性产物；Vite 与 PostCSS 适合把同一套提取流程接入现有开发服务器。需要拆分 reset/theme 与 utilities 时，可启用 <code class="inline-code">split</code> 并读取 <code class="inline-code">baselineCss</code>、<code class="inline-code">utilityCss</code>。</p>
                        <pre><code class="language-javascript">import { vitePlugin } from 'jquanui/vite';

export default {
  plugins: [vitePlugin({
    input: ['index.html', 'src'],
    split: true,
    baselineOutput: 'assets/jquan.base.css',
    utilitiesOutput: 'assets/jquan.utilities.css'
  })]
};</code></pre>
                        <pre><code class="language-javascript">const { postcssPlugin } = require('jquanui/postcss');

module.exports = {
  plugins: [postcssPlugin({
    input: ['index.html', 'src'],
    output: 'dist/jquan.css'
  })]
};</code></pre>
                    </div>
                </section>

                <section class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <header class="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-6 py-4">
                        <i class="ph ph-browser text-xl text-emerald-600"></i>
                        <h2 class="font-bold text-slate-800">SSR 与首屏关键 CSS</h2>
                    </header>
                    <div class="space-y-5 p-6">
                        <p class="text-sm leading-relaxed text-slate-600">服务端先渲染 HTML，再从本次 HTML 使用到的完整类名提取关键 CSS。结果包含 <code class="inline-code">html</code>、<code class="inline-code">css</code>、<code class="inline-code">styleTag</code> 和 <code class="inline-code">classes</code>，可以直接注入文档 head。</p>
                        <pre><code class="language-javascript">const { renderCriticalCss, injectCriticalCss } = require('jquanui');

const critical = renderCriticalCss(
  '&lt;main class="container dark:bg-slate-900 p-6"&gt;CRM&lt;/main&gt;',
  { minify: true }
);

const html = injectCriticalCss(
  '&lt;!doctype html&gt;&lt;html&gt;&lt;head&gt;&lt;/head&gt;&lt;body&gt;...&lt;/body&gt;&lt;/html&gt;',
  critical,
  { nonce: cspNonce }
);</code></pre>
                        <div class="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs leading-relaxed text-emerald-800">
                            <strong>适用原则：</strong>SSR/SEO 页面把关键 CSS 内联；完整静态 CSS 仍作为缓存资源加载；动态类继续交给运行时 Core 或 safelist。
                        </div>
                    </div>
                </section>
            </div>

            <section class="mb-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <header class="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-6 py-4">
                    <i class="ph ph-swatches text-xl text-indigo-500"></i>
                    <h2 class="font-bold text-slate-800">W3C Design Tokens 双向桥接</h2>
                </header>
                <div class="grid gap-6 p-6 md:p-8 lg:grid-cols-2">
                    <div class="space-y-4">
                        <p class="text-sm leading-relaxed text-slate-600">把设计工具输出的 <code class="inline-code">design.tokens.json</code> 导入 JquanUI 配置，也可以把现有主题导出为标准 Token 文件。颜色、间距、圆角、字体和 semantic 令牌保持在同一条配置链路里。</p>
                        <pre><code class="language-bash">npx jquan-tokens import \
  --input ./design.tokens.json \
  --output ./jquan.config.json

npx jquan-tokens export \
  --input ./jquan.config.json \
  --output ./design.tokens.json</code></pre>
                    </div>
                    <div class="space-y-4">
                        <div class="rounded-lg border border-slate-200 bg-slate-50 p-4">
                            <div class="mb-3 flex items-center justify-between gap-3">
                                <span class="text-xs font-bold uppercase tracking-wider text-slate-400">示例令牌</span>
                                <span id="tokens-status" class="rounded-full bg-indigo-100 px-2 py-1 text-xs font-semibold text-indigo-700">W3C JSON</span>
                            </div>
                            <pre class="mb-0"><code class="language-json">{
  "color": {
    "primary": { "$type": "color", "$value": "#6366f1" },
    "surface": { "$type": "color", "$value": "#ffffff" }
  },
  "spacing": {
    "section": { "$type": "dimension", "$value": "3rem" }
  }
}</code></pre>
                        </div>
                        <button type="button" id="tokens-toggle" class="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-700 transition-colors hover:bg-indigo-100 active:scale-95">
                            <i class="ph ph-arrows-left-right"></i>切换导入 / 导出说明
                        </button>
                        <p id="tokens-feedback" class="text-xs leading-relaxed text-slate-500">导入会生成 JquanUI 配置；导出会把主题令牌整理成 W3C Tokens JSON。</p>
                    </div>
                </div>
            </section>

            <section class="overflow-hidden rounded-xl border border-primary/20 bg-primary/5 shadow-sm">
                <header class="flex items-center gap-2 border-b border-primary/10 bg-white/60 px-6 py-4">
                    <i class="ph ph-list-checks text-xl text-primary"></i>
                    <h2 class="font-bold text-slate-800">生产落地检查清单</h2>
                </header>
                <div class="grid gap-3 p-6 text-sm text-slate-600 sm:grid-cols-2 lg:grid-cols-4">
                    <div class="rounded-lg border border-primary/10 bg-white p-4"><strong class="text-slate-800">1. 提取</strong><p class="mt-1 leading-relaxed">扫描真实源码入口，不把动态拼接的无界前缀当成静态类名。</p></div>
                    <div class="rounded-lg border border-primary/10 bg-white p-4"><strong class="text-slate-800">2. 诊断</strong><p class="mt-1 leading-relaxed">读取 report，处理 unresolved 与 warning，再进入视觉回归。</p></div>
                    <div class="rounded-lg border border-primary/10 bg-white p-4"><strong class="text-slate-800">3. 首屏</strong><p class="mt-1 leading-relaxed">SSR 页面注入 critical CSS，完整 CSS 作为可缓存资源加载。</p></div>
                    <div class="rounded-lg border border-primary/10 bg-white p-4"><strong class="text-slate-800">4. 兜底</strong><p class="mt-1 leading-relaxed">异步路由、富文本和运行时类名使用 safelist 或 Core compile/prefetch。</p></div>
                </div>
            </section>
        </div>
        `;
    }

    static mount(container) {
        this.unmount();
        const codeHost = container.querySelector('#build-toolchain-code-host');
        const pipelineLabel = container.querySelector('#build-pipeline-label');
        const pipelineOutput = container.querySelector('#build-pipeline-output');
        const pipelineDescription = container.querySelector('#build-pipeline-description');
        const pipelineBadge = container.querySelector('#build-pipeline-badge');
        const ruleSource = container.querySelector('#build-rule-source');
        const firstPaint = container.querySelector('#build-first-paint');
        const runtimeRole = container.querySelector('#build-runtime-role');
        const status = container.querySelector('#build-pipeline-status');
        const confirmButton = container.querySelector('#build-pipeline-confirm');
        const tokensStatus = container.querySelector('#tokens-status');
        const tokensFeedback = container.querySelector('#tokens-feedback');
        const tokensToggle = container.querySelector('#tokens-toggle');
        if (!codeHost || !pipelineLabel || !pipelineOutput || !pipelineDescription || !pipelineBadge || !ruleSource || !firstPaint || !runtimeRole || !status || !confirmButton) return;

        const pipelines = {
            cli: {
                label: 'CLI 静态提取',
                badge: 'CLI',
                output: 'dist/jquan.css + dist/jquan.report.json',
                description: '扫描源码中的完整类名，并输出可部署的 CSS。',
                source: 'HTML / JS / Vue / Svelte',
                paint: '静态 CSS',
                runtime: '动态类兜底',
                lang: 'bash',
                code: 'npx jquan-extract --input ./src --output ./dist/jquan.css --report ./dist/jquan.report.json --fail-on-warn'
            },
            vite: {
                label: 'Vite / PostCSS',
                badge: 'VITE',
                output: 'assets/jquan.base.css + assets/jquan.utilities.css',
                description: '把提取流程接入开发服务器，并让构建产物参与 HMR 与部署。',
                source: 'Vite / PostCSS 输入',
                paint: '构建 CSS',
                runtime: 'Core 监听动态类',
                lang: 'javascript',
                code: "import { vitePlugin } from 'jquanui/vite';\n\nexport default {\n  plugins: [vitePlugin({\n    input: ['index.html', 'src'],\n    split: true,\n    baselineOutput: 'assets/jquan.base.css',\n    utilitiesOutput: 'assets/jquan.utilities.css'\n  })]\n};"
            },
            ssr: {
                label: 'SSR 关键 CSS',
                badge: 'SSR',
                output: 'styleTag + html + css',
                description: '从本次服务端渲染结果提取首屏实际使用到的类，并生成 CSP 兼容的 styleTag。',
                source: 'renderToString 输出',
                paint: '关键 CSS 内联',
                runtime: '异步内容兜底',
                lang: 'javascript',
                code: "const { renderCriticalCss, injectCriticalCss } = require('jquanui');\n\nconst critical = renderCriticalCss(\n  '<main class=\"container p-6 dark:bg-slate-900\">CRM</main>',\n  { minify: true }\n);\n\nconst html = injectCriticalCss(documentHtml, critical, { nonce: cspNonce });"
            },
            tokens: {
                label: 'Design Tokens',
                badge: 'TOKENS',
                output: 'jquan.config.json ↔ design.tokens.json',
                description: '在设计工具 Token 文件与 JquanUI 主题配置之间双向转换。',
                source: 'W3C Tokens JSON',
                paint: '主题令牌',
                runtime: '复用主题配置',
                lang: 'bash',
                code: 'npx jquan-tokens import --input ./design.tokens.json --output ./jquan.config.json\n\nnpx jquan-tokens export --input ./jquan.config.json --output ./design.tokens.json'
            }
        };

        let active = 'cli';
        let tokensMode = 'import';

        const renderCode = () => {
            const item = pipelines[active];
            codeHost.innerHTML = `<pre><code class="language-${item.lang}">${item.code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>`;
            initCodeHighlighter({ selector: '#build-toolchain-code-host pre code', showLineNumbers: true, langLabel: true });
        };

        const update = () => {
            const item = pipelines[active];
            pipelineLabel.textContent = item.label;
            pipelineOutput.textContent = item.output;
            pipelineDescription.textContent = item.description;
            pipelineBadge.textContent = item.badge;
            ruleSource.textContent = item.source;
            firstPaint.textContent = item.paint;
            runtimeRole.textContent = item.runtime;
            container.querySelectorAll('[data-build-pipeline]').forEach(button => {
                const isActive = button.dataset.buildPipeline === active;
                button.className = isActive
                    ? 'rounded-lg border border-primary bg-primary/10 px-3 py-2 text-left text-sm font-semibold text-primary transition-colors hover:bg-primary/15'
                    : 'rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm font-semibold text-slate-700 transition-colors hover:border-primary hover:text-primary';
            });
            renderCode();
        };

        container.querySelectorAll('[data-build-pipeline]').forEach(button => {
            const handler = () => {
                active = button.dataset.buildPipeline;
                status.textContent = `${pipelines[active].label} 已选中，点击确认按钮查看这条生产链路。`;
                update();
            };
            button.addEventListener('click', handler);
            this.cleanup.push(() => button.removeEventListener('click', handler));
        });

        const confirmHandler = () => {
            const item = pipelines[active];
            status.textContent = `${item.label} 示例已确认：可复制代码已刷新；实际构建请在 Node/Vite/PostCSS/SSR 环境执行。`;
            status.className = 'min-h-5 text-xs leading-relaxed text-success';
        };
        confirmButton.addEventListener('click', confirmHandler);
        this.cleanup.push(() => confirmButton.removeEventListener('click', confirmHandler));

        if (tokensToggle && tokensStatus && tokensFeedback) {
            const tokenHandler = () => {
                tokensMode = tokensMode === 'import' ? 'export' : 'import';
                const isImport = tokensMode === 'import';
                tokensStatus.textContent = isImport ? '导入模式' : '导出模式';
                tokensStatus.className = isImport
                    ? 'rounded-full bg-indigo-100 px-2 py-1 text-xs font-semibold text-indigo-700'
                    : 'rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700';
                tokensFeedback.textContent = isImport
                    ? '导入会把 W3C Design Tokens 转换为 JquanUI 主题配置，可继续交给 Core 或构建提取。'
                    : '导出会把主题配置整理为 W3C Tokens JSON，方便交给设计工具或其他系统继续使用。';
            };
            tokensToggle.addEventListener('click', tokenHandler);
            this.cleanup.push(() => tokensToggle.removeEventListener('click', tokenHandler));
        }

        update();
    }

    static unmount() {
        this.cleanup.forEach(dispose => dispose());
        this.cleanup = [];
    }

    static async onSearch(keyword) {
        const items = [
            ['jquan-extract', 'CLI 静态提取与 report'],
            ['vitePlugin()', 'Vite 构建时提取'],
            ['postcssPlugin()', 'PostCSS 构建时提取'],
            ['renderCriticalCss()', 'SSR 首屏关键 CSS'],
            ['createReactSSRAdapter()', 'React SSR 适配器'],
            ['jquan-tokens', 'W3C Design Tokens 双向桥接'],
            ['baselineCss / utilityCss', '拆分基础层与工具层']
        ];
        return items
            .filter(([name, desc]) => `${name} ${desc}`.toLowerCase().includes(keyword.toLowerCase()))
            .map(([title, desc]) => ({ title, desc, actionValue: 'build-toolchain' }));
    }
}

