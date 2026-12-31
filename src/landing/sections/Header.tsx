import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, Moon, Sun, X } from 'lucide-react';
import { announcement, LOGIN_URL, SIGNUP_URL } from '../content';
import { track } from '../analytics';
import { useBrowserValue } from '../hooks/useBrowserValue';
import { useTheme } from '../hooks/useTheme';
import { Logo } from './shared';

const productLinks = [
  { href: '#lumo', name: 'Lumo, AI tutor', copy: 'Guidance, hints or direct help' },
  { href: '#planner', name: 'Planner', copy: 'Sessions and deadlines in one week' },
  { href: '#flashcards', name: 'Flashcards', copy: 'Reviews timed to beat forgetting' },
  { href: '#quizicle', name: 'Quizicle', copy: 'Practice sets with explanations' },
  { href: '#workspace', name: 'Focus sessions', copy: 'Timer, notes and tools together' },
  { href: '#progress', name: 'Progress', copy: 'See which topics need practice' },
];

const pageLinks = [
  { href: '#audience', name: 'Who it’s for' },
  { href: '#courses', name: 'Courses' },
  { href: '#pricing', name: 'Pricing' },
];

/** Copies per half of the news bar. The two halves are identical, so the loop has no visible seam. */
const tickerCopies = [0, 1, 2, 3];

function Announcement() {
  const closedBefore = useBrowserValue(() => {
    try { return localStorage.getItem('ht-announcement-dismissed') !== null; } catch { return false; }
  }, false);
  const [hidden, setHidden] = useState(false);
  if (hidden || closedBefore) return null;
  const dismiss = () => {
    setHidden(true);
    try { localStorage.setItem('ht-announcement-dismissed', String(Date.now())); } catch { /* ignore */ }
  };
  return (
    <div className="announcement" role="region" aria-label="Announcement">
      <div className="ticker">
        <div className="ticker-track">
          {[0, 1].map((half) => (
            <div className="ticker-half" key={half}>
              {tickerCopies.map((copy) => {
                const repeat = half + copy > 0; // only the first copy is read out or reached by keyboard
                return <p key={copy} aria-hidden={repeat || undefined}>{announcement.text} <a href={SIGNUP_URL} tabIndex={repeat ? -1 : undefined}>{announcement.link}</a></p>;
              })}
            </div>
          ))}
        </div>
      </div>
      <button className="icon-button" onClick={dismiss} aria-label="Dismiss announcement"><X size={16} /></button>
    </div>
  );
}

/** Native modal dialog: focus trapping, Escape and inertness come from the browser. */
function useDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  return {
    ref,
    open: () => { if (!ref.current?.open) ref.current?.showModal(); },
    close: () => ref.current?.close(),
  };
}

export function Header() {
  const { dark, toggle } = useTheme();
  const [productOpen, setProductOpen] = useState(false);
  const productRef = useRef<HTMLDivElement>(null);
  const drawer = useDialog();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setProductOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (!productRef.current?.contains(event.target as Node)) setProductOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Announcement />
      <header className="site-header">
        <nav className="nav" aria-label="Primary">
          <Logo />
          <div className="nav-links">
            <div className="nav-product" ref={productRef} onBlur={(event) => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setProductOpen(false); }}>
              <button className="nav-link" aria-expanded={productOpen} aria-controls="product-panel"
                onClick={() => { setProductOpen(!productOpen); track('nav_item_open', { name: 'Product' }); }}>
                Product <ChevronDown size={15} aria-hidden="true" />
              </button>
              {productOpen && (
                <div className="product-panel" id="product-panel">
                  {productLinks.map((link) => (
                    <a key={link.href} href={link.href} onClick={() => setProductOpen(false)}><b>{link.name}</b><span>{link.copy}</span></a>
                  ))}
                </div>
              )}
            </div>
            {pageLinks.map((link) => <a className="nav-link" key={link.href} href={link.href}>{link.name}</a>)}
          </div>
          <div className="nav-actions">
            <button className="icon-button" onClick={toggle} aria-label={dark ? 'Use light mode' : 'Use dark mode'}>{dark ? <Sun size={19} /> : <Moon size={19} />}</button>
            <a className="nav-link nav-signin" href={LOGIN_URL}>Sign in</a>
            <a className="button button-small nav-start" href={SIGNUP_URL}>Start free</a>
            <button className="icon-button nav-menu" onClick={drawer.open} aria-label="Open menu"><Menu size={22} /></button>
          </div>
        </nav>
      </header>

      <dialog className="drawer" ref={drawer.ref} aria-label="Menu" onClick={(event) => { if (event.target === event.currentTarget || (event.target as HTMLElement).closest('a')) drawer.close(); }}>
        <div className="drawer-body">
          <div className="drawer-top"><Logo /><button className="icon-button" onClick={drawer.close} aria-label="Close menu"><X size={22} /></button></div>
          <div className="drawer-links">{[...pageLinks, ...productLinks].map((link) => <a key={link.href} href={link.href}>{link.name}</a>)}</div>
          <div className="drawer-actions"><a className="button button-quiet" href={LOGIN_URL}>Sign in</a><a className="button" href={SIGNUP_URL}>Start free</a></div>
        </div>
      </dialog>
    </>
  );
}
