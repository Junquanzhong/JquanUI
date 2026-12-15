(function (global) {
    const components = global.JquanUIComponents || (global.JquanUIComponents = {});
    const tones = ['note', 'tip', 'warn', 'danger'];
    const marker = /^:::[ \t]*(?:([a-z][\w-]*)(?:[ \t]+(.*))?)?$/i;
    function header(name, arg, parent) {
        if (tones.includes(name)) return ['callout', { tone: name, title: arg }];
        if (name === 'details') {
            const title = arg.replace(/(?:^|\s+)open$/, '');
            return [name, { title, open: title !== arg }];
        }
        if (name === 'steps' && !arg) return [name, {}];
        if (name === 'cards' && (!arg || /^cols=[1-4]$/.test(arg))) return [name, { cols: Number(arg.slice(5)) || 2 }];
        if (name === 'card' && parent === 'cards') return [name, { title: arg }];
        return ['literal', {}];
    }

    // Preserve source ranges, including line endings. Opaque containers count
    // delimiters but never allocate a recursive tree for their descendants.
    function scan(src, first) {
        const nodes = [], stack = [];
        let fence, opaque = 0, cursor = 0;
        const list = () => stack.at(-1)?.children || nodes;
        function text(end) {
            if (end > cursor) list().push({ type: 'markdown', source: 'md', raw: src.slice(cursor, end) });
        }
        for (const match of src.matchAll(/[^\r\n]*(?:\r\n?|\n|$)/g)) {
            const line = match[0].trimEnd();
            if (fence) {
                if (line.trimStart().startsWith(fence) && /^ {0,3}(\x60+|~+)$/.test(line)) fence = null;
                continue;
            }
            fence = /^ {0,3}(\x60{3,}|~{3,})/.exec(line)?.[1];
            if (fence?.startsWith("\x60") && line.slice(line.indexOf(fence) + fence.length).includes("\x60")) fence = null;
            if (fence) continue;
            const mark = marker.exec(line);
            if (!mark) continue;
            if (mark[1]) {
                if (opaque) { opaque++; continue; }
                text(match.index);
                const [type, attrs] = stack.length < 3 ? header(mark[1], (mark[2] || '').trim(), stack.at(-1)?.type) : ['literal', {}];
                stack.push({ type, attrs, children: [], start: match.index });
                if (type === 'literal') opaque = 1;
            } else {
                if (!stack.length || (opaque && --opaque)) continue;
                text(match.index);
                const { start, ...node } = stack.pop();
                node.raw = src.slice(start, match.index + match[0].length);
                node.source = 'md';
                if (node.type === 'literal') node.children = [];
                list().push(node);
                if (first && !stack.length) return node;
            }
            cursor = match.index + match[0].length;
        }
        if (stack.length) {
            const node = { type: 'literal', source: 'md', raw: src.slice(stack[0].start), attrs: {}, children: [] };
            if (first) return node;
            nodes.push(node);
        } else text(src.length);
        return nodes;
    }
    function serialize(nodes) {
        return nodes.map(node => {
            const { type, attrs, raw } = node;
            if (node.source === 'html' || type === 'literal' || type === 'markdown') return raw;
            let name = type;
            if (type === 'callout') {
                if (!tones.includes(attrs.tone)) throw new TypeError('Invalid callout tone');
                name = attrs.tone;
            } else if (type === 'cards') {
                if (![1,2,3,4].includes(attrs.cols)) throw new TypeError('Invalid card columns');
                if (attrs.cols !== 2) name += ' cols=' + attrs.cols;
            } else if (!['details','steps','card'].includes(type)) return raw;
            if (attrs.title) name += ' ' + attrs.title;
            if (type === 'details' && attrs.open) name += ' open';
            if (/[\r\n]/.test(name)) throw new TypeError('Invalid multiline title');
            const nl = raw.match(/\r\n?|\n/)?.[0] || '\n';
            const body = serialize(node.children);
            return '::: ' + name + nl + body + (body && !/[\r\n]$/.test(body) ? nl : '') + ':::' + (raw.match(/(?:\r\n?|\n)$/)?.[0] || '');
        }).join('');
    }

    // A fresh extension per parse keeps marked's global defaults intact.
    function extension() {
        const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
        function token(node, lexer) {
            const tokens = [];
            for (const child of node.children) {
                if (child.type === 'markdown') lexer.blockTokens(child.raw, tokens);
                else tokens.push(token(child, lexer));
            }
            return { type: 'jqBlock', raw: node.raw, node, tokens };
        }
        return {
            name: 'jqBlock', level: 'block',
            start(src) {
                // marked passes the paragraph without its first character (possibly a backslash).
                const pos = src.search(/\n:::[ \t]*[a-z]/i);
                if (pos >= 0) return pos + 1;
            },
            tokenizer(src) {
                if (!/^:::[ \t]*[a-z][\w-]*(?=[ \t\n]|$)/i.test(src)) return;
                return token(scan(src, true), this.lexer);
            },
            renderer({ node, tokens }) {
                const { type, attrs } = node;
                if (type === 'literal') return '<pre>' + escape(node.raw) + '</pre>\n';
                const title = escape(attrs.title || '');
                const body = this.parser.parse(tokens);
                const tag = ' data-jq-block="' + type + '"';
                if (type === 'details') return '<details' + tag + (attrs.open ? ' open' : '') + '><summary>' + title + '</summary>' + body + '</details>\n';
                const colors = { note: 'border-blue-300 bg-blue-50', tip: 'border-emerald-300 bg-emerald-50', warn: 'border-amber-300 bg-amber-50', danger: 'border-red-300 bg-red-50' };
                const classes = type === 'cards' ? 'grid gap-4 grid-cols-1 md:grid-cols-' + attrs.cols :
                    type === 'steps' ? 'pl-4' : 'min-w-0 rounded-xl border p-4 ' + (colors[attrs.tone] || 'border-slate-200');
                return '<div' + tag + (attrs.tone ? ' data-tone="' + attrs.tone + '"' : '') + ' class="' + classes + '">' +
                    (title ? '<strong>' + title + '</strong>' : '') + body + '</div>\n';
            }
        };
    }
    components.mdBlocksApi = { parse: src => scan(src, false), serialize, extension };
    components.mdBlocks = { name: 'jquanui-md-blocks', version: '1.0.0', requires: [], install() {} };
})(window);
