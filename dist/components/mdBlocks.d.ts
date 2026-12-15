export type MdBlockContainer = {
  raw: string;
  source: 'md';
  children: MdBlockNode[];
} & (
  | { type: 'callout'; attrs: { tone: 'note' | 'tip' | 'warn' | 'danger'; title: string } }
  | { type: 'details'; attrs: { title: string; open: boolean } }
  | { type: 'cards'; attrs: { cols: 1 | 2 | 3 | 4 } }
  | { type: 'card'; attrs: { title: string } }
  | { type: 'steps'; attrs: Record<string, never> }
);
export type MdBlockNode = MdBlockContainer
  | { type: 'markdown' | 'literal'; source: 'md'; raw: string }
  | { type: 'html'; source: 'html'; raw: string };
export interface MdBlocksApi {
  parse(source: string): MdBlockNode[];
  serialize(nodes: readonly MdBlockNode[]): string;
  extension(): {
    name: 'jqBlock';
    level: 'block';
    start(source: string): number | undefined;
    tokenizer(source: string): { type: string; raw: string } | undefined;
    renderer(token: unknown): string;
  };
}
