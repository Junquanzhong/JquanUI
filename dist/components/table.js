(function (global) {
    const styleOptions = (window.JquanUI?.config || window.JQUAN_CONFIG || {}).componentPresets;
    const semanticStyle = styleOptions?.ui === 'semantic';
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});

    const runtime = {
        seed: 0,
        instances: new Map()
    };

    const defaultClasses = {
        root: 'jq-table-wrap grid gap-3',
        toolbar: 'jq-table-toolbar flex flex-wrap items-center justify-between gap-3',
        toolbarMain: 'jq-table-toolbar-main flex flex-wrap items-center gap-2',
        toolbarSide: 'jq-table-toolbar-side flex flex-wrap items-center gap-2',
        meta: (semanticStyle ? "text-[13px] leading-5 text-text-muted break-words" : "text-[13px] leading-5 text-slate-500 break-words"),
        button: `${(semanticStyle ? "inline-flex items-center justify-center h-9 px-3 rounded-lg border border-border bg-surface text-text hover:bg-surface-muted transition-colors duration-200" : "inline-flex items-center justify-center h-9 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors duration-200")} ${(semanticStyle ? "focus-visible:ring-2 focus-visible:ring-focus" : "")}`.trim(),
        select: (semanticStyle ? "h-9 px-3 rounded-lg border border-border bg-surface text-text" : "h-9 px-3 rounded-lg border border-slate-200 bg-white text-slate-700"),
        scroll: `jq-table-scroll overflow-auto ${(semanticStyle ? "border border-border bg-surface text-text shadow-sm rounded-2xl" : "border border-slate-200 bg-white text-slate-900 shadow-sm rounded-2xl")}`,
        table: `jq-table min-w-full text-sm ${(semanticStyle ? "text-text" : "text-slate-700")} border-collapse`,
        headRow: (semanticStyle ? "bg-surface-muted" : "bg-slate-50"),
        headCell: `${(semanticStyle ? "px-4 py-3 border-b border-border align-middle" : "px-4 py-3 border-b border-slate-100 align-middle")} text-left font-semibold ${(semanticStyle ? "text-text" : "text-slate-900")} whitespace-nowrap`,
        bodyCell: `${(semanticStyle ? "px-4 py-3 border-b border-border align-middle" : "px-4 py-3 border-b border-slate-100 align-middle")} text-left`,
        row: 'jq-table-row',
        rowClickable: 'cursor-pointer',
        rowHover: (semanticStyle ? "hover:bg-surface-muted" : "hover:bg-slate-50"),
        rowStriped: (semanticStyle ? "even:bg-surface-muted/60" : "even:bg-slate-50/60"),
        empty: `jq-table-empty px-4 py-8 text-center ${(semanticStyle ? "text-text-muted" : "text-slate-500")}`,
        loading: `jq-table-loading px-4 py-8 text-center ${(semanticStyle ? "text-text-muted" : "text-slate-500")}`,
        sort: 'jq-table-sort inline-flex items-center gap-2 cursor-pointer select-none',
        sortMarker: `jq-table-sort-marker text-xs ${(semanticStyle ? "text-text-muted" : "text-slate-400")}`,
        filter: `jq-table-filter mt-2 block w-full min-w-0 ${(semanticStyle ? "h-8 px-2 rounded-md border border-border bg-surface text-text" : "h-8 px-2 rounded-md border border-slate-200 bg-white text-slate-700")}`,
        actions: 'jq-table-actions flex flex-wrap gap-2',
        summary: `jq-table-summary grid gap-1 px-4 py-3 ${(semanticStyle ? "border border-border bg-surface text-text shadow-sm rounded-2xl" : "border border-slate-200 bg-white text-slate-900 shadow-sm rounded-2xl")} ${(semanticStyle ? "bg-surface-muted" : "bg-slate-50")}`,
        selectionCell: 'w-12',
        checkbox: 'jq-table-checkbox',
        pagination: 'jq-table-pagination'
    };

    const alignClasses = {
        left: 'text-left',
        center: 'text-center',
        right: 'text-right'
    };

    const defaults = {
        columns: [],
        data: [],
        rowKey: 'id',
        striped: true,
        hover: true,
        bordered: true,
        selectable: false,
        sortable: true,
        filterable: true,
        resizable: false,
        loading: false,
        emptyText: 'No data',
        loadingText: 'Loading...',
        pagination: null,
        virtual: null,
        remote: null,
        toolbar: {
            refresh: false,
            columnToggle: false,
            selectionInfo: true
        },
        classes: {},
        summary: null,
        onChange: null,
        onRowClick: null,
        onAction: null
    };

    function nextId() {
        do { runtime.seed += 1; } while (runtime.instances.has(`jq-table-${runtime.seed}`));
        return `jq-table-${runtime.seed}`;
    }

    function isLive(record) { return !!record && !record.destroyed && runtime.instances.get(record.id) === record; }
    function resolveRecord(target) {
        if (!target) return null;
        if (target.element && target.state) return isLive(target) ? target : null;
        if (typeof target === 'string') {
            if (runtime.instances.has(target)) return runtime.instances.get(target);
            const element = resolveElement(target), record = element?.id ? runtime.instances.get(element.id) : null;
            return record?.element === element ? record : null;
        }
        if (target instanceof HTMLElement) { const record = runtime.instances.get(target.id); return record?.element === target ? record : null; }
        return null;
    }
    function cancelTask(record) {
        const task = record.task; record.task = null; record.revision += 1;
        task?.controller.abort(); return task;
    }
    function releasePagination(record) {
        const node = record.element.querySelector('[data-role="pagination"]');
        if (node) JquanUIComponents.paginationApi?.get(node)?.destroy();
    }
    function destroyRecord(record) {
        if (!isLive(record)) return false;
        record.destroyed = true; record.releaseViewport?.(); cancelTask(record); runtime.instances.delete(record.id);
        releasePagination(record);
        record.element.onclick = null; record.element.onchange = null; record.element.innerHTML = ''; return true;
    }

    function mergeClasses() {
        return Array.from(arguments)
            .flatMap(value => String(value || '').split(/\s+/).filter(Boolean))
            .join(' ');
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

    function escapeHtml(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, token => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[token]));
    }

    function normalizeColumn(column) {
        const normalized = Object.assign({
            key: '',
            title: '',
            width: null,
            sortable: true,
            filterable: false,
            hidden: false,
            permission: null,
            emptyText: '',
            align: 'left',
            actions: null,
            classes: {}
        }, column || {});
        if (!normalized.title) normalized.title = normalized.key;
        normalized.classes = isPlainObject(normalized.classes) ? normalized.classes : {};
        return normalized;
    }

    function normalizeOptions(input) {
        const merged = Object.assign({}, defaults, input || {});
        merged.columns = Array.isArray(merged.columns) ? merged.columns.map(normalizeColumn) : [];
        merged.data = Array.isArray(merged.data) ? merged.data : [];
        merged.toolbar = Object.assign({}, defaults.toolbar, input?.toolbar || {});
        merged.classes = Object.assign({}, defaultClasses, input?.classes || {});
        merged.virtual = normalizeVirtual(merged.virtual);
        return merged;
    }

    function readValue(row, key) {
        return String(key || '').split('.').reduce((cursor, segment) => cursor == null ? undefined : cursor[segment], row);
    }

    function getRowId(row, rowKey) {
        const value = typeof rowKey === 'function' ? rowKey(row) : readValue(row, rowKey);
        return value == null ? '' : String(value);
    }

    function sortRows(rows, sortState) {
        if (!sortState.key || !sortState.order) return rows.slice();
        const direction = sortState.order === 'desc' ? -1 : 1;
        return rows.slice().sort((a, b) => {
            const av = readValue(a, sortState.key);
            const bv = readValue(b, sortState.key);
            if (av == null && bv == null) return 0;
            if (av == null) return -1 * direction;
            if (bv == null) return 1 * direction;
            if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * direction;
            return String(av).localeCompare(String(bv), undefined, { numeric: true }) * direction;
        });
    }

    function filterRows(rows, columns, filters) {
        const activeKeys = Object.keys(filters).filter(key => String(filters[key] || '').trim() !== '');
        if (!activeKeys.length) return rows.slice();
        return rows.filter(row => activeKeys.every(key => {
            const column = columns.find(item => item.key === key);
            const rawValue = readValue(row, key);
            const query = String(filters[key]).trim().toLowerCase();
            if (typeof column?.filter === 'function') return column.filter(query, row, rawValue);
            return String(rawValue == null ? '' : rawValue).toLowerCase().includes(query);
        }));
    }

    function paginateRows(rows, pagination) {
        if (!pagination) return { rows: rows.slice(), total: rows.length };
        const page = Math.max(1, Number(pagination.page) || 1);
        const pageSize = Math.max(1, Number(pagination.pageSize) || 10);
        const start = (page - 1) * pageSize;
        return {
            rows: rows.slice(start, start + pageSize),
            total: rows.length
        };
    }

    function getVisibleColumns(record) {
        const permissionApi = JquanUIComponents.permissionApi;
        return record.options.columns.filter(column => {
            if (record.state.hiddenColumns.has(column.key)) return false;
            if (column.permission && permissionApi && typeof permissionApi.has === 'function') {
                return permissionApi.has(column.permission, column.permissionMode || 'some');
            }
            return true;
        });
    }

    function getCurrentRows(record) {
        const visibleColumns = getVisibleColumns(record);
        const filtered = filterRows(record.options.data, visibleColumns, record.state.filters);
        const sorted = sortRows(filtered, record.state.sort);
        if (record.options.remote?.enabled) {
            return {
                rows: sorted,
                total: Number(record.state.remoteTotal) || sorted.length
            };
        }
        return paginateRows(sorted, record.state.pagination);
    }

    function alignClass(align) {
        return alignClasses[align] || alignClasses.left;
    }

    function renderToolbar(record, total, selectedCount) {
        const { options } = record;
        const selectionInfo = options.toolbar.selectionInfo && options.selectable
            ? `<div class="${options.classes.meta}">${selectedCount} selected</div>`
            : '';
        const refresh = options.toolbar.refresh
            ? `<button type="button" class="${options.classes.button}" data-action="refresh"${options.loading ? ' disabled' : ''}>Refresh</button>`
            : '';
        const columnToggle = options.toolbar.columnToggle
            ? `<select class="${options.classes.select}" data-role="column-toggle">${options.columns.map(column => `<option value="${column.key}" ${record.state.hiddenColumns.has(column.key) ? '' : 'selected'}>${escapeHtml(column.title)}</option>`).join('')}</select>`
            : '';
        const totalInfo = `<div class="${options.classes.meta}">${total} row(s)</div>`;
        return `<div class="${options.classes.toolbar}">
  <div class="${options.classes.toolbarMain}">${selectionInfo}${totalInfo}</div>
  <div class="${options.classes.toolbarSide}">${columnToggle}${refresh}</div>
</div>`;
    }

    function renderHeaderCell(record, column) {
        const sortable = record.options.sortable && column.sortable !== false && column.key;
        const currentSort = record.state.sort.key === column.key ? record.state.sort.order : '';
        const sortMarker = currentSort === 'asc' ? '^' : currentSort === 'desc' ? 'v' : '';
        const sortHtml = sortable
            ? `<span class="${record.options.classes.sort}" data-sort-key="${column.key}">${escapeHtml(column.title)}<small class="${record.options.classes.sortMarker}">${sortMarker}</small></span>`
            : escapeHtml(column.title);
        const filterHtml = record.options.filterable && column.filterable
            ? `<input class="${mergeClasses(record.options.classes.filter, column.classes.filter)}" type="text" data-filter-key="${column.key}" value="${escapeHtml(record.state.filters[column.key] || '')}" placeholder="Filter">`
            : '';
        return `<th class="${mergeClasses(record.options.classes.headCell, alignClass(column.align), column.classes.headCell)}"${column.width ? ` width="${Number(column.width) || column.width}"` : ''}>${sortHtml}${filterHtml}</th>`;
    }

    function renderCell(record, row, column, virtual) {
        const height = record.options.virtual?.rowHeight;
        const cell = (classes, content) => virtual
            ? `<td class="${classes}" style="height:${height}px;padding-block:0"><div class="overflow-hidden" style="max-height:${height - 1}px">${content}</div></td>`
            : `<td class="${classes}">${content}</td>`;
        if (column.key === '__select__') {
            const rowId = getRowId(row, record.options.rowKey);
            return cell(mergeClasses(record.options.classes.bodyCell, record.options.classes.selectionCell), `<input class="${record.options.classes.checkbox}" type="checkbox" data-role="row-select" data-id="${escapeHtml(rowId)}" ${record.state.selection.has(rowId) ? 'checked' : ''}>`);
        }
        if (column.key === '__actions__') {
            const permissionApi = JquanUIComponents.permissionApi;
            const buttons = (Array.isArray(column.actions) ? column.actions : []).filter(action => {
                if (!action.permission || !permissionApi || typeof permissionApi.has !== 'function') return true;
                return permissionApi.has(action.permission, action.permissionMode || 'some');
            }).map(action => {
                const label = action.label || action.key || 'Action';
                return `<button type="button" class="${mergeClasses(record.options.classes.button, action.className)}" data-role="row-action" data-action-key="${action.key}" data-row-id="${escapeHtml(getRowId(row, record.options.rowKey))}">${escapeHtml(label)}</button>`;
            }).join('');
            return cell(record.options.classes.bodyCell, `<div class="${record.options.classes.actions}">${buttons}</div>`);
        }
        const rawValue = readValue(row, column.key);
        const rendered = typeof column.render === 'function'
            ? column.render(rawValue, row, record.state)
            : rawValue;
        const content = rendered == null || rendered === '' ? (column.emptyText || '') : rendered;
        return cell(mergeClasses(record.options.classes.bodyCell, alignClass(column.align), column.classes.bodyCell), content ?? '');
    }

    function renderSummary(record, rows, total) {
        if (typeof record.options.summary !== 'function') return '';
        const result = record.options.summary({
            rows,
            total,
            selection: Array.from(record.state.selection),
            sort: Object.assign({}, record.state.sort),
            filters: Object.assign({}, record.state.filters)
        });
        if (!result) return '';
        return `<div class="${record.options.classes.summary}">${typeof result === 'string' ? result : String(result)}</div>`;
    }


    function normalizeVirtual(value) {
        if (value !== true && !isPlainObject(value)) return null;
        const integer = (number, fallback, min, max) => Number.isFinite(number)
            ? Math.max(min, Math.min(max, Math.round(number))) : fallback;
        return {
            height: integer(value.height, 360, 96, 4000),
            rowHeight: integer(value.rowHeight, 48, 24, 400),
            overscan: integer(value.overscan, 4, 0, 50),
            label: typeof value.label === 'string' && value.label.trim() ? value.label : 'Table rows'
        };
    }

    function renderRow(record, row, columns, index, virtual) {
        const { options } = record;
        const rowId = getRowId(row, options.rowKey);
        const cells = columns.map(column => renderCell(record, row, column, virtual)).join('');
        const stripes = virtual
            ? options.classes.rowStriped.split(/\s+/).map(token => token.startsWith('even:')
                ? (index % 2 ? token.slice(5) : '') : token).join(' ')
            : options.classes.rowStriped;
        const classes = mergeClasses(options.classes.row, typeof options.onRowClick === 'function' && options.classes.rowClickable,
            options.hover && options.classes.rowHover, options.striped && stripes);
        return `<tr class="${classes}" data-row-key="${escapeHtml(rowId)}" data-clickable="${typeof options.onRowClick === 'function' ? 'true' : 'false'}"${virtual ? ` aria-rowindex="${index + 2}"` : ''}>${cells}</tr>`;
    }

    function attachViewport(record, rows, columns, restoreFocus) {
        const viewport = record.element.querySelector('[data-table-viewport]');
        const table = viewport.querySelector('table');
        const body = table.tBodies[0];
        const top = body.rows[0];
        const bottom = body.rows[1];
        const { rowHeight, overscan } = record.options.virtual;
        // Establish the full scroll extent before restoring the previous offset.
        bottom.cells[0].style.height = (rows.length * rowHeight) + 'px';
        viewport.scrollTop = record.scrollTop || 0;
        viewport.scrollLeft = record.scrollLeft || 0;
        let start = 0, end = 0, animation = 0;
        const paint = () => {
            const offset = viewport.scrollTop;
            const visible = Math.max(0, viewport.clientHeight - table.tHead.offsetHeight);
            const first = Math.max(0, Math.min(rows.length - 1, Math.floor(offset / rowHeight) - overscan));
            const last = Math.min(rows.length, Math.ceil((offset + visible) / rowHeight) + overscan + 1);
            if (first === start && last === end) return;
            const keptStart = Math.max(first, start);
            const keptEnd = Math.min(last, end);

            const remove = row => {
                if (row.contains(viewport.ownerDocument.activeElement)) viewport.focus({ preventScroll: true });
                row.remove();
            };
            const markup = (from, to) => rows.slice(from, to).map((row, index) =>
                renderRow(record, row, columns, from + index, true)).join('');

            if (keptStart >= keptEnd) {
                while (top.nextElementSibling !== bottom) remove(top.nextElementSibling);
                top.insertAdjacentHTML('afterend', markup(first, last));
            } else {
                for (let index = start; index < keptStart; index++) remove(top.nextElementSibling);
                for (let index = end; index > keptEnd; index--) remove(bottom.previousElementSibling);
                if (first < keptStart) top.insertAdjacentHTML('afterend', markup(first, keptStart));
                if (last > keptEnd) bottom.insertAdjacentHTML('beforebegin', markup(keptEnd, last));
            }
            top.cells[0].style.height = first * rowHeight + 'px';
            bottom.cells[0].style.height = (rows.length - last) * rowHeight + 'px';
            start = first;
            end = last;
        };
        const schedule = () => {
            if (animation) return;
            animation = global.requestAnimationFrame(() => { animation = 0; paint(); });
        };
        const keydown = event => {
            if (event.target !== viewport || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            const page = Math.max(rowHeight, viewport.clientHeight - table.tHead.offsetHeight);
            const distances = { ArrowUp: -rowHeight, ArrowDown: rowHeight, PageUp: -page, PageDown: page };
            if (Object.hasOwn(distances, event.key)) viewport.scrollTop += distances[event.key];
            else if (event.key === 'Home' || event.key === 'End') viewport.scrollTop = event.key === 'Home' ? 0 : viewport.scrollHeight;
            else return;
            event.preventDefault();
            schedule();
        };
        const observer = typeof global.ResizeObserver === 'function' ? new global.ResizeObserver(schedule) : null;
        observer?.observe(viewport);
        observer?.observe(table.tHead);
        viewport.addEventListener('scroll', schedule, { passive: true });
        viewport.addEventListener('keydown', keydown);
        record.viewport = viewport;
        record.releaseViewport = () => {
            observer?.disconnect();
            viewport.removeEventListener('scroll', schedule);
            viewport.removeEventListener('keydown', keydown);
            global.cancelAnimationFrame(animation);
            record.viewport = null;
            record.releaseViewport = null;
        };
        paint();
        if (restoreFocus) viewport.focus({ preventScroll: true });
    }
    function render(record, resetScroll = false) {
        const before = record.viewport;
        const restoreFocus = before?.contains(before.ownerDocument.activeElement);
        if (before) { record.scrollTop = before.scrollTop; record.scrollLeft = before.scrollLeft; }
        if (resetScroll) record.scrollTop = 0;
        record.releaseViewport?.();
        const { element, options } = record;
        const columns = getVisibleColumns(record);
        const finalColumns = options.selectable
            ? [{ key: '__select__', title: '', width: 48, sortable: false, filterable: false, align: 'left', classes: {} }, ...columns]
            : columns.slice();
        if (Array.isArray(options.rowActions) && options.rowActions.length) {
            finalColumns.push({ key: '__actions__', title: 'Actions', sortable: false, filterable: false, actions: options.rowActions, align: 'left', classes: {} });
        }

        const current = getCurrentRows(record);
        const pageRows = current.rows;
        const virtual = options.virtual && !options.loading && pageRows.length > 0;
        const selectableIds = options.selectable ? pageRows.map(row => getRowId(row, options.rowKey)).filter(Boolean) : [];
        const allSelected = selectableIds.length > 0 && selectableIds.every(id => record.state.selection.has(id));

        const colgroup = finalColumns.some(column => column.width)
            ? `<colgroup>${finalColumns.map(column => `<col${column.width ? ` width="${Number(column.width) || column.width}"` : ''}>`).join('')}</colgroup>`
            : '';

        const headerHtml = finalColumns.map(column => {
            if (column.key === '__select__') {
                return `<th class="${mergeClasses(options.classes.headCell, options.classes.selectionCell)}" width="48"><input class="${options.classes.checkbox}" type="checkbox" data-role="select-all" ${allSelected ? 'checked' : ''}></th>`;
            }
            return renderHeaderCell(record, column);
        }).join('');

        let bodyHtml = '';
        if (options.loading) {
            bodyHtml = `<tr><td colspan="${finalColumns.length}" class="${options.classes.loading}">${escapeHtml(options.loadingText)}</td></tr>`;
        } else if (!pageRows.length) {
            bodyHtml = `<tr><td colspan="${finalColumns.length}" class="${options.classes.empty}">${escapeHtml(options.emptyText)}</td></tr>`;
        } else {
            if (virtual) {
                bodyHtml = Array(2).fill(`<tr aria-hidden="true"><td colspan="${Math.max(1, finalColumns.length)}" style="padding:0;border:0"></td></tr>`).join('');
            } else {
                bodyHtml = pageRows.map((row, index) => renderRow(record, row, finalColumns, index, false)).join('');
            }
        }

        const summaryHtml = renderSummary(record, pageRows, current.total);
        releasePagination(record);
        element.innerHTML = `<div class="${options.classes.root}">
${renderToolbar(record, current.total, record.state.selection.size)}
  <div class="${options.classes.scroll}"${virtual ? ` data-table-viewport tabindex="0" role="region" aria-label="${escapeHtml(options.virtual.label)}" style="height:${options.virtual.height}px;overflow:auto;overflow-anchor:none"` : ''}>
    <table class="${options.classes.table}"${virtual ? ` aria-rowcount="${pageRows.length + 1}" style="table-layout:fixed;width:100%;border-collapse:separate;border-spacing:0"` : ''}>
      ${colgroup}
      <thead${virtual ? ' style="position:sticky;top:0;z-index:1"' : ''}><tr class="${options.classes.headRow}">${headerHtml}</tr></thead>
      <tbody>${bodyHtml}</tbody>
    </table>
  </div>
  ${summaryHtml}
  <div class="${options.classes.pagination}" data-role="pagination"></div>
</div>`;

        if (virtual) attachViewport(record, pageRows, finalColumns, restoreFocus);
        bind(record, current.total, pageRows);
        return record;
    }

    function buildRemotePayload(record, reason) {
        return {
            page: record.state.pagination?.page || 1,
            pageSize: record.state.pagination?.pageSize || 10,
            sort: Object.assign({}, record.state.sort),
            filters: Object.assign({}, record.state.filters),
            reason
        };
    }

    async function loadRemote(record, reason = 'remote') {
        if (!isLive(record) || !record.options.remote?.enabled || typeof record.options.remote.load !== 'function') return null;
        cancelTask(record); const task = { controller: new AbortController() }; record.task = task;
        record.options.loading = true;
        render(record, ['sort', 'filter', 'pagination'].includes(reason));
        const payload = buildRemotePayload(record, reason);
        let result;
        try {
            result = await Promise.resolve(record.options.remote.load(payload, createHandle(record), task.controller.signal));
        } catch (error) {
            if (!isLive(record) || record.task !== task || task.controller.signal.aborted) return null;
            record.options.loading = false; record.task = null; render(record); throw error;
        }
        if (!isLive(record) || record.task !== task || task.controller.signal.aborted) return null;
        if (Array.isArray(result)) {
            record.options.data = result;
            record.state.remoteTotal = result.length;
        } else if (result && Array.isArray(result.data)) {
            record.options.data = result.data;
            record.state.remoteTotal = Number(result.total) || result.data.length;
        } else {
            record.options.data = [];
            record.state.remoteTotal = 0;
        }
        record.options.loading = false; record.task = null; render(record);
        return result;
    }

    function emitChange(record, reason) {
        const payload = {
            sort: Object.assign({}, record.state.sort),
            filters: Object.assign({}, record.state.filters),
            pagination: record.state.pagination
                ? Object.assign({}, record.state.pagination, {
                    total: record.options.remote?.enabled ? record.state.remoteTotal : record.options.data.length
                })
                : null,
            selection: Array.from(record.state.selection),
            visibleColumns: record.options.columns.filter(column => !record.state.hiddenColumns.has(column.key)).map(column => column.key),
            reason
        };
        if (typeof record.options.onChange === 'function') record.options.onChange(payload);
        return payload;
    }

    function bind(record, total, currentRows) {
        const { element, options, state } = record;
        element.onclick = event => {
            const refreshButton = event.target.closest('[data-action="refresh"]');
            if (refreshButton) {
                loadRemote(record, 'refresh').catch(() => {
                    record.options.loading = false;
                    render(record);
                });
                return;
            }

            const sortNode = event.target.closest('[data-sort-key]');
            if (sortNode) {
                const key = sortNode.getAttribute('data-sort-key');
                const current = state.sort.key === key ? state.sort.order : '';
                const next = current === 'asc' ? 'desc' : current === 'desc' ? '' : 'asc';
                state.sort = { key: next ? key : '', order: next };
                if (state.pagination) state.pagination.page = 1;
                if (options.remote?.enabled) {
                    loadRemote(record, 'sort').catch(() => {
                        record.options.loading = false;
                        render(record);
                    });
                } else {
                    render(record, true);
                }
                emitChange(record, 'sort');
                return;
            }

            const rowAction = event.target.closest('[data-role="row-action"]');
            if (rowAction) {
                const rowId = rowAction.getAttribute('data-row-id');
                const row = options.data.find(item => getRowId(item, options.rowKey) === rowId);
                const payload = {
                    key: rowAction.getAttribute('data-action-key'),
                    row,
                    rowId
                };
                if (typeof options.onAction === 'function') options.onAction(payload);
                return;
            }

            const rowNode = event.target.closest('tbody tr[data-row-key]');
            if (rowNode && typeof options.onRowClick === 'function' && !event.target.closest('input,button,select,a')) {
                const rowId = rowNode.getAttribute('data-row-key');
                const row = options.data.find(item => getRowId(item, options.rowKey) === rowId);
                options.onRowClick(row, rowId, createHandle(record.id));
            }
        };

        element.querySelectorAll('input[data-filter-key]').forEach(input => {
            input.onkeydown = event => {
                if (event.key !== 'Enter') return;
                const key = input.getAttribute('data-filter-key');
                state.filters[key] = input.value;
                if (state.pagination) state.pagination.page = 1;
                if (options.remote?.enabled) {
                    loadRemote(record, 'filter').catch(() => {
                        record.options.loading = false;
                        render(record);
                    });
                } else {
                    render(record, true);
                }
                emitChange(record, 'filter');
            };
        });

        const columnToggle = element.querySelector('select[data-role="column-toggle"]');
        if (columnToggle) {
            columnToggle.onchange = () => {
                const key = columnToggle.value;
                if (state.hiddenColumns.has(key)) state.hiddenColumns.delete(key);
                else state.hiddenColumns.add(key);
                render(record);
                emitChange(record, 'columns');
            };
        }

        const selectAll = element.querySelector('[data-role="select-all"]');
        if (selectAll) {
            selectAll.onchange = () => {
                const rows = getCurrentRows(record).rows;
                if (selectAll.checked) rows.forEach(row => state.selection.add(getRowId(row, options.rowKey)));
                else rows.forEach(row => state.selection.delete(getRowId(row, options.rowKey)));
                render(record);
                emitChange(record, 'selection');
            };
        }

        if (selectAll && record.viewport) {
            const updateSelectAll = () => {
                const rows = currentRows ?? getCurrentRows(record).rows;
                let selected = 0, total = 0;
                for (const row of rows) {
                    const key = getRowId(row, options.rowKey);
                    if (key) { total++; if (state.selection.has(key)) selected++; }
                }
                selectAll.checked = total > 0 && selected === total;
                selectAll.indeterminate = selected > 0 && !selectAll.checked;
            };
            updateSelectAll();
            element.onchange = event => {
                if (!event.target.matches('[data-role="row-select"]')) return;
                const key = event.target.getAttribute('data-id');
                if (event.target.checked) state.selection.add(key);
                else state.selection.delete(key);
                updateSelectAll();
                emitChange(record, 'selection');
            };
        } else {
            element.onchange = null;
            element.querySelectorAll('[data-role="row-select"]').forEach(input => {
                input.onchange = () => {
                    const key = input.getAttribute('data-id');
                    if (input.checked) state.selection.add(key);
                    else state.selection.delete(key);
                    emitChange(record, 'selection');
                };
            });
        }

        if (state.pagination) {
            const paginationNode = element.querySelector('[data-role="pagination"]');
            if (paginationNode && JquanUIComponents.paginationApi) {
                const existing = JquanUIComponents.paginationApi.get(paginationNode);
                if (existing) existing.destroy();
                JquanUIComponents.paginationApi.mount(paginationNode, {
                    total,
                    page: state.pagination.page,
                    pageSize: state.pagination.pageSize,
                    onChange: payload => {
                        state.pagination.page = payload.page;
                        state.pagination.pageSize = payload.pageSize;
                        if (options.remote?.enabled) {
                            loadRemote(record, 'pagination').catch(() => {
                                record.options.loading = false;
                                render(record);
                            });
                        } else {
                            render(record, true);
                        }
                        emitChange(record, 'pagination');
                    }
                });
            }
        }
    }

    async function mount(target, inputOptions = {}) {
        const element = resolveElement(target);
        if (!element) throw new Error('[JquanUI table] Container not found.');
        const id = element.id || nextId();
        element.id = id;
        const previous = runtime.instances.get(id); if (previous) destroyRecord(previous);
        const options = normalizeOptions(inputOptions);
        const record = {
            id,
            element,
            options,
            state: {
                sort: { key: '', order: '' },
                filters: {},
                pagination: options.pagination ? Object.assign({ page: 1, pageSize: 10 }, options.pagination) : null,
                selection: new Set(),
                hiddenColumns: new Set(options.columns.filter(column => column.hidden).map(column => column.key)),
                remoteTotal: Array.isArray(options.data) ? options.data.length : 0
            }, destroyed: false, revision: 0, task: null, handle: null
        };
        runtime.instances.set(id, record);
        if (options.remote?.enabled) {
            await loadRemote(record, 'init');
        } else {
            render(record);
        }
        if (!isLive(record)) return null;
        return createHandle(record);
    }

    function update(target, patch = {}, reason = 'update') {
        const record = resolveRecord(target);
        if (!record) return null;
        cancelTask(record);
        record.options = normalizeOptions(Object.assign({}, record.options, patch));
        if (!Object.prototype.hasOwnProperty.call(patch, 'loading')) record.options.loading = false;
        if (patch.columns) {
            record.state.hiddenColumns = new Set(record.options.columns.filter(column => column.hidden).map(column => column.key));
        }
        if (patch.pagination === null) record.state.pagination = null;
        else if (patch.pagination) record.state.pagination = Object.assign(record.state.pagination || { page: 1, pageSize: 10 }, patch.pagination);
        render(record, Object.hasOwn(patch, 'pagination'));
        emitChange(record, reason);
        return createHandle(record);
    }

    function createHandle(id) {
        const record = resolveRecord(id);
        if (!record) return null;
        if (record.handle) return record.handle;
        return record.handle = {
            id: record.id,
            state() {
                if (!isLive(record)) return null;
                return {
                    sort: Object.assign({}, record.state.sort),
                    filters: Object.assign({}, record.state.filters),
                    pagination: record.state.pagination ? Object.assign({}, record.state.pagination) : null,
                    selection: Array.from(record.state.selection),
                    hiddenColumns: Array.from(record.state.hiddenColumns)
                };
            },
            reload(reason = 'reload') {
                if (!isLive(record)) return Promise.resolve(null);
                if (record.options.remote?.enabled) {
                    return loadRemote(record, reason).then(result => result === null ? null : record.handle);
                }
                render(record);
                return Promise.resolve(this);
            },
            update(patch = {}, reason = 'update') {
                return update(record, patch, reason);
            },
            setLoading(loading = true) {
                if (!isLive(record)) return null;
                record.options.loading = !!loading;
                render(record);
                return this;
            },
            setFilter(key, value) {
                if (!isLive(record)) return null;
                record.state.filters[key] = value;
                render(record, true);
                return this;
            },
            clearSelection() {
                if (!isLive(record)) return null;
                record.state.selection.clear();
                render(record);
                return this;
            },
            selectedRows() {
                if (!isLive(record)) return [];
                const keys = record.state.selection;
                return record.options.data.filter(row => keys.has(getRowId(row, record.options.rowKey)));
            },
            destroy() {
                return destroyRecord(record);
            }
        };
    }

    const tableApi = {
        mount(target, options = {}) {
            return mount(target, options);
        },
        get(target) {
            const record = resolveRecord(target); return record ? createHandle(record) : null;
        },
        update(target, patch = {}, reason = 'update') {
            return update(target, patch, reason);
        },
        destroy(target) {
            const handle = this.get(target);
            return handle ? handle.destroy() : false;
        }
    };

    JquanUIComponents.tableApi = tableApi;

    JquanUIComponents.table = {
        name: 'jquanui-table',
        version: '2.4.0',
        requires: [],
        install() {}
    };
})(window);
