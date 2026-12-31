import { useState } from 'react';
import { ArrowRight, Check, RotateCw } from 'lucide-react';
import { SIGNUP_URL, sampleCards } from '../content';
import { Shot } from './Shot';

function Deck() {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = sampleCards[index];
  const next = () => { setFlipped(false); setIndex((index + 1) % sampleCards.length); };
  return (
    <div className="deck">
      <div className="deck-stack">
        <button className="flashcard" key={index} data-flipped={flipped} onClick={() => setFlipped(!flipped)}>
          <span className="flashcard-face" aria-hidden={flipped}><small>{card.course}</small><b>{card.question}</b><i><RotateCw size={16} aria-hidden="true" />Flip for the answer</i></span>
          <span className="flashcard-face flashcard-back" aria-hidden={!flipped}><small>Answer</small><b>{card.answer}</b><i><RotateCw size={16} aria-hidden="true" />Flip back</i></span>
        </button>
      </div>
      <div className="deck-controls"><span>Card {index + 1} of {sampleCards.length}</span><button className="button button-small button-quiet" onClick={next}>Next card <ArrowRight size={16} aria-hidden="true" /></button></div>
    </div>
  );
}

function Points({ items }: { items: string[] }) {
  return <ul className="ticks">{items.map((item) => <li key={item}><Check size={16} aria-hidden="true" />{item}</li>)}</ul>;
}

export function Learn() {
  return (
    <section className="section" id="learn" aria-labelledby="learn-title">
      <div className="wrap">
        <div className="split-head">
          <h2 id="learn-title">Study in a way that stays with you</h2>
          <p>Rereading feels like studying. Remembering is what gets you through the exam, so everything here makes you recall, answer and explain.</p>
        </div>
        <div className="bento">
          <article className="card bento-wide" id="flashcards">
            <div className="card-copy">
              <h3>Cards that return before you forget</h3>
              <p>Daily review picks the right cards from every course, so ten minutes goes where it counts. Try a few.</p>
              <Points items={['Flashcards on any topic', 'Reviews timed with spaced repetition']} />
              <a className="button" href={SIGNUP_URL}>Make my first deck</a>
            </div>
            <div className="card-stage"><Deck /></div>
          </article>
          <article className="card" id="quizicle">
            <div className="card-copy">
              <h3>Quizzes that explain themselves</h3>
              <p>Practise a full set in Quizicle, then go through every answer and why it’s right.</p>
            </div>
            <div className="card-stage card-stage-crop"><Shot name="quizicle" alt="Quizicle showing practice sets made by the tutor." /></div>
          </article>
          <article className="card" id="workspace">
            <div className="card-copy">
              <h3>Focus with everything in reach</h3>
              <p>Timer, notes, flashcards, quizzes and resources for one course, on one screen.</p>
            </div>
            <div className="card-stage card-stage-crop"><Shot name="focus" alt="A paused focus session for a taxation course with 23 minutes 40 seconds remaining." /></div>
          </article>
        </div>
      </div>
    </section>
  );
}

const freeFacts = [
  { value: '₦0', label: 'to start, with no card' },
  { value: '5', label: 'Lumo questions a day' },
  { value: '20', label: 'card reviews a day' },
  { value: '2', label: 'study groups and rooms a day' },
];

export function FreePlan() {
  return (
    <section className="section section-soft" aria-labelledby="promise-title">
      <div className="wrap promise">
        <h2 id="promise-title">Turn your syllabus, your deadlines and your doubts into <em>a plan you can finish.</em></h2>
        <p>The free plan is a real plan. Here’s what you get without paying anything.</p>
        <dl className="facts">{freeFacts.map((fact) => <div className="card" key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>
      </div>
    </section>
  );
}
