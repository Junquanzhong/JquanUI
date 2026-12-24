(async () => {
    const api = await JquanUI.import('table', { install: false });
    const host = document.createElement('div');
    document.body.append(host);
    const columns = [
        { key: 'title', type: 'text', editable: true },
        { key: 'readonly' },
        { key: 'score', type: 'number', editable: true }
    ];
    let edits = 0, assertions = 0;
    const data = [{ id: 'a', title: 'Alpha', score: 2 }, { id: 'b', title: 'Beta', score: 9 }];
    const handle = await api.mount(host, { columns, data, onCellEdit: () => { edits++; } });
    const active = () => document.activeElement;
    const panel = () => host.querySelector('[data-role="cell-editor-panel"]');
    const row = () => active().closest('tr')?.dataset.rowKey;
    const widget = (id, key) => host.querySelector(`[data-row-key="${id}"] [data-column-key="${key}"]`);
    const dispatch = (target, key) => target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    const check = (condition, message) => { if (!condition) throw Error(message); assertions++; };
    widget('a', 'title').focus();
    check(dispatch(active(), 'ArrowRight') && active() === widget('a', 'title'), 'disabled by default');
    handle.update({ keyboardNavigation: true });
    window.checkTableNavigation = key => {
        if (key === 'ArrowRight') check(active() === widget('a', 'score'), 'right skips readonly column');
        if (key === 'ArrowDown') check(active() === widget('b', 'score'), 'down keeps the column');
        if (key === 'Enter') check(active() === panel()?.querySelector('input'), 'native Enter activates the editor');
        if (key === 'ArrowLeft') check(active() === panel()?.querySelector('input'), 'arrows in editor stay native');
        if (key === 'Escape') check(!panel() && active() === widget('b', 'score') && edits === 0, 'Escape cancels and restores focus');
    };
    window.finishTableNavigation = () => {
        active().click();
        panel().querySelector('input').value = '22';
        handle.update({ data });
        check(!panel() && active() === widget('b', 'score') && edits === 0, 'rerender restores the edit button and discards the draft');
        check(dispatch(active(), 'Tab'), 'tab remains native');
        host.dir = 'rtl';
        dispatch(active(), 'ArrowRight');
        check(active() === widget('b', 'title'), 'horizontal movement respects RTL');
        host.dir = 'ltr';
        const big = Array.from({ length: 2500 }, (_, i) => ({ id: String(i + 1), title: 'Task', score: i }));
        handle.update({ data: big, virtual: { height: 144, rowHeight: 48, overscan: 0 }, columns: [
            { key: 'score', type: 'number', editable: true }
        ] });
        widget('1', 'score').focus();
        for (let i = 0; i < 27; i++) dispatch(active(), 'ArrowDown');
        const viewport = host.querySelector('[data-table-viewport]');
        check(row() === '28' && viewport.scrollTop > 600, 'virtual key moves beyond the painted rows');
        check(host.querySelectorAll('tbody tr[data-row-key]').length < 10, 'key navigation keeps a bounded window');
        dispatch(active(), 'ArrowUp');
        check(row() === '27', 'virtual navigation also moves back up');
        handle.destroy();
        check(!host.querySelector('table'), 'destroy removes table and its controls');
        host.remove();
        delete window.checkTableNavigation;
        delete window.finishTableNavigation;
        return { assertions };
    };
})
