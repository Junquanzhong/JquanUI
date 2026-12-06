import type { DomApi, JquanRuntimeApi } from 'jquanui';
import type { DomApi as SubpathDomApi } from 'jquanui/components/dom';
import 'jquanui/core';
declare const runtime: JquanRuntimeApi;
declare const registry: NonNullable<Window['JquanUIComponents']>;
async function useDom() {
  const dom: DomApi = await runtime.import('dom');
  const exported: SubpathDomApi = dom;
  exported.resolveElement('#root');
  const alias: DomApi = await runtime.import('dom.js');
  const selector: Element | null = dom.resolveElement('#root');
  const input = document.createElement('input');
  const subtype: HTMLInputElement | null = dom.resolveElement(input);
  const union: string | Element | null = Math.random() > 0.5 ? '#root' : input;
  const resolved: Element | null = alias.resolveElement(union);
  const shape = { nodeType: 1, marker: 'fixture' };
  dom.resolveElement(shape)?.marker.toUpperCase();
  const unknown: unknown = window;
  const structural: { readonly nodeType: 1 } | null = dom.resolveElement(unknown);
  // @ts-expect-error Unknown inputs do not establish Element methods.
  structural?.querySelector('p');
  // @ts-expect-error DOM event helpers accept Node targets, not Window.
  dom.on(window, 'click', () => {});
  // @ts-expect-error Missing DOM method is not silently accepted.
  dom.qs('#root');
  const delayed = dom.debounce(function(this: HTMLInputElement, n: number, label: string) {
    this.value = label + n;
  }, 20);
  delayed.call(input, 1, 'x');
  // @ts-expect-error Debounce preserves its argument types.
  delayed.call(input, 'wrong', 'x');
  const throttled = dom.throttle((n: number) => n + 1, 20);
  throttled(1);
  // @ts-expect-error Throttle preserves its argument types.
  throttled('wrong');
  JquanDOM.resolveElement(input)?.value;
  window.JquanDOM?.resolveElement('#root');
  registry.domApi.resolveElement(input)?.value;
  return [selector, subtype, resolved];
}
void useDom;
