import { useState } from 'react';
import { useBrowserValue } from './useBrowserValue';

/** The starting theme is set by the inline script in index.html, before anything is painted. */
export function useTheme() {
  const initial = useBrowserValue(() => document.documentElement.classList.contains('dark'), false);
  const [chosen, setChosen] = useState<boolean | null>(null);
  const dark = chosen ?? initial;
  const toggle = () => {
    document.documentElement.classList.toggle('dark', !dark);
    try { localStorage.setItem('theme', dark ? 'light' : 'dark'); } catch { /* ignore */ }
    setChosen(!dark);
  };
  return { dark, toggle };
}
