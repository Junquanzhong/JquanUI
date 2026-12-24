// JquanUI Variable Fonts 文档：EX 字体切片与轴控制
import { initCodeHighlighter } from '../js/code-block.mjs';

export default class FontVFDoc {
    static render() {
        return `
        <div class="container pb-10">
            <ul class="flex items-center text-sm text-slate-500 mb-6 gap-2">
                <li><a href="#" class="hover:text-primary transition-colors flex items-center gap-1"><i class="ph ph-house"></i>基础</a></li>
                <li class="text-slate-300">/</li>
                <li class="text-slate-800 font-medium">可变字体与字体切片 (Variable Fonts)</li>
            </ul>

            <section class="mb-6 rounded-xl border border-primary/20 bg-primary/5 p-5">
                <h1 class="text-xl font-bold text-slate-900 flex items-center gap-2"><i class="ph ph-text-aa text-primary"></i>EX 可变字体</h1>
                <p class="mt-2 text-sm leading-relaxed text-slate-600">MiSans VF 和 Mona Sans VF 已从 Core 移到 EX。页面只需按需加载 <code class="bg-transparent">css/JquanUIex@3.0.css</code>，也可以在 Core 前设置 <code class="bg-transparent">window.JQUAN_CONFIG = { ex: true }</code> 自动注入；字体声明会通过 <code class="bg-transparent">fonts/ex-vf/faces.css</code> 的 <code class="bg-transparent">unicode-range</code> 自动请求对应切片，首屏不再下载整包。</p>
                <div class="mt-3 grid grid-cols-1 gap-2 text-xs text-slate-600 md:grid-cols-3">
                    <span class="rounded-lg bg-white px-3 py-2"><b>MiSans VF</b>：wght 150–700，中文常用字优先</span>
                    <span class="rounded-lg bg-white px-3 py-2"><b>Mona Sans VF</b>：opsz / wdth / wght / ital 四轴</span>
                    <span class="rounded-lg bg-white px-3 py-2"><b>font-display</b>：统一 swap，避免重复声明</span>
                </div>
            </section>

            <div class="mb-6 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div class="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center gap-2">
                    <i class="ph ph-sliders-horizontal text-primary text-lg"></i>
                    <cite class="font-bold text-slate-800 not-italic">四轴实时控制</cite>
                </div>
                <div class="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <section class="flex flex-col space-y-5 bg-slate-50 p-6 rounded-xl border border-slate-100">
                        <h2 class="text-lg font-bold text-slate-800 flex items-center gap-2"><i class="ph ph-faders"></i>Mona Sans VF</h2>
                        <div>
                            <label for="opsz" class="flex justify-between text-sm font-medium text-slate-700 mb-2"><span>光学尺寸 (opsz)</span><span class="font-mono bg-white border border-slate-200 text-primary px-2 py-0.5 rounded shadow-sm" id="opsz-value">14</span></label>
                            <input type="range" id="opsz" data-vf-axis="opsz" min="0" max="100" value="14" step="1" class="w-full form-control cursor-pointer">
                            <div class="flex justify-between text-xs text-slate-400 mt-1.5"><span>0</span><span>正文</span><span>100</span></div>
                        </div>
                        <div>
                            <label for="wdth" class="flex justify-between text-sm font-medium text-slate-700 mb-2"><span>字宽 (wdth)</span><span class="font-mono bg-white border border-slate-200 text-primary px-2 py-0.5 rounded shadow-sm" id="wdth-value">100</span></label>
                            <input type="range" id="wdth" data-vf-axis="wdth" min="75" max="125" value="100" step="1" class="w-full form-control cursor-pointer">
                            <div class="flex justify-between text-xs text-slate-400 mt-1.5"><span>75 窄</span><span>100 标准</span><span>125 宽</span></div>
                        </div>
                        <div>
                            <label for="wght" class="flex justify-between text-sm font-medium text-slate-700 mb-2"><span>字重 (wght)</span><span class="font-mono bg-white border border-slate-200 text-primary px-2 py-0.5 rounded shadow-sm" id="wght-value">400</span></label>
                            <input type="range" id="wght" data-vf-axis="wght" min="200" max="900" value="400" step="1" class="w-full form-control cursor-pointer">
                            <div class="flex justify-between text-xs text-slate-400 mt-1.5"><span>200 细</span><span>400 常规</span><span>900 粗</span></div>
                        </div>
                        <div>
                            <label for="ital" class="flex justify-between text-sm font-medium text-slate-700 mb-2"><span>倾斜 (ital)</span><span class="font-mono bg-white border border-slate-200 text-primary px-2 py-0.5 rounded shadow-sm" id="ital-value">0</span></label>
                            <input type="range" id="ital" data-vf-axis="ital" min="0" max="1" value="0" step="1" class="w-full form-control cursor-pointer">
                            <div class="flex justify-between text-xs text-slate-400 mt-1.5"><span>0 直立</span><span>1 斜体</span></div>
                        </div>
                    </section>
                    <section class="flex flex-col">
                        <div id="preview-section" class="flex-grow flex flex-col items-center justify-center text-center bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-inner p-8 transition-all duration-300">
                            <p id="mi-preview" class="font-misans-vf [--wght:400] mb-5 text-4xl sm:text-5xl text-slate-800 transition-all duration-200">探索，创造，改变</p>
                            <p id="mona-preview" class="font-mona text-3xl sm:text-4xl text-primary transition-all duration-200">Explore, Create, Change</p>
                        </div>
                        <div class="mt-4">
                            <pre id="font-vf-code"><code class="language-html bg-transparent">&lt;p class="font-misans-vf [--wght:400]"&gt;中文标题&lt;/p&gt;
&lt;p class="font-mona [--opsz:14] [--wdth:100] [--wght:400] [--ital:0]"&gt;Variable type&lt;/p&gt;</code></pre>
                        </div>
                    </section>
                </div>
            </div>

            <div class="mb-6 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div class="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center gap-2"><i class="ph ph-package text-primary text-lg"></i><cite class="font-bold text-slate-800 not-italic">按需引入与 unicode-range</cite></div>
                <div class="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                        <h2 class="font-semibold text-slate-800 mb-2">npm</h2>
                        <pre><code class="language-js bg-transparent">import 'jquanui/core';
import 'jquanui/ex.css';</code></pre>
                        <p class="mt-2 text-sm text-slate-600">EX CSS 会保留字体相对路径。不要把所有 WOFF2 预加载到页面。</p>
                    </div>
                    <div>
                        <h2 class="font-semibold text-slate-800 mb-2">本地或 CDN</h2>
                        <pre><code class="language-html bg-transparent">&lt;link rel="stylesheet" href="./css/JquanUIex@3.0.css"&gt;
&lt;!-- fonts/ex-vf/faces.css 由 EX 自动引入 --&gt;</code></pre>
                        <p class="mt-2 text-sm text-slate-600">发布包包含 115 个 MiSans 切片和 2 个 Mona Sans 切片，单片不超过 300 KB。浏览器只请求页面实际使用的码位。</p>
                    </div>
                </div>
            </div>

            <p class="mb-6 text-sm text-slate-500">四轴控制器是本页的交互演示，不是需要单独导入的组件；业务页面只需按需加载 EX 并使用 <code class="bg-transparent">font-mona</code> 与轴变量。</p>

            <div class="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div class="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center gap-2"><i class="ph ph-terminal-window text-primary text-lg"></i><cite class="font-bold text-slate-800 not-italic">构建与门禁</cite></div>
                <div class="p-6">
                    <pre><code class="language-bash bg-transparent">npm run build:ex-fonts -- D:/assets/source-fonts
npm run check:fonts</code></pre>
                    <p class="mt-3 text-sm leading-relaxed text-slate-600">构建器按常用字、基础标点和扩展码位拆分字体；<code class="bg-transparent">check:fonts</code> 会检查码表、unicode-range、重复声明和单片 300 KB 限制。替换字体前请确认授权与轴范围。</p>
                </div>
            </div>
        </div>`;
    }

