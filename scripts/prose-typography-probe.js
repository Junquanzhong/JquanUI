window.proseTypographyProbe = (async () => {
    function check(condition, reason) {
        if (!condition) throw new Error(reason);
    }

    const contrast = (text, background) => {
        const light = color => color.match(/\d+/g).slice(0, 3).map(channel => {
            const value = Number(channel) / 255;
            return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        }).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
        const brightness = [light(text), light(background)].sort((a, b) => a - b);
        return (brightness[1] + 0.05) / (brightness[0] + 0.05);
    };

    const paragraphs = [
        '社区图书馆为居民提供阅读角，周末开放。', '沿着河道寻找书摊，转角处有一排供行人休息的长椅。',
        '周五晚上可以借阅本周的杂志，并在前台登记新书提醒。', '下雨时请从南门进入，走廊尽头有伞架和无障碍通道。',
        '在地图上查找 Reading Room，再向东步行15分钟。', '讲座结束后，志愿者会把读者推荐的书放到右手边的书架。',
        '带上一本读完的书，和邻居交换另一段故事。', '旧报纸记录了这条街的变化，也留下了居民的生活片段。',
        '本周有三场朗读活动，儿童场安排在周日下午。', '图书馆门口的公共书架每天都有人整理，借还无需登记。',
        '阅读路线经过两座桥，途中可以看到旧水塔和社区花园。', '旅行归来后写下沿途的见闻，把它留给下一位读者。',
        '读书会选了三篇短文，读完后自由分享感想。', '信箱旁的小桌摆着路线图，背面印有本月活动时间。',
        '工作人员会定期更换展柜里的图片和书信。', '沿途休息处有饮水机，推婴儿车的访客可以走东侧入口。',
        '馆内共有24张座椅，靠窗的几张适合短暂休息。', '如果想参加夜间读书会，请提前在服务台预留座位。',
        '开放时间从上午九点开始，节假日以门口公告为准。', '离开前把书放回原处，也欢迎推荐你喜欢的阅读空间。'
    ];

    const frames = [];
    for (const width of [390, 1280]) {
        for (const theme of ['light', 'dark']) {
            const frame = document.createElement('iframe');
            frame.src = '/examples/prose.html?theme=' + theme;
            frame.title = theme + ' ' + width;
            frame.style.cssText = 'display:block;border:0;width:' + width + 'px;height:' + (width === 390 ? 1080 : 940) + 'px';
            frame.dataset.probeShot = 'prose-' + width + '-' + theme;
            const loaded = new Promise(resolve => frame.addEventListener('load', resolve, { once: true }));
            document.body.append(frame);
            await loaded;
            frames.push(frame);
            const doc = frame.contentDocument;
            const view = frame.contentWindow;
            await doc.fonts.ready;
            const article = doc.getElementById('article');
            const code = doc.getElementById('code');
            const style = element => view.getComputedStyle(element);
            const paper = style(article).backgroundColor;
            const text = style(article).color;
            check(paper === (theme === 'dark' ? 'rgb(15, 23, 42)' : 'rgb(255, 255, 255)'), 'Prose stylesheet/theme did not load');
            check(contrast(text, paper) >= 4.5 && contrast(style(article.querySelector('a')).color, paper) >= 4.5 &&
                contrast(style(code).color, style(code).backgroundColor) >= 4.5, 'Prose contrast below 4.5:1');
            check(style(article).fontVariantNumeric.includes('tabular-nums'), 'Missing tabular numbers');
            if (view.CSS.supports('text-spacing-trim', 'normal')) check(style(article).getPropertyValue('text-spacing-trim') === 'normal', 'Missing CJK punctuation trim');
            if (view.CSS.supports('text-autospace', 'ideograph-alpha ideograph-numeric')) {
                check(style(article).getPropertyValue('text-autospace').includes('ideograph-numeric'), 'Missing CJK spacing');
            }
            check(style(doc.getElementById('steps')).listStyleType === 'decimal', 'Ordered list markers missing');
            check(style(article.querySelector('ul')).listStyleType === 'disc', 'Unordered list markers missing');
            check(style(doc.getElementById('vertical')).writingMode === 'vertical-rl', 'Vertical sample did not switch writing mode');
            check(code.scrollWidth > code.clientWidth && style(code).overflowX === 'auto', 'Code lacks local horizontal scrolling');
            check(style(code.firstElementChild).backgroundColor === 'rgba(0, 0, 0, 0)' &&
                style(doc.getElementById('inline-code')).backgroundColor === style(code).backgroundColor, 'Code background applied at wrong level');
            check(doc.documentElement.scrollWidth <= width, 'Document overflows horizontally at ' + width);
            if (width === 390) check(article.getBoundingClientRect().width <= width - 48, 'Article exceeds narrow reading area');
            else check(article.getBoundingClientRect().width < width * 0.75, 'Article has no desktop line-length cap');

            for (const message of paragraphs) {
                const p = doc.createElement('p');
                p.textContent = message;
                article.append(p);
                const range = doc.createRange();
                const counts = new Map();
                for (let position = 0; position < message.length; position++) {
                    range.setStart(p.firstChild, position);
                    range.setEnd(p.firstChild, position + 1);
                    const rect = range.getBoundingClientRect();
                    counts.set(rect.top, (counts.get(rect.top) || 0) + 1);
                }
                p.remove();
                check(counts.size === 1 || Array.from(counts.values()).at(-1) > 1, 'Single-character last line at ' + width + ': ' + message);
            }
        }
    }

    // Exercise the public token override without changing screenshot defaults.
    const sample = frames[0].contentDocument.getElementById('article');
    sample.style.setProperty('--jq-prose-text', 'rgb(20, 30, 40)');
    check(frames[0].contentWindow.getComputedStyle(sample).color === 'rgb(20, 30, 40)', 'Prose token override did not apply');
    sample.style.removeProperty('--jq-prose-text');
    return true;
})()
