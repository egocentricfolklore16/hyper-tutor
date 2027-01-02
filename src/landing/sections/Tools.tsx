import type { CSSProperties } from 'react';
import { SectionHead } from './shared';
import { Shot, type ShotName } from './Shot';
import { Tour } from './Tour';

type Stage = {
  name: string;
  shot: ShotName;
  alt: string;
  /** Which part of the screen to show: image width, then its left and top offset. */
  crop: [width: string, left: string, top: string];
  tools: { id?: string; name: string; copy: string }[];
};

const stages: Stage[] = [
  {
    name: 'Plan', shot: 'planner', crop: ['100%', '0', '0'], alt: 'The weekly planner with a science exam deadline on Thursday.',
    tools: [
      { id: 'planner', name: 'Planner', copy: 'Study sessions, deadlines and protected time on one calendar.' },
      { name: 'Exam mode', copy: 'Add your exam and topics, then follow your readiness score.' },
      { name: 'Courses', copy: 'Build a course for anything, with your own topics and files.' },
    ],
  },
  {
    name: 'Understand', shot: 'lumo', crop: ['100%', '0', '0'], alt: 'Lumo offering to explain a topic simply or set a five-question quiz.',
    tools: [
      { name: 'Lumo', copy: 'Guidance, hints or a direct explanation. You choose which.' },
      { name: 'Focus sessions', copy: 'A timer with the notes and resources for one course beside it.' },
      { name: 'Study rooms', copy: 'Work through a topic alongside other learners.' },
    ],
  },
  {
    name: 'Practise', shot: 'review', crop: ['100%', '0', '0'], alt: 'A flashcard asking when a taxpayer can claim a deduction for depreciation.',
    tools: [
      { name: 'Flashcards', copy: 'Daily reviews, scheduled before you are likely to forget.' },
      { name: 'Quizicle', copy: 'Full practice sets with an explanation for every answer.' },
      { id: 'progress', name: 'Progress', copy: 'The topics that need more work, listed first.' },
    ],
  },
  {
    name: 'Keep going', shot: 'dashboard', crop: ['205%', '-35%', '-47%'], alt: 'The dashboard showing a course to continue, an exam in 3 days, 10 cards due and a weekly study challenge.',
    tools: [
      { name: 'Streaks', copy: 'A daily goal small enough to meet on a difficult day.' },
      { name: 'Challenges', copy: 'Weekly targets that earn XP for time spent studying.' },
      { name: 'Study groups', copy: 'A shared goal with people preparing for the same exam.' },
    ],
  },
];

export function Inside() {
  return (
    <section className="section" id="tour" aria-labelledby="tour-title">
      <div className="wrap">
        <SectionHead id="tour-title" title="Open it and know what to do next">These are real screens from the app, not mock-ups.</SectionHead>
        <Tour />
      </div>
    </section>
  );
}

export function Tools() {
  return (
    <section className="section section-soft" id="features" aria-labelledby="tools-title">
      <div className="wrap">
        <div className="split-head">
          <h2 id="tools-title">Every tool, one connected app</h2>
          <p>Everything works from the same courses. Plan a topic once and it is ready to study, practise and review.</p>
        </div>
        <div className="stages">
          {stages.map((stage) => (
            <article className="stage" key={stage.name}>
              <h3>{stage.name}</h3>
              <dl>{stage.tools.map((tool) => <div id={tool.id} key={tool.name}><dt>{tool.name}</dt><dd>{tool.copy}</dd></div>)}</dl>
              <div className="stage-screen" style={{ '--w': stage.crop[0], '--x': stage.crop[1], '--y': stage.crop[2] } as CSSProperties}><Shot name={stage.shot} alt={stage.alt} /></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
