(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});

    const config = global.JquanUI?.config || global.JQUAN_CONFIG || {};
    const semantic = config.componentPresets?.ui === 'semantic';
    function color(role, fallback, alpha) {
        if (!semantic) return fallback;
        const value = `var(--color-${role}-css, ${fallback.replace(/ \/ [^)]+/, '')})`;
        return alpha == null ? value : `color-mix(in srgb, ${value} ${alpha}%, transparent)`;
    }

    const defaultLabels = { input: '', suggestions: '{{label}} suggestions', remove: 'Remove {{tag}}', count: '{{count}} tag(s)', countLimited: '{{count}} / {{max}}' };

    const runtime = {
        seed: 0,
        instances: new Map(),
        stylesInjected: false,
        openId: null
    };

    const defaults = {
        delimiter: ',',
        maxTags: 0,
        allowDuplicates: false,
        placeholder: 'Add tag',
        suggestions: [],
        suggest: true,
        trim: true,
        labels: {},
        maxTagsText: 'Maximum tags reached.',
        duplicateText: 'Duplicate tag ignored.',
        invalidText: 'Invalid tag.',
        validate: null,
        onChange: null,
        onMax: null,
        onInvalid: null
    };

    function nextId() {
        let id;
        do { id = `jq-tag-input-${++runtime.seed}`; } while (runtime.instances.has(id) || document.getElementById(id));
        return id;
    }

    function live(record) { return runtime.instances.get(record.id) === record; }
    function current(record, revision) { return live(record) && record.revision === revision; }
    function bySource(source) { return Array.from(runtime.instances.values()).find(record => record.source === source); }
    function sourceDisabled(record) { return record.source.matches(':disabled'); }
    function sourceBlocked(record) { return sourceDisabled(record) || record.source.readOnly; }

    function injectStyles() {
        if (runtime.stylesInjected) return;
        runtime.stylesInjected = true;
        const style = document.createElement('style');
        style.id = 'jquanui-tag-input-styles';
        style.textContent = `
[jq-tag-input-wrap]{
  position:relative;
  display:grid;
  gap:8px;
}
[jq-tag-input-control]{
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  gap:8px;
  min-height:46px;
  padding:8px 10px;
  border:1px solid ${color("border", "rgb(226 232 240 / 1)")};
  border-radius:14px;
  background:${color("surface", "#fff")};
  box-shadow:0 1px 2px rgb(15 23 42 / .04);
  transition:border-color .2s ease, box-shadow .2s ease;
}
[jq-tag-input-control][data-focused="true"]{
  border-color:${color("accent", "rgb(59 130 246 / 1)")};
  box-shadow:0 0 0 4px ${color("focus", "rgb(59 130 246 / .12)", 12)};
}
[jq-tag-chip]{
  display:inline-flex;
  align-items:center;
  gap:8px;
  max-width:100%;
  min-height:30px;
  padding:0 10px;
  border-radius:999px;
  background:${color("surface-muted", "rgb(241 245 249 / 1)")};
  color:${color("text", "rgb(30 41 59 / 1)")};
  font-size:12px;
  font-weight:600;
}
[jq-tag-chip-text]{
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
[jq-tag-chip-remove]{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:18px;
  height:18px;
  border:0;
  border-radius:999px;
  background:transparent;
  color:${color("text-muted", "rgb(100 116 139 / 1)")};
  cursor:pointer;
  padding:0;
}
[jq-tag-chip-remove]:hover{
  background:${color("border", "rgb(226 232 240 / 1)")};
}
[jq-tag-chip-remove]:focus-visible{outline:2px solid ${color("accent", "#2563eb")};outline-offset:2px}
[jq-tag-input-field]{
  flex:1 1 140px;
  min-width:120px;
  height:30px;
  border:0;
  background:transparent;
  color:${color("text", "rgb(15 23 42 / 1)")};
}
[jq-tag-input-field]:focus{
  outline:none;
}
[jq-tag-input-meta]{
  display:flex;
  justify-content:space-between;
  gap:12px;
  color:${color("text-muted", "rgb(100 116 139 / 1)")};
  font-size:12px;
}
[jq-tag-input-feedback]{
  min-height:18px;
}
[jq-tag-input-counter][data-limit="true"]{
  color:${color("accent", "rgb(217 119 6 / 1)")};
  font-weight:700;
}
[jq-tag-input-panel]{
  position:absolute;
  top:calc(100% + 8px);
  left:0;
  right:0;
  z-index:80;
  display:grid;
  gap:6px;
  padding:8px;
  border:1px solid ${color("border", "rgb(226 232 240 / 1)")};
  border-radius:16px;
  background:${color("surface", "#fff")};
  box-shadow:0 20px 40px rgb(15 23 42 / .12);
  max-height:240px;
  overflow:auto;
}
[jq-tag-input-panel][hidden]{
  display:none;
}
@media(prefers-reduced-motion:reduce){[jq-tag-input-control]{transition:none}}
[jq-tag-input-suggestion]{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  min-height:40px;
  width:100%;
  padding:0 12px;
  border:1px solid transparent;
  border-radius:12px;
  background:transparent;
  color:${color("text", "rgb(15 23 42 / 1)")};
  text-align:left;
  cursor:pointer;
}
[jq-tag-input-suggestion]:hover,
[jq-tag-input-suggestion][data-active="true"]{
  background:${color("surface-muted", "rgb(248 250 252 / 1)")};
  border-color:${color("border", "rgb(226 232 240 / 1)")};
}
[jq-tag-input-empty]{
  padding:12px;
  border-radius:12px;
  background:${color("surface-muted", "rgb(248 250 252 / 1)")};
  color:${color("text-muted", "rgb(100 116 139 / 1)")};
  text-align:center;
  font-size:13px;
}

${semantic ? `[jq-tag-input-field]::placeholder{color:${color('text-muted', '#64748b')}}
[jq-tag-input-control][data-disabled="true"],[jq-tag-input-control][data-readonly="true"]{background:${color('surface-muted', '#f8fafc')}}
[jq-tag-input-field]:disabled{color:${color('text-muted', '#64748b')};cursor:not-allowed}
[jq-tag-chip-remove]:disabled{opacity:.4;cursor:default;background:transparent}` : ''}
        `;
        document.head.appendChild(style);
    }

    function normalizeLabels(input = {}, base = defaultLabels) {
        if (!input || typeof input !== 'object' || Array.isArray(input)) throw new RangeError('[JquanUI tagInput] Invalid labels.');
        const labels = Object.assign({}, base);
        for (const key of Object.keys(input)) {
            const value = input[key];
            if (!Object.hasOwn(defaultLabels, key) || typeof value !== 'string' || (!value.trim() && !(key === 'input' && value === ''))) throw new RangeError('[JquanUI tagInput] Invalid label: ' + key);
            labels[key] = value;
        }
        return labels;
    }

    function formatLabel(template, params) {
        return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, key) => Object.hasOwn(params, key) ? String(params[key]) : match);
    }

    function normalizeOptions(input) {
        const merged = Object.assign({}, defaults, input || {});
        merged.labels = normalizeLabels(merged.labels);
        merged.placeholder = String(merged.placeholder ?? defaults.placeholder);
        merged.maxTags = Math.max(0, Number(merged.maxTags) || 0);
        merged.allowDuplicates = merged.allowDuplicates === true;
        merged.suggest = merged.suggest !== false;
        merged.delimiter = String(merged.delimiter || ',');
        merged.suggestions = Array.isArray(merged.suggestions)
            ? merged.suggestions.map(item => String(item)).filter(Boolean)
            : [];
        return merged;
    }

    function resolveElement(target) {
        if (typeof target === 'string') {
            const query = JquanUIComponents.domApi?.query;
            return (typeof query === 'function' ? query(target) : document.querySelector(target)) || document.getElementById(target.replace(/^#/, ''));
        }
        return target instanceof HTMLElement ? target : null;
    }

    function resolveInstance(target) {
        const element = resolveElement(target);
        if (!element) return null;
        const source = bySource(element);
        if (source) return source;
        const root = element.closest('[jq-tag-input-wrap]');
        for (const record of runtime.instances.values()) {
            if (record.root === root) return record;
        }
        return null;
    }

    function parseSuggestions(source) {
        const raw = source.getAttribute('data-tag-suggestions');
        if (raw) {
            try {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed.map(item => String(item));
            } catch (error) {}
        }
        const datalistId = source.getAttribute('list');
        if (!datalistId) return [];
        const datalist = document.getElementById(datalistId);
        if (!datalist) return [];
        return Array.from(datalist.querySelectorAll('option')).map(option => option.value).filter(Boolean);
    }

    function parseInitialTags(source, delimiter) {
        return String(source.value || '')
            .split(delimiter)
            .map(item => item.trim())
            .filter(Boolean);
    }

    function uniqueTags(tags) {
        return Array.from(new Set(tags));
    }

    function syncSource(record, emit, revision = record.revision) {
        if (!current(record, revision)) return false;
        record.source.value = record.tags.join(record.options.delimiter);
        record.source.setAttribute('data-count', String(record.tags.length));
        const value = record.source.value;
        const valid = () => current(record, revision) && record.source.value === value;
        if (emit !== false) {
            record.source.dispatchEvent(new Event('input', { bubbles: true }));
            if (!valid()) return false;
            record.source.dispatchEvent(new Event('change', { bubbles: true }));
            if (!valid()) return false;
            record.source.dispatchEvent(new CustomEvent('jquan:tag-input:change', {
                bubbles: true,
                detail: {
                    tags: record.tags.slice(),
                    instance: record.handle
                }
            }));
        }
        return valid();
    }

    function getFilteredSuggestions(record) {
        const keyword = (record.input.value || '').trim().toLowerCase();
        return record.options.suggestions.filter(item => {
            const value = String(item);
            if (!record.options.allowDuplicates && record.tags.includes(value)) return false;
            return !keyword || value.toLowerCase().includes(keyword);
        });
    }

    function renderSuggestions(record, revision = record.revision) {
        if (!current(record, revision)) return false;
        const selected = record.filteredSuggestions[record.activeSuggestion];
        const list = getFilteredSuggestions(record);
        record.filteredSuggestions = list;
        record.activeSuggestion = list.indexOf(selected);
        record.input.removeAttribute('aria-activedescendant');
        record.panel.innerHTML = '';
        if (!current(record, revision)) return false;
        const closed = !record.options.suggest || !list.length || !record.focused || record.dismissed || record.composing || sourceBlocked(record) || record.input.disabled || record.input.readOnly || record.root.ownerDocument.activeElement !== record.input;
        const wasHidden = record.panel.hidden;
        record.panel.hidden = closed;
        record.panel.inert = closed;
        record.input.setAttribute('aria-expanded', String(!closed));
        if (closed) {
            record.panelMotion?.cancel();
            record.panelMotion = null;
            record.activeSuggestion = -1;
            if (runtime.openId === record.id) runtime.openId = null;
            return true;
        }
        runtime.openId = record.id;
        if (wasHidden && !global.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
            record.panelMotion = record.panel.animate?.([{ opacity: .72 }, { opacity: 1 }], {
                duration: 150, easing: 'cubic-bezier(.2,.7,.2,1)'
            });
        }
        list.forEach((item, index) => {
            const button = document.createElement('div');
            button.id = nextId();
            button.setAttribute('role', 'option');
            button.tabIndex = -1;
            button.setAttribute('jq-tag-input-suggestion', '');
            button.dataset.value = item;
            button.innerHTML = `<span>${escapeHtml(item)}</span><span aria-hidden="true">+</span>`;
            record.panel.appendChild(button);
        });
        highlight(record);
        return current(record, revision);
    }

    function highlight(record, scroll = false) {
        if (!live(record)) return;
        Array.from(record.panel.children).forEach((node, index) => {
            const selected = index === record.activeSuggestion;
            node.dataset.active = String(selected);
            node.setAttribute('aria-selected', String(selected));
        });
        const option = !record.panel.hidden && record.panel.children[record.activeSuggestion];
        if (option) {
            record.input.setAttribute('aria-activedescendant', option.id);
            if (scroll) option.scrollIntoView({ behavior: global.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ? 'instant' : 'auto', block: 'nearest' });
        } else record.input.removeAttribute('aria-activedescendant');
    }

    function dismiss(record) {
        record.dismissed = true;
        record.activeSuggestion = -1;
        renderSuggestions(record);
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

    function render(record, revision = record.revision) {
        const value = record.source.value;
        const expected = record.tags.join(record.options.delimiter);
        const valid = () => current(record, revision) && (record.source.value === value || record.source.value === expected);
        if (!valid()) return false;
        const previous = chipButtons(record);
        const focused = record.root.ownerDocument.activeElement;
        const focusIndex = previous.indexOf(focused);
        const focusValue = focusIndex < 0 ? null : focused.dataset.value;
        const occurrence = previous.slice(0, focusIndex).filter(button => button.dataset.value === focusValue).length;
        const name = record.options.labels.input || record.source.getAttribute('aria-label') || record.options.placeholder;
        record.input.placeholder = record.options.placeholder;
        record.input.setAttribute('aria-label', name);
        record.panel.setAttribute('aria-label', formatLabel(record.options.labels.suggestions, { label: name }));
        record.tagsWrap.innerHTML = '';
        if (!valid()) return false;
        record.tags.forEach(tag => {
            const chip = document.createElement('span');
            chip.setAttribute('jq-tag-chip', '');
            const text = document.createElement('span');
            text.setAttribute('jq-tag-chip-text', '');
            text.textContent = tag;
            const remove = document.createElement('button');
            remove.type = 'button';
            remove.setAttribute('jq-tag-chip-remove', '');
            remove.dataset.value = tag;
            remove.textContent = 'x';
            remove.setAttribute('aria-label', formatLabel(record.options.labels.remove, { tag }));
            chip.appendChild(text);
            chip.appendChild(remove);
            record.tagsWrap.appendChild(chip);
        });
        record.counter.textContent = formatLabel(record.options.labels[record.options.maxTags > 0 ? 'countLimited' : 'count'], { count: record.tags.length, max: record.options.maxTags });
        record.counter.setAttribute('data-limit', record.options.maxTags > 0 && record.tags.length >= record.options.maxTags ? 'true' : 'false');
        if (!valid() || !syncInputState(record, revision) || !valid()) return false;
        if (!syncSource(record, false, revision) || !valid()) return false;
        // Restore only focus lost through our own chip replacement, never application focus.
        if (focusIndex >= 0 && !record.focusing && !focused.isConnected && record.root.isConnected && !sourceBlocked(record) && record.root.ownerDocument.activeElement === record.root.ownerDocument.body) {
            const buttons = chipButtons(record);
            const same = buttons.filter(button => button.dataset.value === focusValue);
            const target = same[Math.min(occurrence, same.length - 1)] || buttons[Math.min(focusIndex, buttons.length - 1)] || record.input;
            if (!target.disabled) {
                record.dismissed = true;
                focusOwned(record, target);
                if (!valid() || record.source.value !== expected) return false;
                record.dismissed = true;
                record.activeSuggestion = -1;
                if (!renderSuggestions(record, revision)) return false;
            }
        }
        return valid();
    }

    function chipButtons(record) { return Array.from(record.tagsWrap.children, chip => chip.lastElementChild); }

    function focusOwned(record, target) {
        const previous = record.focusing;
        record.focusing = true;
        try { target.focus(); } finally { record.focusing = previous; }
    }

    function focusChip(record, index) {
        const revision = record.revision;
        const buttons = chipButtons(record);
        const target = buttons[index] || (index === buttons.length ? record.input : null);
        if (!target || target.disabled || sourceBlocked(record)) return false;
        record.dismissed = true;
        record.activeSuggestion = -1;
        focusOwned(record, target);
        if (!current(record, revision)) return false;
        record.dismissed = true;
        record.activeSuggestion = -1;
        return renderSuggestions(record, revision);
    }

    function syncInputState(record, revision = record.revision) {
        if (!current(record, revision)) return false;
        record.input.readOnly = record.source.readOnly;
        record.input.disabled = sourceDisabled(record) || (record.options.maxTags > 0 && record.tags.length >= record.options.maxTags);
        // Disabling a focused proxy may synchronously retire or replace this instance.
        if (!current(record, revision)) return false;
        record.input.setAttribute('aria-disabled', String(record.input.disabled));
        record.input.setAttribute('aria-readonly', String(record.input.readOnly));
        record.control.dataset.disabled = String(sourceDisabled(record));
        record.control.dataset.readonly = String(record.source.readOnly);
        record.control.dataset.focused = String(record.focused);
        Array.from(record.tagsWrap.children).forEach(chip => { chip.lastElementChild.disabled = sourceBlocked(record); });
        if (sourceBlocked(record)) {
            record.dismissed = true;
            record.activeSuggestion = -1;
        }
        return renderSuggestions(record, revision);
    }

    function emitChange(record, revision = record.revision) {
        if (!current(record, revision)) return false;
        const value = record.source.value;
        if (typeof record.options.onChange === 'function') {
            record.options.onChange(record.tags.slice(), record.handle);
        }
        return current(record, revision) && record.source.value === value;
    }

    function publish(record, revision, emit) {
        return render(record, revision) && syncSource(record, emit, revision) && (emit === false || emitChange(record, revision));
    }

    function replaceTags(record, tags, emit) {
        if (!live(record)) return false;
        const revision = ++record.revision;
        const next = Array.isArray(tags) ? tags.map(item => String(item)).filter(Boolean) : [];
        if (!current(record, revision)) return false;
        record.tags = record.options.allowDuplicates ? next : uniqueTags(next);
        if (record.options.maxTags > 0) record.tags = record.tags.slice(0, record.options.maxTags);
        return publish(record, revision, emit);
    }

    function refresh(record, preserveDraft = false) {
        if (!live(record)) return false;
        const revision = ++record.revision;
        const tags = parseInitialTags(record.source, record.options.delimiter);
        if (!current(record, revision)) return false;
        record.tags = record.options.allowDuplicates ? tags : uniqueTags(tags);
        if (record.options.maxTags > 0) record.tags = record.tags.slice(0, record.options.maxTags);
        if (!preserveDraft) {
            record.input.value = '';
            record.composing = false;
            record.dismissed = true;
        }
        record.activeSuggestion = -1;
        setFeedback(record, '');
        record.observeNativeState();
        return render(record, revision);
    }

    function setFeedback(record, message) {
        record.feedback.textContent = message || '';
    }

    function validateTag(record, raw, revision) {
        const tag = record.options.trim ? String(raw || '').trim() : String(raw || '');
        if (!current(record, revision)) return { ok: false, reason: 'stale' };
        if (!tag) return { ok: false, reason: 'empty' };
        if (!record.options.allowDuplicates && record.tags.includes(tag)) return { ok: false, reason: 'duplicate', value: tag };
        if (record.options.maxTags > 0 && record.tags.length >= record.options.maxTags) return { ok: false, reason: 'max', value: tag };
        if (typeof record.options.validate === 'function') {
            const result = record.options.validate(tag, record.tags.slice());
            if (result === false) return { ok: false, reason: 'invalid', value: tag };
            if (typeof result === 'string') return { ok: false, reason: 'invalid', value: tag, message: result };
        }
        return { ok: true, value: tag };
    }

    function addTag(record, raw, emit, user = false) {
        if (!live(record) || (user && sourceBlocked(record))) return null;
        const revision = ++record.revision;
        const value = record.source.value;
        const valid = () => current(record, revision) && record.source.value === value;
        const result = validateTag(record, raw, revision);
        if (!valid() || (user && sourceBlocked(record))) return null;
        if (!result.ok) {
            if (result.reason === 'max' && typeof record.options.onMax === 'function') record.options.onMax(result.value, record.handle);
            if (result.reason === 'invalid' && typeof record.options.onInvalid === 'function') record.options.onInvalid(result.value, result.message || result.reason, record.handle);
            if (!valid()) return null;
            setFeedback(record, result.message || (
                result.reason === 'max' ? record.options.maxTagsText :
                result.reason === 'duplicate' ? record.options.duplicateText :
                result.reason === 'invalid' ? record.options.invalidText : ''
            ));
            return false;
        }
        record.tags.push(result.value);
        record.input.value = '';
        record.dismissed = true;
        record.activeSuggestion = -1;
        setFeedback(record, '');
        return publish(record, revision, emit) ? true : null;
    }

    function removeTag(record, value, emit) {
        if (!live(record)) return false;
        const revision = ++record.revision;
        const next = record.tags.filter(tag => tag !== String(value));
        if (!current(record, revision)) return false;
        if (next.length === record.tags.length) return false;
        record.tags = next;
        record.dismissed = false;
        record.activeSuggestion = -1;
        setFeedback(record, '');
        return publish(record, revision, emit);
    }

    function splitInputValues(record, text) {
        return String(text || '')
            .split(/[,\n;]/g)
            .map(item => record.options.trim ? item.trim() : item)
            .filter(Boolean);
    }

    function createHandle(id) {
        const owner = runtime.instances.get(id);
        if (!owner) return null;
        if (owner.handle) return owner.handle;
        const active = () => live(owner) ? owner : null;
        return owner.handle = {
            id,
            add(tag) {
                const record = active();
                return record ? addTag(record, tag, true) === true : false;
            },
            remove(tag) {
                const record = active();
                return record ? removeTag(record, tag, true) : false;
            },
            clear() {
                const record = active();
                return record ? replaceTags(record, [], true) : false;
            },
            setTags(tags, emit = true) {
                const record = active();
                return record ? replaceTags(record, tags, emit) : false;
            },
            tags() {
                const record = active();
                return record ? record.tags.slice() : [];
            },
            focus() {
                const record = active();
                if (!record) return false;
                const revision = record.revision;
                record.dismissed = false;
                record.input.focus();
                return current(record, revision) && renderSuggestions(record, revision);
            },
            control() { return live(owner) ? owner.input : null; },
            refresh() { return refresh(owner); },
            state() {
                const record = active();
                if (!record) return null;
                return {
                    tags: record.tags.slice(),
                    maxTags: record.options.maxTags,
                    remaining: record.options.maxTags > 0 ? Math.max(0, record.options.maxTags - record.tags.length) : null,
                    focused: record.focused,
                    expanded: !record.panel.hidden,
                    activeSuggestion: record.panel.hidden ? null : record.filteredSuggestions[record.activeSuggestion] || null
                };
            },
            update(patch = {}) {
                const record = active();
                if (!record) return null;
                const revision = ++record.revision;
                const options = normalizeOptions(Object.assign({}, record.options, patch));
                options.labels = normalizeLabels(patch.labels, record.options.labels);
                if (!current(record, revision)) return null;
                record.options = options;
                record.observeNativeState();
                if (!record.options.allowDuplicates) record.tags = uniqueTags(record.tags);
                if (record.options.maxTags > 0) record.tags = record.tags.slice(0, record.options.maxTags);
                return render(record, revision) ? record.handle : null;
            },
            destroy() {
                return destroyRecord(owner);
            }
        };
    }

    function destroyRecord(record) {
        if (!live(record)) return false;
        runtime.instances.delete(record.id);
        ++record.revision;
        record.panelMotion?.cancel();
        if (runtime.openId === record.id) runtime.openId = null;
        record.cleanup?.();
        if (record.source.getAttribute('hidden') === '') {
            if (record.originalHidden === null) record.source.removeAttribute('hidden');
            else record.source.setAttribute('hidden', record.originalHidden);
        }
        const focused = record.root.ownerDocument.activeElement;
        if (record.root.contains(focused)) focused.blur?.();
        record.root.remove();
        return true;
    }

    function bind(record) {
        const observer = new MutationObserver(() => syncInputState(record));
        record.observeNativeState = () => {
            observer.disconnect();
            observer.observe(record.source, { attributes: true, attributeFilter: ['disabled', 'readonly'] });
            for (let ancestor = record.source.parentElement; ancestor; ancestor = ancestor.parentElement) {
                if (ancestor.tagName === 'FIELDSET') observer.observe(ancestor, { attributes: true, attributeFilter: ['disabled'] });
            }
        };
        record.observeNativeState();
        let inputRevision = 0;
        const resetTasks = new Set();
        const onSourceValue = event => {
            if (event.target === record.source && live(record) && record.source.value !== record.tags.join(record.options.delimiter)) refresh(record);
        };
        const onReset = event => {
            if (!live(record) || record.source.form !== event.target) return;
            const revision = record.revision, draftRevision = inputRevision;
            // A task waits for reset's default action and every cancellation listener.
            const timer = setTimeout(() => {
                resetTasks.delete(timer);
                if (!live(record) || event.defaultPrevented || record.source.form !== event.target) return;
                if (record.revision !== revision && record.source.value === record.tags.join(record.options.delimiter)) return;
                refresh(record, inputRevision !== draftRevision);
            }, 0);
            resetTasks.add(timer);
        };
        const onFocusIn = () => {
            if (!live(record)) return;
            if (!record.focused) record.dismissed = false;
            record.focused = true;
            syncInputState(record);
        };

        const onFocusOut = event => {
            if (!live(record)) return;
            if (record.root.contains(event.relatedTarget)) return;
            record.focused = false;
            record.dismissed = true;
            record.activeSuggestion = -1;
            syncInputState(record);
        };

        const onKeyDown = event => {
            if (!live(record) || sourceBlocked(record) || event.defaultPrevented || record.composing || event.isComposing || event.keyCode === 229) return;
            const chipIndex = event.target === record.input ? -1 : chipButtons(record).indexOf(event.target);
            if (event.target !== record.input && chipIndex < 0) return;
            if (event.key === 'Tab') { dismiss(record); return; }
            if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            if (event.target !== record.input) {
                const index = chipIndex;
                if (event.target.disabled) return;
                if (event.key === 'Delete' || event.key === 'Backspace') {
                    event.preventDefault();
                    removeTag(record, event.target.dataset.value, true);
                    return;
                }
                const next = event.key === 'ArrowLeft' ? Math.max(0, index - 1) : event.key === 'ArrowRight' ? index + 1 : event.key === 'Home' ? 0 : event.key === 'End' ? record.tags.length - 1 : event.key === 'Escape' ? record.tags.length : null;
                if (next !== null && focusChip(record, next)) {
                    event.preventDefault();
                    if (event.key === 'Escape') event.stopPropagation();
                }
                return;
            }
            if (record.input.disabled || record.input.readOnly) return;
            if (event.key === 'Escape') {
                if (record.panel.hidden) return;
                event.preventDefault();
                event.stopPropagation();
                dismiss(record);
                return;
            }
            if (event.key === 'Enter' || event.key === ',') {
                const candidate = event.key === 'Enter' && !record.panel.hidden && record.filteredSuggestions[record.activeSuggestion];
                if (!candidate && !record.input.value.trim()) return;
                event.preventDefault();
                addTag(record, candidate || record.input.value, true, true);
                return;
            }
            if (event.key === 'Backspace' && !record.input.value && record.tags.length) {
                event.preventDefault();
                removeTag(record, record.tags[record.tags.length - 1], true);
                return;
            }
            if (event.key === 'ArrowLeft' && record.input.selectionStart === 0 && record.input.selectionEnd === 0 && focusChip(record, record.tags.length - 1)) {
                event.preventDefault();
                return;
            }
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                record.dismissed = false;
                if (!renderSuggestions(record) || record.panel.hidden) return;
                event.preventDefault();
                const count = record.filteredSuggestions.length;
                record.activeSuggestion = event.key === 'ArrowDown' ? (record.activeSuggestion + 1) % count : record.activeSuggestion > 0 ? record.activeSuggestion - 1 : count - 1;
                highlight(record, true);
            }
        };

        const onInput = event => {
            if (!live(record) || sourceBlocked(record)) return;
            ++inputRevision;
            record.dismissed = !!event.isComposing;
            record.activeSuggestion = -1;
            setFeedback(record, '');
            renderSuggestions(record);
        };

        const onPaste = event => {
            if (!live(record) || sourceBlocked(record) || record.input.disabled || record.input.readOnly || record.composing || event.defaultPrevented) return;
            const text = event.clipboardData?.getData('text');
            if (!text || !/[,\n;]/.test(text)) return;
            event.preventDefault();
            for (const item of splitInputValues(record, text)) {
                if (addTag(record, item, false, true) === null) return;
            }
            if (live(record)) publish(record, record.revision, true);
        };

        const onClick = event => {
            if (!live(record) || sourceBlocked(record) || event.target.closest('[jq-tag-input-wrap]') !== record.root) return;
            const removeButton = event.target.closest('[jq-tag-chip-remove]');
            if (removeButton) {
                removeTag(record, removeButton.dataset.value, true);
                return;
            }
            const suggestion = event.target.closest('[jq-tag-input-suggestion]');
            if (suggestion) {
                addTag(record, suggestion.dataset.value, true, true);
                return;
            }
            record.input.focus();
        };

        const onDocumentPointerDown = event => {
            if (!live(record)) return;
            if (!record.root.contains(event.target)) {
                record.focused = false;
                record.dismissed = true;
                record.activeSuggestion = -1;
                syncInputState(record);
            }
        };

        const onCompositionStart = () => { if (live(record)) { record.composing = true; dismiss(record); } };
        const onCompositionEnd = () => { if (live(record)) { record.composing = false; record.dismissed = false; record.activeSuggestion = -1; renderSuggestions(record); } };
        const onOptionPointerDown = event => { if (live(record) && event.button === 0 && event.target.closest('[jq-tag-input-suggestion]')) event.preventDefault(); };

        record.root.addEventListener('focusin', onFocusIn);
        record.root.addEventListener('focusout', onFocusOut);
        record.root.addEventListener('keydown', onKeyDown);
        record.input.addEventListener('input', onInput);
        record.input.addEventListener('paste', onPaste);
        record.input.addEventListener('compositionstart', onCompositionStart);
        record.input.addEventListener('compositionend', onCompositionEnd);
        record.panel.addEventListener('pointerdown', onOptionPointerDown);
        record.root.addEventListener('click', onClick);
        record.source.addEventListener('input', onSourceValue);
        record.source.addEventListener('change', onSourceValue);
        document.addEventListener('reset', onReset, true);
        document.addEventListener('pointerdown', onDocumentPointerDown, true);

        record.cleanup = () => {
            observer.disconnect();
            resetTasks.forEach(timer => clearTimeout(timer));
            resetTasks.clear();
            record.root.removeEventListener('focusin', onFocusIn);
            record.root.removeEventListener('focusout', onFocusOut);
            record.root.removeEventListener('keydown', onKeyDown);
            record.input.removeEventListener('input', onInput);
            record.input.removeEventListener('paste', onPaste);
            record.input.removeEventListener('compositionstart', onCompositionStart);
            record.input.removeEventListener('compositionend', onCompositionEnd);
            record.panel.removeEventListener('pointerdown', onOptionPointerDown);
            record.root.removeEventListener('click', onClick);
            record.source.removeEventListener('input', onSourceValue);
            record.source.removeEventListener('change', onSourceValue);
            document.removeEventListener('reset', onReset, true);
            document.removeEventListener('pointerdown', onDocumentPointerDown, true);
        };
    }

    function mount(target, inputOptions = {}) {
        injectStyles();
        const source = resolveElement(target);
        if (!(source instanceof HTMLInputElement || source instanceof HTMLTextAreaElement)) {
            throw new Error('[JquanUI tagInput] Only input or textarea is supported.');
        }

        const existing = bySource(source);
        if (existing) return existing.handle;
        if (!source.parentNode) throw new Error('[JquanUI tagInput] Source must have a parent node.');

        const options = normalizeOptions(Object.assign({}, {
            maxTags: source.getAttribute('data-tag-max'),
            placeholder: source.getAttribute('placeholder') || defaults.placeholder,
            suggestions: parseSuggestions(source),
            allowDuplicates: source.getAttribute('data-tag-duplicates') === 'true',
            suggest: source.getAttribute('data-tag-suggest') !== 'false',
            maxTagsText: source.getAttribute('data-tag-max-text') || defaults.maxTagsText,
            duplicateText: source.getAttribute('data-tag-duplicate-text') || defaults.duplicateText,
            invalidText: source.getAttribute('data-tag-invalid-text') || defaults.invalidText
        }, inputOptions));

        const normalizedOwner = bySource(source);
        if (normalizedOwner) return normalizedOwner.handle;
        const id = source.id || nextId();
        const previous = runtime.instances.get(id);
        if (previous) destroyRecord(previous);
        const winner = bySource(source);
        if (winner) return winner.handle;
        if (runtime.instances.has(id)) return null;
        if (!source.parentNode) throw new Error('[JquanUI tagInput] Source must have a parent node.');
        source.id = id;

        const root = document.createElement('div');
        root.setAttribute('jq-tag-input-wrap', '');

        const control = document.createElement('div');
        control.setAttribute('jq-tag-input-control', '');

        const tagsWrap = document.createElement('div');
        tagsWrap.style.display = 'contents';

        const input = document.createElement('input');
        input.type = 'text';
        input.setAttribute('jq-tag-input-field', '');
        input.placeholder = options.placeholder;
        input.setAttribute('aria-label', source.getAttribute('aria-label') || options.placeholder);

        control.appendChild(tagsWrap);
        control.appendChild(input);

        const meta = document.createElement('div');
        meta.setAttribute('jq-tag-input-meta', '');

        const feedback = document.createElement('div');
        feedback.setAttribute('jq-tag-input-feedback', '');

        const counter = document.createElement('div');
        counter.setAttribute('jq-tag-input-counter', '');

        meta.appendChild(feedback);
        meta.appendChild(counter);

        const panel = document.createElement('div');
        panel.setAttribute('jq-tag-input-panel', '');
        panel.id = nextId();
        panel.setAttribute('role', 'listbox');
        panel.setAttribute('aria-label', input.getAttribute('aria-label'));
        panel.inert = true;
        panel.hidden = true;
        input.setAttribute('role', 'combobox');
        input.setAttribute('aria-autocomplete', 'list');
        input.setAttribute('aria-haspopup', 'listbox');
        input.setAttribute('aria-controls', panel.id);
        input.setAttribute('aria-expanded', 'false');

        root.appendChild(control);
        root.appendChild(meta);
        root.appendChild(panel);
        source.insertAdjacentElement('afterend', root);

        const record = {
            id,
            source,
            root,
            control,
            tagsWrap,
            input,
            feedback,
            counter,
            panel,
            options,
            tags: options.allowDuplicates ? parseInitialTags(source, options.delimiter) : uniqueTags(parseInitialTags(source, options.delimiter)),
            focused: false,
            dismissed: false,
            composing: false,
            activeSuggestion: -1,
            filteredSuggestions: [],
            cleanup: null,
            originalHidden: source.getAttribute('hidden'),
            revision: 0,
            handle: null
        };

        if (record.options.maxTags > 0) {
            record.tags = record.tags.slice(0, record.options.maxTags);
        }

        runtime.instances.set(id, record);
        createHandle(id);
        bind(record);
        source.hidden = true;
        return render(record) ? record.handle : null;
    }

    const tagInputApi = {
        mount(target, options = {}) {
            return mount(target, options);
        },
        get(target) {
            const record = resolveInstance(target);
            return record ? createHandle(record.id) : null;
        },
        destroy(target) {
            const handle = this.get(target);
            return handle ? handle.destroy() : false;
        }
    };

    JquanUIComponents.tagInputApi = tagInputApi;

    JquanUIComponents.tagInput = {
        name: 'jquanui-tag-input',
        version: '1.6.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: 'input[jq-tag-input], textarea[jq-tag-input], input[data-jq-tag-input], textarea[data-jq-tag-input]',
                setup(node) {
                    if (!node.isConnected) return;
                    const handle = mount(node);
                    return () => {
                        if (handle) handle.destroy();
                    };
                }
            });
        }
    };
})(window);
