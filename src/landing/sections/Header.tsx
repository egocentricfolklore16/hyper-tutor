import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { announcement, AUTH_URL, courses } from '../content';
import { track } from '../analytics';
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

function Announcement() {
  const [hidden, setHidden] = useState(() => {
    try { return localStorage.getItem('ht-announcement-dismissed') !== null; } catch { return false; }
  });
  if (hidden) return null;
  const dismiss = () => {
    setHidden(true);
    try { localStorage.setItem('ht-announcement-dismissed', String(Date.now())); } catch { /* ignore */ }
  };
  return (
    <div className="announcement" role="region" aria-label="Announcement">
      <p>{announcement.text} <a href={AUTH_URL}>{announcement.link}</a></p>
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
  const [query, setQuery] = useState('');
  const productRef = useRef<HTMLDivElement>(null);
  const search = useDialog();
  const drawer = useDialog();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.key === '/' && !target.closest('input, textarea, select, dialog')) {
        event.preventDefault();
        search.open();
      }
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

  const term = query.trim().toLowerCase();
  const results = courses.filter((course) => `${course.title} ${course.topics.join(' ')}`.toLowerCase().includes(term));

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
            <button className="search-trigger" onClick={search.open} aria-label="Search courses"><Search size={17} aria-hidden="true" /><span>Find a course</span><kbd>/</kbd></button>
            <button className="icon-button" onClick={toggle} aria-label={dark ? 'Use light mode' : 'Use dark mode'}>{dark ? <Sun size={19} /> : <Moon size={19} />}</button>
            <a className="nav-link nav-signin" href={AUTH_URL}>Sign in</a>
            <a className="button button-small nav-start" href={AUTH_URL}>Start free</a>
            <button className="icon-button nav-menu" onClick={drawer.open} aria-label="Open menu"><Menu size={22} /></button>
          </div>
        </nav>
      </header>

      <dialog className="search-dialog" ref={search.ref} aria-label="Find a course" onClick={(event) => { if (event.target === event.currentTarget) search.close(); }}>
        <div className="search-field">
          <Search size={19} aria-hidden="true" />
          <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Course or topic, e.g. electricity" aria-label="Course or topic" />
          <button className="icon-button" onClick={search.close} aria-label="Close search"><X size={19} /></button>
        </div>
        <div className="search-results">
          {results.map((course) => (
            <a className="search-result" key={course.id} href={AUTH_URL}><span><b>{course.title}</b><small>{course.topics.join(', ')}</small></span><ArrowRight size={16} aria-hidden="true" /></a>
          ))}
          {results.length === 0 && <p>No ready-made course for “{query}” yet. <a href={AUTH_URL}>Sign up</a> and the AI will build one with you.</p>}
        </div>
      </dialog>

      <dialog className="drawer" ref={drawer.ref} aria-label="Menu" onClick={(event) => { if (event.target === event.currentTarget || (event.target as HTMLElement).closest('a')) drawer.close(); }}>
        <div className="drawer-body">
          <div className="drawer-top"><Logo /><button className="icon-button" onClick={drawer.close} aria-label="Close menu"><X size={22} /></button></div>
          <button className="drawer-search" onClick={() => { drawer.close(); search.open(); }}><Search size={18} aria-hidden="true" />Find a course</button>
          <div className="drawer-links">{[...pageLinks, ...productLinks].map((link) => <a key={link.href} href={link.href}>{link.name}</a>)}</div>
          <div className="drawer-actions"><a className="button button-quiet" href={AUTH_URL}>Sign in</a><a className="button" href={AUTH_URL}>Start free</a></div>
        </div>
      </dialog>
    </>
  );
}
