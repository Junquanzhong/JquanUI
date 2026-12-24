(function (global) {
    const components = global.JquanUIComponents || (global.JquanUIComponents = {});
    const runtime = { seed: 0, instances: new Map(), openId: null, stylesInjected: false };
    const defaults = {
        mode: 'date',
        placeholder: null,
        labels: {},
        minuteStep: 5,
        clearable: true,
        disabled: false,
        min: '',
        max: '',
        locale: 'en-US',
        onChange: null,
        onOpen: null,
        onClose: null
    };

    const messages = {
        en: { date: 'Select date', time: 'Select time', datetime: 'Select date and time', hour: 'Hour', minute: 'Minute', today: 'Today', now: 'Now', cancel: 'Cancel', apply: 'Apply', clear: 'Clear date or time', previousMonth: 'Previous month', nextMonth: 'Next month' },
        zh: { date: '选择日期', time: '选择时间', datetime: '选择日期和时间', hour: '小时', minute: '分钟', today: '今天', now: '现在', cancel: '取消', apply: '确定', clear: '清空日期或时间', previousMonth: '上个月', nextMonth: '下个月' }
    };

    function languageOptions(locale, labels = {}) {
        if (typeof locale !== 'string' || !locale.trim() || !labels || typeof labels !== 'object' || Array.isArray(labels)) throw new RangeError('[JquanUI dateTimePicker] Invalid locale or labels.');
        const canonical = Intl.getCanonicalLocales(locale)[0];
        const copy = {};
        for (const key of Object.keys(labels)) {
            if (!Object.hasOwn(messages.en, key) || typeof labels[key] !== 'string' || !labels[key].trim()) throw new RangeError('[JquanUI dateTimePicker] Invalid label: ' + key);
            copy[key] = labels[key];
        }
        return { locale: canonical, labels: copy };
    }

    function sourceLabel(source) {
        return source.getAttribute('aria-label') || source.getAttribute('aria-labelledby')?.split(/\s+/).map(id => document.getElementById(id)?.textContent || '').join(' ').trim() || Array.from(source.labels || []).map(node => node.textContent).join(' ').trim() || '';
    }

    function dateDisplay(value, locale, options) {
        return value.toLocaleDateString(locale, Object.assign({ calendar: 'gregory' }, options));
    }

    function nextId() {
        let id;
        do { runtime.seed += 1; id = 'jq-date-time-picker-' + runtime.seed; } while (runtime.instances.has(id));
        return id;
    }

    function resolveElement(target) {
        if (!target) return null;
        if (typeof target === 'string') {
            const dom = components.domApi;
            const element = typeof dom?.query === 'function' ? dom.query(target) : document.querySelector(target);
            return element || document.getElementById(target.replace(/^#/, ''));
        }
        return target instanceof HTMLElement ? target : null;
    }

    function pad(value) {
        return String(value).padStart(2, '0');
    }

    function isLive(record) {
        return !record.destroyed && runtime.instances.get(record.id) === record;
    }

    function isCurrent(record, revision) {
        return isLive(record) && record.revision === revision;
    }

    function destroyRecord(record) {
        if (!isLive(record)) return false;
        const hadFocus = record.root.contains(document.activeElement);
        record.destroyed = true;
        record.revision += 1;
        runtime.instances.delete(record.id);
        if (runtime.openId === record.id) runtime.openId = null;
        record.open = false;
        record.cleanup();
        record.root.remove();
        record.source.hidden = record.originalHidden;
        if (record.originalMarker === null) record.source.removeAttribute('data-jq-date-time-picker-source');
        else record.source.setAttribute('data-jq-date-time-picker-source', record.originalMarker);
        if (hadFocus && record.source.isConnected && !record.source.hidden && !record.source.disabled) record.source.focus();
        return true;
    }

    function dateKey(value) {
        return String(value.getFullYear()).padStart(4, '0') + '-' + pad(value.getMonth() + 1) + '-' + pad(value.getDate());
    }

    function localDate(year, month, day, hour = 0, minute = 0) {
        const value = new Date(2000, 0, 1, 0, 0, 0, 0);
        value.setFullYear(year, month - 1, day);
        value.setHours(hour, minute, 0, 0);
        if (year < 1 || year > 9999 || value.getFullYear() !== year || value.getMonth() !== month - 1 || value.getDate() !== day || value.getHours() !== hour || value.getMinutes() !== minute) return null;
        return value;
    }

    function parseValue(value, mode) {
        if (value instanceof Date) {
            if (!Number.isFinite(value.getTime())) return null;
            return mode === 'time' ? localDate(2000, 1, 1, value.getHours(), value.getMinutes())
                : localDate(value.getFullYear(), value.getMonth() + 1, value.getDate(), mode === 'datetime' ? value.getHours() : 0, mode === 'datetime' ? value.getMinutes() : 0);
        }
        if (typeof value !== 'string') return null;
        const text = value.trim();
        if (!text) return null;
        if (mode === 'time') {
            const timeMatch = text.match(/^(\d{2}):(\d{2})$/);
            if (!timeMatch) return null;
            return localDate(2000, 1, 1, Number(timeMatch[1]), Number(timeMatch[2]));
        }
        const dateMatch = text.match(mode === 'datetime' ? /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})$/ : /^(\d{4})-(\d{2})-(\d{2})$/);
        if (!dateMatch) return null;
        return localDate(Number(dateMatch[1]), Number(dateMatch[2]), Number(dateMatch[3]), Number(dateMatch[4] || 0), Number(dateMatch[5] || 0));
    }

    function formatValue(value, mode) {
        if (!value) return '';
        const date = dateKey(value);
        if (mode === 'time') return pad(value.getHours()) + ':' + pad(value.getMinutes());
        return mode === 'datetime' ? date + 'T' + pad(value.getHours()) + ':' + pad(value.getMinutes()) : date;
    }

    function formatDisplay(value, mode, locale) {
        if (!value) return '';
        if (mode === 'time') return pad(value.getHours()) + ':' + pad(value.getMinutes());
        const date = dateDisplay(value, locale, { month: 'short', day: 'numeric', year: 'numeric' });
        return mode === 'datetime' ? date + ' · ' + pad(value.getHours()) + ':' + pad(value.getMinutes()) : date;
    }

    function monthLabel(value, locale) {
        return dateDisplay(value, locale, { month: 'long', year: 'numeric' });
    }

    function injectStyles() {
        if (runtime.stylesInjected) return;
        runtime.stylesInjected = true;
        const style = document.createElement('style');
        style.id = 'jquanui-date-time-picker-styles';
        style.textContent = `
[jq-dtp-wrap]{position:relative;display:grid;gap:8px;width:100%}
[jq-dtp-source]{display:none!important}
[jq-dtp-trigger]{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;width:100%;padding:0 14px;border:1px solid rgb(226 232 240);border-radius:12px;background:#fff;color:rgb(30 41 59);cursor:pointer;text-align:left;transition:border-color .2s ease,box-shadow .2s ease,background-color .2s ease}
[jq-dtp-trigger]:hover,[jq-dtp-trigger][data-open="true"]{border-color:rgb(89 107 232);background:#fff;box-shadow:0 0 0 4px rgb(89 107 232 / .12)}
[jq-dtp-trigger]:focus-visible{outline:none;border-color:rgb(89 107 232);box-shadow:0 0 0 4px rgb(89 107 232 / .14)}
[jq-dtp-trigger][disabled]{cursor:not-allowed;background:rgb(248 250 252);color:rgb(148 163 184)}
[jq-dtp-value]{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
[jq-dtp-placeholder]{color:rgb(148 163 184)}
[jq-dtp-meta]{display:flex;align-items:center;gap:10px;flex-shrink:0;color:rgb(100 116 139)}
[jq-dtp-trigger]{padding-right:68px}
[jq-dtp-clear]{position:absolute;right:38px;top:12px;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border:0;border-radius:999px;background:transparent;color:inherit;cursor:pointer}
[jq-dtp-clear][hidden]{display:none}
[jq-dtp-clear]:hover{background:rgb(89 107 232 / .1);color:rgb(89 107 232)}
[jq-dtp-arrow]{width:9px;height:9px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);margin-top:-4px}
[jq-dtp-panel]{position:absolute;top:calc(100% + 10px);left:0;z-index:90;display:grid;gap:14px;width:min(100%,390px);padding:16px;border:1px solid rgb(231 234 246);border-radius:18px;background:rgb(255 255 255 / .98);box-shadow:0 22px 55px rgb(68 77 146 / .18);backdrop-filter:blur(18px)}
[jq-dtp-panel][hidden]{display:none}
@media(prefers-reduced-motion:no-preference){
  [jq-dtp-panel]:not([hidden]){transition:opacity 150ms cubic-bezier(.2,.7,.2,1)}
  @starting-style{[jq-dtp-panel]:not([hidden]){opacity:.72}}
}
@media(prefers-reduced-motion:reduce){[jq-dtp-trigger]{transition:none}}
[jq-dtp-header]{display:flex;align-items:center;justify-content:space-between;gap:10px}
[jq-dtp-heading]{min-width:0;font-size:14px;font-weight:800;color:rgb(48 54 111)}
[jq-dtp-nav]{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border:1px solid rgb(231 234 246);border-radius:10px;background:rgb(247 250 255);color:rgb(89 107 232);cursor:pointer}
[jq-dtp-nav]:hover{border-color:rgb(89 107 232 / .35);background:rgb(89 107 232 / .08)}
[jq-dtp-panel][data-mode="time"] [jq-dtp-nav]{visibility:hidden}
[jq-dtp-calendar]{display:grid;gap:8px}
[jq-dtp-weekdays],[jq-dtp-calendar-grid]{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
[jq-dtp-calendar-grid]>[role="row"]{display:contents}
[jq-dtp-day]:focus-visible,[jq-dtp-time-option]:focus-visible,[jq-dtp-clear]:focus-visible{outline:2px solid rgb(89 107 232);outline-offset:2px}
[jq-dtp-weekday]{padding:4px 0;color:rgb(174 181 209);font-size:10px;font-weight:800;text-align:center;text-transform:uppercase}
[jq-dtp-day]{display:grid;place-items:center;min-height:34px;border:1px solid transparent;border-radius:10px;background:transparent;color:rgb(48 54 111);font-size:12px;font-weight:700;cursor:pointer}
[jq-dtp-day]:hover{border-color:rgb(89 107 232 / .22);background:rgb(89 107 232 / .07)}
[jq-dtp-day][data-muted="true"]{color:rgb(174 181 209)}
[jq-dtp-day][data-today="true"]{border-color:rgb(100 200 255 / .5)}
[jq-dtp-day][data-selected="true"]{border-color:rgb(89 107 232);background:rgb(89 107 232);color:#fff;box-shadow:0 8px 18px rgb(86 103 214 / .18)}
[jq-dtp-day][disabled]{cursor:not-allowed;opacity:.35}
[jq-dtp-time]{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding-top:2px}
[jq-dtp-time-column]{display:grid;gap:6px;max-height:176px;overflow:auto;padding:4px;border:1px solid rgb(231 234 246);border-radius:12px;background:rgb(247 250 255 / .7)}
[jq-dtp-time-label]{padding:2px 8px;color:rgb(116 123 168);font-size:10px;font-weight:900;letter-spacing:.1em;text-transform:uppercase}
[jq-dtp-time-option]{min-height:32px;border:1px solid transparent;border-radius:9px;background:transparent;color:rgb(48 54 111);font-size:12px;font-weight:800;cursor:pointer}
[jq-dtp-time-option]:hover:not(:disabled){background:rgb(89 107 232 / .08)}
[jq-dtp-time-option][disabled],[jq-dtp-action][disabled]{cursor:not-allowed;opacity:.35}
[jq-dtp-time-option][data-selected="true"]{border-color:rgb(89 107 232 / .2);background:rgb(89 107 232);color:#fff}
[jq-dtp-footer]{display:flex;align-items:center;justify-content:space-between;gap:8px;border-top:1px solid rgb(231 234 246);padding-top:12px}
[jq-dtp-actions]{display:flex;gap:8px}
[jq-dtp-action]{min-height:34px;padding:0 11px;border:1px solid rgb(231 232 246);border-radius:10px;background:#fff;color:rgb(48 54 111);font-size:12px;font-weight:800;cursor:pointer}
[jq-dtp-action]:hover{border-color:rgb(89 107 232 / .35);background:rgb(89 107 232 / .06);color:rgb(89 107 232)}
[jq-dtp-action][data-primary="true"]{border-color:rgb(89 107 232);background:rgb(89 107 232);color:#fff}
`;
        document.head.appendChild(style);
    }

    function normalizeOptions(source, inputOptions) {
        const type = source.getAttribute('data-date-time-mode') || source.getAttribute('data-dtp-mode') || source.type;
        const mode = type === 'datetime-local' || type === 'datetime' ? 'datetime' : type === 'time' ? 'time' : 'date';
        const options = Object.assign({}, defaults, {
            mode,
            placeholder: source.getAttribute('data-placeholder'),
            minuteStep: source.getAttribute('data-minute-step') || defaults.minuteStep,
            clearable: source.getAttribute('data-clearable') !== 'false',
            disabled: source.disabled,
            min: source.getAttribute('min') || '',
            max: source.getAttribute('max') || '',
            locale: source.getAttribute('data-locale') || defaults.locale
        }, inputOptions || {});
        Object.assign(options, languageOptions(options.locale, options.labels));
        if (!['date', 'time', 'datetime'].includes(options.mode)) throw new RangeError('[JquanUI dateTimePicker] Invalid mode.');
        const nativeMode = { date: 'date', time: 'time', 'datetime-local': 'datetime' }[source.type];
        if (nativeMode && nativeMode !== options.mode) throw new RangeError('[JquanUI dateTimePicker] Mode does not match input type.');
        for (const key of ['min', 'max']) {
            if (options[key] == null || options[key] === '') { options[key] = ''; continue; }
            const value = parseValue(options[key], options.mode);
            if (!value) throw new RangeError('[JquanUI dateTimePicker] Invalid ' + key + '.');
            options[key] = formatValue(value, options.mode);
        }
        if (options.min && options.max && options.min > options.max) throw new RangeError('[JquanUI dateTimePicker] min exceeds max.');
        options.minuteStep = Math.min(60, Math.max(1, Math.floor(Number(options.minuteStep) || 5)));
        return options;
    }

    function isAllowed(record, value) {
        if (!value) return true;
        const current = formatValue(value, record.options.mode);
        if (record.options.min && current < record.options.min) return false;
        if (record.options.max && current > record.options.max) return false;
        return true;
    }

    function clampValue(record, value) {
        const text = formatValue(value, record.options.mode);
        if (record.options.min && text < record.options.min) return parseValue(record.options.min, record.options.mode);
        if (record.options.max && text > record.options.max) return parseValue(record.options.max, record.options.mode);
        return parseValue(value, record.options.mode);
    }

    function allowedMinutes(record, hour, base) {
        if (!Number.isInteger(hour) || hour < 0 || hour > 23) return [];
        const prefix = record.options.mode === 'time' ? '' : dateKey(base) + 'T';
        const values = [];
        for (let minute = 0; minute < 60; minute += 1) {
            const text = prefix + pad(hour) + ':' + pad(minute);
            if ((record.options.min && text < record.options.min) || (record.options.max && text > record.options.max)) continue;
            if (record.options.mode === 'time' || localDate(base.getFullYear(), base.getMonth() + 1, base.getDate(), hour, minute)) values.push(minute);
        }
        return values;
    }

    function clampDay(record, value) {
        const key = dateKey(value);
        if (record.options.min && key < record.options.min.slice(0, 10)) return parseValue(record.options.min.slice(0, 10), 'date');
        if (record.options.max && key > record.options.max.slice(0, 10)) return parseValue(record.options.max.slice(0, 10), 'date');
        return value;
    }

    function focusItem(record, element) {
        if (!element || element.disabled || !isLive(record) || !record.open) return;
        element.focus({ preventScroll: true });
        if (!isLive(record) || !element.isConnected || !element.matches('[jq-dtp-time-option]')) return;
        const column = element.parentElement, box = element.getBoundingClientRect(), viewport = column.getBoundingClientRect();
        if (box.top < viewport.top) column.scrollTop -= viewport.top - box.top;
        else if (box.bottom > viewport.bottom) column.scrollTop += box.bottom - viewport.bottom;
    }

    function focusCurrent(record, part) {
        const container = part === 'hour' ? record.hours : part === 'minute' ? record.minutes : record.grid;
        focusItem(record, container?.querySelector('[tabindex="0"]'));
    }

    function moveDay(record, key, shift) {
        let value = parseValue(record.focusDate, 'date');
        if (!value) return;
        const weekday = (value.getDay() + 6) % 7;
        const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -weekday, End: 6 - weekday };
        if (key === 'PageUp' || key === 'PageDown') {
            const day = value.getDate();
            value.setDate(1);
            value.setMonth(value.getMonth() + (key === 'PageDown' ? 1 : -1) * (shift ? 12 : 1));
            const end = new Date(value); end.setMonth(end.getMonth() + 1, 0);
            value.setDate(Math.min(day, end.getDate()));
        } else value.setDate(value.getDate() + steps[key]);
        if (value.getFullYear() < 1 || value.getFullYear() > 9999) return;
        value = clampDay(record, value);
        const revision = ++record.revision;
        record.focusDate = dateKey(value);
        record.viewDate = value;
        render(record);
        if (isCurrent(record, revision)) focusCurrent(record);
    }

    function renderDayGrid(record) {
        const cursor = record.viewDate;
        const first = localDate(cursor.getFullYear(), cursor.getMonth() + 1, 1);
        const start = new Date(first);
        start.setDate(first.getDate() - ((first.getDay() + 6) % 7));
        const selected = record.draftValue ? dateKey(record.draftValue) : '';
        const today = dateKey(new Date());
        record.grid.innerHTML = '';
        let row;
        for (let index = 0; index < 42; index += 1) {
            if (index % 7 === 0) {
                row = document.createElement('div'); row.setAttribute('role', 'row'); record.grid.appendChild(row);
            }
            const value = new Date(start);
            value.setDate(start.getDate() + index);
            const button = document.createElement('button');
            button.type = 'button';
            button.setAttribute('jq-dtp-day', '');
            button.dataset.date = dateKey(value);
            button.dataset.muted = value.getMonth() === cursor.getMonth() ? 'false' : 'true';
            button.dataset.today = dateKey(value) === today ? 'true' : 'false';
            button.dataset.selected = dateKey(value) === selected ? 'true' : 'false';
            button.setAttribute('role', 'gridcell');
            button.setAttribute('aria-selected', button.dataset.selected);
            button.setAttribute('aria-label', dateDisplay(value, record.options.locale, { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }));
            if (button.dataset.today === 'true') button.setAttribute('aria-current', 'date');
            button.tabIndex = -1;
            const key = dateKey(value);
            button.disabled = value.getFullYear() < 1 || value.getFullYear() > 9999 || (record.options.mode === 'datetime'
                ? !!((record.options.min && key < record.options.min.slice(0, 10)) || (record.options.max && key > record.options.max.slice(0, 10)))
                : !isAllowed(record, value));
            button.textContent = String(value.getDate());
            row.appendChild(button);
        }
        const days = Array.from(record.grid.querySelectorAll('[jq-dtp-day]:not(:disabled)'));
        const focused = days.find(day => day.dataset.date === record.focusDate) || days.find(day => day.dataset.selected === 'true') || days.find(day => day.dataset.muted === 'false') || days[0];
        if (focused) { focused.tabIndex = 0; record.focusDate = focused.dataset.date; }
        record.heading.textContent = monthLabel(cursor, record.options.locale);
    }

    function renderTime(record) {
        if (!record.time) return;
        const value = record.draftValue || clampValue(record, new Date());
        const ranges = Array.from({ length: 24 }, (_, hour) => allowedMinutes(record, hour, value));
        const minutes = Array.from({ length: Math.ceil(60 / record.options.minuteStep) }, (_, index) => index * record.options.minuteStep);
        const legal = ranges[value.getHours()];
        if (legal.length && legal.length < 60) minutes.push(legal[0], legal[legal.length - 1]);
        const candidates = Array.from(new Set(minutes)).sort((a, b) => a - b);
        for (const [part, column, options, selected] of [
            ['hour', record.hours, ranges.map((_, hour) => hour), value.getHours()],
            ['minute', record.minutes, candidates, value.getMinutes()]
        ]) {
            const scrollTop = column.scrollTop;
            column.innerHTML = '<div jq-dtp-time-label></div>';
            column.firstChild.textContent = record.labels[part];
            column.setAttribute('aria-label', record.labels[part]);
            let tabStop = null;
            for (const option of options) {
                const button = document.createElement('button');
                button.type = 'button';
                button.setAttribute('jq-dtp-time-option', '');
                button.dataset.part = part;
                button.dataset.value = String(option);
                button.dataset.selected = option === selected ? 'true' : 'false';
                button.disabled = part === 'hour' ? !ranges[option].length : !legal.includes(option);
                button.setAttribute('role', 'option');
                button.setAttribute('aria-selected', button.dataset.selected);
                button.setAttribute('aria-disabled', String(button.disabled));
                button.tabIndex = -1;
                button.textContent = pad(option);
                column.appendChild(button);
                if (!button.disabled && (!tabStop || option <= selected)) tabStop = button;
            }
            if (tabStop) tabStop.tabIndex = 0;
            column.scrollTop = scrollTop;
        }
    }

    function render(record) {
        const active = document.activeElement;
        const dayFocused = record.grid?.contains(active);
        const timePart = record.time?.contains(active) ? active.dataset.part : null;
        const labels = record.labels = Object.assign({}, messages[record.options.locale.split('-')[0]] || messages.en, record.options.labels);
        const placeholder = record.options.placeholder == null ? labels[record.options.mode] : record.options.placeholder;
        const label = sourceLabel(record.source) || placeholder || labels[record.options.mode];
        record.root.lang = record.options.locale;
        record.panel.setAttribute('aria-label', label);
        record.clear.setAttribute('aria-label', labels.clear);
        record.previous.setAttribute('aria-label', labels.previousMonth);
        record.next.setAttribute('aria-label', labels.nextMonth);
        record.today.textContent = record.options.mode === 'time' ? labels.now : labels.today;
        record.cancel.textContent = labels.cancel;
        record.apply.textContent = labels.apply;
        record.apply.disabled = !record.draftValue || !parseValue(record.draftValue, record.options.mode) || !isAllowed(record, record.draftValue);
        if (record.weekdays) Array.from(record.weekdays.children).forEach((node, index) => {
            node.textContent = dateDisplay(new Date(2024, 0, 1 + index), record.options.locale, { weekday: 'short' });
        });
        record.trigger.dataset.open = record.open ? 'true' : 'false';
        record.trigger.setAttribute('aria-expanded', String(record.open));
        record.trigger.disabled = record.options.disabled;
        record.trigger.setAttribute('aria-label', label + ': ' + (record.value ? formatDisplay(record.value, record.options.mode, record.options.locale) : placeholder));
        record.clear.hidden = !record.options.clearable || !record.value || record.options.disabled;
        record.valueNode.textContent = '';
        if (record.value) record.valueNode.textContent = formatDisplay(record.value, record.options.mode, record.options.locale);
        else {
            const placeholder = document.createElement('span');
            placeholder.setAttribute('jq-dtp-placeholder', '');
            placeholder.textContent = record.options.placeholder == null ? labels[record.options.mode] : record.options.placeholder;
            record.valueNode.appendChild(placeholder);
        }
        record.panel.hidden = !record.open;
        record.panel.dataset.mode = record.options.mode;
        record.heading.textContent = record.options.mode === 'time'
            ? labels.time
            : monthLabel(record.viewDate, record.options.locale);
        if (record.grid) renderDayGrid(record);
        if (record.time) renderTime(record);
        if (record.open && (dayFocused || timePart)) focusCurrent(record, timePart);
    }

    function emitChange(record, value) {
        const revision = record.revision, text = record.source.value;
        for (const type of ['input', 'change']) {
            record.source.dispatchEvent(new Event(type, { bubbles: true }));
            if (!isCurrent(record, revision)) return false;
        }
        record.source.dispatchEvent(new CustomEvent('jquan:date-time-picker:change', {
            bubbles: true,
            detail: { value: text, date: value ? new Date(value) : null, mode: record.options.mode, instance: createHandle(record) }
        }));
        if (!isCurrent(record, revision)) return false;
        if (typeof record.options.onChange === 'function') record.options.onChange(text, createHandle(record));
        return isCurrent(record, revision);
    }

    function close(record, restoreFocus) {
        if (!isLive(record) || !record.open) return false;
        const revision = ++record.revision;
        record.open = false;
        record.draftValue = record.value ? new Date(record.value) : null;
        if (runtime.openId === record.id) runtime.openId = null;
        render(record);
        if (restoreFocus !== false) record.trigger.focus();
        if (!isCurrent(record, revision)) return false;
        if (typeof record.options.onClose === 'function') record.options.onClose(createHandle(record));
        return isCurrent(record, revision);
    }

    function open(record) {
        if (!isLive(record) || record.options.disabled || record.open) return false;
        if (runtime.openId && runtime.openId !== record.id) {
            const current = runtime.instances.get(runtime.openId);
            if (current) close(current, false);
        }
        if (!isLive(record) || runtime.openId !== null) return false;
        const revision = ++record.revision;
        record.open = true;
        record.draftValue = clampValue(record, record.value || new Date());
        record.viewDate = new Date(record.draftValue);
        record.focusDate = dateKey(record.draftValue);
        runtime.openId = record.id;
        render(record);
        focusCurrent(record, record.options.mode === 'time' ? 'hour' : null);
        if (!isCurrent(record, revision)) return false;
        if (typeof record.options.onOpen === 'function') record.options.onOpen(createHandle(record));
        return isCurrent(record, revision);
    }

    function commit(record, value, emit = true) {
        if (!isLive(record)) return false;
        if (value) { value = parseValue(value, record.options.mode); if (!value) return false; }
        if (value && !isAllowed(record, value)) return false;
        const revision = ++record.revision;
        record.value = value ? new Date(value) : null;
        record.draftValue = record.value ? new Date(record.value) : null;
        if (record.value) record.viewDate = new Date(record.value);
        record.focusDate = record.value ? dateKey(record.value) : '';
        record.source.value = formatValue(record.value, record.options.mode);
        render(record);
        return isCurrent(record, revision) && (emit ? emitChange(record, record.value) : true);
    }

    function selectDay(record, value) {
        const day = parseValue(value, 'date');
        if (!day) return;
        const base = record.draftValue || new Date();
        let next = localDate(day.getFullYear(), day.getMonth() + 1, day.getDate(), record.options.mode === 'datetime' ? base.getHours() : 0, record.options.mode === 'datetime' ? base.getMinutes() : 0);
        if (!next) return;
        // Keep boundary days selectable by clamping the inherited draft time within that day.
        if (record.options.mode === 'datetime') {
            for (const bound of ['min', 'max']) {
                const limit = record.options[bound];
                if (limit && limit.slice(0, 10) === value && (bound === 'min' ? formatValue(next, 'datetime') < limit : formatValue(next, 'datetime') > limit)) next = parseValue(limit, 'datetime');
            }
        }
        if (!isAllowed(record, next)) return;
        record.draftValue = next;
        record.focusDate = value;
        record.viewDate = new Date(next);
        if (record.options.mode === 'date') {
            if (commit(record, next)) close(record);
        } else render(record);
    }

    function selectTime(record, part, value) {
        if (!['hour', 'minute'].includes(part)) return;
        const base = record.draftValue || clampValue(record, new Date());
        const hour = part === 'hour' ? value : base.getHours();
        const legal = allowedMinutes(record, hour, base);
        if (!legal.length || (part === 'minute' && !legal.includes(value))) return;
        const minute = part === 'minute' ? value : legal.reduce((nearest, option) => Math.abs(option - base.getMinutes()) < Math.abs(nearest - base.getMinutes()) ? option : nearest, legal[0]);
        const next = record.options.mode === 'time' ? localDate(2000, 1, 1, hour, minute) : localDate(base.getFullYear(), base.getMonth() + 1, base.getDate(), hour, minute);
        if (!next || !isAllowed(record, next)) return;
        const revision = ++record.revision;
        record.draftValue = next;
        render(record);
        if (isCurrent(record, revision)) focusCurrent(record, part);
    }

    function createHandle(record) {
        if (record.handle) return record.handle;
        return record.handle = {
            id: record.id,
            open() { return open(record); },
            close() { return close(record); },
            clear() {
                return commit(record, null);
            },
            setValue(value, emit = true) {
                if (!isLive(record)) return false;
                const empty = value == null || (typeof value === 'string' && !value.trim());
                const next = empty ? null : parseValue(value, record.options.mode);
                if (!empty && !next) return false;
                return commit(record, next, emit);
            },
            setLocale(locale, labels = record.options.labels) {
                if (!isLive(record)) return false;
                const previous = record.revision;
                let options;
                try { options = languageOptions(locale, labels); } catch (_) { return false; }
                if (!isCurrent(record, previous)) return false;
                const revision = ++record.revision;
                Object.assign(record.options, options);
                render(record);
                return isCurrent(record, revision);
            },
            value() { return isLive(record) ? record.source.value : ''; },
            state() {
                return isLive(record) ? { open: record.open, mode: record.options.mode, value: record.source.value, draftValue: formatValue(record.draftValue, record.options.mode) } : null;
            },
            destroy() {
                return destroyRecord(record);
            }
        };
    }

    function mount(target, inputOptions) {
        injectStyles();
        const source = resolveElement(target);
        if (!source || !(source instanceof HTMLInputElement)) throw new Error('[JquanUI dateTimePicker] Only input is supported.');
        const existing = Array.from(runtime.instances.values()).find(record => record.source === source);
        if (existing) return createHandle(existing);
        const options = normalizeOptions(source, inputOptions);
        const initial = parseValue(source.value, options.mode);
        if ((source.value && !initial) || (initial && !isAllowed({ options }, initial))) throw new RangeError('[JquanUI dateTimePicker] Invalid or out-of-range initial value.');
        const id = source.id || nextId();
        const previousOwner = runtime.instances.get(id);
        if (previousOwner) destroyRecord(previousOwner);
        source.id = id;
        const originalHidden = source.hidden;
        const originalMarker = source.getAttribute('data-jq-date-time-picker-source');
        const root = document.createElement('div');
        root.setAttribute('jq-dtp-wrap', '');
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.setAttribute('jq-dtp-trigger', '');
        trigger.setAttribute('aria-haspopup', 'dialog');
        const valueNode = document.createElement('span');
        valueNode.setAttribute('jq-dtp-value', '');
        const meta = document.createElement('span');
        meta.setAttribute('jq-dtp-meta', '');
        const clear = document.createElement('button');
        clear.type = 'button';
        clear.setAttribute('jq-dtp-clear', '');
        clear.textContent = 'x';
        const icon = document.createElement('i');
        icon.className = 'ph ph-calendar-blank';
        const arrow = document.createElement('span');
        arrow.setAttribute('jq-dtp-arrow', '');
        meta.appendChild(icon);
        meta.appendChild(arrow);
        trigger.appendChild(valueNode);
        trigger.appendChild(meta);

        const panel = document.createElement('div');
        panel.setAttribute('jq-dtp-panel', '');
        panel.dataset.mode = options.mode;
        panel.setAttribute('role', 'dialog');
        let panelId = id + '-dtp-panel';
        while (document.getElementById(panelId)) panelId += '-next';
        panel.id = panelId;
        trigger.setAttribute('aria-controls', panelId);
        const header = document.createElement('div');
        header.setAttribute('jq-dtp-header', '');
        const previous = document.createElement('button');
        previous.type = 'button';
        previous.setAttribute('jq-dtp-nav', '');
        previous.dataset.direction = 'previous';
        previous.textContent = '<';
        const heading = document.createElement('strong');
        heading.setAttribute('jq-dtp-heading', '');
        heading.id = panelId + '-heading';
        heading.setAttribute('aria-live', 'polite');
        heading.setAttribute('aria-atomic', 'true');
        const next = document.createElement('button');
        next.type = 'button';
        next.setAttribute('jq-dtp-nav', '');
        next.dataset.direction = 'next';
        next.textContent = '>';
        header.append(previous, heading, next);
        panel.appendChild(header);

        let grid = null;
        let weekdays = null;
        if (options.mode !== 'time') {
            const calendar = document.createElement('div');
            calendar.setAttribute('jq-dtp-calendar', '');
            weekdays = document.createElement('div');
            weekdays.setAttribute('jq-dtp-weekdays', '');
            weekdays.setAttribute('aria-hidden', 'true');
            for (let day = 0; day < 7; day += 1) {
                const label = document.createElement('span');
                label.setAttribute('jq-dtp-weekday', '');
                weekdays.appendChild(label);
            }
            grid = document.createElement('div');
            grid.setAttribute('jq-dtp-calendar-grid', '');
            grid.setAttribute('role', 'grid');
            grid.setAttribute('aria-labelledby', heading.id);
            calendar.append(weekdays, grid);
            panel.appendChild(calendar);
        }

        let time = null;
        let hours = null;
        let minutes = null;
        if (options.mode !== 'date') {
            time = document.createElement('div');
            time.setAttribute('jq-dtp-time', '');
            hours = document.createElement('div');
            hours.setAttribute('jq-dtp-time-column', '');
            minutes = document.createElement('div');
            minutes.setAttribute('jq-dtp-time-column', '');
            for (const column of [hours, minutes]) {
                column.setAttribute('role', 'listbox');
                column.setAttribute('aria-orientation', 'vertical');
            }
            time.append(hours, minutes);
            panel.appendChild(time);
        }

        const footer = document.createElement('div');
        footer.setAttribute('jq-dtp-footer', '');
        const today = document.createElement('button');
        today.type = 'button';
        today.setAttribute('jq-dtp-action', '');
        today.dataset.action = 'today';
        const actions = document.createElement('div');
        actions.setAttribute('jq-dtp-actions', '');
        const cancel = document.createElement('button');
        cancel.type = 'button';
        cancel.setAttribute('jq-dtp-action', '');
        cancel.dataset.action = 'cancel';
        const apply = document.createElement('button');
        apply.type = 'button';
        apply.setAttribute('jq-dtp-action', '');
        apply.dataset.action = 'apply';
        apply.dataset.primary = 'true';
        actions.append(cancel, apply);
        footer.append(today, actions);
        panel.appendChild(footer);

        root.append(trigger, clear, panel);
        source.insertAdjacentElement('afterend', root);
        source.hidden = true;
        source.setAttribute('data-jq-date-time-picker-source', 'true');

        const record = {
            id, source, root, trigger, valueNode, clear, panel, heading, grid, weekdays, time, hours, minutes, previous, next, today, cancel, apply,
            options, labels: null, value: initial, draftValue: initial ? new Date(initial) : null,
            viewDate: initial ? new Date(initial) : new Date(), open: false, originalHidden, originalMarker, cleanup: null,
            handle: null, destroyed: false, revision: 0, focusDate: initial ? dateKey(initial) : ''
        };

        const onClick = function (event) {
            if (!isLive(record)) return;
            const clearButton = event.target.closest('[jq-dtp-clear]');
            if (clearButton) {
                event.stopPropagation();
                if (commit(record, null)) {
                    if (record.open) close(record); else record.trigger.focus();
                }
                return;
            }
            const day = event.target.closest('[jq-dtp-day]');
            if (day) { if (!day.disabled) selectDay(record, day.dataset.date); return; }
            const option = event.target.closest('[jq-dtp-time-option]');
            if (option) {
                if (!option.disabled) selectTime(record, option.dataset.part, Number(option.dataset.value));
                return;
            }
            const nav = event.target.closest('[jq-dtp-nav]');
            if (nav && record.options.mode !== 'time') {
                const nextMonth = new Date(record.viewDate);
                nextMonth.setDate(1);
                nextMonth.setMonth(nextMonth.getMonth() + (nav.dataset.direction === 'next' ? 1 : -1));
                if (nextMonth.getFullYear() < 1 || nextMonth.getFullYear() > 9999) return;
                record.viewDate = nextMonth;
                record.focusDate = dateKey(clampDay(record, nextMonth));
                render(record);
                return;
            }
            const action = event.target.closest('[jq-dtp-action]');
            if (action) {
                if (action.dataset.action === 'today') {
                    const now = new Date();
                    record.draftValue = record.options.mode === 'time'
                        ? now
                        : new Date(now.getFullYear(), now.getMonth(), now.getDate(), record.draftValue?.getHours() || 0, record.draftValue?.getMinutes() || 0);
                    record.draftValue = clampValue(record, record.draftValue);
                    record.viewDate = new Date(record.draftValue);
                    record.focusDate = dateKey(record.draftValue);
                    render(record);
                }
                if (action.dataset.action === 'cancel') close(record);
                if (action.dataset.action === 'apply') {
                    if (record.draftValue && isAllowed(record, record.draftValue)) {
                        if (commit(record, record.draftValue)) close(record);
                    }
                }
                return;
            }
            if (event.target.closest('[jq-dtp-trigger]')) open(record);
        };
        const onKeyDown = function (event) {
            if (!isLive(record)) return;
            if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
            if (event.key === 'Escape' && record.open) { event.preventDefault(); event.stopPropagation(); close(record); return; }
            if (event.target === trigger && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
                event.preventDefault();
                if (record.open) focusCurrent(record, options.mode === 'time' ? 'hour' : null); else open(record);
                return;
            }
            if (!record.open) return;
            if (event.target.matches('[jq-dtp-day]') && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) {
                event.preventDefault();
                record.focusDate = event.target.dataset.date;
                moveDay(record, event.key, event.shiftKey);
            }
            if (event.target.matches('[jq-dtp-time-option]') && !event.target.disabled) {
                const part = event.target.dataset.part;
                if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
                    event.preventDefault(); focusCurrent(record, event.key === 'ArrowLeft' ? 'hour' : 'minute');
                } else if (['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
                    event.preventDefault();
                    const items = Array.from(event.target.parentElement.querySelectorAll('[jq-dtp-time-option]:not(:disabled)'));
                    const index = items.indexOf(event.target);
                    const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : Math.max(0, Math.min(items.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1)));
                    selectTime(record, part, Number(items[next].dataset.value));
                }
            }
        };
        const onDocumentPointerDown = function (event) {
            if (isLive(record) && record.open && !root.contains(event.target)) close(record, false);
        };
        const onFocusOut = function (event) {
            if (root.contains(event.relatedTarget)) return;
            queueMicrotask(() => {
                if (isLive(record) && record.open && !root.contains(document.activeElement)) close(record, false);
            });
        };
        root.addEventListener('click', onClick);
        root.addEventListener('keydown', onKeyDown);
        root.addEventListener('focusout', onFocusOut);
        document.addEventListener('pointerdown', onDocumentPointerDown, true);
        record.cleanup = function () {
            root.removeEventListener('click', onClick);
            root.removeEventListener('keydown', onKeyDown);
            root.removeEventListener('focusout', onFocusOut);
            document.removeEventListener('pointerdown', onDocumentPointerDown, true);
        };
        runtime.instances.set(id, record);
        render(record);
        return createHandle(record);
    }

    components.dateTimePickerApi = {
        mount,
        get(target) {
            const source = resolveElement(target);
            const record = Array.from(runtime.instances.values()).find(item => item.source === source || item.root === source);
            return record ? createHandle(record) : null;
        },
        destroy(target) {
            const handle = this.get(target);
            return handle ? handle.destroy() : false;
        }
    };

    components.dateTimePicker = {
        name: 'jquanui-date-time-picker',
        version: '1.5.0',
        requires: [],
        install(ui) {
            ui.addBehaviors({
                selector: 'input[jq-date-time-picker], input[data-jq-date-time-picker], input[data-jq-datetime]',
                setup(node) {
                    const handle = mount(node);
                    return () => handle && handle.destroy();
                }
            });
        }
    };
})(window);
