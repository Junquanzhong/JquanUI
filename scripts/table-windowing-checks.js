async ({ api, check, expectFix }) => {
    const host = document.createElement('div');
    host.style.width = '320px';
    document.body.append(host);
    const data = Array.from({ length: 2500 }, (_, index) => ({ id: index + 1, name: 'Row ' + (index + 1) }));
    let calls = 0, click;
    const rows = () => [...host.querySelectorAll('[data-row-key]')];
    const tick = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const begin = performance.now();
    const options = {
        columns: [{ key: 'id', width: 120 }, { key: 'name', width: 480, render: value => { calls++; return value; } }],
        data, selectable: true,
        virtual: { height: 320, rowHeight: 44, overscan: 3, label: 'Records' },
        onRowClick: row => { click = row.id; }
    };
    let handle;
    try {
        handle = await api.mount(host, options);
        await tick();
        const metrics = { initialRows: rows().length, initialRenderCalls: calls, mountMs: Math.round(performance.now() - begin) };
        if (!expectFix) {
            check(metrics.initialRows === 2500 && metrics.initialRenderCalls === 2500, 'Baseline renders all rows');
            return metrics;
        }
        const viewport = host.querySelector('[data-table-viewport]');
        const head = viewport.querySelector('thead');
        const grid = viewport.querySelector('table');
        const selectAll = viewport.querySelector('[data-role=select-all]');
        const first = rows()[0];
        check(metrics.initialRows <= 17 && metrics.initialRenderCalls === metrics.initialRows, 'Windowed render budget');
        check(viewport.tabIndex === 0 && viewport.getAttribute('aria-label') === 'Records', 'Named keyboard-scrollable viewport');
        check(grid.getAttribute('aria-rowcount') === '2501' && first.getAttribute('aria-rowindex') === '2', 'Logical table indices');
        check(Math.abs(first.getBoundingClientRect().height - 44) < 1, 'Fixed row height');
        const selection = first.querySelector('input');
        selection.focus({ preventScroll: true });
        selection.click();
        check(handle.state().selection[0] === '1', 'Visible selection updates');
        check(selectAll.indeterminate, 'Select-all reflects partial selection');
        viewport.scrollTop = 44 * 2;
        await tick();
        check(rows().includes(first) && document.activeElement === selection, 'Overlapping rows preserve focus');
        viewport.scrollTop = 44 * 1200;
        viewport.scrollLeft = 50;
        await tick();
        const middle = rows();
        metrics.middleRows = middle.length;
        metrics.middleFirst = Number(middle[0].dataset.rowKey);
        check(middle.length <= 17 && metrics.middleFirst === 1198, 'Mid-list window matches scroll offset');
        check(document.activeElement === viewport, 'Evicted focused row transfers focus to viewport');
        check(viewport.scrollLeft > 0, 'Wide columns can scroll horizontally');
        check(Math.abs(head.getBoundingClientRect().top - viewport.getBoundingClientRect().top - viewport.clientTop) < 2, 'Sticky head stays aligned vertically');
        check(Math.abs(head.rows[0].cells[1].getBoundingClientRect().left - middle[0].cells[1].getBoundingClientRect().left) < 1, 'Sticky head and cells share columns');
        check(middle[0].getAttribute('aria-rowindex') === String(metrics.middleFirst + 1), 'Mid-list row index');
        middle[0].cells[1].click();
        check(click === metrics.middleFirst, 'Offscreen row id resolves delegated click');
        const beforeKeyboard = viewport.scrollTop;
        viewport.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true, cancelable: true }));
        await tick();
        check(viewport.scrollTop > beforeKeyboard && Number(rows()[0].dataset.rowKey) > metrics.middleFirst, 'Keyboard moves window');
        const stored = viewport.scrollTop;
        handle.update({ hover: false });
        await tick();
        const current = host.querySelector('[data-table-viewport]');
        check(Math.abs(current.scrollTop - stored) < 1 && current.scrollLeft === 50, 'Update preserves scroll');
        current.scrollTop = current.scrollHeight;
        await tick();
        check(rows().at(-1).dataset.rowKey === '2500', 'Last row reachable');
        check(Math.abs(current.scrollHeight - (2500 * 44 + current.querySelector('thead').offsetHeight)) < 3, 'Scroll height represents the whole set');
        const last = rows().at(-1).querySelector('input');
        last.click();
        check(handle.state().selection.includes('2500'), 'Selection on inserted row');
        handle.setFilter('name', 'Row 20');
        await tick();
        check(host.querySelector('[data-table-viewport]').scrollTop === 0 && rows()[0].dataset.rowKey === '20', 'Filter resets scroll');
        handle.setFilter('name', '');
        const sortedViewport = host.querySelector('[data-table-viewport]');
        sortedViewport.scrollTop = 4400;
        viewport.ownerDocument.activeElement?.blur();
        host.querySelector('[data-sort-key=id]').click();
        check(host.querySelector('[data-table-viewport]').scrollTop === 0, 'Sort resets scroll');
        handle.update({ pagination: { page: 2, pageSize: 20 } });
        const page = host.querySelector('[data-table-viewport]');
        check(rows()[0].dataset.rowKey === '21' && page.querySelector('table').getAttribute('aria-rowcount') === '21', 'Window uses the current local page');
        page.querySelector('[data-role=select-all]').click();
        check(handle.state().selection.includes('40') && !handle.state().selection.includes('41'), 'Select all covers unmounted rows in the current page');
        handle.update({ pagination: null, data: data.slice(0, 5), virtual: false });
        check(!host.querySelector('[data-table-viewport]'), 'Windowing can be disabled');
        handle.setFilter('name', '');
        check(rows().length === 5, 'Default rendering still renders all rows');
        handle.update({ data, virtual: true });
        const retiring = host.querySelector('[data-table-viewport]');
        retiring.scrollTop = 4400;
        retiring.dispatchEvent(new Event('scroll'));
        const callsBeforeDestroy = calls;
        check(handle.destroy(), 'Destroy returns true');
        await tick();
        check(!host.firstChild && handle.state() === null && callsBeforeDestroy === calls, 'Destroy cancels pending viewport work');
        return metrics;
    } finally {
        handle?.destroy();
        host.remove();
    }
}
