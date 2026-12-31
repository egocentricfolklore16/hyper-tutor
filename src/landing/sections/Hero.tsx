import { ArrowRight } from 'lucide-react';
import { SIGNUP_URL, studyFor } from '../content';
import { useInstallPrompt } from '../hooks/useInstallPrompt';
import { LumoInMist } from './shared';

export function Hero() {
  const { available, install } = useInstallPrompt();
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <span className="hero-ghost" aria-hidden="true">HYPER</span>
      <h1 id="hero-title"><span className="hero-word">Learning</span> <span className="hero-rest">still starts with <em>you</em></span></h1>
      <div className="hero-stage">
        <LumoInMist className="hero-owl" eager />
        <div className="hero-side">
        <p>Lumo asks the right questions, plans your week and keeps you showing up, for JAMB, a degree or your next professional exam.</p>
        <div className="button-row">
          <a className="button button-ink" href={SIGNUP_URL}>Start learning free <ArrowRight size={18} aria-hidden="true" /></a>
          {available
            ? <button className="button button-glass" onClick={() => void install()}>Install the app</button>
            : <a className="button button-glass" href="#tour">See inside the app</a>}
        </div>
        </div>
      </div>
      <div className="marquee" role="group" aria-label="What you can study for">
        {[false, true].map((copy) => <ul key={String(copy)} aria-hidden={copy}>{studyFor.map((name) => <li key={name}>{name}</li>)}</ul>)}
      </div>
    </section>
  );
}
