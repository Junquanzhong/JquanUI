(async () => {
    const check = (value, message) => { if (!value) throw new Error(message); };
    const addRoot = () => document.body.appendChild(document.createElement('section'));
    const nativeRoot = addRoot();
    const api = await JquanUI.import('schemaForm');
    const schema = [
        { name: 'tags', label: 'Tags', type: 'select', multiple: true, options: ['a', 'b', 'c'], enhance: true },
        { name: 'count', label: 'Count', type: 'number', min: 0, max: 10, step: 2, enhance: true },
        { name: 'date', label: 'Date', type: 'date', min: '2026-12-01', max: '2026-12-31', enhance: true }
    ];
    const initial = { tags: ['a', 'b'], count: '', date: '2026-12-10' };
    const native = api.mount(nativeRoot, { schema, values: initial });
    check(JSON.stringify(native.values()) === JSON.stringify(initial), 'Native fallback lost values');
    for (const [key, marker] of [['selectApi', 'jq-select-wrap'], ['numberInputApi', 'jq-number-input-wrap'], ['dateTimePickerApi', 'jq-dtp-wrap']]) {
        if (!JquanUIComponents[key]) check(!nativeRoot.querySelector('[' + marker + ']'), 'Missing provider should preserve native ' + marker);
    }
    native.destroy();

    const [select, numberInput, dateTimePicker] = await JquanUI.import(['select', 'numberInput', 'dateTimePicker'], { install: false });
    const root = addRoot();
    const form = api.mount(root, { schema, values: initial });
    const source = name => root.querySelector('[name="' + name + '"]');
    const old = [source('tags'), source('count'), source('date')];
    const getChildren = nodes => [select.get(nodes[0]), numberInput.get(nodes[1]), dateTimePicker.get(nodes[2])];
    const children = getChildren(old);
    check(children.every(Boolean), 'Missing opted-in SchemaForm child controls');
    check(JSON.stringify(form.values()) === JSON.stringify(initial), 'Initial enhanced values changed');
    check(root.querySelector('[jq-select-trigger]').getAttribute('aria-label') === 'Tags', 'Missing select accessible name');
    check(root.querySelector('[jq-dtp-trigger]').getAttribute('aria-label').startsWith('Date:'), 'Missing date accessible name');

    let changes = 0;
    let submitted;
    root.addEventListener('jquan:schema-form:change', () => changes++);
    root.addEventListener('jquan:schema-form:submit', event => { submitted = event.detail; });
    children[0].setValue(['b', 'c']);
    children[1].step();
    children[2].setValue('2026-12-20');
    check(changes >= 3, 'Child changes did not reach SchemaForm');
    const expected = { tags: ['b', 'c'], count: 2, date: '2026-12-20' };
    check(JSON.stringify(form.values()) === JSON.stringify(expected), 'Interactive values changed shape: ' + JSON.stringify(form.values()));
    root.querySelector('form').requestSubmit();
    for (let i = 0; i < 25 && !submitted; i++) await new Promise(resolve => setTimeout(resolve, 10));
    check(submitted?.valid && JSON.stringify(submitted.values) === JSON.stringify(expected), 'Submit values changed shape: ' + JSON.stringify(submitted));

    form.setValues({ tags: ['a'], count: '', date: '' });
    check(getChildren(old).every(child => child == null) && old.every(node => !node.isConnected), 'Replaced children still registered');
    check(form.getValue('count') === '' && form.getValue('date') === '', 'Empty enhanced values were coerced');
    const current = [source('tags'), source('count'), source('date')];
    check(getChildren(current).every(Boolean), 'Rebuild did not remount children');
    form.reset();
    check(getChildren(current).every(child => child == null), 'Reset retained old child handles');
    check(JSON.stringify(form.values()) === JSON.stringify(initial), 'Reset changed initial values');
    form.patchSchema(schema.map(field => ({ ...field, disabled: true })));
    check(root.querySelector('[jq-select-trigger]').disabled && source('count').disabled &&
        root.querySelector('[jq-dtp-trigger]').disabled, 'Disabled state lost');
    const disabledSources = [source('tags'), source('count'), source('date')];
    form.destroy();
    check(getChildren(disabledSources).every(child => child == null), 'Destroy retained child handles');
    check(!root.querySelector('[jq-select-wrap],[jq-number-input-wrap],[jq-dtp-wrap]'), 'Destroy retained enhanced UI');

    const fallbackRoot = addRoot();
    const fallback = api.mount(fallbackRoot, { schema: [
        { ...schema[0], enhance: false }, { ...schema[1], step: 'any' },
        { ...schema[2], min: '2026-12-15', step: 2 }
    ], values: initial });
    check(!fallbackRoot.querySelector('[jq-select-wrap],[jq-number-input-wrap],[jq-dtp-wrap]'),
        'Unsupported control settings must preserve native controls');
    fallback.destroy();
    const rangeRoot = addRoot();
    const range = api.mount(rangeRoot, { schema: [{ ...schema[2], min: '2026-12-15' }], values: initial });
    check(!rangeRoot.querySelector('[jq-dtp-wrap]') && range.getValue('date') === initial.date, 'Range fallback changed the date');
    check((await range.validate()).valid === false, 'A date outside the native range must fail validation');
    range.destroy();

    const requiredRoot = addRoot();
    const required = api.mount(requiredRoot, { schema: [{ ...schema[0], required: true }] });
    requiredRoot.querySelector('form').requestSubmit();
    const trigger = requiredRoot.querySelector('[jq-select-trigger]');
    for (let i = 0; i < 25 && document.activeElement !== trigger; i++) await new Promise(resolve => setTimeout(resolve, 10));
    check(document.activeElement === trigger, 'Invalid enhanced field did not focus its trigger');
    required.destroy();
    return true;
})()
