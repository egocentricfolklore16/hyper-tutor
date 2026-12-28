import { ArrowRight } from 'lucide-react';
import { AUTH_URL } from '../content';
import { Shot } from './Shot';

const modes = [
  { name: 'Always guide first', copy: 'Lumo answers with a question, so you do the thinking.' },
  { name: 'Hints, then the answer', copy: 'A nudge first. The full answer if you still need it.' },
  { name: 'Direct help', copy: 'Straight to the explanation when time is short.' },
];

export function Lumo() {
  return (
    <section className="band" id="lumo" aria-labelledby="lumo-title">
      <div className="band-inner lumo">
        <div>
          <h2 id="lumo-title">Meet Lumo, your AI study partner</h2>
          <p>Ask about anything you’re studying. Lumo can explain it simply, quiz you on it, plan your week around it or work through past questions with you.</p>
          <h3>You choose how much help you get</h3>
          <dl>{modes.map((mode) => <div key={mode.name}><dt>{mode.name}</dt><dd>{mode.copy}</dd></div>)}</dl>
          <a className="button button-mint" href={AUTH_URL}>Ask Lumo something <ArrowRight size={18} aria-hidden="true" /></a>
        </div>
        <Shot name="lumo" alt="The Lumo chat pane, offering to explain a topic simply, set a 5-question quiz, make a 7-day study plan, list key formulas or work through past questions." />
      </div>
    </section>
  );
}
