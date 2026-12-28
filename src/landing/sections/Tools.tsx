import { SectionHead } from './shared';
import { Shot } from './Shot';

const tools = [
  { id: 'planner', shot: 'planner', size: 'wide', title: 'Plan the week, not just the exam', copy: 'Put study sessions, deadlines and protected time on one calendar.', alt: 'The weekly planner with a science exam deadline on Thursday.' },
  { id: 'flashcards', shot: 'review', size: 'narrow', title: 'Cards that return before you forget', copy: 'Daily review picks the right cards from every course.', alt: 'A flashcard asking when a taxpayer can claim a deduction for depreciation.' },
  { id: 'quizicle', shot: 'quizicle', size: 'narrow', title: 'Quizicle', copy: 'Practise a full set, then go through every answer and explanation.', alt: 'Quizicle showing practice sets made by the tutor.' },
  { id: 'workspace', shot: 'focus', size: 'wide', title: 'A focus session with everything in reach', copy: 'Timer, notes, flashcards, quizzes and resources for one course, on one screen.', alt: 'A paused focus session for a taxation course with 23 minutes 40 seconds remaining.' },
] as const;

export function Tools() {
  return (
    <section className="section" aria-labelledby="tools-title">
      <SectionHead id="tools-title" title="Everything you study with, in one place">Your planner, flashcards, quizzes and focus timer all work from the same courses.</SectionHead>
      <div className="tools">
        {tools.map((tool) => (
          <article className={`tool tool-${tool.size}`} id={tool.id} key={tool.id}>
            <div><h3>{tool.title}</h3><p>{tool.copy}</p></div>
            <Shot name={tool.shot} alt={tool.alt} />
          </article>
        ))}
        <article className="tool tool-full" id="progress">
          <div><h3>See what you know, and what you don’t yet</h3><p>Progress reads your quiz answers, card reviews and chats with Lumo. Topics that need practice come up first, with one button to start.</p></div>
          <Shot name="progress" alt="The progress page showing a weekly goal and a taxation topic marked as needing practice." />
        </article>
      </div>
      <dl className="also">
        <div><dt>Study rooms and groups</dt><dd>Study alongside friends, share a goal and ask the forum when you’re stuck.</dd></div>
        <div><dt>Streaks, XP and challenges</dt><dd>Small daily goals with real rewards, so showing up on a hard day still counts.</dd></div>
        <div><dt>Exam mode</dt><dd>Add your exam and topics, then practise daily and watch your readiness score rise.</dd></div>
      </dl>
    </section>
  );
}
