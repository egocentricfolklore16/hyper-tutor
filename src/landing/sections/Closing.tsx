import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import owl from '../../assets/mascot/owl-wings-up.webp';
import { submitWaitlistEmail } from '../api';
import { APP_URL, LOGIN_URL, SIGNUP_URL } from '../content';
import { cheerOwl, Logo, setOwlThinking } from './shared';

export function Closing() {
  return (
    <section className="closing" aria-labelledby="closing-title">
      <div className="wrap">
        <h2 id="closing-title">Your first session can be today</h2>
        <p>Create a free account, add your exam date and plan your first week.</p>
        <a className="button button-ink" href={SIGNUP_URL}>Create my free account <ArrowRight size={18} aria-hidden="true" /></a>
        <img src={owl} alt="" width={440} loading="lazy" />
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
      <label htmlFor="footer-email"><b>The study digest</b>News about Hyper Tutor and study tips, now and then.</label>
      <div><input id="footer-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" aria-invalid={status?.ok === false} aria-describedby="newsletter-status" /><button className="button" disabled={sending}>Subscribe</button></div>
      <p id="newsletter-status" role="status" className={status?.ok === false ? 'is-error' : ''}>{status?.text}</p>
    </form>
  );
}

const footerLinks = [
  { heading: 'Product', links: [['Lumo, AI tutor', '#lumo'], ['Planner', '#planner'], ['Flashcards', '#flashcards'], ['Quizicle', '#quizicle'], ['Focus sessions', '#workspace'], ['Progress', '#progress']] },
  { heading: 'Explore', links: [['Who it’s for', '#audience'], ['Courses', '#courses'], ['Pricing', '#pricing'], ['Sign in', LOGIN_URL]] },
] as const;

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-brand"><Logo /><p>A calm, personal study platform for ambitious learners across Africa and beyond.</p></div>
        {footerLinks.map((group) => (
          <nav key={group.heading} aria-label={group.heading}><h3>{group.heading}</h3>{group.links.map(([name, href]) => <a key={name} href={href}>{name}</a>)}</nav>
        ))}
        <Newsletter />
      </div>
      <p className="wordmark" aria-hidden="true">Hyper Tutor</p>
      <div className="footer-legal"><span>© {new Date().getFullYear()} Hyper Tutor</span><a href={`${APP_URL}/terms`}>Terms</a><a href={`${APP_URL}/privacy`}>Privacy</a></div>
    </footer>
  );
}
