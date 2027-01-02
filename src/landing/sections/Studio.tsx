import { SIGNUP_URL } from '../content';
import { LumoInMist } from './shared';

export function Studio() {
  return (
    <section className="section" id="lumo" aria-labelledby="studio-title">
      <div className="wrap">
        <div className="buddy">
          <div className="buddy-copy">
            <h2 id="studio-title">Meet Lumo, your AI study partner</h2>
            <p>Ask about anything you’re studying. Lumo can explain it simply, quiz you on it or work through a question you’re stuck on. Lumo is an AI and can be wrong, so check important answers.</p>
            <a className="button button-white" href={SIGNUP_URL}>Ask Lumo something</a>
          </div>
          <LumoInMist className="buddy-owl" />
        </div>
      </div>
    </section>
  );
}
