(async () => {
    const api = await JquanUI.import('table', { install: false });
    let assertions = 0;
    const check = (value, message) => { if (!value) throw Error(message); assertions++; };
    const host = document.createElement('div');
    document.body.append(host);
    const select = '[data-role="boolean-switch"]';
    const widget = id => host.querySelector(`[data-row-key="${id}"] ${select}`);
    const first = Object.freeze({ id: 'off', enabled: false, read: true });
    let data = [first, { id: 'empty', enabled: null, read: false }, { id: 'legacy', enabled: 'false' },
        { id: 'duplicate', enabled: true }, { id: 'duplicate', enabled: false }, { enabled: true }];
    const columns = [
        { key: 'enabled', title: 'Enabled <b>', type: 'boolean', editable: true, emptyText: '<none>', booleanLabels: { false: '<off>' } },
        { key: 'read', type: 'boolean' },
        { key: 'override', type: 'boolean', editable: true, render: () => '<em>override</em>' }
    ];
    const requests = [], errors = [];
    let rowClicks = 0;
    const handle = await api.mount(host, {
        data, columns, selectable: true, onRowClick: () => rowClicks++,
        onCellEdit: (edit, handle, signal) => new Promise((resolve, reject) => requests.push({ edit, handle, signal, resolve, reject })),
        onCellEditError: (error, edit, instance) => errors.push({ error, edit, instance })
    });
    const switchNode = widget('off');
    check(host.querySelectorAll(select).length === 1 && switchNode.matches('[role="switch"][aria-checked="false"]'), 'only known booleans with a unique id are editable');
    check(switchNode.textContent === '<off>' && !switchNode.querySelector('off') && switchNode.getAttribute('aria-label') === 'Enabled <b> — off', 'escape label and name the switch');
    check(host.querySelector('[data-row-key="empty"]').textContent.includes('<none>') && host.querySelector('[data-row-key="legacy"]').textContent.includes('<none>'), 'null and strings are not coerced');
    check(host.querySelector('[data-row-key="off"] td:nth-child(3)').textContent === 'On' && host.querySelector('td em').textContent === 'override', 'read-only labels and custom rendering');
    switchNode.focus();
    window.finishBooleanTableCheck = async () => {
        check(requests.length === 1 && requests[0].edit.value === true && requests[0].edit.previousValue === false && requests[0].edit.row === first && requests[0].handle === handle, 'Space activates and Enter is ignored while saving');
        check(rowClicks === 0 && first.enabled === false && switchNode.getAttribute('aria-checked') === 'false' && switchNode.getAttribute('aria-busy') === 'true', 'pending edits do not mutate data or click rows');
        requests[0].reject(new Error('save failed'));
        await Promise.resolve();
        check(errors.length === 1 && errors[0].error.message === 'save failed' && !switchNode.hasAttribute('aria-busy') && switchNode.getAttribute('aria-checked') === 'false', 'rejection unlocks original value');
        switchNode.click();
        data = [{ ...first, enabled: true }, ...data.slice(1)];
        handle.update({ data });
        check(widget('off').getAttribute('aria-checked') === 'true' && widget('off').getAttribute('aria-busy') === 'true' && document.activeElement === widget('off'), 'host commit preserves switch focus and pending state');
        requests[1].resolve();
        await Promise.resolve();
        check(!widget('off').hasAttribute('aria-busy'), 'resolve releases replacement switch');
        host.querySelector('[data-sort-key="enabled"]').click();
        check(host.querySelector('tbody tr').dataset.rowKey === 'empty' && rowClicks === 0, 'sort still uses raw values');
        handle.update({ columns, data: Array.from({ length: 2500 }, (_, i) => ({ id: i + 1, enabled: i % 2 === 0 })), virtual: { height: 240, rowHeight: 48 }, selectable: true });
        const viewport = host.querySelector('[data-table-viewport]');
        const initialCount = host.querySelectorAll(select).length;
        viewport.scrollTop = 48 * 1200;
        viewport.dispatchEvent(new Event('scroll'));
        await new Promise(requestAnimationFrame);
        const middle = host.querySelector(select);
        const id = middle.closest('tr').dataset.rowKey;
        middle.click();
        check(initialCount < 20 && Number(id) > 100 && requests[2].edit.rowId === id && requests[2].edit.value === !requests[2].edit.row.enabled, 'recycled virtual rows dispatch their own value');
        middle.closest('tr').querySelector('[data-role="row-select"]').click();
        check(handle.state().selection.includes(id), 'virtual selection still works');
        handle.destroy();
        check(requests[2].signal.aborted && !host.querySelector(select) && handle.state() === null, 'destroy aborts pending edit');
        requests[2].reject(new Error('late failure'));
        await Promise.resolve();
        check(errors.length === 1, 'retired instance ignores late edit failure');
        host.remove();
        return { assertions, initialCount };
    };
})
