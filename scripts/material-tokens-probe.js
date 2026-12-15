window.materialTokensProbe = (async () => {
    const check = (ok, reason) => { if (!ok) throw new Error(reason); };
    const reads = new Map();
    for (const theme of ['light', 'dark']) {
        const frame = document.createElement('iframe');
        frame.src = '/examples/materials.html?theme=' + theme;
        frame.title = 'Materials ' + theme;
        frame.style.cssText = 'display:block;border:0;width:1140px;height:940px';
        frame.dataset.probeShot = 'materials-' + theme;
        const loaded = new Promise(resolve => frame.addEventListener('load', resolve, { once: true }));
        document.body.append(frame);
        await loaded;
        const doc = frame.contentDocument;
        const view = frame.contentWindow;
        for (let count = 0; count < 125 && !doc.documentElement.dataset.materialDemoReady; count++) {
            await new Promise(resolve => setTimeout(resolve, 40));
        }
        check(doc.documentElement.dataset.materialDemoReady === 'true', 'Material gallery components did not mount');
        const samples = [...doc.querySelectorAll('#gallery > section')];
        check(samples.length === 6, 'Expected six material presets');
        const gradients = new Set();
        const style = node => view.getComputedStyle(node);
        const tint = node => style(node).getPropertyValue('--jq-material-tint');
        const materialCss = [...doc.styleSheets].find(sheet => sheet.href?.endsWith('/dist/materials.css'));
        const support = [...materialCss.cssRules].find(rule => rule instanceof view.CSSSupportsRule);
        check(view.CSS.supports(support.conditionText), 'Native browser lacks the enhancement CSS');
        const visibleSurfaces = [];
        for (const card of samples) {
            const button = card.querySelector('[jq-button]');
            const tab = card.querySelector('[jq-tab]');
            const pane = card.querySelector('[jq-tab-panel]');
            check(button.dataset.variant === 'default' && tab.getAttribute('role') === 'tab' &&
                pane.getAttribute('role') === 'tabpanel', 'Did not test live Button and Tabs instances');
            if (theme === 'dark') {
                const secondTab = card.querySelectorAll('[jq-tab]')[1];
                check(style(tab).color === 'rgb(241, 245, 249)' && style(secondTab).color === 'rgb(203, 213, 225)', 'Dark tab labels lost readable colors');
            }
            const image = style(button).backgroundImage;
            check(image !== 'none' && image === style(pane).backgroundImage, 'Components diverged for ' + card.dataset.jqMaterial);
            gradients.add(image);
            visibleSurfaces.push(button, pane);
            const start = tint(button);
            const key = card.dataset.jqMaterial;
            if (theme === 'light') reads.set(key, start);
            else check(start !== reads.get(key), 'Missing dark tint for ' + key);
            const original = card.getAttribute('style');

            card.style.setProperty('--jq-material-duration', '1s');
            card.style.setProperty('--jq-material-tone', '#28d970');
            tint(button);
            for (const node of [button, pane]) {
                const transition = node.getAnimations().find(item => item.transitionProperty === '--jq-material-tint');
                check(transition, 'Missing typed tint transition on ' + node.tagName);
                transition.pause();
                transition.currentTime = 500;
                const middle = tint(node);
                check(middle !== start && middle !== 'rgb(40, 217, 112)' && style(node).backgroundImage !== image,
                    'No visible intermediate tint for ' + key);
                transition.finish();
                check(tint(node) === 'rgb(40, 217, 112)', 'Override did not reach the target tint');
            }
            card.style.setProperty('--jq-material-duration', '0s');
            card.style.removeProperty('--jq-material-tone');
            tint(button);
            if (original === null) card.removeAttribute('style');
            else card.setAttribute('style', original);

            if (theme === 'light') {
                button.click();
                check(button.getAttribute('aria-pressed') === 'true' && [button, pane].every(node => style(node).backgroundImage === 'none'),
                    'Solid toggle did not remove both gradients');
                check([button, pane].every(node => style(node).backgroundColor === 'rgb(241, 245, 249)'), 'Solid fallback differs from the surface token');
                button.click();
            }
        }
        check(gradients.size === 6, 'Material styles are not visually distinct');

        // Copy the production declarations behind a deliberately false condition.
        // The base color must survive without color-mix() or light-dark().
        const rows = [...materialCss.cssRules];
        const guardIndex = rows.indexOf(support);
        const body = [...support.cssRules].map(rule => rule.cssText).join('\n');
        const originalCondition = support.conditionText;
        materialCss.deleteRule(guardIndex);
        materialCss.insertRule('@supports not (display: block) {' + body + '}', guardIndex);
        check(visibleSurfaces.every(node => style(node).backgroundImage === 'none' &&
            style(node).backgroundColor === (theme === 'dark' ? 'rgb(23, 32, 51)' : 'rgb(241, 245, 249)')),
            'Fallback lost the solid surface');
        materialCss.deleteRule(guardIndex);
        materialCss.insertRule('@supports ' + originalCondition + '{' + body + '}', guardIndex);

        for (const feature of ['forced-colors: active', 'prefers-reduced-motion: reduce']) {
            const rule = [...materialCss.cssRules].find(item => item instanceof view.CSSMediaRule && item.conditionText === '(' + feature + ')');
            const condition = rule.media.mediaText;
            rule.media.mediaText = 'all';
            check(visibleSurfaces.every(node => style(node).transitionDuration === '0s'), 'Preference did not disable transitions: ' + feature);
            if (feature.startsWith('forced-colors')) {
                check(visibleSurfaces.every(node => style(node).backgroundImage === 'none'), 'Forced colors retained a gradient');
            }
            rule.media.mediaText = condition;
        }
    }
    return true;
})()
