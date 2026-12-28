import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { HyperOwl } from '../../components/mascot/HyperOwl';
import { submitWaitlistEmail } from '../api';
import { APP_URL, AUTH_URL } from '../content';
import { cheerOwl, Logo, setOwlThinking } from './shared';

export function Closing() {
  return (
    <section className="band closing" aria-labelledby="closing-title">
      <div className="band-inner">
        <div>
          <h2 id="closing-title">Your first session can be today</h2>
          <p>Create a free account, set your exam date and find your people. Every streak, quiz and study group moves you forward together.</p>
          <a className="button button-mint" href={AUTH_URL}>Create my free account <ArrowRight size={18} aria-hidden="true" /></a>
        </div>
        <HyperOwl className="closing-owl" pose="wings-up" size={340} />
      </div>
    </section>
  );
}

function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [sending, setSending] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const address = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setStatus({ ok: false, text: 'Enter a full email address, like ada@example.com.' });
      return;
    }
    setSending(true);
    const result = await submitWaitlistEmail(address, 'footer-newsletter');
    setSending(false);
    setStatus(result.ok ? { ok: true, text: 'You’re subscribed.' } : { ok: false, text: 'That didn’t go through. Please try again.' });
    if (result.ok) { setEmail(''); setOwlThinking(false); cheerOwl(); }
  };
  return (
    <form className="newsletter" noValidate onSubmit={submit} onFocus={() => setOwlThinking(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOwlThinking(false); }}>
      <label htmlFor="footer-email"><b>The study digest</b>Study tips and exam strategies, twice a month.</label>
      <div><input id="footer-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" aria-invalid={status?.ok === false} aria-describedby="newsletter-status" /><button className="button" disabled={sending}>Subscribe</button></div>
      <p id="newsletter-status" role="status" className={status?.ok === false ? 'is-error' : ''}>{status?.text}</p>
    </form>
  );
}

const footerLinks = [
  { heading: 'Product', links: [['Lumo, AI tutor', '#lumo'], ['Planner', '#planner'], ['Flashcards', '#flashcards'], ['Quizicle', '#quizicle'], ['Focus sessions', '#workspace'], ['Progress', '#progress']] },
  { heading: 'Explore', links: [['Who it’s for', '#audience'], ['Courses', '#courses'], ['Pricing', '#pricing'], ['Sign in', AUTH_URL]] },
] as const;

export function Footer({ onCookieSettings }: { onCookieSettings: () => void }) {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-brand"><Logo /><p>A calm, personal study platform for ambitious learners across Africa and beyond.</p></div>
        {footerLinks.map((group) => (
          <nav key={group.heading} aria-label={group.heading}><h3>{group.heading}</h3>{group.links.map(([name, href]) => <a key={name} href={href}>{name}</a>)}</nav>
        ))}
        <Newsletter />
      </div>
      <div className="footer-legal"><span>© {new Date().getFullYear()} Hyper Tutor</span><a href={`${APP_URL}/terms`}>Terms</a><a href={`${APP_URL}/privacy`}>Privacy</a><button onClick={onCookieSettings}>Cookie settings</button></div>
    </footer>
  );
}

export const CONSENT_KEY = 'ht-cookie-choice';

export function Consent({ onClose }: { onClose: () => void }) {
  const choose = (choice: 'essential' | 'accepted') => {
    try { localStorage.setItem(CONSENT_KEY, choice); } catch { /* ignore */ }
    onClose();
  };
  return (
    <div className="consent" role="region" aria-label="Cookie consent">
      <p>We use essential cookies to run the site, and optional ones to improve it.</p>
      <button className="button button-small button-quiet" onClick={() => choose('essential')}>Essential only</button>
      <button className="button button-small" onClick={() => choose('accepted')}>Accept all</button>
    </div>
  );
}
