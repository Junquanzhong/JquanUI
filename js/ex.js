// Read the local stylesheet through CSSOM so the class index follows the deployed version.
(function () {
    const get = id => document.getElementById('ex-' + id);
    const create = (tag, cls, text) => {
        const el = document.createElement(tag);
        el.className = cls;
        if (text) el.textContent = text;
        return el;
    };
    const sections = [
        ['色彩', [
            ['theme','主题','ph-palette'], ['bg','背景','ph-paint-bucket'], ['text','文本色','ph-text-aa'],
            ['solid','实心块','ph-square'], ['border','边框','ph-bounding-box'], ['ring','环','ph-circle']
        ]],
        ['效果', [
            ['texture','纹路背景','ph-squares-four'], ['classic','经典渐变 V1.3','ph-sparkle'], ['gradient','炫酷渐变背景','ph-drop'],
            ['mesh','炫酷云渐变背景','ph-cloud'], ['motion','动态背景','ph-waves'],
            ['fonts','字体','ph-text-aa'], ['type','文字特效','ph-text-t'], ['deco','背景装饰器','ph-stack']
        ]],
        ['组件装饰器', [
            ['code','代码块','ph-code'], ['tips','Tips 提示','ph-chat-circle-dots'],
            ['loaders','加载动画','ph-spinner'], ['buttons','按钮','ph-cursor'], ['reference','其他样式索引','ph-list']
        ]]
    ];
    const groups = sections.flatMap(([,items])=>items);
    const entries = new Map(), themes = new Map();
    const rolePattern=/^(bg|text|border|solid)-(primary|secondary|accent)$/;
    // 兼容旧页面的组件、状态、过渡和地图适配规则，不是独立的 EX 工具类。
    const internal=/^(?:(?:accordion|drawer|modal|form|custom-select|custom-multi-select|multi-select|select|selected|tag|autocomplete|file|upload|panel-anim|slide-down|is)(?:-|$)|suggestion-item$|debug-output$|BMap_)/;
    const aliases = {colors:'bg'};
    const route = () => aliases[location.hash.slice(1)] || location.hash.slice(1);
    let selected = 'theme-red';
    function collect(sheet) {
        for (const rule of sheet.cssRules) {
            if (!rule.selectorText || rule.selectorText.startsWith('pre[data-ex-code]')) continue;
            // 专页展示代码块与 Tips，不把内部选择器当作独立示例。
            if (/\[data-tips\]|\.hljs\b|\.tips-|\.ex-code\b|\.code-block\b/.test(rule.selectorText)) continue;
            // 旧版渐变是组合选择器，单独复制任一类都不会生效。
            const classic = /^\.bg-gradient\.(bg-[\w-]+)(\.glowing)?(?:,|$)/.exec(rule.selectorText);
            if (classic) {
                const name='bg-gradient '+classic[1]+(classic[2]?' glowing':'');
                entries.set(name,{name,group:'classic'});
                continue;
            }
            const label = rule.style.getPropertyValue('--ex-label').replaceAll('"','').trim();
            if (label) themes.set(rule.selectorText.slice(1),label);
            // 只登记选择器开头的类，避免把动画内部的子元素当成独立用法。
            const selector=rule.selectorText.replace(/:(?:is|where|not|has)\([^)]*\)/g,'').replace(/\.btn\.(?=btn-)/g,'.');
            for (const [,name] of selector.matchAll(/(?:^|,\s*)\.([a-zA-Z][\w-]*)/g)) {
                if (internal.test(name) || name==='code') continue;
                if (!entries.has(name)) entries.set(name,{name,group:'reference',rules:[]});
                const entry=entries.get(name);
                entry.rules.push(rule.cssText);
                if(rule.selectorText==='.'+name && rule.style.length===1 && rule.style.fontFamily) entry.font=true;
            }
        }
        for (const entry of entries.values()) {
            const {name,rules} = entry;
            const alias=name.replace(/^bg-/,'');
            const canonical=entries.get('bg-'+alias+'-500');
            if(canonical && canonical.rules.some(rule=>rules.includes(rule))){
                (canonical.aliases ??= []).push(name);
                entries.delete(name);
                continue;
            }
            const color = /^(bg|text|solid|border|ring)-([a-z]+)-(\d+)$/.exec(name);
            if (color && themes.has('theme-'+color[2])) {
                entry.group=color[1];
                entry.color=color[2];
            } else if (themes.has(name)) entry.group='theme';
            else if (rolePattern.test(name)) entry.group='role';
            else if (/^bg-img-/.test(name)) entry.group=rules.some(x=>x.includes('mesh-gradients'))?'mesh':'texture';
            else if (/^bg-gradient-/.test(name)) entry.group='gradient';
            else if (/^bg-(vortexfade|clouds|abstract-spin|balloon-celebration|caterpillar|pearlshimmer)$/.test(name)) entry.group='motion';
            else if (/^font-/.test(name) || entry.font) entry.group='fonts';
            else if (/^text-/.test(name)) entry.group='type';
            else if (/^deco-/.test(name)) entry.group='deco';
            else if (/^loader-/.test(name)) entry.group='loaders';
            else if (/^btn(?:-|$)/.test(name)) {
                entry.group='buttons';
                if (name!=='btn') entry.name=(/^btn-(xs|sm|lg|outline|scale-active)$/.test(name)?'btn btn-indigo ':'btn ')+name;
            }
        }
    }
    function copyButton(value, caption='复制') {
        const button=create('button','shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-indigo-700 hover:bg-indigo-50',caption);
        button.type='button';
        button.onclick=()=>copyText(value,button);
        return button;
    }
    let noticeTimer;
    async function copyText(value,button) {
        try {
            await navigator.clipboard.writeText(value);
            get('status').textContent='已复制到剪贴板';
            clearTimeout(noticeTimer);
            noticeTimer=setTimeout(()=>get('status').textContent='',1600);
            const old=button.getAttribute('aria-label');
            button.setAttribute('aria-label','已复制');
            button.classList.add('ring-2','ring-indigo-500');
            setTimeout(()=>{
                button.classList.remove('ring-2','ring-indigo-500');
                if(old) button.setAttribute('aria-label',old);
                else button.removeAttribute('aria-label');
            },1200);
        } catch { window.prompt('复制以下内容',value); }
    }
    let codeApi;
    const handles=new WeakMap();
    function unmountCode(root) {
        for(const pre of root.querySelectorAll('pre[data-ex-code]')) handles.get(pre)?.destroy();
    }
    async function mountCode(pre) {
        try {
            codeApi ??= JquanUI.import('codeBlock',{install:false});
            const api=await codeApi;
            if(!pre.isConnected) return;
            const handle=await api.mount(pre,{langLabel:false, maxHeight:320});
            if(!handle) return;
            if(pre.isConnected) handles.set(pre,handle);
            else handle.destroy();
        } catch (error) {
            console.warn('EX 保留源码，代码块增强失败',error);
        }
    }
    function sourceBlock(text,language='html') {
        const pre=create('pre','min-w-0 overflow-auto rounded-lg p-3');
        pre.dataset.exCode='';
        pre.dataset.language=language;
        pre.append(create('code','bg-transparent',text));
        mountCode(pre);
        return pre;
    }
    const samples = {
        'bg-vortexfade':['shadows','drive'].map(layer=>'<ul aria-hidden="true" class="'+layer+'">'+'<li></li>'.repeat(10)+'</ul>').join('\n'),
        'bg-caterpillar':'<div class="caterpillar-animated"><div class="center"></div></div>',
        'bg-abstract-spin':`<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" viewBox="0 0 100 100">
<path fill="#9b5de5" class="out-top" d="M37-5C25.1-14.7,5.7-19.1-9.2-10-28.5,1.8-32.7,31.1-19.8,49c15.5,21.5,52.6,22,67.2,2.3C59.4,35,53.7,8.5,37-5Z" />
<path fill="#f15bb5" class="in-top" d="M20.6,4.1C11.6,1.5-1.9,2.5-8,11.2-16.3,23.1-8.2,45.6,7.4,50S42.1,38.9,41,24.5C40.2,14.1,29.4,6.6,20.6,4.1Z" />
<path fill="#00bbf9" class="out-bottom" d="M105.9,48.6c-12.4-8.2-29.3-4.8-39.4.8-23.4,12.8-37.7,51.9-19.1,74.1s63.9,15.3,76-5.6c7.6-13.3,1.8-31.1-2.3-43.8C117.6,63.3,114.7,54.3,105.9,48.6Z" />
<path fill="#00f5d4" class="in-bottom" d="M102,67.1c-9.6-6.1-22-3.1-29.5,2-15.4,10.7-19.6,37.5-7.6,47.8s35.9,3.9,44.5-12.5C115.5,92.6,113.9,74.6,102,67.1Z" />
</svg>`,
        'bg-balloon-celebration':'<div class="holder front">'+'<span class="balloon"></span>'.repeat(7)+'</div>',
        'bg-clouds':`<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
<defs>
<radialGradient id="jq-cloud-yellow" cx="50%" cy="50%" fx="10%" fy="50%" r=".5">
<animate attributeName="fx" dur="34s" values="0%;3%;0%" repeatCount="indefinite" />
<stop offset="0%" stop-color="#ff0" />
<stop offset="100%" stop-color="#ff00" />
</radialGradient>
<radialGradient id="jq-cloud-cyan" cx="50%" cy="50%" fx="10%" fy="50%" r=".5">
<animate attributeName="fx" dur="23.5s" values="0%;3%;0%" repeatCount="indefinite" />
<stop offset="0%" stop-color="#0ff" />
<stop offset="100%" stop-color="#0ff0" />
</radialGradient>
<radialGradient id="jq-cloud-magenta" cx="50%" cy="50%" fx="50%" fy="50%" r=".5">
<animate attributeName="fx" dur="21.5s" values="0%;3%;0%" repeatCount="indefinite" />
<stop offset="0%" stop-color="#f0f" />
<stop offset="100%" stop-color="#f0f0" />
</radialGradient>
</defs>
<rect x="0" y="0" width="100%" height="100%" fill="url(#jq-cloud-yellow)">
<animate attributeName="x" dur="20s" values="25%;0%;25%" repeatCount="indefinite" />
<animate attributeName="y" dur="21s" values="0%;25%;0%" repeatCount="indefinite" />
<animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="17s" repeatCount="indefinite" />
</rect>
<rect x="0" y="0" width="100%" height="100%" fill="url(#jq-cloud-cyan)">
<animate attributeName="x" dur="23s" values="-25%;0%;-25%" repeatCount="indefinite" />
<animate attributeName="y" dur="24s" values="0%;50%;0%" repeatCount="indefinite" />
<animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="18s" repeatCount="indefinite" />
</rect>
<rect x="0" y="0" width="100%" height="100%" fill="url(#jq-cloud-magenta)">
<animate attributeName="x" dur="25s" values="0%;25%;0%" repeatCount="indefinite" />
<animate attributeName="y" dur="26s" values="0%;25%;0%" repeatCount="indefinite" />
<animateTransform attributeName="transform" type="rotate" from="360 50 50" to="0 50 50" dur="19s" repeatCount="indefinite" />
</rect>
</svg>
<span class="clouds-text">Jquan UI</span>`
    };
    function card({name, group, rules}) {
        const item = create('article','min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white');
        const preview = create('div','relative grid h-40 place-items-center overflow-hidden bg-slate-50');
        const isText = group==='type';
        const sample = create(group==='buttons'?'button':'div',name);
        if(group==='fonts') {
            sample.classList.add('text-2xl','text-center','leading-relaxed');
            if(name.startsWith('text-')) sample.append('Jquan UI',create('div','mt-3 text-base','Aa Bb 0123'));
            else sample.append('山色与晨光',create('div','text-xl','Aa Qq 012345'));
        } else if (isText) {
            sample.textContent = 'Extras';
            preview.style.fontSize='2.2rem';
            preview.style.fontWeight='750';
            if (/neon|fire|outline|radiance|digital|holographic|disco/.test(name)) preview.style.background='#172033';
        } else if (group==='buttons') {
            sample.type='button';
            sample.textContent='示例按钮';
        } else if(group==='classic') {
            preview.className='grid h-40 place-items-center bg-white p-6';
            sample.classList.add('w-full','h-full','rounded-xl');
        }
        else if (group==='reference') {
            preview.className='min-w-0 px-3';
            const detail=create('details','py-3 text-sm');
            detail.append(create('summary','cursor-pointer','查看 CSS 规则'));
            detail.ontoggle=()=>{
                if(detail.open && !detail.querySelector('pre')) detail.append(sourceBlock(rules.join('\n'),'css'));
            };
            preview.append(detail);
        } else if (group!=='loaders') {
            if (group==='deco') sample.classList.add('absolute','inset-0','z-0','overflow-hidden','rounded-[inherit]','pointer-events-none');
            sample.classList.add('w-full','h-full');
            preview.classList.add('isolate');
            if (name==='bg-abstract-spin') sample.classList.add('bg-primary');
            if (samples[name]) sample.innerHTML=samples[name];
        }
        if (group!=='reference') preview.append(sample);
        const foot = create('div','flex items-center justify-between gap-2 border-t border-slate-100 px-4 py-3');
        const copy=copyButton(group==='deco'?sample.className:name);
        copy.setAttribute("aria-label","复制 "+name);
        foot.append(create('code','break-all bg-transparent text-xs text-slate-700',name),copy);
        item.append(preview,foot);
        if(group==='motion'||group==='deco'){
            const detail=create('details','px-4 pb-4 text-sm');
            detail.append(create('summary','cursor-pointer','HTML 结构'),sourceBlock('<div class="theme-indigo relative isolate h-40 overflow-hidden">\n  '+sample.outerHTML+'\n</div>'));
            item.append(detail);
        }
        return item;
    }
    function roleExamples(roles) {
        const box=create('section','grid min-w-0 gap-3');
        box.id='theme-roles';
        box.append(create('h2','text-base font-semibold','主题类用法'),
            create('p','text-sm text-slate-600','点击复制类名。边框颜色需配合 border 或 border-2 使用。'));
        const grid=create('div','grid gap-3 sm:grid-cols-3');
        for(const [role,title] of [['primary','主色'],['secondary','次要色'],['accent','强调色']]){
            const column=create('div','grid gap-1 rounded-xl border border-slate-200 p-3');
            for(const {name} of roles.filter(item=>item.name.endsWith('-'+role))){
                const type=name.split('-')[0];
                const btn=create('button','flex items-center gap-3 rounded-lg p-2 text-left hover:bg-slate-50');
                btn.type='button';
                btn.setAttribute('aria-label','复制 '+name);
                btn.onclick=()=>copyText(name,btn);
                const preview=create('span','grid h-8 w-10 shrink-0 place-items-center rounded-md text-sm font-semibold '+(type==='border'?'border-2 ':'')+name,
                    type==='text'||type==='solid'?'Aa':'');
                preview.dataset.roleSample=name;
                btn.append(preview,create('code','bg-transparent text-xs text-slate-700',name));
                column.append(btn);
            }
            if(column.childElementCount){
                column.prepend(create('h3','px-2 py-1 text-sm font-semibold',title));
                grid.append(column);
            }
        }
        box.append(grid);
        return box;
    }
    function themePanel(list,roles) {
        const panel=create('section','grid min-w-0 gap-5');
        const tools=create('div','flex flex-wrap items-center gap-3');
        const select=create('select','min-w-0 max-w-full flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm');
        select.id='theme-select';
        select.setAttribute('aria-label','切换主题');
        const dots=create('div','flex flex-wrap gap-2');
        const page=create('article','overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm');
        page.id='theme-preview';
        page.innerHTML=`
          <header class="flex items-center justify-between gap-3 px-5 py-4">
            <strong class="flex items-center gap-2"><i class="ph ph-mountains solid-primary rounded-lg p-2"></i>山野手记</strong>
            <span class="text-xs text-slate-500">周末路线 · 06</span>
          </header>
          <div class="ex-landscape relative isolate overflow-hidden p-6 sm:p-10">
            <div class="relative z-10">
              <span class="solid-accent inline-block rounded-full px-3 py-1 text-xs font-semibold">新路线</span>
              <h2 class="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">沿着山脊看日落</h2>
              <p class="mt-3 text-sm">松林步道　·　6.8 公里　·　约 3 小时</p>
              <a href="#motion" class="solid-primary mt-7 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold">探索动态背景 <i class="ph ph-arrow-right"></i></a>
            </div>
            <div class="ex-sun bg-accent"></div>
            <div class="ex-ridge bg-secondary"></div>
            <div class="ex-ridge ex-foreground solid-primary"></div>
          </div>
          <div class="grid grid-cols-3 gap-3 p-4 sm:p-6">
            <div class="solid-primary rounded-xl p-3 text-sm">主色</div>
            <div class="solid-secondary rounded-xl p-3 text-sm">次要色</div>
            <div class="solid-accent rounded-xl p-3 text-sm">强调色</div>
          </div>`;
        const info=create('div','flex flex-wrap items-center gap-3');
        const name=create('code','bg-transparent text-sm font-semibold');
        const usage=create('div','min-w-0');
        const examples=roleExamples(roles);
        function apply(value){
            page.classList.remove(selected);
            examples.classList.remove(selected);
            examples.classList.add(value);
            selected=value;
            page.classList.add(value);
            select.value=value;
            name.textContent=value;
            const html='<section class="'+value+'">\n  <button class="solid-primary">主操作</button>\n  <span class="solid-secondary">次要</span>\n  <span class="solid-accent">强调</span>\n</section>';
            unmountCode(usage);
            usage.replaceChildren(sourceBlock(html));
            info.replaceChildren(name,copyButton(value,'复制主题'));
            for(const dot of dots.children) dot.setAttribute('aria-pressed',String(dot.value===value));
        }
        for(const {name} of list){
            const title=themes.get(name)+' · '+name;
            select.append(new Option(title,name));
            const dot=create('button','ex-dot rounded-full '+name);
            dot.title=title;
            dot.setAttribute('aria-label',title);
            dot.value=name;
            dot.onclick=()=>apply(name);
            dots.append(dot);
        }
        tools.append(select,info);
        panel.append(tools,dots,page,examples,usage);
        select.onchange=()=>apply(select.value);
        apply(list.some(x=>x.name===selected)?selected:list[0].name);
        return panel;
    }

    function paletteRows(list) {
        if (list.length) JquanUI.compile(['ring-2','border-4'],{sync:true});
        const rows=new Map();
        for (const {name,color,group,aliases} of list) {
            const key=group+'-'+color;
            if (!rows.has(key)) {
                const row=create('article','grid min-w-0 gap-3 border-b border-slate-100 pb-5');
                const title=create('h2','text-sm font-semibold',themes.get('theme-'+color)+' · '+key);
                const strip=create('div','grid grid-cols-5 gap-2 lg:grid-cols-10');
                row.append(title,strip);
                rows.set(key,row);
            }
            if(aliases){
                const note=create('div','flex flex-wrap items-center gap-2 text-xs text-slate-500','500 档别名');
                for(const alias of aliases) note.append(copyButton(alias,alias));
                rows.get(key).lastChild.before(note);
            }
            const shade=name.split('-').pop();
            const button=create('button','grid min-w-0 gap-2 text-xs text-slate-600');
            button.type='button';
            button.title=name;
            button.setAttribute('aria-label','复制 '+name);
            const classes={bg:'border border-slate-900/5',text:'text-xl font-semibold',border:'border-4',ring:'ring-2 mx-1',solid:'font-semibold'};
            const sample=create('span','grid h-14 place-items-center rounded-lg '+classes[group]+' '+name,group==='text'?'Aa':group==='solid'?shade:'');
            if(group==='text' || group==='ring' || group==='border') {
                const rgb=getComputedStyle(document.documentElement).getPropertyValue('--'+color+'-'+shade).trim().split(/\s+/).map(Number);
                sample.style.backgroundColor=rgb[0]*.21+rgb[1]*.72+rgb[2]*.07>145?'#172033':'#f8fafc';
            }
            button.append(sample,create('span','tabular-nums',shade));
            button.onclick=()=>copyText(name,button);
            rows.get(key).lastChild.append(button);
        }
        return Array.from(rows.values());
    }
    function decorator(id) {
        const panel=create('article','grid min-w-0 gap-4');
        const area=create('div','flex min-h-48 flex-wrap items-center justify-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5');
        if(id==='tips'){
            for(const [pos,title] of [['top','上方'],['bottom','下方'],['left','左侧'],['right','右侧']]){
                const button=create('button','rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm',title);
                button.type='button';
                button.dataset.tips='纯 CSS 提示';
                button.dataset.tipsPos=pos;
                area.append(button);
            }
        } else {
            const example='<section class="theme-red">\n  <button class="solid-primary">保存</button>\n</section>';
            const markup='<script type="text/plain" id="example-source">'+example+'</script>\n'+
                '<pre data-ex-code data-language="html" data-code-source="#example-source"></pre>';
            const inline=create('p','text-sm','行内代码 ');
            inline.append(create('span','code','JquanUI.import()'));
            panel.append(inline,sourceBlock('<span class="code">JquanUI.import()</span>'),
                create('h2','font-semibold','EX 亮色配色'),sourceBlock(example),
                create('h2','font-semibold','使用示例'),
                sourceBlock(markup+'\n<script type="module">\n  const api = await JquanUI.import("codeBlock", { install: false });\n  const handle = await api.mount(document.querySelector("pre[data-ex-code]"));\n</script>'));
            return panel;
        }
        const html=area.innerHTML.replaceAll('><button','>\n<button');
        panel.append(area,sourceBlock(html));
        return panel;
    }
    function render(){
        const [id,title]=groups.find(g=>g[0]===route())||groups[0];
        const query=get('search').value.trim().toLowerCase().replace(/^\./,'');
        const all=[...entries.values()];
        const list=all.filter(x=>query?x.name.toLowerCase().includes(query)||x.aliases?.includes(query)||themes.get(x.name)?.includes(query)||themes.get('theme-'+x.color)?.includes(query):x.group===id || (id==='theme' && x.group==='role'));
        const special=['code','tips'].filter(k=>query?(k==='code'?'代码块 code-block ex-code':'提示 data-tips tips').includes(query):k===id);
        get('mobile').value=id;
        get('title').textContent=query?'搜索结果':title;
        get('note').textContent=query?'匹配 '+(list.length+special.length)+' 项':({
            theme:'点击色点或选择主题，预览主色、次要色与强调色。主色取同名色阶的 500 档。',
            bg:'只改变背景色。点击色块复制类名。',
            text:'深浅底色用于展示文字对比。点击 Aa 复制文本色类名。',
            solid:'同时设置背景与黑白前景，适合按钮和标签。点击色块复制。',
            border:'配合 border 或 border-2 设置边框宽度，点击色块复制颜色类。',
            ring:'配合 Core 的 ring-2 设置环宽，点击色块复制环色类。',
            texture:'本地纹路使用纯 CSS 图案。',
            mesh:'云渐变使用远程图片，离线时展示近似渐变。',
            reference:'部分旧样式需要配套结构。这里列出原始选择器和声明。',
            fonts:'MiSans VF 与 Mona Sans 按 unicode-range 分片加载；保留 fonts/ex-vf 及其他本地字体目录。font-ali-bold 优先使用本机阿里妈妈数黑体，缺少时回退到 MiSans。',
            classic:'复制完整组合。添加 glowing 后，卡片外侧会出现同色光晕。',
            buttons:'btn 提供基础样式。可组合颜色、尺寸和描边，复制按钮会保留完整类名。',
            code:'data-ex-code 提供亮色配色。用 data-code-source 读取原始 HTML，尖括号直接写。codeBlock 提供行号、复制和语法高亮。移除示例时调用 handle?.destroy()。',
            tips:'悬停或用 Tab 聚焦按钮。提示来自 CSS 伪元素，Tooltip 组件接管后自动隐藏。',
            motion:'展开卡片下方的 HTML 结构，查看动画所需的子元素。'
        }[id]||'点击复制按钮获取类名。');
        for (const link of get('nav').querySelectorAll('a')) {
            const active=!query&&link.hash==='#'+id;
            if(active) link.setAttribute('aria-current','page');
            else link.removeAttribute('aria-current');
        }
        const grid=get('grid');
        unmountCode(grid);
        const content=[];
        const choices=list.filter(x=>x.group==='theme');
        const roles=list.filter(x=>x.group==='role');
        if(choices.length || roles.length) content.push(themePanel(
            choices.length?choices:all.filter(x=>x.group==='theme'),
            roles.length?roles:all.filter(x=>x.group==='role')
        ));
        content.push(...special.map(decorator),...paletteRows(list.filter(x=>x.color)));
        function addCards(items,heading) {
            if(!items.length) return;
            if(heading) content.push(create('h2','mt-2 text-lg font-semibold',heading));
            const cards=create('div','grid min-w-0 gap-5 md:grid-cols-2 xl:grid-cols-3');
            cards.append(...items.map(card));
            content.push(cards);
        }
        const classic=list.filter(x=>x.group==='classic');
        addCards(classic.filter(x=>!x.name.endsWith(' glowing')),'经典渐变 V1.3');
        addCards(classic.filter(x=>x.name.endsWith(' glowing')),'发光特效附加 (Glowing Effect)');
        addCards(list.filter(x=>!x.color && !['classic','theme','role'].includes(x.group)));
        grid.replaceChildren(...content);
        clearTimeout(noticeTimer);
        get('status').textContent=content.length?'':'没有匹配的类名';
        document.querySelector('main').scrollTop=0;
    }
    window.addEventListener('load',()=>{
        const imported=Array.from(document.styleSheets).flatMap(s=>Array.from(s.cssRules)).find(rule=>rule.layerName==='extras');
        if(!imported?.styleSheet){get('status').textContent='扩展样式加载失败，请检查 CSS 文件路径。';return;}
        const intro=document.querySelector('pre[data-ex-code]');
        intro.textContent=get('install-source').textContent;
        mountCode(intro);
        collect(imported.styleSheet);
        const hasUnknown=[...entries.values()].some(x=>x.group==='reference');
        if (!hasUnknown) aliases.reference='theme';
        for(const [label,items] of sections){
            get('nav').append(create('h2','mb-2 mt-4 px-3 text-xs font-semibold tracking-widest text-slate-500',label));
            const options=document.createElement('optgroup');
            options.label=label;
            for(const [id,title,icon] of items){
                if(id==='reference' && !hasUnknown) continue;
                const link=create('a','mb-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100');
                link.href='#'+id;
                link.append(create('i','ph '+icon),create('span','flex-1',title));
                link.onclick=()=>{get('search').value='';if(id===route())render();};
                get('nav').append(link);
                options.append(new Option(title,id));
            }
            get('mobile').append(options);
        }
        get('mobile').onchange=e=>{
            get('search').value='';
            if(e.target.value===route()) render();
            else location.hash=e.target.value;
        };
        get('search').oninput=render;
        window.addEventListener('hashchange',()=>{get('search').value='';render();});
        render();
    });
})();