    static mount(container) {
        let exLink = document.getElementById('font-vf-ex-styles');
        if (!exLink) {
            exLink = document.createElement('link');
            exLink.id = 'font-vf-ex-styles';
            exLink.rel = 'stylesheet';
            exLink.href = './css/JquanUIex@3.0.css';
            document.head.appendChild(exLink);
        }
        const opszSlider = container.querySelector('#opsz');
        const wdthSlider = container.querySelector('#wdth');
        const wghtSlider = container.querySelector('#wght');
        const italSlider = container.querySelector('#ital');
        const miPreview = container.querySelector('#mi-preview');
        const monaPreview = container.querySelector('#mona-preview');
        const codeHost = container.querySelector('#font-vf-code');
        if (!opszSlider || !wdthSlider || !wghtSlider || !italSlider || !monaPreview) return;

        const update = () => {
            const opsz = opszSlider.value;
            const wdth = wdthSlider.value;
            const wght = wghtSlider.value;
            const ital = italSlider.value;
            for (const [id, value] of [['opsz', opsz], ['wdth', wdth], ['wght', wght], ['ital', ital]]) {
                const output = container.querySelector(`#${id}-value`);
                if (output) output.textContent = value;
            }
            // font-variation-settings: is declared by .font-mona; these safe custom-property classes feed its four axes.
            const axisClasses = [`[--opsz:${opsz}]`, `[--wdth:${wdth}]`, `[--wght:${wght}]`, `[--ital:${ital}]`];
            const variationClass = axisClasses.join(' ');
            const weightClass = `[--wght:${wght}]`;
            monaPreview.classList.remove(...Array.from(monaPreview.classList).filter(name => /^\[--(?:opsz|wdth|wght|ital):/.test(name)));
            monaPreview.classList.add(...axisClasses);
            if (miPreview) {
                miPreview.classList.remove(...Array.from(miPreview.classList).filter(name => name.startsWith('[--wght:')));
                miPreview.classList.add(weightClass);
            }
            window.JquanUI?.compile?.(variationClass);
            window.JquanUI?.compile?.(weightClass);
            if (codeHost) {
                const source = `<p class="font-misans-vf ${weightClass}">中文标题</p>\n<p class="font-mona ${variationClass}">Variable type</p>`;
                codeHost.innerHTML = `<code class="language-html bg-transparent">${source.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code>`;
                codeHost.classList.remove('hljs-done');
                initCodeHighlighter({ selector: '#font-vf-code code', showLineNumbers: false, langLabel: false });
            }
        };
        [opszSlider, wdthSlider, wghtSlider, italSlider].forEach(slider => slider.addEventListener('input', update));
        update();
    }

    static unmount() {
        document.getElementById('font-vf-ex-styles')?.remove();
    }

    static async onSearch(keyword) {
        const apiData = [
            { class: 'font-misans-vf', desc: 'MiSans 中文可变字体，wght 150–700，按 unicode-range 分片' },
            { class: 'font-mona', desc: 'Mona Sans 可变字体，支持 opsz / wdth / wght / ital 四轴' },
            { class: 'font-variation-settings', desc: '控制可变字体轴的 CSS 属性' },
            { class: '[--opsz:14]', desc: '用 CSS 变量设置 Mona Sans 的光学尺寸轴' }
        ];
        return apiData.filter(item => item.class.toLowerCase().includes(keyword.toLowerCase()) || item.desc.toLowerCase().includes(keyword.toLowerCase())).map(item => ({ title: item.class, desc: item.desc, actionValue: 'font-vf' }));
    }
}
