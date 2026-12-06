(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});
    const feedback = new WeakMap();
    const ownedRegions = new WeakMap();

    function normalizeText(value) {
        return typeof value === 'string' ? value.trim() : '';
    }

    function fallbackCopy(text, documentRef) {
        if (!documentRef.body) return false;
        const previousFocus = documentRef.activeElement;
        const el = documentRef.createElement('textarea');
        el.value = text;
        el.setAttribute('readonly', 'true');
        el.style.position = 'fixed';
        el.style.top = '0';
        el.style.left = '-9999px';
        el.style.opacity = '0';
        documentRef.body.appendChild(el);
        try {
            el.focus();
            el.select();
            return documentRef.execCommand('copy');
        } catch (_) {
            return false;
        } finally {
            const restore = documentRef.activeElement === el;
            el.remove();
            if (restore && previousFocus?.isConnected) previousFocus.focus?.({ preventScroll: true });
        }
    }

    async function writeClipboard(text, documentRef) {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            try {
                await navigator.clipboard.writeText(text);
                return true;
            } catch (_) { /* Try the document's legacy copy path below. */ }
        }
        return fallbackCopy(text, documentRef);
    }

    function resolveTargetElement(reference, rootDocument) {
        if (!reference) return null;
        const HTMLElementType = reference.ownerDocument?.defaultView?.HTMLElement;
        if (HTMLElementType && reference instanceof HTMLElementType) return reference;
        if (typeof reference === 'string') {
            try {
                return rootDocument.querySelector(reference);
            } catch (error) {
                return null;
            }
        }
        return null;
    }

    function extractElementText(element) {
        if (!element) return '';
        if ('value' in element && typeof element.value === 'string') return normalizeText(element.value);
        if (element.getAttribute('data-copy-source') === 'html') return normalizeText(element.innerHTML);
        return normalizeText(element.textContent || element.innerText || '');
    }

    function emitCopyEvent(node, type, detail) {
        node.dispatchEvent(new CustomEvent(type, {
            bubbles: true,
            detail
        }));
    }

    function clearFeedback(node) {
        clearTimeout(feedback.get(node)?.timer);
        feedback.delete(node);
    }

    function describedBy(node) {
        return (node.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    }

    async function performCopy(options, declarativeLiveId) {
        const {
            text,
            target,
            trigger,
            documentRef = target?.ownerDocument || trigger?.ownerDocument || document,
            successMessage = 'Copied',
            errorMessage = 'Copy failed',
            emptyMessage = 'Nothing to copy',
            resetDelay = 1800
        } = options;

        let resolvedText = normalizeText(text);
        let targetElement = null;

        if (!resolvedText && target) {
            targetElement = resolveTargetElement(target, documentRef);
            resolvedText = extractElementText(targetElement);
        }

        const request = {};
        if (trigger) {
            clearFeedback(trigger);
            feedback.set(trigger, request);
            if (resolvedText) {
                trigger.setAttribute('aria-busy', 'true');
                trigger.setAttribute('data-copy-state', 'copying');
            }
        }

        const ok = resolvedText ? await writeClipboard(resolvedText, documentRef) : false;
        const reason = ok ? null : resolvedText ? 'clipboard' : 'empty';
        const result = { ok, text: resolvedText, target: targetElement, reason };

        if (trigger && feedback.get(trigger) === request && (!declarativeLiveId || trigger.isConnected)) {
            trigger.removeAttribute('aria-busy');
            const liveId = declarativeLiveId || trigger.getAttribute('data-copy-live-id') || describedBy(trigger).at(-1);
            const region = liveId && trigger.ownerDocument.getElementById(liveId);
            if (region) {
                region.textContent = ok ? successMessage : reason === 'empty' ? emptyMessage : errorMessage;
            }
            trigger.setAttribute('data-copy-state', ok ? 'success' : 'error');
            request.timer = window.setTimeout(() => {
                if (feedback.get(trigger) !== request) return;
                feedback.delete(trigger);
                trigger.setAttribute('data-copy-state', 'idle');
            }, resetDelay);
            const detail = ok ? { ok, text: resolvedText, target: targetElement } : { ...result };
            emitCopyEvent(trigger, ok ? 'jquan:copy:success' : 'jquan:copy:error', detail);
        }
        return result;
    }

    const copyApi = {
        copyText(text, options = {}) {
            return performCopy(Object.assign({}, options, { text }));
        },
        copyElement(target, options = {}) {
            return performCopy(Object.assign({}, options, { target }));
        }
    };

    function copyFromTrigger(node, documentRef, liveId) {
        return performCopy({
            trigger: node,
            documentRef,
            text: node.getAttribute('data-copy-text'),
            target: node.getAttribute('data-copy-target'),
            successMessage: node.getAttribute('data-copy-success') || 'Copied',
            errorMessage: node.getAttribute('data-copy-error') || 'Copy failed',
            emptyMessage: node.getAttribute('data-copy-empty') || 'Nothing to copy',
            resetDelay: Number(node.getAttribute('data-copy-reset')) || 1800
        }, liveId);
    }

    JquanUIComponents.copyApi = copyApi;

    JquanUIComponents.copy = {
        name: 'jquanui-copy',
        version: '1.1.0',
        requires: [],
        install(api) {
            api.addComponents([
                `
[jq-copy-trigger]{
  position:relative;
}
[jq-copy-trigger][data-copy-state="copying"]{
  opacity:.82;
}
[jq-copy-trigger][data-copy-state="success"]{
  outline:2px solid rgb(var(--color-primary, 59 130 246) / .28);
  outline-offset:2px;
}
[jq-copy-trigger][data-copy-state="error"]{
  outline:2px solid rgb(239 68 68 / .28);
  outline-offset:2px;
}
[jq-copy-live]{
  position:absolute;
  width:1px;
  height:1px;
  padding:0;
  margin:-1px;
  overflow:hidden;
  clip:rect(0, 0, 0, 0);
  white-space:nowrap;
  border:0;
}
                `
            ]);

            api.addBehaviors({
                selector: '[jq-copy-trigger]',
                setup: function setup(node) {
                    // Core may scan a queued node after its removal. Defer document resources in that case.
                    if (!node.isConnected) {
                        let teardown;
                        const activate = () => {
                            if (!node.isConnected) return;
                            node.removeEventListener('click', activate);
                            teardown = setup(node);
                            return copyFromTrigger(node, node.ownerDocument, node.getAttribute('data-copy-live-id') || describedBy(node).at(-1));
                        };
                        node.addEventListener('click', activate);
                        return () => {
                            node.removeEventListener('click', activate);
                            teardown?.();
                        };
                    }
                    const initial = Object.fromEntries(['type', 'data-copy-state', 'aria-busy'].map(name => [name, node.getAttribute(name)]));
                    if (node.tagName === 'BUTTON' && !node.hasAttribute('type')) {
                        node.setAttribute('type', 'button');
                    }

                    if (!node.hasAttribute('data-copy-state')) {
                        node.setAttribute('data-copy-state', 'idle');
                    }

                    const doc = node.ownerDocument;
                    const liveId = node.getAttribute('data-copy-live-id') || `jq-copy-live-${Math.random().toString(36).slice(2, 10)}`;
                    let liveRegion = doc.getElementById(liveId);
                    if (!liveRegion) {
                        liveRegion = doc.createElement('span');
                        liveRegion.id = liveId;
                        liveRegion.setAttribute('jq-copy-live', '');
                        liveRegion.setAttribute('aria-live', 'polite');
                        liveRegion.setAttribute('aria-atomic', 'true');
                        doc.body.appendChild(liveRegion);
                        ownedRegions.set(liveRegion, 0);
                    }
                    if (ownedRegions.has(liveRegion)) ownedRegions.set(liveRegion, ownedRegions.get(liveRegion) + 1);
                    const originalDescription = node.getAttribute('aria-describedby');
                    const ids = describedBy(node);
                    const appended = !ids.includes(liveId);
                    const ownedDescription = [...ids, liveId].join(' ');
                    if (appended) node.setAttribute('aria-describedby', ownedDescription);

                    const onClick = () => copyFromTrigger(node, doc, liveId);

                    node.addEventListener('click', onClick);

                    return () => {
                        node.removeEventListener('click', onClick);
                        clearFeedback(node);
                        for (const [name, value] of Object.entries(initial)) {
                            if (name === 'type' && (value !== null || node.getAttribute(name) !== 'button' || node.tagName !== 'BUTTON')) continue;
                            if (value === null) node.removeAttribute(name);
                            else node.setAttribute(name, value);
                        }
                        if (appended) {
                            const remaining = node.getAttribute('aria-describedby') === ownedDescription
                                ? originalDescription : describedBy(node).filter(id => id !== liveId).join(' ');
                            if (remaining) node.setAttribute('aria-describedby', remaining);
                            else node.removeAttribute('aria-describedby');
                        }
                        const users = ownedRegions.get(liveRegion);
                        if (users === 1) {
                            ownedRegions.delete(liveRegion);
                            liveRegion.remove();
                        } else if (users > 1) ownedRegions.set(liveRegion, users - 1);
                    };
                }
            });
        }
    };
})(window);
