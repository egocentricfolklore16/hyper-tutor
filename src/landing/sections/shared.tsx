import type { ReactNode } from 'react';

export function Logo() {
  return (
    <a className="logo" href="#top" aria-label="Hyper Tutor home">
      <span className="logo-mark" aria-hidden="true" />
      <span>Hyper Tutor</span>
    </a>
  );
}

export function SectionHead({ id, title, children }: { id: string; title: string; children?: ReactNode }) {
  return (
    <div className="section-head">
      <h2 id={id}>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}

export function cheerOwl() {
  window.dispatchEvent(new Event('owl:happy'));
}

export function setOwlThinking(active: boolean) {
  window.dispatchEvent(new CustomEvent('owl:thinking', { detail: { active } }));
}
