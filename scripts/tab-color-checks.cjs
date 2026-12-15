'use strict';

module.exports = async function checkTabColors({ command, evaluate, semantic }) {
    const palette = scheme => ({features: [{name:'prefers-color-scheme', value:scheme}]});
    await evaluate(`(async () => {
        const [tabs] = await JquanUI.import(['tabs','button']);
        const host = document.createElement('div');
        host.id = 'tab-colors';
        const style = document.createElement('style');
        style.textContent = '#tab-colors * { transition: none !important; }';
        host.append(style);
        host.insertAdjacentHTML('beforeend', '<div jq-tab-list><button jq-tab>Summary</button><button jq-tab>Activity</button></div><div jq-tab-content><div jq-tab-panel>One</div><div jq-tab-panel>Two</div></div><button jq-button data-variant="ghost">Ghost</button><button jq-button aria-disabled="true">Unavailable</button>');
        document.body.append(host);
        const api = tabs.mount(host);
        window.tabColors = {host, api, active: host.querySelector('[jq-tab]'), inactive: host.querySelectorAll('[jq-tab]')[1]};
        JquanUI.enhance(host);
        await JquanUI.compile(Array.from(host.querySelectorAll('[class]'), el => el.className).join(' '));
    })()`);
    const colors = () => evaluate(`(() => {
        const {host,active,inactive} = tabColors;
        const a = getComputedStyle(active), i = getComputedStyle(inactive);
        const list = getComputedStyle(host.querySelector('[jq-tab-list]'));
        return { active:a.color, bg:a.backgroundColor, inactive:i.color, border:list.borderBottomColor };
    })()`);
    try {
        await evaluate('document.documentElement.className="light";tabColors.active.focus()');
        const light = await colors();
        await evaluate('document.documentElement.className="dark"');
        const dark = await colors();
        const sameFocus = await evaluate('document.activeElement===tabColors.active && tabColors.api.state().currentIndex===0');
        const expectedLight = { active:'rgb(51, 65, 85)', bg:'rgb(248, 250, 252)', inactive:'rgb(100, 116, 139)', border:'rgb(226, 232, 240)' };
        const expectedDark = { active:'rgb(241, 245, 249)', bg:'rgb(30, 41, 59)', inactive:'rgb(148, 163, 184)', border:'rgb(51, 65, 85)' };
        const json = value => JSON.stringify(value);
        const flags = {
            themeRoles: semantic ? json(light) === json(expectedLight) && json(dark) === json(expectedDark) : json(light) === json(dark),
            themeIdentity:sameFocus
        };
        const overridden = await evaluate(`(async()=>{
            tabColors.api.update({classes:{tabActive:'text-red-700 bg-red-100', ...(${semantic} ? {} : {tab:'jq-tab'})}});
            await JquanUI.compile('text-red-700 bg-red-100');
            const css=getComputedStyle(tabColors.active);
            return css.color==='rgb(185, 28, 28)'&&css.backgroundColor==='rgb(254, 226, 226)';
        })()`);
        flags.explicitOverride = overridden;
        await command('Emulation.setEmulatedMedia', {features:[{name:'forced-colors',value:'active'}]});
        const forced = await evaluate(`(() => {
            const {host,active,inactive} = tabColors;
            active.focus();
            const a=getComputedStyle(active), i=getComputedStyle(inactive);
            const tabFocus = a.outlineStyle==='solid' && parseFloat(a.outlineWidth)===2 && a.outlineOffset==='-2px';
            const tabSelected = a.textDecorationLine.includes('underline') && !i.textDecorationLine.includes('underline');
            const ghost=host.querySelector('[data-variant="ghost"]');
            ghost.focus();
            const g=getComputedStyle(ghost), d=getComputedStyle(host.querySelector('[aria-disabled="true"]'));
            return {
                forcedActive:matchMedia('(forced-colors: active)').matches,
                tabFocus, tabSelected,
                buttonFocus:g.outlineStyle==='solid' && parseFloat(g.outlineWidth)>=2,
                ghostBorder:parseFloat(g.borderTopWidth)>=1 && g.borderTopColor!==g.backgroundColor,
                disabledDistinct:d.borderTopStyle==='dashed' && d.color!==g.color
            };
        })()`);
        return {...flags,...forced};
    } finally {
        await command('Emulation.setEmulatedMedia', palette('light'));
        await evaluate('tabColors.api.destroy();tabColors.host.remove();document.documentElement.className="light"');
    }
};
