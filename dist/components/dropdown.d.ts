export interface DropdownPlugin {
  name: 'jquanui-dropdown';
  version: string;
  requires: string[];
  install(api: { addBehaviors(definition: { selector: string; setup(node: HTMLElement): void | (() => void) }): void }): void;
}
export interface DropdownOpenDetail { trigger?: 'contextmenu' | 'keyboard'; x?: number; y?: number; }
export interface DropdownSelectDetail { action: string; item: Element; }

declare global {
  interface GlobalEventHandlersEventMap {
    'jquan:dropdown:open': CustomEvent<DropdownOpenDetail>;
    'jquan:dropdown:close': CustomEvent<Record<string, never>>;
    'jquan:dropdown:select': CustomEvent<DropdownSelectDetail>;
  }
}
