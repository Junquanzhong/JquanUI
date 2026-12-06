(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});

    const runtime = {
        seed: 0,
        instances: new Map()
    };

    const defaults = {
        title: 'Data',
        rowKey: 'id',
        permissions: {
            create: null,
            edit: null,
            remove: null
        },
        table: {},
        modal: {},
        request: {
            list: null,
            create: null,
            update: null,
            remove: null
        },
        forms: {
            create: null,
            edit: null
        },
        messages: {
            createTitle: 'Create',
            editTitle: 'Edit',
            removeTitle: 'Delete',
            removeContent: 'Are you sure you want to delete this record?',
            removeOkText: 'Delete'
        },
        hooks: {
            beforeCreate: null,
            beforeEdit: null,
            beforeSave: null,
            afterSave: null,
            beforeRemove: null,
            afterRemove: null
        }
    };

    function nextId() {
        do { runtime.seed += 1; } while (runtime.instances.has(`jq-crud-${runtime.seed}`));
        return `jq-crud-${runtime.seed}`;
    }

    function isLive(record) { return !!record && !record.destroyed && runtime.instances.get(record.id) === record; }

    // Tasks cancel the UI continuation even when a business Promise ignores signal.
    async function runTask(record, action, signal) {
        if (!isLive(record) || signal?.aborted) return null;
        const controller = new AbortController();
        record.tasks.add(controller);
        const abort = () => controller.abort();
        signal?.addEventListener('abort', abort, { once: true });
        let settle;
        const cancelled = new Promise(resolve => { settle = () => resolve(null); });
        controller.signal.addEventListener('abort', settle, { once: true });
        const current = () => isLive(record) && !controller.signal.aborted;
        try {
            return await Promise.race([Promise.resolve().then(() => current() ? action(current, controller.signal) : null).catch(error => {
                if (current()) throw error;
                return null;
            }), cancelled]);
        } finally {
            signal?.removeEventListener('abort', abort);
            controller.signal.removeEventListener('abort', settle);
            record.tasks.delete(controller);
        }
    }

    function destroyRecord(record) {
        if (!isLive(record)) return false;
        record.destroyed = true;
        runtime.instances.delete(record.id);
        record.tasks.forEach(task => task.abort());
        record.tasks.clear();
        const modals = Array.from(record.modals); record.modals.clear();
        // Finish all owned cleanup even if a customer close callback throws.
        let failure;
        for (const handle of [record.tableHandle, ...modals]) {
            try { handle?.destroy(); } catch (error) { failure ||= error; }
        }
        if (failure) throw failure;
        return true;
    }

    function deepMerge(base, extra) {
        const output = Object.assign({}, base);
        Object.keys(extra || {}).forEach(key => {
            const baseValue = output[key];
            const nextValue = extra[key];
            if (isPlainObject(baseValue) && isPlainObject(nextValue)) output[key] = deepMerge(baseValue, nextValue);
            else output[key] = nextValue;
        });
        return output;
    }

    function isPlainObject(value) {
        return Object.prototype.toString.call(value) === '[object Object]';
    }

    function resolveElement(target) {
        if (typeof target === 'string') {
            const dom = JquanUIComponents.domApi;
            const element = typeof dom?.query === 'function' ? dom.query(target) : document.querySelector(target);
            return element || document.getElementById(target.replace(/^#/, ''));
        }
        return target instanceof HTMLElement ? target : null;
    }

    function getI18n() {
        return JquanUIComponents.i18nApi || null;
    }

    function t(key, fallback) {
        const i18n = getI18n();
        if (i18n && typeof i18n.has === 'function' && i18n.has(key, { namespace: 'common' })) {
            return i18n.t(key, {}, { namespace: 'common' });
        }
        return fallback || key;
    }

    function normalizeOptions(input) {
        const merged = deepMerge(defaults, input || {});
        merged.request = Object.assign({}, defaults.request, input?.request || {});
        merged.permissions = Object.assign({}, defaults.permissions, input?.permissions || {});
        merged.forms = Object.assign({}, defaults.forms, input?.forms || {});
        merged.messages = Object.assign({}, defaults.messages, input?.messages || {});
        merged.hooks = Object.assign({}, defaults.hooks, input?.hooks || {});
        merged.table = Object.assign({
            toolbar: {
                refresh: true,
                columnToggle: true,
                selectionInfo: true
            },
            selectable: true,
            filterable: true,
            sortable: true,
            pagination: { page: 1, pageSize: 10 }
        }, input?.table || {});
        return merged;
    }

    function inferMode(result) {
        return Array.isArray(result) ? { data: result, total: result.length } : {
            data: Array.isArray(result?.data) ? result.data : [],
            total: Number(result?.total) || (Array.isArray(result?.data) ? result.data.length : 0)
        };
    }

    async function fetchList(record, payload = {}, signal) {
        return runTask(record, async (current, taskSignal) => {
        if (typeof record.options.request.list === 'function') {
            const result = await record.options.request.list(payload, createHandle(record), taskSignal);
            if (!current()) return null;
            const normalized = inferMode(result);
            record.lastListPayload = payload;
            return normalized;
        }
        const http = JquanUIComponents.httpApi;
        if (http && typeof record.options.request.list === 'string') {
            const response = await http.get(record.options.request.list, { params: payload, signal: taskSignal });
            if (!current()) return null;
            const normalized = inferMode(response.data);
            record.lastListPayload = payload;
            return normalized;
        }
        return { data: [], total: 0 };
        }, signal);
    }

    function buildFormOptions(record, mode, currentRow) {
        const formConfig = record.options.forms[mode];
        if (!formConfig) return null;
        const values = typeof formConfig.values === 'function' ? formConfig.values(currentRow || null) : Object.assign({}, formConfig.values || {}, currentRow || {});
        return {
            schema: Array.isArray(formConfig.schema) ? formConfig.schema : [],
            values,
            submitText: formConfig.submitText || (mode === 'create' ? t('crud.create', 'Create') : t('crud.save', 'Save')),
            cancelText: formConfig.cancelText || t('crud.cancel', 'Cancel'),
            showCancel: formConfig.showCancel !== false,
            closeOnSubmit: false,
            noValidate: true,
            validator: formConfig.validator || {},
            attributes: formConfig.attributes || {}
        };
    }

    async function saveRecord(record, mode, payload, currentRow, modalHandle, current, signal) {
        const hooks = record.options.hooks;
        const savePayload = typeof hooks.beforeSave === 'function'
            ? await hooks.beforeSave({ mode, values: payload, row: currentRow, crud: createHandle(record), signal }) || payload
            : payload;
        if (!current()) return null;

        let result = null;
        if (mode === 'create') {
            if (typeof record.options.request.create === 'function') {
                result = await record.options.request.create(savePayload, createHandle(record), signal);
            } else if (typeof record.options.request.create === 'string' && JquanUIComponents.httpApi) {
                result = await JquanUIComponents.httpApi.post(record.options.request.create, savePayload, { signal });
            }
        } else {
            if (typeof record.options.request.update === 'function') {
                result = await record.options.request.update(currentRow, savePayload, createHandle(record), signal);
            } else if (typeof record.options.request.update === 'string' && JquanUIComponents.httpApi) {
                result = await JquanUIComponents.httpApi.put(record.options.request.update, savePayload, { signal });
            }
        }

        if (!current()) return null;
        if (typeof hooks.afterSave === 'function') {
            await hooks.afterSave({ mode, values: savePayload, row: currentRow, result, crud: createHandle(record), signal });
        }
        if (!current()) return null;
        await reload(record, 'save');
        if (!current()) return null;
        if (modalHandle) { modalHandle.setBusy(false); modalHandle.close(mode); }
        return result;
    }

    function openFormModal(record, mode, currentRow) {
        const modalApi = JquanUIComponents.modalApi;
        if (!modalApi) throw new Error('[JquanUI crud] modalApi is required.');
        const formConfig = record.options.forms[mode];
        if (!formConfig) throw new Error(`[JquanUI crud] Missing form config for ${mode}.`);

        const modalOptions = deepMerge(record.options.modal, formConfig.modal || {});
        const title = mode === 'create'
            ? (formConfig.title || record.options.messages.createTitle || `${record.options.title} Create`)
            : (formConfig.title || record.options.messages.editTitle || `${record.options.title} Edit`);

        const session = new AbortController();
        const handle = modalApi.open(Object.assign({}, modalOptions, {
            type: 'form',
            title,
            form: buildFormOptions(record, mode, currentRow),
            onOpen(handle) {
                record.modals.add(handle);
                if (!isLive(record)) { handle.destroy(); return; }
                if (typeof modalOptions.onOpen === 'function') modalOptions.onOpen(handle);
            },
            onClose(handle, reason) {
                session.abort(); record.modals.delete(handle);
                modalOptions.onClose?.(handle, reason);
            },
            onSubmit: async context => {
                await runTask(record, (current, signal) => saveRecord(record, mode, context.values, currentRow, context.instance, current, signal), session.signal);
                return false;
            }
        }));
        record.modals.add(handle);
        if (!isLive(record)) { handle.destroy(); return null; }
        return isLive(record) && !session.signal.aborted ? handle : null;
    }

    async function removeRecord(record, row) {
        return runTask(record, async (current, signal) => {
        if (typeof record.options.hooks.beforeRemove === 'function') {
            const allowed = await record.options.hooks.beforeRemove({ row, crud: createHandle(record), signal });
            if (!current()) return null;
            if (allowed === false) return false;
        }
        let result = null;
        if (typeof record.options.request.remove === 'function') {
            result = await record.options.request.remove(row, createHandle(record), signal);
        } else if (typeof record.options.request.remove === 'string' && JquanUIComponents.httpApi) {
            result = await JquanUIComponents.httpApi.delete(record.options.request.remove, { data: row, signal });
        }
        if (!current()) return null;
        if (typeof record.options.hooks.afterRemove === 'function') {
            await record.options.hooks.afterRemove({ row, result, crud: createHandle(record), signal });
        }
        if (!current()) return null;
        await reload(record, 'remove');
        return current() ? result : null;
        });
    }

    function buildRowActions(record) {
        return [
            { key: 'edit', label: t('crud.edit', 'Edit'), permission: record.options.permissions.edit },
            { key: 'delete', label: t('crud.delete', 'Delete'), permission: record.options.permissions.remove }
        ].concat(Array.isArray(record.options.table.rowActions) ? record.options.table.rowActions : []);
    }

    async function mount(target, inputOptions = {}) {
        const element = resolveElement(target);
        if (!element) throw new Error('[JquanUI crud] Container not found.');
        const tableApi = JquanUIComponents.tableApi;
        if (!tableApi) throw new Error('[JquanUI crud] tableApi is required.');
        const id = element.id || nextId();
        element.id = id;

        const previous = runtime.instances.get(id);
        if (previous) destroyRecord(previous);
        // Destruction hooks may have mounted a newer owner.
        if (runtime.instances.has(id)) return null;

        const options = normalizeOptions(inputOptions);
        const record = {
            id,
            element,
            options,
            tableHandle: null,
            lastListPayload: null,
            destroyed: false, tasks: new Set(), modals: new Set(), handle: null
        };
        runtime.instances.set(id, record);

        const tableOptions = deepMerge(options.table, {
            rowKey: options.rowKey,
            rowActions: buildRowActions(record),
            remote: {
                enabled: true,
                load: (payload, _table, signal) => fetchList(record, payload, signal)
            },
            onAction(payload) {
                if (!isLive(record)) return;
                if (payload.key === 'edit') {
                    openEdit(record, payload.row);
                    return;
                }
                if (payload.key === 'delete') {
                    confirmRemove(record, payload.row);
                    return;
                }
                if (typeof options.table.onAction === 'function') options.table.onAction(payload, createHandle(id));
            }
        });

        const pending = tableApi.mount(element, tableOptions);
        record.tableHandle = tableApi.get(element);
        try { await pending; }
        catch (error) { if (isLive(record)) destroyRecord(record); throw error; }
        return isLive(record) ? createHandle(record) : null;
    }

    async function reload(target, reason = 'reload') {
        const record = resolveRecord(target);
        if (!record || !record.tableHandle) return null;
        const result = await record.tableHandle.reload(reason);
        return isLive(record) && result ? createHandle(record) : null;
    }

    function resolveRecord(target) {
        if (!target) return null;
        if (target.element && target.tasks) return isLive(target) ? target : null;
        if (typeof target === 'string') {
            if (runtime.instances.has(target)) return runtime.instances.get(target);
            const element = resolveElement(target);
            const record = element?.id ? runtime.instances.get(element.id) : null;
            if (record?.element === element) return record;
            return null;
        }
        if (target instanceof HTMLElement) { const record = runtime.instances.get(target.id); return record?.element === target ? record : null; }
        return null;
    }

    async function openCreate(target) {
        const record = resolveRecord(target);
        if (!record) return null;
        return runTask(record, async (current, signal) => {
        if (typeof record.options.hooks.beforeCreate === 'function') {
            const allowed = await record.options.hooks.beforeCreate({ crud: createHandle(record), signal });
            if (allowed === false) return null;
        }
        return current() ? openFormModal(record, 'create', null) : null;
        });
    }

    async function openEdit(target, row) {
        const record = resolveRecord(target);
        if (!record) return null;
        return runTask(record, async (current, signal) => {
        let currentRow = row;
        if (typeof record.options.hooks.beforeEdit === 'function') {
            const result = await record.options.hooks.beforeEdit({ row, crud: createHandle(record), signal });
            if (result === false) return null;
            if (result && result !== true) currentRow = result;
        }
        return current() ? openFormModal(record, 'edit', currentRow) : null;
        });
    }

    function confirmRemove(target, row) {
        const record = resolveRecord(target);
        if (!record) return null;
        const modalApi = JquanUIComponents.modalApi;
        if (!modalApi) throw new Error('[JquanUI crud] modalApi is required.');
        // confirm() exposes only a Promise, so compose Modal actions to retain ownership immediately.
        const confirmation = new Promise(resolve => {
            const handle = modalApi.open({
                title: record.options.messages.removeTitle,
                content: record.options.messages.removeContent,
                closeOnBackdropClick: false,
                actions: [
                    { text: t('crud.cancel', 'Cancel'), onClick() { resolve(false); } },
                    { text: record.options.messages.removeOkText, variant: 'primary', onClick() { resolve(true); } }
                ],
                onClose(handle) { record.modals.delete(handle); resolve(false); }
            });
            record.modals.add(handle);
            if (!isLive(record)) handle.destroy();
        });
        return confirmation.then(confirmed => {
            if (!isLive(record)) return null;
            if (!confirmed) return false;
            return removeRecord(record, row);
        });
    }

    function createHandle(target) {
        const record = resolveRecord(target);
        if (!record) return null;
        if (record.handle) return record.handle;
        return record.handle = {
            id: record.id,
            table() {
                return isLive(record) ? record.tableHandle : null;
            },
            reload(reason = 'reload') {
                return reload(record, reason);
            },
            create() {
                return openCreate(record);
            },
            edit(row) {
                return openEdit(record, row);
            },
            remove(row) {
                return confirmRemove(record, row);
            },
            selectedRows() {
                return isLive(record) && record.tableHandle?.selectedRows ? record.tableHandle.selectedRows() : [];
            },
            destroy() {
                return destroyRecord(record);
            }
        };
    }

    const crudApi = {
        mount(target, options = {}) {
            return mount(target, options);
        },
        get(target) {
            const record = resolveRecord(target);
            return record ? createHandle(record.id) : null;
        },
        reload(target, reason = 'reload') {
            return reload(target, reason);
        },
        create(target) {
            return openCreate(target);
        },
        edit(target, row) {
            return openEdit(target, row);
        },
        remove(target, row) {
            return confirmRemove(target, row);
        },
        destroy(target) {
            const handle = this.get(target);
            return handle ? handle.destroy() : false;
        }
    };

    JquanUIComponents.crudApi = crudApi;

    JquanUIComponents.crud = {
        name: 'jquanui-crud',
        version: '1.1.0',
        requires: [],
        install() {}
    };
})(window);
