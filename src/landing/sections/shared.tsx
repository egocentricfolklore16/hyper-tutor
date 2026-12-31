import type { ReactNode } from 'react';
import lumoStanding from '../../assets/mascot/lumo-standing.webp';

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

/** Lumo standing in drifting green mist that hides the legs from the knees down. */
export function LumoInMist({ className, eager = false }: { className: string; eager?: boolean }) {
  return (
    <div className={`lumo-mist ${className}`}>
      <i className="mist mist-back" aria-hidden="true" />
      <img src={lumoStanding} alt="Lumo, the Hyper Tutor owl" width={918} height={1300} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} />
      <i className="mist mist-left" aria-hidden="true" /><i className="mist mist-right" aria-hidden="true" /><i className="mist mist-front" aria-hidden="true" />
    </div>
  );
}
