(async () => {
    const assert = (condition, message) => { if (!condition) throw new Error(message); };
    const anchorCondition = '(anchor-name: --jq-probe) and (position-area: top)';
    const queries = [
        ['containerQueries', 'supports-container-queries:grid', '(container-type: inline-size)'],
        ['anchorPosition', 'supports-anchor-position:fixed', anchorCondition],
        ['lightDark', 'supports-light-dark:block', '(color: light-dark(white, black))']
    ];
    for (const [feature, token, condition] of queries) {
        assert(JquanUI.resolve(token)?.css.includes('@supports ' + condition), 'Missing feature query for ' + token);
        assert(JquanUI.capabilities[feature] === CSS.supports(condition), 'Capability mismatch: ' + feature);
    }
    assert(JquanUI.resolve('supports-[display:grid]:grid')?.css.includes('@supports (display:grid)'), 'arbitrary query');
    assert(!JquanUI.resolve('supports-unknown:block')?.css.includes('@supports'), 'unknown feature must not invent a query');

    const { default: ModernCssDoc } = await import('/content/modern-css.js');
    const template = document.createElement('template');
    template.innerHTML = ModernCssDoc.render();
    const panel = template.content.querySelector('#modern-anchor-panel');
    const anchor = template.content.querySelector('#modern-anchor-trigger');
    assert(panel && anchor, 'Missing anchor example');
    const host = panel.parentElement;
    document.body.append(host);
    try {
        const tokens = [...panel.classList, ...anchor.classList];
        const enhanced = tokens.filter(token => token.startsWith('supports-anchor-position:'));
        assert(enhanced.length === 5, 'Missing anchor example tokens');
        await JquanUI.compile(tokens.join(' '), { sync: true });

        const style = getComputedStyle(panel);
        assert(CSS.supports(anchorCondition), 'The enhanced-path check requires a browser with CSS Anchor Positioning');
        assert(style.position === 'fixed', 'Incorrect enhanced position: ' + style.position);
        assert(style.marginTop === '0px', 'Enhanced position should remove the fallback margin');
        assert(getComputedStyle(anchor).getPropertyValue('anchor-name') === '--demo-anchor', 'Missing anchor name');
        assert(style.getPropertyValue('position-anchor') === '--demo-anchor', 'Panel should use the bound anchor');
        assert(style.getPropertyValue('position-area') === 'top', 'Panel should use the named anchor area');

        // Keep the emitted selectors, declarations and order. Force just their CSS condition to be false.
        const sheets = [...document.adoptedStyleSheets, ...document.styleSheets];
        const firstSelector = '.' + CSS.escape(enhanced[0]);
        const isAnchorRule = (rule, selector) => rule instanceof CSSSupportsRule &&
            rule.conditionText === anchorCondition && rule.cssRules[0]?.selectorText === selector;
        const sheet = sheets.find(candidate => Array.from(candidate.cssRules).some(rule => isAnchorRule(rule, firstSelector)));
        assert(sheet, 'Missing the runtime anchor stylesheet');
        const falseCondition = 'not (display: block)';
        assert(!CSS.supports(falseCondition), 'Expected an inactive CSS condition');
        const runtimeRules = Array.from(sheet.cssRules);
        for (const token of enhanced) {
            const selector = '.' + CSS.escape(token);
            const index = runtimeRules.findIndex(rule => isAnchorRule(rule, selector));
            assert(index !== -1, 'Missing emitted CSSSupportsRule: ' + token);
            const body = Array.from(runtimeRules[index].cssRules, rule => rule.cssText).join('\n');
            sheet.deleteRule(index);
            sheet.insertRule('@supports ' + falseCondition + ' {' + body + '}', index);
        }
        assert(style.position === 'relative', 'Incorrect fallback position: ' + style.position);
        assert(parseFloat(style.marginTop) > 0, 'Fallback should restore spacing');
        assert(panel.getBoundingClientRect().top > anchor.getBoundingClientRect().bottom, 'Fallback panel should follow its trigger in flow');
    } finally {
        host.remove();
    }
    return true;
})()
