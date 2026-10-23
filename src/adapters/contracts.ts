/** Forward-looking M2/M6 adapter contracts. NOT imported by the headless core. */
import type { Category, GridController, GridItem } from '../contracts.js';

/** Vanilla adapter layers DOM lifecycle over the same headless controller. */
export interface VanillaTableHandle<T extends GridItem = GridItem> extends GridController<T> {
  readonly element: HTMLElement;
  mount(target: Element | string): void;
  unmount(): void;
}

/** M0 adapter contract, to be implemented later by the Vue package. */
export interface AdapterSlotContext<T extends GridItem = GridItem> {
  readonly item: T;
  readonly selected: boolean;
  readonly previewed: boolean;
  readonly resolvedSymbol: string;
  readonly category: Category | null;
}
