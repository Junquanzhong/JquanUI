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
        button: `${(semanticStyle ? "inline-flex items-center justify-center h-9 px-3 rounded-lg border border-border bg-surface text-text hover:bg-surface-muted transition-colors motion-reduce:transition-none duration-200" : "inline-flex items-center justify-center h-9 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors motion-reduce:transition-none duration-200")} ${(semanticStyle ? "focus-visible:ring-2 focus-visible:ring-focus" : "")}`.trim(),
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
        booleanSwitch: 'inline-flex items-center gap-2 rounded focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:opacity-60',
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
        onAction: null,
        onCellEdit: null,
        onCellEditError: null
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
        record.cleanupResize?.();
        record.element.removeEventListener('keydown', record.onNavigationKey);
        record.element.removeEventListener('copy', record.onClipboard);
        record.element.removeEventListener('paste', record.onClipboard);
        record.clipboardRows = null;
        record.element.removeEventListener('error', onMediaError, true);
        for (const controller of record.cellEdits.values()) controller.abort();
        record.cellEdits.clear();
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
            pinned: false,
            sortable: true,
            filterable: false,
            hidden: false,
            permission: null,
            emptyText: '',
            align: 'left',
            actions: null,
            classes: {}
        }, column || {});
        if (normalized.width !== null && normalized.width !== '') {
            const width = Number(normalized.width);
            normalized.width = Number.isFinite(width) ? Math.max(48, Math.min(800, Math.round(width))) : null;
        } else normalized.width = null;
        normalized.pinned = normalized.pinned === 'left' || normalized.pinned === 'right' ? normalized.pinned : false;
        if (normalized.pinned && !normalized.width) normalized.width = 160;
        if (!normalized.title) normalized.title = normalized.key;
        normalized.classes = isPlainObject(normalized.classes) ? normalized.classes : {};
        if (optionColumn(normalized)) {
            normalized.optionMap = new Map();
            if (normalized.type === 'person') normalized.avatars = new Map();
            for (const item of Array.isArray(normalized.options) ? normalized.options : []) {
                if (typeof item?.value === 'string' && item.value.trim() && !normalized.optionMap.has(item.value)) {
                    normalized.optionMap.set(item.value, String(item.label ?? item.value));
                    if (normalized.type === 'person' && item.avatar) {
                        normalized.avatars.set(item.value, imageSrc(item.avatar));
                    }
                }
            }
        }
        if (normalized.type === 'rating') normalized.ratingMax = Math.max(1, Math.min(10, Math.floor(Number(normalized.ratingMax) || 5)));
        if (normalized.type === 'progress') normalized.progressMax = Number.isFinite(normalized.progressMax) ? Math.max(1, normalized.progressMax) : 100;
        if (normalized.type === 'number' && normalized.numberFormat) {
            try { normalized.formatNumber = new Intl.NumberFormat(normalized.locale, normalized.numberFormat); } catch {}
        }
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

    const textCellTypes = new Set(['text', 'longText', 'link', 'email', 'phone']);
    const extraCellTypes = new Set(['number', 'date', 'datetime', 'select', 'multiSelect', 'rating', 'progress', 'color', 'image', 'avatar', 'person', 'tags', 'attachment', ...textCellTypes]);
    const mediaType = type => type === 'image' || type === 'avatar';
    const multipleChoice = type => type === 'multiSelect' || type === 'tags';
    const singleChoice = type => type === 'select' || type === 'person';
    const optionColumn = column => singleChoice(column?.type) || multipleChoice(column?.type);
    const rangeColumn = column => ['number', 'date', 'datetime'].includes(column?.type);
    function isDate(value) {
        if (typeof value !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
        const parsed = new Date(value + 'T00:00:00Z');
        return Number.isFinite(+parsed) && parsed.toISOString().slice(0, 10) === value;
    }
    function isDateTime(value) {
        return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/.test(value) && isDate(value.slice(0, 10));
    }
    function cellValue(type, value) {
        if (textCellTypes.has(type)) return typeof value === 'string' && value.trim() ? value : null;
        if (type === 'rating' || type === 'progress') {
            if (typeof value === 'string' && value.trim()) value = Number(value);
            return Number.isFinite(value) ? value : null;
        }
        if (type === 'color') return typeof value === 'string' && /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(value.trim()) ? value.trim() : null;
        if (mediaType(type)) return imageSrc(value);
        if (type === 'number') return Number.isFinite(value) ? value : null;
        if (type === 'date') return isDate(value) ? value : null;
        if (type === 'datetime') return isDateTime(value) ? value : null;
        if (type === 'attachment') return resourcePath(value);
        if (singleChoice(type)) return typeof value === 'string' && value.trim() ? value : null;
        if (multipleChoice(type)) {
            if (!Array.isArray(value) || !value.every(item => typeof item === 'string' && item.trim())) return null;
            return type === 'tags' ? [...new Set(value)] : value;
        }
        return value;
    }
    function readRange(column, query) {
        const parts = String(query).split('..');
        if (parts.length > 2) return null;
        if (parts.length === 1) parts.push(parts[0]);
        const values = [];
        for (const part of parts) {
            const val = part.trim();
            if (!val) values.push(null);
            else if (column.type === 'number' ? Number.isFinite(Number(val)) : isDate(val)) {
                values.push(column.type === 'number' ? Number(val) : val);
            } else return null;
        }
        const [min, max] = values;
        return min !== null && max !== null && min > max ? null : values;
    }

    function sortRows(rows, sortState, column) {
        if (!sortState.key || !sortState.order) return rows.slice();
        const direction = sortState.order === 'desc' ? -1 : 1;
        return rows.slice().sort((a, b) => {
            const av = cellValue(column?.type, readValue(a, sortState.key));
            const bv = cellValue(column?.type, readValue(b, sortState.key));
            if (av == null && bv == null) return 0;
            if (av == null) return -1 * direction;
            if (bv == null) return 1 * direction;
            if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * direction;
            if (rangeColumn(column) && column.type !== 'number') return (av < bv ? -1 : av > bv ? 1 : 0) * direction;
            return String(av).localeCompare(String(bv), undefined, { numeric: true }) * direction;
        });
    }

    function filterRows(rows, columns, filters) {
        const activeKeys = Object.keys(filters).filter(key => String(filters[key] || '').trim() !== '');
        if (!activeKeys.length) return rows.slice();
        const tests = activeKeys.map(key => {
            const column = columns.find(item => item.key === key);
            const value = String(filters[key]);
            const query = value.trim().toLowerCase();
            if (typeof column?.filter === 'function') return row => column.filter(query, row, readValue(row, key));
            if (optionColumn(column)) return row => {
                const raw = cellValue(column.type, readValue(row, key));
                return singleChoice(column.type) ? raw === value : !!raw?.includes(value);
            };
            if (rangeColumn(column)) {
                const bounds = readRange(column, value);
                if (!bounds) return () => true;
                const [min, max] = bounds;
                return row => {
                    const raw = cellValue(column.type, readValue(row, key));
                    if (raw === null) return false;
                    const val = column.type === 'datetime' ? raw.slice(0, 10) : raw;
                    return (min === null || val >= min) && (max === null || val <= max);
                };
            }
            return row => String(readValue(row, key) ?? '').toLowerCase().includes(query);
        });
        return rows.filter(row => tests.every(test => test(row)));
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
        const sorted = sortRows(filtered, record.state.sort, record.options.columns.find(col => col.key === record.state.sort.key));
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

    function columnWidth(column) {
        if (column?.width === null || column?.width === undefined || column?.width === '') return null;
        const width = Number(column?.width);
        return Number.isFinite(width) ? Math.max(48, Math.min(800, Math.round(width))) : null;
    }
    function columnPinnedStyle(column, columns, head = false) {
        if (!column?.pinned) return '';
        const index = columns.indexOf(column);
        const offset = (column.pinned === 'left' ? columns.slice(0, index) : columns.slice(index + 1))
            .filter(item => item.pinned === column.pinned)
            .reduce((sum, item) => sum + (columnWidth(item) || 0), 0);
        const edge = column.pinned === 'left' ? 'left' : 'right';
        return ` position:sticky;${edge}:${Math.max(0, offset)}px;z-index:${head ? 3 : 2};background-color:var(--jq-table-sticky-bg, var(--surface, #fff));`;
    }
    function columnStyle(record, column, columns, head = false) {
        const width = columnWidth(column);
        const widthStyle = width ? ` width:${width}px;min-width:${width}px;max-width:${width}px;` : '';
        return `${widthStyle}${columnPinnedStyle(column, columns, head)}`;
    }
    function canResize(record, column) {
        return record.options.columns.includes(column) && column?.key && (column.resizable === true || (record.options.resizable && column.resizable !== false));
    }
    function renderHeaderCell(record, column, columns) {
        const sortable = record.options.sortable && column.sortable !== false && column.key;
        const currentSort = record.state.sort.key === column.key ? record.state.sort.order : '';
        const sortMarker = currentSort === 'asc' ? '^' : currentSort === 'desc' ? 'v' : '';
        const sortHtml = sortable
            ? `<span class="${record.options.classes.sort}" data-sort-key="${escapeHtml(column.key)}">${escapeHtml(column.title)}<small class="${record.options.classes.sortMarker}">${sortMarker}</small></span>`
            : escapeHtml(column.title);
        const filterHtml = record.options.filterable && column.filterable
            ? renderColumnFilter(record, column)
            : '';
        const width = columnWidth(column);
        const resizer = canResize(record, column)
            ? `<button type="button" class="jq-table-column-resizer absolute right-0 top-0 h-full w-2 cursor-col-resize touch-none border-0 border-r-2 border-slate-300 bg-transparent p-0 hover:border-indigo-500 focus-visible:outline-2" data-role="column-resizer" data-resize-column-key="${escapeHtml(column.key)}" aria-label="调整 ${escapeHtml(column.title)} 列宽" aria-valuemin="48" aria-valuemax="800" aria-valuenow="${width || 160}"></button>`
            : '';
        return `<th class="${mergeClasses(record.options.classes.headCell, alignClass(column.align), column.classes.headCell, (column.pinned || canResize(record, column)) && 'relative', column.pinned && 'jq-table-pinned')}" data-column-header-key="${escapeHtml(column.key)}"${width ? ` width="${width}"` : ''} style="${columnStyle(record, column, columns, true)}">${sortHtml}${filterHtml}${resizer}</th>`;
    }

    function renderColumnFilter(record, column) {
        const classes = escapeHtml(mergeClasses(record.options.classes.filter, column.classes.filter));
        const value = record.state.filters[column.key] ?? '';
        const key = escapeHtml(column.key);
        const title = escapeHtml(column.title);
        if (typeof column.filter !== 'function' && optionColumn(column)) {
            const choices = Array.from(column.optionMap, ([id, label]) =>
                `<option value="${escapeHtml(id)}"${id === value ? ' selected' : ''}>${escapeHtml(label)}</option>`).join('');
            if (choices) return `<select class="${classes}" data-filter-key="${key}" aria-label="${title}: Filter"><option value="">${escapeHtml(column.filterAllLabel ?? 'All')}</option>${choices}</select>`;
        }
        if (typeof column.filter !== 'function' && rangeColumn(column)) {
            const [min, max] = readRange(column, value) || [];
            const type = column.type === 'number' ? 'number' : 'date';
            const side = (part, val, label) => `<input class="${classes}" type="${type}"${type === 'number' ? ' step="any"' : ''} data-range-key="${key}" data-range-part="${part}" value="${escapeHtml(val ?? '')}" aria-label="${title}: ${label}">`;
            return `<div class="grid grid-cols-2 gap-1">${side('min', min, 'Minimum')}${side('max', max, 'Maximum')}</div>`;
        }
        return `<input class="${classes}" type="text" data-filter-key="${key}" value="${escapeHtml(value)}" placeholder="Filter" aria-label="${title}: Filter">`;
    }

    function renderTypedValue(column, raw) {
        if (raw === null || (multipleChoice(column.type) && !raw.length)) return escapeHtml(column.emptyText || '—');
        if (singleChoice(column.type)) return escapeHtml(column.optionMap.get(raw) ?? raw);
        if (multipleChoice(column.type)) {
            return raw.map(item => escapeHtml(column.optionMap.get(item) ?? item)).join(' · ');
        }
        if (column.type === 'attachment') {
            const path = raw.split(/[?#]/, 1)[0];
            const name = path.split('/').pop() || path;
            try { return escapeHtml(decodeURIComponent(name)); } catch { return escapeHtml(name); }
        }
        if (column.type === 'datetime') return escapeHtml(raw.replace('T', ' '));
        return escapeHtml(column.formatNumber?.format(raw) ?? raw);
    }

    function linkHref(value) {
        if (typeof value !== 'string' || !/^https?:\/\//i.test(value.trim())) return null;
        try {
            const url = new URL(value.trim());
            return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
        } catch { return null; }
    }

    function resourcePath(value, allowImageData = false) {
        if (typeof value !== 'string') return null;
        const source = value.trim();
        if (!source || /[\\\s\x00-\x1f\x7f]/.test(source)) return null;
        if (allowImageData && /^data:image\/(?:png|jpeg|gif|webp);base64,[a-z0-9+/]+={0,2}$/i.test(source)) return source;
        if (/^https?:\/\/[^/]/i.test(source)) return linkHref(source) ? source : null;
        if (/^(?:\/\/|[?#]|[a-z][a-z\d+.-]*:)/i.test(source)) return null;
        return source;
    }

    function imageSrc(value) {
        return resourcePath(value, true);
    }

    function renderPerson(column, id, label) {
        if (!id) return label;
        const src = column.avatars.get(id);
        const initial = escapeHtml(Array.from(column.optionMap.get(id) || id)[0]);
        const face = src ? `<img data-role="cell-media" data-fallback="${initial}" class="size-6 rounded-full object-cover" width="24" height="24" src="${escapeHtml(src)}" loading="lazy" alt="">` : initial;
        return `<span data-role="cell-person" class="inline-flex max-w-full items-center gap-2 align-middle"><span aria-hidden="true" class="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-medium text-indigo-800">${face}</span><span class="truncate">${label}</span></span>`;
    }

    function renderTags(column, ids, label) {
        if (!ids?.length) return label;
        return ids.map(id => `<span data-role="cell-tag" class="inline-flex rounded-full bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-800">${escapeHtml(column.optionMap.get(id) ?? id)}</span>`).join(' ');
    }

    function renderLink(value, label, attachment) {
        const href = attachment ? value : linkHref(value);
        const classes = 'block min-w-0 max-w-full truncate';
        return href
            ? `<a data-role="cell-link" class="${classes} underline underline-offset-2 focus-visible:outline-2" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" title="${label}">${label}</a>`
            : `<span data-role="cell-link" class="${classes}" title="${label}">${label}</span>`;
    }

    function emailHref(value) {
        if (typeof value !== 'string' || !/^\S+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return null;
        return 'mailto:' + value.trim();
    }

    function phoneHref(value) {
        if (typeof value !== 'string') return null;
        const normalized = value.trim().replace(/[().\s-]/g, '');
        return /^\+?[\d]{6,15}$/.test(normalized) ? 'tel:' + normalized : null;
    }

    function renderRating(column, value) {
        const raw = cellValue(column.type, value);
        if (raw === null) return escapeHtml(column.emptyText || '—');
        const max = column.ratingMax;
        const score = Math.max(0, Math.min(max, raw));
        const symbol = String(column.ratingSymbol || '★');
        const label = column.ratingLabel
            ? String(column.ratingLabel).replace('{value}', String(score)).replace('{max}', String(max))
            : `${score}/${max}`;
        return `<span data-role="cell-rating" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}">${Array.from({ length: max }, (_, index) => `<span aria-hidden="true" class="${index < score ? 'text-amber-500' : 'text-slate-300'}">${escapeHtml(symbol)}</span>`).join('')}</span>`;
    }

    function renderProgress(column, value) {
        const raw = cellValue(column.type, value);
        if (raw === null) return escapeHtml(column.emptyText || '—');
        const max = column.progressMax;
        const amount = Math.max(0, Math.min(max, raw));
        const percent = Math.round((amount / max) * 100);
        const label = column.progressLabel
            ? String(column.progressLabel).replace('{value}', String(amount)).replace('{max}', String(max))
            : `${amount}/${max}`;
        return `<span data-role="cell-progress" class="inline-flex min-w-24 items-center gap-2" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}"><span aria-hidden="true" class="h-2 min-w-12 flex-1 overflow-hidden rounded-full bg-slate-200"><span class="block h-full rounded-full bg-blue-600" style="width:${percent}%"></span></span><span class="shrink-0 text-xs">${escapeHtml(label)}</span></span>`;
    }

    function renderColor(value, label) {
        const color = cellValue('color', value);
        if (!color) return `<span data-role="cell-color" title="">${escapeHtml(label || '—')}</span>`;
        return `<span data-role="cell-color" class="inline-flex items-center gap-2" title="${escapeHtml(color)}"><span aria-hidden="true" class="size-4 rounded border border-slate-300" style="background-color:${escapeHtml(color)}"></span><span>${escapeHtml(color)}</span></span>`;
    }

    function renderContact(type, value, label) {
        const href = type === 'email' ? emailHref(value) : phoneHref(value);
        if (!href) return `<span data-role="cell-contact" title="${label}">${label}</span>`;
        return `<a data-role="cell-contact" class="block min-w-0 max-w-full truncate underline underline-offset-2 focus-visible:outline-2" href="${escapeHtml(href)}" title="${label}">${label}</a>`;
    }

    function renderMedia(column, value) {
        const source = cellValue(column.type, value);
        if (!source) return escapeHtml(column.emptyText || '—');
        const alt = column.imageAlt ?? column.title;
        const shape = column.type === 'avatar' ? 'rounded-full' : 'rounded-lg';
        return `<img data-role="cell-media" data-fallback="${escapeHtml(column.emptyText || '—')}" width="32" height="32" class="inline-block size-8 object-cover ${shape}" src="${escapeHtml(source)}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async">`;
    }

    // Image errors do not bubble. Capture also covers newly windowed rows.
    function onMediaError({ target }) {
        if (target.matches?.('img[data-role="cell-media"]')) target.replaceWith(target.dataset.fallback);
    }

    const booleanSwitchSelector = 'button[data-role="boolean-switch"]';
    const editorTriggerSelector = 'button[data-role="cell-editor"]';
    const editControlSelector = booleanSwitchSelector + ',' + editorTriggerSelector;
    const editKey = (rowId, key) => JSON.stringify([rowId, key]);

    function editableBoolean(column) {
        return column.type === 'boolean' && column.editable === true && typeof column.render !== 'function';
    }

    function editableCell(column) {
        return editableBoolean(column) || (extraCellTypes.has(column.type) && column.editable === true && typeof column.render !== 'function');
    }

    function switchIdentity(button) {
        return [button.closest('tr[data-row-key]')?.dataset.rowKey, button.dataset.columnKey];
    }

    function findSwitch(element, rowId, key) {
        return Array.from(element.querySelectorAll(editControlSelector)).find(button => {
            const [id, columnKey] = switchIdentity(button);
            return id === rowId && columnKey === key;
        });
    }

    function navigateEditControls(record, event) {
        if (record.options.keyboardNavigation !== true || event.defaultPrevented || event.isComposing ||
            event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const button = event.target;
        if (!button.matches?.(editControlSelector) || button.hidden) return;
        const cell = button.closest('td');
        const row = cell?.parentElement;
        if (row?.closest('table') !== record.element.querySelector('table') || !cell) return;
        const eligible = node => node?.querySelector(`:is(${editControlSelector}):not([hidden])`);
        let next = null;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            const rtl = global.getComputedStyle(row).direction === 'rtl';
            const step = (event.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1);
            for (let i = cell.cellIndex + step; i >= 0 && i < row.cells.length && !next; i += step) {
                next = eligible(row.cells[i]);
            }
        } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
            const step = event.key === 'ArrowDown' ? 1 : -1;
            if (record.focusVirtualEdit && row.hasAttribute('aria-rowindex')) {
                next = record.focusVirtualEdit(Number(row.getAttribute('aria-rowindex')) - 2, cell.cellIndex, step);
            } else {
                const sibling = step > 0 ? 'nextElementSibling' : 'previousElementSibling';
                for (let adjacent = row[sibling]; adjacent && !next; adjacent = adjacent[sibling]) {
                    next = eligible(adjacent.cells[cell.cellIndex]);
                }
            }
        } else return;
        if (!next || next.hidden) return;
        event.preventDefault();
        next.focus();
    }

    // A controlled update replaces the entire tbody. Animate only committed
    // changes, matching pending switches by row + column, never by row index.
    function captureSwitches(record) {
        if (!record.cellEdits.size || global.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
        const pending = new Map();
        for (const button of record.element.querySelectorAll(booleanSwitchSelector + '[aria-busy="true"]')) {
            const key = editKey(...switchIdentity(button));
            if (record.cellEdits.has(key)) pending.set(key, {
                checked: button.getAttribute('aria-checked'),
                color: global.getComputedStyle(button.firstElementChild).backgroundColor
            });
        }
        return pending.size ? pending : null;
    }

    function animateSwitches(record, pending) {
        if (!pending) return;
        const timing = { duration: 210, easing: 'cubic-bezier(.2,.8,.25,1)' };
        for (const button of record.element.querySelectorAll(booleanSwitchSelector + '[aria-busy="true"]')) {
            const previous = pending.get(editKey(...switchIdentity(button)));
            const checked = button.getAttribute('aria-checked');
            if (!previous || checked === previous.checked) continue;
            const track = button.firstElementChild;
            const offset = (checked === 'true' ? -100 : 100) * (global.getComputedStyle(track).direction === 'rtl' ? -1 : 1);
            track.animate?.([{ backgroundColor: previous.color }, { backgroundColor: global.getComputedStyle(track).backgroundColor }], timing);
            track.firstElementChild.animate?.([
                { transform: 'translateX(' + offset + '%)' },
                { transform: 'translateX(0)' }
            ], timing);
        }
    }

    function renderBoolean(record, column, rawValue, rowId) {
        const labels = column.booleanLabels;
        if (typeof rawValue !== 'boolean') return escapeHtml(column.emptyText || '—');
        const label = escapeHtml((rawValue ? labels?.true : labels?.false) ?? (rawValue ? 'On' : 'Off'));
        if (!editableBoolean(column) || !record.editableRows.get(rowId)) return label;
        const pending = record.cellEdits.has(editKey(rowId, column.key));
        const track = rawValue
            ? (semanticStyle ? 'justify-end bg-accent' : 'justify-end bg-blue-600 dark:bg-blue-500')
            : (semanticStyle ? 'justify-start bg-text-muted' : 'justify-start bg-slate-500 dark:bg-slate-600');
        return `<button type="button" role="switch" class="${escapeHtml(mergeClasses(record.options.classes.booleanSwitch, column.classes.booleanSwitch))}" data-role="boolean-switch" data-column-key="${escapeHtml(column.key)}" aria-label="${escapeHtml(column.title)} — ${escapeHtml(rowId)}" aria-checked="${rawValue}"${pending ? ' aria-disabled="true" aria-busy="true"' : ''}><span aria-hidden="true" class="inline-flex h-5 w-9 shrink-0 items-center rounded-full px-0.5 ${track}"><span class="size-4 rounded-full bg-white shadow-sm"></span></span><span aria-hidden="true">${label}</span></button>`;
    }

    // Excel-style tab-separated text. Only a final record separator is ignored.
    function parseTSV(text) {
        if (text.length > 262144) return { code: 'limit' };
        const rows = [];
        let row = [], value = '', quoted = false, closed = false, cells = 0;
        const error = code => ({ code, row: rows.length + 1, column: row.length + 1 });
        for (let i = 0; i <= text.length; i++) {
            const ch = text[i];
            if (quoted) {
                if (ch === undefined) return error('format');
                if (ch !== '"') value += ch;
                else if (text[i + 1] === '"') { value += '"'; i++; }
                else { quoted = false; closed = true; }
            } else if (ch === '\t' || ch === '\n' || ch === '\r' || ch === undefined) {
                if (++cells > 1000) return error('limit');
                if (rows.length && row.length >= rows[0].length) return error('format');
                row.push(value);
                value = '';
                closed = false;
                if (ch === '\t') continue;
                if (rows.length && row.length < rows[0].length) return error('format');
                rows.push(row);
                row = [];
                if (ch === '\r' && text[i + 1] === '\n') i++;
                if (i + 1 === text.length) break;
            } else if (closed) return error('format');
            else if (ch === '"' && !value) quoted = true;
            else value += ch;
        }
        return rows;
    }

    function pasteValue(column, input, previous) {
        const type = column.type;
        const value = input.trim();
        if (type === 'boolean') {
            if (/^(true|1)$/i.test(value)) return true;
            if (/^(false|0)$/i.test(value)) return false;
            return undefined;
        }
        if (!value) return multipleChoice(type) ? [] : null;
        if (type === 'longText') return input;
        if (type === 'text') return /[\r\n]/.test(input) ? undefined : input;
        if (type === 'number' || type === 'rating' || type === 'progress') {
            if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value)) return undefined;
            const n = Number(value);
            if (type === 'rating' && (!Number.isInteger(n) || n < 0 || n > column.ratingMax)) return undefined;
            if (type === 'progress' && (n < 0 || n > column.progressMax)) return undefined;
            return Number.isFinite(n) ? n : undefined;
        }
        if (singleChoice(type)) {
            const id = column.optionMap.has(input) || input === previous ? input : value;
            return column.optionMap.has(id) || id === previous ? id : undefined;
        }
        if (multipleChoice(type)) {
            let ids;
            try { ids = value.startsWith('[') ? JSON.parse(value) : value.split(',').map(id => id.trim()); }
            catch { return undefined; }
            if (!cellValue(type, ids)) return undefined;
            const known = new Set(Array.isArray(previous) ? previous : []);
            if (ids.some(id => !column.optionMap.has(id) && !known.has(id))) return undefined;
            return [...new Set(ids)];
        }
        if ((type === 'link' && !linkHref(value)) || (type === 'email' && !emailHref(value)) ||
            (type === 'phone' && !phoneHref(value))) return undefined;
        return cellValue(type, value) ?? undefined;
    }

    function sameCellValue(a, b) {
        return Array.isArray(a) && Array.isArray(b)
            ? a.length === b.length && a.every((item, i) => item === b[i])
            : Object.is(a, b);
    }

    function preparePaste(record, startRow, startCol, text) {
        const grid = parseTSV(text);
        if (!Array.isArray(grid)) return grid;
        const edits = [];
        const columns = getVisibleColumns(record);
        const left = columns.findIndex(col => col.key === startCol);
        const rows = record.clipboardRows;
        const top = rows.indexOf(record.editableRows.get(startRow));
        if (top < 0 || left < 0) return { code: 'bounds', row: 1, column: 1 };
        const counts = new Map();
        for (const { key } of columns) counts.set(key, (counts.get(key) || 0) + 1);
        for (let i = 0; i < grid.length; i++) {
            const row = rows[top + i];
            const rowId = row && getRowId(row, record.options.rowKey);
            for (let j = 0; j < grid[i].length; j++) {
                const column = columns[left + j];
                const key = column?.key;
                const error = code => ({ code, row: i + 1, column: j + 1, key });
                if (!row || !column) return error('bounds');
                const identity = editKey(rowId, key);
                if (!key || !editableCell(column) || record.editableRows.get(rowId) !== row || counts.get(key) !== 1) return error('readonly');
                if (record.cellEdits.has(identity)) return error('busy');
                const previousValue = readValue(row, key);
                if (column.type === 'boolean' && typeof previousValue !== 'boolean') return error('readonly');
                const value = pasteValue(column, grid[i][j], previousValue);
                if (value === undefined) return error('value');
                if (!sameCellValue(value, previousValue)) edits.push({ type: column.type, rowId, key, row, previousValue, value });
            }
        }
        return edits;
    }

    async function pasteCells(record, rowId, key, text) {
        const options = record.options;
        const handle = createHandle(record);
        const fail = error => {
            if (isLive(record) && typeof options.onPasteError === 'function') options.onPasteError(error, handle);
        };
        if (record.element.querySelector('[data-role="cell-editor-panel"]')) return fail({ code: 'busy' });
        const edits = preparePaste(record, rowId, key, text);
        if (!Array.isArray(edits)) return fail(edits);
        if (!edits.length) return;
        const controller = new AbortController();
        const keys = new Set(edits.map(edit => editKey(edit.rowId, edit.key)));
        const mark = pending => {
            for (const button of record.element.querySelectorAll(editControlSelector)) {
                if (!keys.has(editKey(...switchIdentity(button)))) continue;
                for (const attr of ['aria-busy', 'aria-disabled']) {
                    if (pending) button.setAttribute(attr, 'true');
                    else button.removeAttribute(attr);
                }
            }
        };
        for (const id of keys) record.cellEdits.set(id, controller);
        mark(true);
        try {
            await options.onPaste(edits, handle, controller.signal);
        } catch (cause) {
            fail({ code: 'save', cause });
        } finally {
            if (isLive(record)) {
                for (const id of keys) record.cellEdits.delete(id);
                mark(false);
            }
        }
    }

    function handleClipboard(record, event) {
        const { options, element } = record;
        const button = event.target;
        const data = event.clipboardData;
        if (!data || event.defaultPrevented || options.clipboard !== true || options.loading ||
            !button.matches?.(editControlSelector) || button.hidden || button !== element.ownerDocument.activeElement ||
            button.closest('table') !== element.querySelector('table')) return;
        const [rowId, key] = switchIdentity(button);
        const row = record.editableRows.get(rowId);
        if (!row) return;
        if (event.type === 'copy') {
            if (global.getSelection()?.isCollapsed === false) return;
            const raw = readValue(row, key);
            const text = Array.isArray(raw) ? JSON.stringify(raw) : String(raw ?? '');
            data.setData('text/plain', /[\t\r\n"]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text);
            event.preventDefault();
        } else if (typeof options.onPaste === 'function' && data.types.includes('text/plain')) {
            event.preventDefault();
            void pasteCells(record, rowId, key, data.getData('text/plain'));
        }
    }

    async function submitCellEdit(record, button, value) {
        if (!isLive(record) || record.options.loading || typeof record.options.onCellEdit !== 'function') return;
        const [rowId, key] = switchIdentity(button);
        const row = record.editableRows.get(rowId);
        const column = getVisibleColumns(record).find(item => item.key === key && editableCell(item));
        if (!row || !column) return;
        const previousValue = readValue(row, key);
        const identity = editKey(rowId, key);
        if (record.cellEdits.has(identity)) return;
        if (column.type === 'boolean') {
            if (typeof previousValue !== 'boolean') return;
            value = !previousValue;
        } else if (value !== null && cellValue(column.type, value) === null) return;
        if (sameCellValue(value, previousValue)) return;
        const controller = new AbortController();
        const edit = { type: column.type, rowId, key, row, previousValue, value };
        const handle = createHandle(record);
        record.cellEdits.set(identity, controller);
        button.setAttribute('aria-disabled', 'true');
        button.setAttribute('aria-busy', 'true');
        try {
            await record.options.onCellEdit(edit, handle, controller.signal);
        } catch (error) {
            if (isLive(record) && typeof record.options.onCellEditError === 'function') {
                record.options.onCellEditError(error, edit, handle);
            }
        } finally {
            if (isLive(record)) {
                record.cellEdits.delete(identity);
                const current = findSwitch(record.element, rowId, key);
                current?.removeAttribute('aria-disabled');
                current?.removeAttribute('aria-busy');
            }
        }
    }

    function openCellEditor(record, trigger) {
        const [rowId, key] = switchIdentity(trigger);
        if (!isLive(record) || record.options.loading || record.cellEdits.has(editKey(rowId, key))) return;
        const column = getVisibleColumns(record).find(item => item.key === key && editableCell(item));
        const row = record.editableRows.get(rowId);
        if (!column || !row || trigger.hidden) return;
        const linkView = button => button?.previousElementSibling?.matches('[data-role="cell-link"]') ? button.previousElementSibling : null;
        const old = record.element.querySelector('[data-role="cell-editor-panel"]');
        if (old) {
            const previous = old.previousElementSibling;
            previous.hidden = false;
            const link = linkView(previous);
            if (link) link.hidden = false;
            old.remove();
        }
        const link = linkView(trigger);
        const attrs = `class="w-full min-w-0 rounded border px-1" aria-label="${escapeHtml(trigger.getAttribute('aria-label'))}"`;
        const raw = cellValue(column.type, readValue(row, key));
        let fieldHtml;
        if (optionColumn(column)) {
            const multiple = multipleChoice(column.type);
            const selected = new Set(multiple ? raw || [] : [raw ?? '']);
            const choices = new Map(column.optionMap);
            for (const id of selected) if (id && !choices.has(id)) choices.set(id, id);
            if (!multiple) choices.set('', '—');
            if (column.type === 'tags') {
                fieldHtml = `<div role="group" ${attrs}><div class="flex max-w-64 items-center gap-3 overflow-x-auto whitespace-nowrap">${Array.from(choices, ([id, label]) =>
                    `<label class="inline-flex items-center gap-1 py-1"><input type="checkbox" value="${escapeHtml(id)}"${selected.has(id) ? ' checked' : ''}>${escapeHtml(label)}</label>`).join('')}</div></div>`;
            } else {
                fieldHtml = `<select ${attrs}${multiple ? ' multiple size="1"' : ''}>${Array.from(choices, ([id, label]) =>
                    `<option value="${escapeHtml(id)}"${selected.has(id) ? ' selected' : ''}>${escapeHtml(label)}</option>`).join('')}</select>`;
            }
        } else if (mediaType(column.type) || column.type === 'attachment') {
            fieldHtml = `<input ${attrs} type="text" inputmode="url" value="${escapeHtml(raw ?? '')}">`;
        } else if (column.type === 'color') {
            const alpha = raw?.length === 5 || raw?.length === 9;
            const hex = raw?.length === 4 ? raw.replace(/[^#]/g, digit => digit + digit) : raw;
            fieldHtml = `<input ${attrs} type="${alpha ? 'text' : 'color'}" value="${escapeHtml(hex ?? '#000000')}">`;
        } else if (column.type === 'longText') {
            fieldHtml = `<textarea ${attrs} rows="${record.viewport ? 1 : 3}">\n${escapeHtml(raw ?? '')}</textarea>`;
        } else {
            const type = ({ datetime: 'datetime-local', link: 'url', phone: 'tel', rating: 'number', progress: 'number' })[column.type] || column.type;
            const limits = column.type === 'rating' ? ` min="0" max="${column.ratingMax}" step="1"`
                : column.type === 'progress' ? ` min="0" max="${column.progressMax}" step="any"`
                : type === 'number' ? ' step="any"' : '';
            fieldHtml = `<input ${attrs} type="${type}"${limits} value="${escapeHtml(raw ?? '')}">`;
        }
        const editorButton = (label, symbol) => `<button type="button" class="shrink-0 rounded border px-1" aria-label="${escapeHtml(label)}">${symbol}</button>`;
        const buttons = editorButton(record.options.cellEditorLabels?.save ?? 'Save', '✓') + editorButton(record.options.cellEditorLabels?.cancel ?? 'Cancel', '×');
        trigger.insertAdjacentHTML('afterend', `<div class="jq-table-inline-editor flex items-center gap-1" data-role="cell-editor-panel">${fieldHtml}${buttons}</div>`);
        const popup = trigger.nextElementSibling;
        const [field, save, cancel] = popup.children;
        const close = () => {
            popup.remove();
            trigger.hidden = false;
            if (link) link.hidden = false;
            trigger.focus({ preventScroll: true });
        };
        const commit = () => {
            if (column.type === 'tags') {
                const checked = new Set(Array.from(field.querySelectorAll('input:checked'), node => node.value));
                const value = (raw || []).filter(id => checked.has(id));
                for (const id of value) checked.delete(id);
                close();
                submitCellEdit(record, trigger, value.concat([...checked]));
                return;
            }
            const value = field.multiple ? Array.from(field.selectedOptions, option => option.value)
                : !field.value.trim() ? null
                : (column.type === 'number' || column.type === 'rating' || column.type === 'progress') ? field.valueAsNumber
                : column.type === 'longText' || column.type === 'text' || singleChoice(column.type) ? field.value
                : field.value.trim();
            const labels = record.options.cellEditorLabels;
            let error = '';
            if (value !== null) {
                if (mediaType(column.type) && !imageSrc(value)) error = labels?.invalidMedia || 'Enter an image URL or relative path.';
                else if (column.type === 'attachment' && !resourcePath(value)) error = labels?.invalidAttachment || 'Enter a file URL or relative path.';
                else if (column.type === 'link' && !linkHref(value)) error = labels?.invalidLink || 'Enter an HTTP or HTTPS URL.';
                else if ((column.type === 'email' && !emailHref(value)) || (column.type === 'phone' && !phoneHref(value))) error = labels?.invalidContact || 'Enter a valid contact.';
                else if (column.type === 'color' && !cellValue('color', value)) error = labels?.invalidColor || 'Enter a hex color.';
            }
            field.setCustomValidity(error);
            if (!field.reportValidity()) return;
            if (value !== null && cellValue(column.type, value) === null) return;
            close();
            submitCellEdit(record, trigger, value);
        };
        save.onclick = commit;
        cancel.onclick = close;
        if (column.type !== 'tags') field.oninput = () => field.setCustomValidity('');
        popup.onkeydown = event => {
            const enter = event.key === 'Enter' && field.contains(event.target) &&
                (column.type !== 'longText' || event.ctrlKey || event.metaKey);
            if (event.isComposing || (event.key !== 'Escape' && !enter)) return;
            event.preventDefault();
            event.stopPropagation();
            if (event.key === 'Escape') close();
            else commit();
        };
        trigger.hidden = true;
        if (link) link.hidden = true;
        (column.type === 'tags' ? field.querySelector('input') || cancel : field).focus({ preventScroll: true });
    }

    function renderCell(record, row, column, virtual, rowId, columns) {
        const height = record.options.virtual?.rowHeight;
        const cell = (classes, content) => virtual
            ? `<td class="${classes}"${column.pinned ? ` data-pinned-column-key="${escapeHtml(column.key)}"` : ''} style="height:${height}px;padding-block:0;${columnStyle(record, column, columns)}"><div class="overflow-hidden" style="max-height:${height - 1}px">${content}</div></td>`
            : `<td class="${classes}"${column.pinned ? ` data-pinned-column-key="${escapeHtml(column.key)}"` : ''} style="${columnStyle(record, column, columns)}">${content}</td>`;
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
        const builtIn = typeof column.render !== 'function';
        const isMedia = builtIn && mediaType(column.type);
        const typed = builtIn && extraCellTypes.has(column.type) && !isMedia;
        const value = typed ? cellValue(column.type, rawValue) : rawValue;
        let rendered = !builtIn
            ? column.render(rawValue, row, record.state)
            : column.type === 'boolean' ? renderBoolean(record, column, rawValue, rowId)
                : isMedia ? renderMedia(column, rawValue)
                : typed ? renderTypedValue(column, value) : rawValue;
        const canEdit = builtIn && column.type !== 'boolean' && editableCell(column) && record.editableRows.get(rowId);
        const isAttachment = builtIn && column.type === 'attachment';
        const isLink = builtIn && (column.type === 'link' || isAttachment);
        const isPerson = builtIn && column.type === 'person';
        const isTags = builtIn && column.type === 'tags';
        const isContact = builtIn && ['email', 'phone'].includes(column.type);
        const isRating = builtIn && column.type === 'rating';
        const isProgress = builtIn && column.type === 'progress';
        const isColor = builtIn && column.type === 'color';
        const isLong = builtIn && column.type === 'longText';
        const textClass = isLong && !virtual ? 'whitespace-pre-wrap break-words text-left' : 'truncate';
        const label = rendered;
        if (isLink) rendered = renderLink(value, label, isAttachment);
        else if (isPerson) rendered = renderPerson(column, value, label);
        else if (isTags) rendered = renderTags(column, value, label);
        else if (isContact) rendered = renderContact(column.type, rawValue, label);
        else if (isRating) rendered = renderRating(column, rawValue);
        else if (isProgress) rendered = renderProgress(column, rawValue);
        else if (isColor) rendered = renderColor(rawValue, label);
        if (canEdit) {
            const pending = record.cellEdits.has(editKey(rowId, column.key));
            const labels = record.options.cellEditorLabels;
            const action = isAttachment ? escapeHtml(labels?.editAttachment || 'Edit file')
                : isLink ? escapeHtml(labels?.editLink ?? 'Edit link') : '';
            const buttonLabel = action || ((isRating || isProgress || isColor || isMedia || isPerson || isTags) ? rendered : label);
            const accessible = isMedia ? escapeHtml(column.imageAlt || column.title) : action || label;
            const button = `<button type="button" class="max-w-full ${isLink ? 'shrink-0' : ''} ${textClass} rounded border border-transparent px-1 text-inherit hover:border-current focus-visible:outline-2 aria-disabled:opacity-60" data-role="cell-editor" data-column-key="${escapeHtml(column.key)}" aria-label="${escapeHtml(column.title)} — ${escapeHtml(rowId)}: ${accessible}"${pending ? ' aria-disabled="true" aria-busy="true"' : ''}>${buttonLabel}</button>`;
            rendered = isLink || isContact ? `<div class="flex min-w-0 items-center gap-x-2">${rendered}${button}</div>` : button;
        } else if (isLong) {
            rendered = `<span class="block max-w-full ${textClass}" title="${label}">${label}</span>`;
        }
        const content = rendered == null || rendered === ''
            ? (column.type === 'boolean' && typeof column.render !== 'function' ? '' : column.emptyText || '')
            : rendered;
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
        const cells = columns.map(column => renderCell(record, row, column, virtual, rowId, columns)).join('');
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
        record.focusVirtualEdit = (index, cellIndex, step) => {
            const column = columns[cellIndex];
            if (!column || !editableCell(column)) return null;
            for (let i = index + step; i >= 0 && i < rows.length; i += step) {
                const candidate = rows[i];
                const id = getRowId(candidate, record.options.rowKey);
                if (!record.editableRows.get(id) ||
                    (column.type === 'boolean' && typeof readValue(candidate, column.key) !== 'boolean')) continue;
                const rowTop = i * rowHeight;
                const height = Math.max(rowHeight, viewport.clientHeight - table.tHead.offsetHeight);
                if (rowTop < viewport.scrollTop) viewport.scrollTop = rowTop;
                else if (rowTop + rowHeight > viewport.scrollTop + height) viewport.scrollTop = rowTop + rowHeight - height;
                paint();
                return body.querySelector(`tr[aria-rowindex="${i + 2}"]`)?.cells[cellIndex]?.querySelector(editControlSelector);
            }
            return null;
        };
        record.releaseViewport = () => {
            observer?.disconnect();
            viewport.removeEventListener('scroll', schedule);
            viewport.removeEventListener('keydown', keydown);
            global.cancelAnimationFrame(animation);
            record.viewport = null;
            record.focusVirtualEdit = null;
            record.releaseViewport = null;
        };
        paint();
        if (restoreFocus) viewport.focus({ preventScroll: true });
    }
    function render(record, resetScroll = false) {
        const switches = captureSwitches(record);
        const before = record.viewport;
        const active = record.element.ownerDocument.activeElement;
        const restoreFocus = before?.contains(active);
        const activeControl = record.element.contains(active)
            ? (active.matches(editControlSelector) ? active : active.closest('[data-role="cell-editor-panel"]')?.previousElementSibling)
            : null;
        const activeSwitch = activeControl?.matches(editControlSelector) ? switchIdentity(activeControl) : null;
        if (before) { record.scrollTop = before.scrollTop; record.scrollLeft = before.scrollLeft; }
        if (resetScroll) record.scrollTop = 0;
        record.releaseViewport?.();
        record.cleanupResize?.();
        const { element, options } = record;
        const columns = getVisibleColumns(record);
        record.editableRows.clear();
        if (typeof options.onCellEdit === 'function' && columns.some(editableCell)) {
            for (const row of options.data) {
                const id = getRowId(row, options.rowKey);
                if (id) record.editableRows.set(id, record.editableRows.has(id) ? null : row);
            }
        }
        const finalColumns = options.selectable
            ? [{ key: '__select__', title: '', width: 48, sortable: false, filterable: false, align: 'left', classes: {} }, ...columns]
            : columns.slice();
        if (Array.isArray(options.rowActions) && options.rowActions.length) {
            finalColumns.push({ key: '__actions__', title: 'Actions', sortable: false, filterable: false, actions: options.rowActions, align: 'left', classes: {} });
        }

        const current = getCurrentRows(record);
        const pageRows = current.rows;
        const clipboard = options.clipboard === true;
        if (clipboard !== !!record.clipboardRows) {
            const method = clipboard ? 'addEventListener' : 'removeEventListener';
            element[method]('copy', record.onClipboard);
            element[method]('paste', record.onClipboard);
        }
        record.clipboardRows = clipboard ? pageRows : null;
        const virtual = options.virtual && !options.loading && pageRows.length > 0;
        const selectableIds = options.selectable ? pageRows.map(row => getRowId(row, options.rowKey)).filter(Boolean) : [];
        const allSelected = selectableIds.length > 0 && selectableIds.every(id => record.state.selection.has(id));

        const colgroup = finalColumns.some(column => columnWidth(column))
            ? `<colgroup>${finalColumns.map(column => `<col${columnWidth(column) ? ` width="${columnWidth(column)}"` : ''}>`).join('')}</colgroup>`
            : '';

        const headerHtml = finalColumns.map(column => {
            if (column.key === '__select__') {
                return `<th class="${mergeClasses(options.classes.headCell, options.classes.selectionCell)}" width="48"><input class="${options.classes.checkbox}" type="checkbox" data-role="select-all" ${allSelected ? 'checked' : ''}></th>`;
            }
            return renderHeaderCell(record, column, finalColumns);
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
        animateSwitches(record, switches);
        if (activeSwitch) findSwitch(element, ...activeSwitch)?.focus({ preventScroll: true });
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

    function setColumnWidth(record, key, value, emit = true) {
        if (!isLive(record)) return null;
        const column = record.options.columns.find(item => item.key === key);
        if (!column || !canResize(record, column)) return null;
        const width = Math.max(48, Math.min(800, Math.round(Number(value) || columnWidth(column) || 160)));
        column.width = width;
        render(record);
        if (emit) emitChange(record, 'columns');
        return width;
    }

    function previewColumnWidth(record, key, width) {
        const value = Math.max(48, Math.min(800, Math.round(width)));
        record.element.querySelectorAll('[data-column-header-key],[data-column-key],[data-pinned-column-key]').forEach(node => {
            if (node.getAttribute('data-column-header-key') !== key && node.getAttribute('data-column-key') !== key && node.getAttribute('data-pinned-column-key') !== key) return;
            node.style.width = value + 'px';
            node.style.minWidth = value + 'px';
            node.style.maxWidth = value + 'px';
        });
        record.element.querySelectorAll('col').forEach((node, index) => {
            const columns = getVisibleColumns(record);
            const finalColumns = record.options.selectable
                ? [{ key: '__select__' }, ...columns]
                : columns.slice();
            if (Array.isArray(record.options.rowActions) && record.options.rowActions.length) finalColumns.push({ key: '__actions__' });
            if (finalColumns[index]?.key === key) node.width = value;
        });
        return value;
    }

    function beginColumnResize(record, event, key) {
        const column = record.options.columns.find(item => item.key === key);
        if (!column || !canResize(record, column)) return;
        event.preventDefault();
        event.stopPropagation();
        const start = event.clientX;
        const initial = columnWidth(column) || event.target.closest('th')?.getBoundingClientRect().width || 160;
        let latest = initial;
        const move = next => { latest = previewColumnWidth(record, key, initial + next.clientX - start); };
        const finish = () => {
            record.cleanupResize?.();
            record.cleanupResize = () => {};
            if (latest !== initial) setColumnWidth(record, key, latest);
        };
        const cleanup = () => {
            handle.removeEventListener('pointermove', move);
            handle.removeEventListener('pointerup', finish);
            handle.removeEventListener('pointercancel', finish);
        };
        const handle = event.currentTarget;
        record.cleanupResize = cleanup;
        try { handle.setPointerCapture?.(event.pointerId); } catch {}
        handle.addEventListener('pointermove', move);
        handle.addEventListener('pointerup', finish, { once: true });
        handle.addEventListener('pointercancel', finish, { once: true });
    }

    function bind(record, total, currentRows) {
        const { element, options, state } = record;
        element.onclick = event => {
            const booleanSwitch = event.target.closest(booleanSwitchSelector);
            if (booleanSwitch) {
                submitCellEdit(record, booleanSwitch);
                return;
            }
            const editTrigger = event.target.closest(editorTriggerSelector);
            if (editTrigger) { openCellEditor(record, editTrigger); return; }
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
            if (rowNode && typeof options.onRowClick === 'function' && !event.target.closest('input,button,select,textarea,a,[data-role="cell-editor-panel"]')) {
                const rowId = rowNode.getAttribute('data-row-key');
                const row = options.data.find(item => getRowId(item, options.rowKey) === rowId);
                options.onRowClick(row, rowId, createHandle(record.id));
            }
        };

        const applyFilter = (key, value, source) => {
            const restoreFocus = source === element.ownerDocument.activeElement;
            if (state.filters[key] === value || (!value && !Object.hasOwn(state.filters, key))) return;
            Object.defineProperty(state.filters, key, { value, writable: true, enumerable: true, configurable: true });
            if (state.pagination) state.pagination.page = 1;
            if (options.remote?.enabled) {
                loadRemote(record, 'filter').catch(() => {
                    if (isLive(record)) { record.options.loading = false; render(record); }
                });
            } else {
                render(record, true);
            }
            if (restoreFocus) {
                const next = Array.from(element.querySelectorAll('[data-filter-key],[data-range-key]')).find(node =>
                    (node.dataset.filterKey ?? node.dataset.rangeKey) === key && node.dataset.rangePart === source.dataset.rangePart);
                next?.focus({ preventScroll: true });
            }
            emitChange(record, 'filter');
        };
        element.querySelectorAll('input[data-filter-key]').forEach(input => {
            input.onkeydown = event => {
                if (event.key !== 'Enter' || event.isComposing) return;
                event.preventDefault();
                applyFilter(input.dataset.filterKey, input.value, input);
            };
        });
        element.querySelectorAll('select[data-filter-key]').forEach(select => {
            select.onchange = () => applyFilter(select.dataset.filterKey, select.value, select);
        });
        element.querySelectorAll('input[data-range-key][data-range-part="min"]').forEach(min => {
            const max = min.parentElement.querySelector('[data-range-part="max"]');
            const key = min.dataset.rangeKey;
            const column = options.columns.find(item => item.key === key);
            const validate = event => {
                max.setCustomValidity('');
                if (!min.validity.valid || !max.validity.valid) return;
                const query = min.value || max.value ? `${min.value}..${max.value}` : '';
                if (query && !readRange(column, query)) { max.setCustomValidity('Maximum must not be less than minimum.'); max.reportValidity(); return; }
                applyFilter(key, query, event.target);
            };
            for (const input of [min, max]) {
                input.oninput = () => max.setCustomValidity('');
                input.onchange = validate;
                input.onkeydown = event => {
                    if (event.key !== 'Enter' || event.isComposing) return;
                    event.preventDefault();
                    validate(event);
                };
            }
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

        element.querySelectorAll('[data-role="column-resizer"]').forEach(handle => {
            handle.onpointerdown = event => beginColumnResize(record, event, handle.getAttribute('data-resize-column-key'));
            handle.onkeydown = event => {
                if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
                event.preventDefault();
                const key = handle.getAttribute('data-resize-column-key');
                const column = record.options.columns.find(item => item.key === key);
                const current = columnWidth(column) || 160;
                const next = event.key === 'Home' ? 48 : event.key === 'End' ? 800 : current + (event.key === 'ArrowRight' ? 8 : -8);
                setColumnWidth(record, key, next);
            };
        });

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
            }, destroyed: false, revision: 0, task: null, handle: null,
            cellEdits: new Map(), editableRows: new Map()
        };
        runtime.instances.set(id, record);
        record.onNavigationKey = event => navigateEditControls(record, event);
        element.addEventListener('keydown', record.onNavigationKey);
        record.onClipboard = event => handleClipboard(record, event);
        element.addEventListener('error', onMediaError, true);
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
                const column = record.options.columns.find(item => item.key === key);
                if (value && rangeColumn(column) && typeof column.filter !== 'function' && !readRange(column, value)) return this;
                Object.defineProperty(record.state.filters, key, { value, writable: true, enumerable: true, configurable: true });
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
        version: '2.14.1',
        requires: [],
        install() {}
    };
})(window);
