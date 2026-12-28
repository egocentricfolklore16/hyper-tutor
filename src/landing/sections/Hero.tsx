import { ArrowRight } from 'lucide-react';
import { HyperOwl } from '../../components/mascot/HyperOwl';
import { AUTH_URL } from '../content';
import { useInstallPrompt } from '../hooks/useInstallPrompt';
import { Shot } from './Shot';

export function Hero() {
  const { available, install } = useInstallPrompt();
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-top">
        <div className="hero-copy">
          <h1 id="hero-title">Learning still starts with <em>you</em></h1>
          <p>Hyper Tutor asks the right questions, plans your week and keeps you showing up, whether you’re chasing JAMB, a degree or your next professional exam.</p>
          <div className="button-row">
            <a className="button" href={AUTH_URL}>Start learning free <ArrowRight size={18} aria-hidden="true" /></a>
            {available && <button className="button button-quiet" onClick={() => void install()}>Install the app</button>}
          </div>
          <p className="hero-note">Free, always. No card needed. Works on any phone.</p>
        </div>
        <HyperOwl className="hero-owl" pose="wings-up" size={360} />
      </div>
      <div className="hero-screens" id="dashboard">
        <Shot className="hero-desktop" name="dashboard" alt="The Hyper Tutor dashboard: a course to continue, an exam countdown, flashcards due today and a weekly study challenge." />
        <Shot className="hero-phone" name="phone" alt="The same dashboard on a phone." />
      </div>
    </section>
  );
}
