import { useSyncExternalStore } from 'react';

const neverChanges = () => () => {};

/**
 * Reads something only the visitor's browser knows, such as a saved choice.
 * The pre-built HTML is made without a browser, so it uses `prerendered`; React swaps in the real value on load.
 * `read` must return a string, number, boolean or null.
 */
export function useBrowserValue<T extends string | number | boolean | null>(read: () => T, prerendered: T): T {
  return useSyncExternalStore(neverChanges, read, () => prerendered);
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
