(async () => {
    const assert = (condition, message) => {
        if (!condition) throw new Error(message);
    };
    window.JQUAN_CONFIG = {
        theme: { semantic: { accent: '#334155' } },
        themes: { berry: { semantic: { accent: '#be185d' } } }
    };
    const report = document.getElementById('target');
    report.classList.add('text-accent');
    await JquanUI.compile('text-accent');
    const watermark = await JquanUI.import('watermark');
    const color = () => getComputedStyle(report).color;
    assert(color() === 'rgb(51, 65, 85)', 'Initial semantic color is unavailable');
    const handle = watermark.mount(report, { color: color() });
    const layer = report.querySelector('[jq-watermark-layer]');
    const image = () => decodeURIComponent(layer.style.backgroundImage);
    const changes = [];
    const controller = new AbortController();
    let redraws = 0;
    report.addEventListener('jquan:watermark:update', () => { redraws++; });
    document.addEventListener('jquan:theme:change', event => {
        assert(event.target === document, 'Theme event target must be document');
        changes.push({ ...event.detail, color: color() });
        handle.update({ color: color() });
    }, { signal: controller.signal });
    JquanUI.setTheme('default');
    JquanUI.setTheme('unknown');
    assert(changes.length === 0, 'Unchanged and unknown themes must be silent');
    JquanUI.setTheme('berry');
    assert(color() === 'rgb(190, 24, 93)', 'Named theme failed to apply');
    assert(changes.length === 1 && changes[0].theme === 'berry' && changes[0].previousTheme === 'default' &&
        changes[0].color === color() && redraws === 1 && image().includes(color()), 'Expected one post-commit notification and redraw');
    JquanUI.setTheme('berry');
    assert(changes.length === 1 && redraws === 1, 'Reapplying identical theme must be silent');
    const config = JquanUI.config || window.JQUAN_CONFIG;
    config.themes.berry.semantic.accent = '#6d28d9';
    JquanUI.setTheme('berry');
    assert(changes.length === 2 && changes[1].previousTheme === 'berry' &&
        changes[1].theme === 'berry' && redraws === 2 && image().includes('rgb(109, 40, 217)'), 'Reapplying updated tokens must notify once');
    JquanUI.setTheme('default');
    assert(changes.length === 3 && changes[2].theme === 'default' && changes[2].previousTheme === 'berry' &&
        redraws === 3 && image().includes('rgb(51, 65, 85)'), 'Default reset must notify once with current variables');
    assert(report.querySelector('[jq-watermark-layer]') === layer, 'Watermark layer was replaced');
    controller.abort();
    handle.destroy();
    JquanUI.setTheme('berry');
    assert(changes.length === 3 && redraws === 3 && !report.querySelector('[jq-watermark-layer]'), 'Unmounted consumer must be silent');
    return true;
})()

