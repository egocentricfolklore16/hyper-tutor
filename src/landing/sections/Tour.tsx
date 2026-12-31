import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Pause, Play } from 'lucide-react';
import { prefersReducedMotion, useBrowserValue } from '../hooks/useBrowserValue';
import { Shot, type ShotName } from './Shot';

type Step = { id: string; label: string; copy: string; shot: ShotName; phone: ShotName; alt: string; zoom: [scale: number, x: string, y: string] };

// `zoom` is where the window settles: scale, then the point it grows from.
const steps: Step[] = [
  { id: 'today', label: 'Today', copy: 'Open the app and the next thing to do is already waiting.', shot: 'dashboard', phone: 'phone', alt: 'The Hyper Tutor dashboard: a course to continue, an exam countdown, flashcards due today and a weekly study challenge.', zoom: [1, '50%', '0%'] },
  { id: 'ask', label: 'Ask Lumo', copy: 'Get a topic explained, a quick quiz or a 7-day study plan.', shot: 'tour-lumo', phone: 'phone-lumo', alt: 'Lumo open beside the dashboard, offering to explain a topic, set a quiz or make a study plan.', zoom: [1.35, '100%', '30%'] },
  { id: 'plan', label: 'Plan the week', copy: 'Sessions and deadlines sit together on one calendar.', shot: 'tour-planner', phone: 'phone-planner', alt: 'The weekly planner with a science deadline on Thursday.', zoom: [1.25, '88%', '45%'] },
  { id: 'focus', label: 'Focus', copy: 'Start the timer. Notes, cards and quizzes stay within reach.', shot: 'tour-focus', phone: 'phone-focus', alt: 'A focus session for a taxation course with 23 minutes 40 seconds remaining.', zoom: [1.3, '30%', '25%'] },
];

export function Tour() {
  const [active, setActive] = useState(0);
  const still = useBrowserValue(prefersReducedMotion, false);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  const choose = (index: number) => { setActive(index); setPlaying(false); };
  const onKeyDown = (event: KeyboardEvent) => {
    const next = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: steps.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const index = (next + steps.length) % steps.length;
    choose(index);
    tabs.current[index]?.focus();
  };

  return (
    <div className="tour" ref={root}>
      <div className="tour-window">
        {steps.map((step, index) => (
          <div className="tour-panel" role="tabpanel" id={`tour-${step.id}`} aria-labelledby={`tour-tab-${step.id}`} aria-hidden={index !== active} data-active={index === active} key={step.id}
            style={{ '--zoom': step.zoom[0], '--from': `${step.zoom[1]} ${step.zoom[2]}` } as React.CSSProperties}>
            <Shot className="tour-desktop" name={step.shot} alt={step.alt} />
            <Shot className="tour-phone" name={step.phone} alt={step.alt} />
          </div>
        ))}
      </div>
      <div className="tour-controls" data-playing={playing && inView && !still}>
        <div className="tour-tabs" role="tablist" aria-label="Look inside the app" onKeyDown={onKeyDown}>
          {steps.map((step, index) => (
            <button key={step.id} ref={(node) => { tabs.current[index] = node; }} role="tab" id={`tour-tab-${step.id}`} aria-controls={`tour-${step.id}`} aria-selected={index === active} tabIndex={index === active ? 0 : -1} onClick={() => choose(index)}>
              {index === active && !still && <i key={active} onAnimationEnd={() => setActive((active + 1) % steps.length)} />}
              <span>{step.label}</span>
            </button>
          ))}
        </div>
        {!still && <button className="icon-button tour-toggle" aria-label={playing ? 'Pause the tour' : 'Play the tour'} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={18} /> : <Play size={18} />}</button>}
      </div>
      <p className="tour-copy">{steps[active].copy}</p>
    </div>
  );
}
