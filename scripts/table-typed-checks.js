(async () => {
    const api = await JquanUI.import('table', { install: false });
    let assertions = 0;
    const check = (value, message) => { if (!value) throw Error(message); assertions++; };
    const host = document.createElement('div');
    document.body.append(host);
    const columns = [
        { key: 'amount', type: 'number', editable: true, filterable: true, locale: 'en-US', numberFormat: { style: 'currency', currency: 'USD' } },
        { key: 'day', type: 'date', editable: true, filterable: true },
        { key: 'slot', type: 'datetime', editable: true, filterable: true },
        { key: 'status', type: 'select', editable: true, filterable: true, options: [{ value: 'open', label: '<Open>' }, { value: 'done', label: 'Done' }] },
        { key: 'tags', type: 'multiSelect', editable: true, filterable: true, options: [{ value: 'A' }, { value: 'AA' }] }
    ];
    const initial = Object.freeze({ id: 'a', amount: 100, day: '2026-01-01', slot: '2026-01-01T08:30', status: 'open', tags: ['AA'] });
    let data = [initial,
        { id: 'b', amount: 9, day: '2026-02-01', slot: '2026-02-01T00:30', status: 'done', tags: ['A', 'AA'] },
        { id: 'c', amount: 0, day: '2026-02-30', slot: '2026-02-01T24:00', status: null, tags: [] }];
    const edits = [], errors = [];
    let fail = false, rowClicks = 0;
    const handle = await api.mount(host, { columns, data, onRowClick: () => rowClicks++, onCellEdit: async (edit, table) => {
        edits.push(edit);
        if (fail) throw Error('not saved');
        data = data.map(row => row.id === edit.rowId ? { ...row, [edit.key]: edit.value } : row);
        table.update({ data });
    }, onCellEditError: error => errors.push(error.message) });
    const rows = () => Array.from(host.querySelectorAll('tbody tr[data-row-key]'), row => row.dataset.rowKey).join('');
    const control = (id, key) => host.querySelector(`[data-row-key="${id}"] [data-column-key="${key}"]`);
    const filter = (key, value) => handle.setFilter(key, value);
    check(control('a', 'amount').textContent === '$100.00' && control('c', 'amount').textContent === '$0.00', 'format numbers and preserve zero');
    check(control('a', 'status').textContent === '<Open>' && !control('a', 'status').querySelector('open'), 'option labels are text');
    check(control('c', 'day').textContent === '—' && control('c', 'slot').textContent === '—', 'invalid calendar values are empty');
    host.querySelector('[data-sort-key="amount"]').click();
    check(rows() === 'cba', 'sort by numeric value, not currency display');
    filter('amount', '0..9');
    check(rows() === 'cb', 'inclusive number range');
    filter('amount', '10..2');
    check(rows() === 'cb', 'invalid range preserves last filter');
    filter('amount', '');
    filter('day', '2026-02-01..');
    check(rows() === 'b', 'open ended date range');
    filter('day', '');
    filter('slot', '2026-01-01');
    check(rows() === 'a', 'date-time filters group by local calendar day');
    filter('slot', '');
    const choice = host.querySelector('select[data-filter-key="status"]');
    choice.value = 'done';
    choice.dispatchEvent(new Event('change'));
    check(rows() === 'b' && handle.state().filters.status === 'done', 'select filter commits raw option ID');
    filter('status', '');
    filter('tags', 'A');
    check(rows() === 'b', 'multi-select uses exact membership, not substring');
    filter('tags', '');
    const panel = () => host.querySelector('[data-role="cell-editor-panel"]');
    const key = (node, name) => node.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
    control('a', 'amount').click();
    check(!!panel(), 'numeric editor opens: ' + control('a', 'amount')?.outerHTML);
    panel().querySelector('input').value = '2';
    key(panel().querySelector('input'), 'Escape');
    check(!panel() && !edits.length && document.activeElement === control('a', 'amount'), 'Escape cancels and restores focus');
    control('a', 'amount').click();
    panel().querySelector('input').value = '12.5';
    key(panel().querySelector('input'), 'Enter');
    await Promise.resolve();
    check(edits[0].type === 'number' && edits[0].previousValue === 100 && edits[0].value === 12.5 && initial.amount === 100 && control('a', 'amount').textContent === '$12.50', 'controlled numeric commit');
    fail = true;
    control('a', 'day').click();
    panel().querySelector('input').value = '2026-04-05';
    panel().querySelector('button').click();
    await Promise.resolve();
    check(edits[1].value === '2026-04-05' && errors[0] === 'not saved' && control('a', 'day').textContent === '2026-01-01', 'rejection preserves old date');
    fail = false;
    control('a', 'slot').click();
    panel().querySelector('input').value = '2026-03-01T16:20';
    key(panel().querySelector('input'), 'Enter');
    await Promise.resolve();
    check(data[0].slot === '2026-03-01T16:20', 'local date-time round trip without timezone conversion');
    control('a', 'status').click();
    panel().querySelector('select').value = 'done';
    key(panel().querySelector('select'), 'Enter');
    await Promise.resolve();
    check(data[0].status === 'done' && control('a', 'status').textContent === 'Done', 'single select writes raw ID');
    control('a', 'tags').click();
    for (const item of panel().querySelector('select').options) item.selected = true;
    panel().querySelector('button').click();
    await Promise.resolve();
    check(data[0].tags.join(',') === 'A,AA' && rowClicks === 0, 'multiselect writes ID array without row click');
    handle.destroy();
    let payload;
    const remote = await api.mount(host, { columns, remote: { enabled: true, load(request) { payload = request; return data; } } });
    const minimum = host.querySelector('[data-range-key="amount"][data-range-part="min"]');
    minimum.value = '9';
    key(minimum, 'Enter');
    await Promise.resolve();
    check(payload.reason === 'filter' && payload.filters.amount === '9..', 'remote payload keeps the string range contract');
    remote.destroy();
    let textRows = [
        { id: 'a', title: '<Alpha>', notes: '\nFirst\nSecond <em>', url: 'https://example.com/docs?a=1&b=2' },
        { id: 'b', title: 'Beta', notes: null, url: 'mailto:help@example.com' },
        { id: 'c', title: 'Gamma', notes: 'another', url: '/docs' }
    ];
    const textColumns = [{ key: 'title', type: 'text', editable: true, filterable: true },
        { key: 'notes', type: 'longText', editable: true, filterable: true }, { key: 'url', type: 'link', editable: true }];
    let lastEdit;
    const cellEditorLabels = { invalidLink: 'Link error', invalidMedia: 'Image error', invalidContact: 'Contact error', invalidColor: 'Color error' };
    const textTable = await api.mount(host, {
        columns: textColumns, data: textRows, cellEditorLabels, onRowClick: () => rowClicks++,
        onCellEdit(edit, table) {
            lastEdit = edit;
            textRows = textRows.map(row => row.id === edit.rowId ? { ...row, [edit.key]: edit.value } : row);
            table.update({ data: textRows });
        }
    });
    check(control('a', 'title').textContent === '<Alpha>' && !control('a', 'title').querySelector('alpha'), 'text stays literal');
    const link = host.querySelector('a[data-role="cell-link"]');
    check(host.querySelectorAll('a[data-role="cell-link"]').length === 1 &&
        link.href === textRows[0].url && link.target === '_blank' && link.rel.includes('noopener'), 'only absolute HTTP(S) links activate');
    link.addEventListener('click', event => event.preventDefault(), { once: true });
    link.click();
    check(rowClicks === 0 && !panel(), 'link navigation does not edit or call row click');
    control('a', 'notes').click();
    const textarea = panel().querySelector('textarea');
    check(textarea.value === textRows[0].notes, 'initial multiline value including first newline is preserved');
    textarea.click();
    textarea.value = '  Draft\nSecond line\n';
    key(textarea, 'Enter');
    check(!!panel() && !lastEdit && rowClicks === 0, 'plain Enter in textarea does not save or trigger row');
    textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
    await Promise.resolve();
    check(lastEdit.type === 'longText' && lastEdit.value === '  Draft\nSecond line\n', 'Control+Enter saves newlines');
    textTable.setFilter('notes', 'second line');
    check(rows() === 'a', 'long text filter matches the original text');
    textTable.setFilter('notes', '');
    control('a', 'url').click();
    check(link.hidden || host.querySelector('a[data-role="cell-link"]').hidden, 'link preview is hidden while editing');
    const url = panel().querySelector('input');
    url.value = 'ftp://example.com/docs';
    key(url, 'Enter');
    check(!!panel() && url.validationMessage === cellEditorLabels.invalidLink && lastEdit.type === 'longText', 'unsupported link cannot be saved');
    url.value = 'https://example.org/new';
    key(url, 'Enter');
    await Promise.resolve();
    check(lastEdit.type === 'link' && host.querySelector('a[data-role="cell-link"]').href === 'https://example.org/new', 'valid link saves and renders');
    control('a', 'title').click();
    panel().querySelector('input').value = '';
    key(panel().querySelector('input'), 'Enter');
    await Promise.resolve();
    check(lastEdit.type === 'text' && lastEdit.value === null && control('a', 'title').textContent === '—', 'clear explicit text to null');
    textTable.update({ data: Array.from({ length: 2500 }, (_, i) => ({ id: String(i + 1), notes: 'line\n'.repeat(14), url: 'https://example.org/' + i })), virtual: { height: 240, rowHeight: 48 } });
    const vp = host.querySelector('[data-table-viewport]');
    control('1', 'notes').click();
    check(panel().querySelector('textarea').rows === 1, 'virtual multiline editor is compact');
    vp.scrollTop = 48 * 1200;
    vp.dispatchEvent(new Event('scroll'));
    await new Promise(requestAnimationFrame);
    check(!panel() && document.activeElement === vp && host.querySelectorAll('tbody tr[data-row-key]').length < 20, 'virtual recycling drops draft and restores viewport focus');
    textTable.destroy();
    let contacts = [
        { id: 'a', email: 'team@example.com', phone: '+86 138-0013-8000', rating: 4 },
        { id: 'b', email: 'invalid', phone: '12', rating: 0 },
        { id: 'c', email: null, phone: '(010) 1234-5678', rating: 6 }
    ];
    const contactTable = await api.mount(host, {
        columns: [
            { key: 'email', type: 'email', editable: true },
            { key: 'phone', type: 'phone', editable: true },
            { key: 'rating', type: 'rating', ratingMax: 5, editable: true }
        ],
        data: contacts, cellEditorLabels,
        onCellEdit(edit, table) {
            lastEdit = edit;
            contacts = contacts.map(row => row.id === edit.rowId ? { ...row, [edit.key]: edit.value } : row);
            table.update({ data: contacts });
        }
    });
    check(host.querySelectorAll('[data-role="cell-contact"]').length === 6 &&
        host.querySelectorAll('a[data-role="cell-contact"]').length === 3 &&
        host.querySelector('a[data-role="cell-contact"][href="mailto:team@example.com"]') &&
        host.querySelector('a[data-role="cell-contact"][href="tel:+8613800138000"]') &&
        host.querySelector('a[data-role="cell-contact"][href="tel:01012345678"]'), 'email and phone use validated contact links');
    const clampedRating = host.querySelector('[data-row-key="c"] [data-role="cell-rating"]');
    check(host.querySelector('[data-row-key="b"] [data-role="cell-contact"]').tagName === 'SPAN' &&
        clampedRating?.getAttribute('aria-label') === '5/5', 'invalid contacts remain text and rating clamps its display: ' + host.innerHTML.slice(-1800));
    const rating = host.querySelector('[data-row-key="a"] [data-column-key="rating"]');
    rating.click();
    const ratingInput = panel().querySelector('input');
    ratingInput.value = '3.5';
    key(ratingInput, 'Enter');
    check(!!panel() && ratingInput.validity.stepMismatch, 'ratings reject non-integers');
    ratingInput.value = '5';
    key(ratingInput, 'Enter');
    await Promise.resolve();
    check(lastEdit.type === 'rating' && lastEdit.value === 5 && contacts[0].rating === 5 &&
        host.querySelector('[data-row-key="a"] [data-role="cell-rating"]').getAttribute('aria-label') === '5/5', 'rating saves an integer within its configured maximum');
    const email = host.querySelector('[data-row-key="a"] [data-column-key="email"]');
    email.click();
    const emailInput = panel().querySelector('input');
    emailInput.value = 'bad';
    key(emailInput, 'Enter');
    check(!!panel() && emailInput.validationMessage === cellEditorLabels.invalidContact, 'invalid email stays in the editor');
    emailInput.value = 'new@example.com';
    key(emailInput, 'Enter');
    await Promise.resolve();
    check(lastEdit.type === 'email' && contacts[0].email === 'new@example.com' &&
        host.querySelector('[data-row-key="a"] a[data-role="cell-contact"]').href === 'mailto:new@example.com', 'valid email commits and renders a mailto link');
    contactTable.update({ data: [{ id: 'a', rating: null }] });
    check(control('a', 'rating').textContent === '—', 'missing rating is not zero');
    contactTable.destroy();
    let visualRows = [{ id: 'a', progress: 40, color: '#0f766e' }, { id: 'b', progress: 0, color: '#fff' }, { id: 'c', progress: 120, color: 'red' }];
    const visualTable = await api.mount(host, {
        columns: [
            { key: 'progress', type: 'progress', editable: true, progressMax: 100, progressLabel: '{value}%' },
            { key: 'color', type: 'color', editable: true }
        ],
        data: visualRows, cellEditorLabels,
        onCellEdit(edit, table) {
            lastEdit = edit;
            visualRows = visualRows.map(row => row.id === edit.rowId ? { ...row, [edit.key]: edit.value } : row);
            table.update({ data: visualRows });
        }
    });
    check(host.querySelector('[data-row-key="a"] [data-role="cell-progress"]').getAttribute('aria-label') === '40%' &&
        host.querySelector('[data-row-key="a"] [data-role="cell-color"] [style*="0f766e"]'), 'progress and color render their configured values');
    check(host.querySelector('[data-row-key="c"] [data-role="cell-progress"]').getAttribute('aria-label') === '100%' &&
        host.querySelector('[data-row-key="c"] [data-role="cell-color"]').textContent === '—', 'progress clamps display and invalid colors stay empty');
    const progress = host.querySelector('[data-row-key="a"] [data-column-key="progress"]');
    progress.click();
    const progressInput = panel().querySelector('input');
    progressInput.value = '101';
    key(progressInput, 'Enter');
    check(!!panel() && progressInput.validity.rangeOverflow, 'progress rejects out-of-range edits');
    progressInput.value = '75';
    key(progressInput, 'Enter');
    await Promise.resolve();
    check(lastEdit.type === 'progress' && lastEdit.value === 75 && visualRows[0].progress === 75, 'progress commits a bounded number');
    const color = host.querySelector('[data-row-key="a"] [data-column-key="color"]');
    color.click();
    const colorInput = panel().querySelector('input');
    colorInput.value = '#ef4444';
    key(colorInput, 'Enter');
    await Promise.resolve();
    check(lastEdit.type === 'color' && visualRows[0].color === '#ef4444' &&
        host.querySelector('[data-row-key="a"] [data-role="cell-color"] [style*="ef4444"]'), 'color commits a hex value');
    control('b', 'color').click();
    check(panel().querySelector('input').value === '#ffffff', 'short hex expands without changing the hue');
    key(panel().querySelector('input'), 'Escape');
    visualTable.update({ data: [{ id: 'a', progress: null, color: '#ff008080' }, { id: 'b', progress: ' ', color: '#12345' }] });
    check(control('a', 'progress').textContent === '—' && control('b', 'progress').textContent === '—' &&
        control('b', 'color').textContent === '—', 'empty progress and five-digit hex are not valid values');
    control('a', 'color').click();
    const alpha = panel().querySelector('input');
    check(alpha.value === '#ff008080', 'editing preserves alpha');
    alpha.value = '#1234567';
    key(alpha, 'Enter');
    check(!!panel() && alpha.validationMessage === cellEditorLabels.invalidColor, 'invalid seven-digit hex cannot be saved');
    alpha.value = '#0f08';
    key(alpha, 'Enter');
    await Promise.resolve();
    check(lastEdit.value === '#0f08', 'short hex with alpha can be saved');
    visualTable.destroy();
    const pixel = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const local = '/examples/video-bg-lake.webp';
    let mediaRows = [
        { id: 'a', image: pixel, avatar: local },
        { id: 'b', image: 'javascript:alert(1)', avatar: null },
        { id: 'c', image: '/missing-preview.webp', avatar: '../images/success.svg' }
    ];
    const mediaTable = await api.mount(host, {
        columns: [
            { key: 'image', type: 'image', editable: true, imageAlt: 'Preview', emptyText: '<Missing>' },
            { key: 'avatar', type: 'avatar', editable: true, imageAlt: 'Person' }
        ],
        data: mediaRows, cellEditorLabels,
        onCellEdit(edit, table) {
            lastEdit = edit;
            mediaRows = mediaRows.map(row => row.id === edit.rowId ? { ...row, [edit.key]: edit.value } : row);
            table.update({ data: mediaRows });
        }
    });
    const image = control('a', 'image');
    const photo = image.querySelector('img[alt="Preview"]');
    check(photo?.src === pixel && photo.loading === 'lazy' &&
        control('a', 'avatar').querySelector('img.rounded-full')?.getAttribute('src') === local, 'image and avatar render accepted sources');
    check(!image.getAttribute('aria-label').includes('data:') && image.getAttribute('aria-label').includes('Preview'), 'accessible labels omit data payloads');
    check(control('b', 'image').textContent === '<Missing>' && control('b', 'avatar').textContent === '—', 'unsupported and empty media show placeholders');
    await photo.decode();
    for (let i = 0; i < 60 && control('c', 'image').querySelector('img'); i++) await new Promise(resolve => setTimeout(resolve, 30));
    check(photo.naturalWidth === 1 && control('c', 'image').textContent === '<Missing>' &&
        !control('c', 'image').children.length && mediaRows[2].image === '/missing-preview.webp', 'real load failure falls back to literal text without mutation');
    image.click();
    const imageInput = panel().querySelector('input');
    const beforeMedia = lastEdit;
    for (const invalid of ['javascript:alert(1)', '//example.org/x', '\\\\example.org\\x', '/bad path', 'data:image/svg+xml;base64,AAAA', 'https://', 'ftp://example.org/x']) {
        imageInput.value = invalid;
        key(imageInput, 'Enter');
        check(!!panel() && !imageInput.validity.valid && imageInput.validationMessage === cellEditorLabels.invalidMedia &&
            lastEdit === beforeMedia, 'rejected image must not submit: ' + invalid);
    }
    imageInput.value = './examples/video-bg-lake.webp';
    imageInput.dispatchEvent(new Event('input'));
    check(imageInput.validity.valid && imageInput.inputMode === 'url', 'correcting a relative URL clears the error');
    key(imageInput, 'Enter');
    await Promise.resolve();
    check(lastEdit.type === 'image' && mediaRows[0].image === './examples/video-bg-lake.webp', 'relative image edit commits without rewriting');
    control('a', 'avatar').click();
    const avatarInput = panel().querySelector('input');
    avatarInput.value = location.origin + local;
    key(avatarInput, 'Enter');
    await Promise.resolve();
    check(lastEdit.type === 'avatar' && mediaRows[0].avatar === location.origin + local, 'absolute avatar edit commits');
    control('a', 'avatar').click();
    panel().querySelector('input').value = ' ';
    key(panel().querySelector('input'), 'Enter');
    await Promise.resolve();
    check(lastEdit.type === 'avatar' && lastEdit.value === null && control('a', 'avatar').textContent === '—', 'clearing an avatar submits null');
    mediaTable.update({ virtual: { height: 240, rowHeight: 48 }, data: Array.from({ length: 2500 }, (_, i) => ({ id: String(i), image: local })) });
    const viewport = host.querySelector('[data-table-viewport]');
    viewport.scrollTop = 1200 * 48;
    viewport.dispatchEvent(new Event('scroll'));
    await new Promise(requestAnimationFrame);
    const recycled = control('1200', 'image');
    check(recycled && host.querySelectorAll('img').length < 20, 'virtual media remains bounded after scrolling');
    recycled.querySelector('img').dispatchEvent(new Event('error'));
    check(recycled.textContent === '<Missing>', 'recycled rows inherit the fallback listener');
    mediaTable.destroy();
    const detached = document.createElement('img');
    detached.dataset.role = 'cell-media';
    host.append(detached);
    detached.dispatchEvent(new Event('error'));
    check(detached.isConnected, 'destroy removes the captured media error listener');
    let tasks = [
        { id: 'a', owner: 'p1', labels: ['test', 'ux', 'test'], file: './docs/June%20notes.txt?rev=4#part' },
        { id: 'b', owner: 'p10', labels: ['ux2'], file: 'data:text/plain,abc' },
        { id: 'c', owner: 'former', labels: ['legacy'], file: 'https://example.org/%3Cnote%3E.pdf' },
        { id: 'd', owner: null, labels: [], file: null }
    ];
    const taskEdits = [];
    const taskTable = await api.mount(host, {
        columns: [
            { key: 'owner', type: 'person', editable: true, filterable: true, options: [
                { value: 'p1', label: 'Ada', avatar: local },
                { value: 'p10', label: '<Lin>', avatar: '//example.org/invalid' }
            ] },
            { key: 'labels', type: 'tags', editable: true, filterable: true, options: [
                { value: 'ux', label: '<UX>' }, { value: 'test', label: 'QA' }, { value: 'ux2', label: 'UX II' }
            ] },
            { key: 'file', type: 'attachment', editable: true, filterable: true }
        ],
        data: tasks, keyboardNavigation: true,
        cellEditorLabels: { editAttachment: 'File', invalidAttachment: 'File error' },
        onRowClick: () => rowClicks++,
        onCellEdit(edit, table) {
            taskEdits.push(edit);
            if (fail) throw Error('task edit failed');
            tasks = tasks.map(row => row.id === edit.rowId ? { ...row, [edit.key]: edit.value } : row);
            table.update({ data: tasks });
        },
        onCellEditError: error => errors.push(error.message)
    });
    const owner = control('a', 'owner');
    const portrait = owner.querySelector('img');
    check(portrait?.getAttribute('src') === local && portrait.alt === '' && owner.textContent === 'Ada', 'person renders a decorative avatar and name');
    portrait.dispatchEvent(new Event('error'));
    check(owner.querySelector('[aria-hidden]').textContent === 'A', 'missing person image falls back to an initial');
    check(!control('b', 'owner').querySelector('img,lin') && control('b', 'owner').getAttribute('aria-label').endsWith('<Lin>'), 'person labels are literal and unsupported avatars never load');
    check(control('a', 'labels').querySelectorAll('[data-role=cell-tag]').length === 2 &&
        !control('a', 'labels').querySelector('ux') && tasks[0].labels.length === 3, 'display unique tags without mutating the row');
    check(control('c', 'owner').textContent.includes('former') && control('c', 'labels').textContent === 'legacy' &&
        control('d', 'owner').textContent === '—' && control('d', 'labels').textContent === '—', 'unknown ids are visible and empty fields use placeholders');
    const fileView = id => control(id, 'file').previousElementSibling;
    check(fileView('a').textContent === 'June notes.txt' && fileView('a').getAttribute('href') === tasks[0].file &&
        fileView('a').rel.includes('noopener') && control('a', 'file').textContent === 'File', 'attachment keeps the URL but displays a decoded filename');
    check(fileView('b').tagName === 'SPAN' && fileView('b').textContent === '—' && fileView('c').textContent === '<note>.pdf' &&
        !fileView('c').querySelector('note'), 'attachment filters schemes and escapes decoded names');
    fileView('a').addEventListener('click', event => event.preventDefault(), { once: true });
    fileView('a').click();
    check(!panel() && rowClicks === 0, 'opening an attachment never starts editing or invokes the row');
    const ownerFilter = host.querySelector('select[data-filter-key=owner]');
    ownerFilter.value = 'p1';
    ownerFilter.dispatchEvent(new Event('change'));
    check(rows() === 'a', 'person filter compares whole IDs');
    taskTable.setFilter('owner', '');
    taskTable.setFilter('labels', 'ux');
    check(rows() === 'a', 'tags filter matches membership not a substring');
    taskTable.setFilter('labels', '');
    control('c', 'owner').click();
    check(panel().querySelector('select').value === 'former', 'unknown person remains selected');
    panel().querySelector('select').value = 'p10';
    key(panel().querySelector('select'), 'Enter');
    await Promise.resolve();
    check(taskEdits.at(-1).type === 'person' && tasks[2].owner === 'p10', 'person commits an ID instead of a label');
    control('c', 'owner').click();
    panel().querySelector('select').value = '';
    key(panel().querySelector('select'), 'Enter');
    await Promise.resolve();
    check(tasks[2].owner === null, 'clearing person submits null');
    control('a', 'labels').click();
    check(document.activeElement === panel().querySelector('input') && panel().querySelectorAll('input:checked').length === 2, 'tag checkboxes open focused with the current choices');
    panel().querySelector('[value=ux2]').click();
    key(panel().querySelector('[value=ux2]'), 'Escape');
    check(!panel() && taskEdits.length === 2 && document.activeElement === control('a', 'labels'), 'tag cancel drops changes and restores focus');
    control('a', 'labels').click();
    panel().querySelector('[value=ux2]').click();
    key(panel().querySelector('[value=ux2]'), 'Enter');
    await Promise.resolve();
    check(taskEdits.at(-1).type === 'tags' && tasks[0].labels.join(',') === 'test,ux,ux2', 'tags maintain prior order and append new IDs without duplicates');
    control('c', 'labels').click();
    panel().querySelector('[value=ux]').click();
    panel().querySelector('button').click();
    await Promise.resolve();
    check(tasks[2].labels.join(',') === 'legacy,ux', 'unknown tags survive changes');
    control('c', 'labels').click();
    panel().querySelectorAll('input:checked').forEach(input => input.click());
    panel().querySelector('button').click();
    await Promise.resolve();
    check(Array.isArray(tasks[2].labels) && !tasks[2].labels.length, 'clearing tags submits an empty array');
    control('a', 'file').click();
    const fileInput = panel().querySelector('input');
    const count = taskEdits.length;
    for (const unsupported of [pixel, '//example.org/path', 'file:///doc.txt', 'javascript:alert(1)']) {
        fileInput.value = unsupported;
        key(fileInput, 'Enter');
        check(!!panel() && fileInput.validationMessage === 'File error' && taskEdits.length === count && fileView('a').hidden, 'unsupported file stays in the editor');
    }
    fileInput.value = './trail-notes.md';
    key(fileInput, 'Enter');
    await Promise.resolve();
    check(taskEdits.at(-1).type === 'attachment' && tasks[0].file === './trail-notes.md' &&
        fileView('a').textContent === 'trail-notes.md', 'relative attachment edits round trip');
    fail = true;
    control('a', 'file').click();
    panel().querySelector('input').value = '';
    panel().querySelector('button').click();
    await Promise.resolve();
    fail = false;
    check(errors.at(-1) === 'task edit failed' && tasks[0].file === './trail-notes.md' && !fileView('a').hidden, 'failed clear retains the file');
    control('a', 'file').click();
    panel().querySelector('input').value = '';
    panel().querySelector('button').click();
    await Promise.resolve();
    check(tasks[0].file === null && fileView('a').textContent === '—' && !rowClicks, 'attachment clears to null with no row click');
    taskTable.update({ virtual: { height: 240, rowHeight: 48 }, data: Array.from({ length: 2500 }, (_, i) => ({ ...tasks[0], id: String(i) })) });
    control('0', 'labels').click();
    const taskViewport = host.querySelector('[data-table-viewport]');
    taskViewport.scrollTop = 1200 * 48;
    taskViewport.dispatchEvent(new Event('scroll'));
    await new Promise(requestAnimationFrame);
    check(!panel() && control('1200', 'labels')?.querySelectorAll('[data-role=cell-tag]').length === 3 &&
        host.querySelectorAll('[data-role=cell-person]').length < 20, 'virtual recycling closes tag draft and bounds person cells');
    taskTable.destroy();

    // Dispatch real DOM clipboard events with a private DataTransfer, not the OS clipboard.
    const clip = (node, text) => {
        node.focus({ preventScroll: true });
        const clipboardData = new DataTransfer();
        if (text !== undefined) clipboardData.setData('text/plain', text);
        const event = new ClipboardEvent(text === undefined ? 'copy' : 'paste', { clipboardData, bubbles: true, cancelable: true });
        node.dispatchEvent(event);
        return event.defaultPrevented ? clipboardData.getData('text/plain') : undefined;
    };
    const pasteRows = ['a', 'b', 'c'].map((id, index) => ({
        id, amount: [10, 3, 5][index], enabled: true, notes: 'A\t"B"\nC', owner: 'lin', tags: ['qa', 'ux'], day: '2026-12-01', rating: 3, fixed: 'x'
    }));
    const pasteColumns = [
        { key: 'amount', type: 'number', numberFormat: { style: 'currency', currency: 'USD' }, filterable: true },
        { key: 'hidden', type: 'text', hidden: true },
        { key: 'enabled', type: 'boolean' },
        { key: 'notes', type: 'longText' },
        { key: 'owner', type: 'person', options: [{ value: 'lin', label: 'Lin' }, { value: 'chen', label: 'Chen' }] },
        { key: 'tags', type: 'tags', options: [{ value: 'qa' }, { value: 'ux' }] },
        { key: 'day', type: 'date' },
        { key: 'rating', type: 'rating' },
        { key: 'fixed', type: 'text', editable: false }
    ].map(column => ({ editable: true, ...column }));
    const batches = [], problems = [];
    let singleEdits = 0;
    const pasteTable = await api.mount(host, {
        columns: pasteColumns, data: pasteRows, selectable: true,
        onCellEdit() { singleEdits++; },
        onPaste(edits) { batches.push(edits); },
        onPasteError(error) { problems.push(error); }
    });
    const copy = field => clip(control('a', field));
    const paste = (field, text) => clip(control('a', field), text);
    check(copy('amount') === undefined && paste('amount', '9') === undefined && !batches.length, 'clipboard disabled by default');
    pasteTable.update({ clipboard: true });
    check(copy('amount') === '10' && copy('owner') === 'lin' && copy('enabled') === 'true', 'copy raw values instead of labels or currency');
    const selection = window.getSelection();
    const selectionTarget = control('a', 'amount');
    selectionTarget.focus();
    selection.selectAllChildren(selectionTarget);
    check(copy('amount') === undefined, 'copy leaves a user text selection intact');
    selection.removeAllRanges();
    const quoted = copy('notes'), tagText = copy('tags');
    check(quoted === '"A\t""B""\nC"' && tagText === '"[""qa"",""ux""]"', 'TSV copy quotes multi-line and array values');
    paste('notes', quoted);
    paste('tags', tagText);
    check(!batches.length && !problems.length, 'unchanged values round-trip without writes');
    control('a', 'amount').click();
    check(clip(panel().querySelector('input'), '7') === undefined, 'input keeps native paste');
    key(panel().querySelector('input'), 'Escape');
    const block = '0\tfalse\t"Hello\t""world""\nline"\tchen\tux,ux\t2026-12-22\t4\r\n-1.5\t0\t\t\t\t\t0\r\n';
    paste('amount', block);
    const first = batches[0];
    check(first?.length === 14 && !singleEdits && first[0].value === 0 && first[1].value === false &&
        first[2].value === 'Hello\t"world"\nline' && first[3].value === 'chen' && first[4].value.join() === 'ux' &&
        first[5].value === '2026-12-22' && first[6].value === 4, 'one typed batch skips hidden columns and decodes TSV');
    check(first[7].rowId === 'b' && first[7].value === -1.5 && first[9].value === null && first[10].value === null &&
        first[11].value.length === 0 && first[12].value === null && first[13].value === 0 && pasteRows[0].amount === 10, 'clear semantics and no implicit mutation');
    check(control('a', 'amount').getAttribute('aria-busy') === 'true', 'pending batch locks edited cells');
    paste('enabled', '0');
    check(problems.at(-1)?.code === 'busy' && batches.length === 1, 'overlapping batch is rejected');
    await Promise.resolve();
    check(!control('a', 'amount').hasAttribute('aria-disabled'), 'settled batch unlocks controls');
    const rejects = (field, text, code, row, column) => {
        const count = problems.length;
        paste(field, text);
        const e = problems.at(-1);
        check(problems.length === count + 1 && e.code === code && e.row === row && e.column === column && batches.length === 1,
            'reject whole block ' + field + ' ' + code + ' at ' + row + ':' + column + ' got ' + JSON.stringify(e));
    };
    rejects('amount', '5\t0\n8\tmaybe', 'value', 2, 2);
    rejects('amount', '7\n0x10', 'value', 2, 1);
    rejects('enabled', '', 'value', 1, 1);
    rejects('notes', '"open', 'format', 1, 1);
    rejects('amount', '7\t0\n4', 'format', 2, 2);
    rejects('amount', '7\n8\n9\n10', 'bounds', 4, 1);
    rejects('rating', '4\ttext', 'readonly', 1, 2);
    rejects('rating', '2.5', 'value', 1, 1);
    rejects('day', '2026-02-29', 'value', 1, 1);
    rejects('owner', 'Chen', 'value', 1, 1);
    rejects('tags', 'qa,missing', 'value', 1, 1);
    rejects('notes', 'x'.repeat(262145), 'limit');
    rejects('notes', 'x\n'.repeat(1001), 'limit', 1001, 1);
    host.querySelector('[data-sort-key=amount]').click();
    pasteTable.setFilter('amount', '4..');
    clip(control('c', 'amount'), '8\n9');
    check(batches.at(-1).map(edit => edit.rowId).join() === 'c,a', 'paste follows sorted filtered visible order');
    await Promise.resolve();
    pasteTable.setFilter('amount', '');
    pasteTable.update({ pagination: { page: 1, pageSize: 2 } });
    clip(control('c', 'amount'), '1\n2');
    check(problems.at(-1).code === 'bounds' && batches.length === 2, 'paste does not cross page boundary');
    pasteTable.update({ pagination: null, data: [pasteRows[0], pasteRows[1], pasteRows[1]], onPaste() { throw Error('save failed'); } });
    clip(control('a', 'amount'), '22');
    check(problems.at(-1).code === 'save' && problems.at(-1).cause.message === 'save failed' &&
        !control('a', 'amount').hasAttribute('aria-busy') && copy('amount') === '10', 'save rejection retains data and releases busy state');
    host.querySelector('[data-sort-key=amount]').click();
    paste('amount', '1\n2');
    check(problems.at(-1).code === 'readonly' && problems.at(-1).row === 2, 'duplicate row IDs cannot be pasted over');
    const allTypes = ['text', 'datetime', 'select', 'multiSelect', 'link', 'email', 'phone', 'progress', 'color', 'image', 'avatar', 'attachment'];
    const allColumns = allTypes.map(type => ({ key: type, type, editable: true, options: [{ value: 'id' }] }));
    pasteTable.update({ columns: allColumns, data: [{ id: 'a' }], onPaste(edits) { batches.push(edits); } });
    const validFields = [' Task ', '2026-12-20T09:10', 'id', 'id', 'https://example.org', 'a@example.org', '13800138000', '99.5', '#abcd', './x.png', './x.jpg', './x.pdf'];
    paste('text', validFields.join('\t'));
    const allValues = batches.at(-1);
    check(allValues.length === allTypes.length && allValues.every((edit, i) => edit.type === allTypes[i]) &&
        allValues[0].value === ' Task ' && allValues[3].value[0] === 'id' && allValues[7].value === 99.5,
        'remaining twelve clipboard types convert and retain their discriminators');
    await Promise.resolve();
    const invalidFields = ['"two\nlines"', '2026-13-01T15:13', 'other', '["unknown"]', './relative', 'bad', '12', '101', '#abcde', '//invalid', 'file:///tmp/icon', pixel];
    for (let i = 0; i < allTypes.length; i++) {
        const prior = problems.length;
        paste(allTypes[i], invalidFields[i]);
        check(problems.length === prior + 1 && problems.at(-1).key === allTypes[i] && problems.at(-1).code === 'value',
            'invalid paste rejected for ' + allTypes[i]);
    }
    pasteTable.update({ clipboard: false });
    check(copy('text') === undefined && paste('text', 'x') === undefined, 'runtime opt-out restores native copy and paste');
    let pendingSignal, resolveBatch;
    pasteTable.update({
        columns: pasteColumns, clipboard: true,
        data: Array.from({ length: 2500 }, (_, i) => ({ id: String(i), amount: 2500 - i })),
        virtual: { height: 240, rowHeight: 48 },
        onPaste(edits, table, signal) {
            pendingSignal = signal;
            batches.push(edits);
            return new Promise(resolve => { resolveBatch = resolve; });
        }
    });
    clip(control('0', 'amount'), '1\n'.repeat(30));
    check(batches.at(-1).length === 30 && batches.at(-1)[29].rowId === '29' && !control('29', 'amount'), 'virtual paste reaches unmounted rows');
    const clipViewport = host.querySelector('[data-table-viewport]');
    clipViewport.scrollTop = 48 * 24;
    clipViewport.dispatchEvent(new Event('scroll'));
    await new Promise(requestAnimationFrame);
    check(control('25', 'amount')?.getAttribute('aria-busy') === 'true', 'virtual recycling preserves batch locks');
    pasteTable.destroy();
    check(pendingSignal.aborted, 'destroy aborts pending paste');
    resolveBatch();
    await Promise.resolve();
    const layoutHost = document.createElement('div');
    document.body.append(layoutHost);
    const layout = await api.mount(layoutHost, {
        resizable: true,
        columns: [
            { key: 'left', title: '左列', width: 120, pinned: 'left' },
            { key: 'middle', title: '中列', width: 200, pinned: 'left' },
            { key: 'right', title: '右列', pinned: 'right', resizable: false }
        ],
        data: [{ id: '1', left: 'A', middle: 'B', right: 'C' }]
    });
    const leftHead = layoutHost.querySelector('thead [data-column-header-key="left"]');
    const middleHead = layoutHost.querySelector('thead [data-column-header-key="middle"]');
    const rightHead = layoutHost.querySelector('thead [data-column-header-key="right"]');
    check(leftHead?.style.position === 'sticky' && leftHead?.style.left === '0px' && middleHead?.style.left === '120px' &&
        rightHead?.style.position === 'sticky' && rightHead?.style.right === '0px' && rightHead.getAttribute('width') === '160', 'left and right pinned columns expose sticky offsets and default width');
    const leftResizer = leftHead?.querySelector('[data-role="column-resizer"]');
    const rightResizer = rightHead?.querySelector('[data-role="column-resizer"]');
    check(!!leftResizer && !rightResizer && leftResizer.getAttribute('aria-valuenow') === '120', 'global resizable and per-column opt-out are respected');
    leftResizer.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    check(layoutHost.querySelector('thead [data-column-header-key="left"]').getAttribute('width') === '128', 'keyboard resize updates width');
    leftResizer.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    check(layoutHost.querySelector('thead [data-column-header-key="left"]').getAttribute('width') === '48', 'keyboard resize clamps to minimum');
    layoutHost.querySelector('[data-role="column-resizer"][data-resize-column-key="left"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    check(layoutHost.querySelector('thead [data-column-header-key="left"]').getAttribute('width') === '800', 'keyboard resize clamps to maximum');
    layout.update({ data: Array.from({ length: 2500 }, (_, i) => ({ id: String(i), left: 'A', middle: 'B', right: 'C' })), virtual: { height: 240, rowHeight: 48 } });
    check(layoutHost.querySelector('tbody [data-pinned-column-key="left"]')?.style.left === '0px' &&
        layoutHost.querySelector('tbody [data-pinned-column-key="middle"]')?.style.left === '800px', 'pinned offsets remain aligned in the virtual window');
    layout.destroy();
    check(layoutHost.innerHTML === '', 'destroy releases resizable table DOM');
    layoutHost.remove();
    host.remove();
    return { assertions };
})
