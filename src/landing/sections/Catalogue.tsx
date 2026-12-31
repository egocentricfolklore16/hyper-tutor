import { Fragment, useState } from 'react';
import { Check } from 'lucide-react';
import { audiences, SIGNUP_URL, courseCategories, courses, freePlan, plusPlan, plusPrices, testimonials } from '../content';
import { track } from '../analytics';
import { useBrowserValue } from '../hooks/useBrowserValue';
import { SectionHead } from './shared';
import { TourFilm } from './TourFilm';

export function Audience() {
  return (
    <section className="audience" id="audience" aria-labelledby="audience-title">
      <div className="wrap audience-layout">
        <div className="audience-head">
          <h2 id="audience-title">Whatever you’re studying for</h2>
          <a className="button button-mint" href={SIGNUP_URL}>Start free</a>
        </div>
        <dl>{audiences.map((audience) => <div key={audience.name}><dt>{audience.name}</dt><dd>{audience.copy}</dd></div>)}</dl>
      </div>
    </section>
  );
}

const SAVED_KEY = 'ht-saved-courses';

function readSaved(): string {
  try { return localStorage.getItem(SAVED_KEY) ?? '[]'; } catch { return '[]'; }
}

function parseSaved(json: string): string[] {
  try {
    const value: unknown = JSON.parse(json);
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
  } catch { return []; }
}

export function Courses() {
  const [filter, setFilter] = useState<(typeof courseCategories)[number]>('All');
  const [openId, setOpenId] = useState(courses[0].id);
  const savedBefore = useBrowserValue(readSaved, '[]');
  const [savedNow, setSaved] = useState<string[] | null>(null);
  const saved = savedNow ?? parseSaved(savedBefore);
  const inCategory = (category: typeof filter) => courses.filter((course) => category === 'All' || course.category === category);
  const visible = inCategory(filter);
  const choose = (category: typeof filter) => {
    setFilter(category);
    const next = inCategory(category);
    if (!next.some((course) => course.id === openId)) setOpenId(next[0].id);
  };
  const toggleSaved = (id: string) => {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    setSaved(next);
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };
  return (
    <section className="section section-soft" id="courses" aria-labelledby="courses-title">
      <div className="wrap">
        <div className="split-head">
          <h2 id="courses-title">Pick a course and start today</h2>
          <p>Choose one to see what it covers. If yours isn’t listed, tell Lumo what you want to learn and build your own.</p>
        </div>
        <div className="course-filters" role="group" aria-label="Filter courses">
          {courseCategories.map((item) => <button key={item} aria-pressed={filter === item} onClick={() => choose(item)}>{item} <span>{inCategory(item).length}</span></button>)}
        </div>
        <ul className="catalogue">
          {visible.map((course) => {
            const open = course.id === openId;
            const isSaved = saved.includes(course.id);
            return (
              <li key={course.id}>
                <h3><button className="catalogue-row" aria-expanded={open} aria-controls={`course-${course.id}`} onClick={() => setOpenId(course.id)}>{course.title}<span>{course.category}</span></button></h3>
                <div className="syllabus" id={`course-${course.id}`} hidden={!open}>
                  <p className="syllabus-title" aria-hidden="true">{course.title}</p>
                  <p>{course.summary}</p>
                  <h4>What you’ll cover</h4>
                  <ol>{course.topics.map((topic) => <li key={topic}>{topic}</li>)}</ol>
                  <div className="syllabus-actions">
                    <a className="button" href={SIGNUP_URL} aria-label={`Start ${course.title}`} onClick={() => track('course_card_click', { course: course.title })}>Start this course</a>
                    <button className="button button-quiet" aria-pressed={isSaved} aria-label={`Save ${course.title}`} onClick={() => toggleSaved(course.id)}>{isSaved ? 'Saved' : 'Save for later'}</button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function Voices() {
  return (
    <section className="section" id="stories" aria-labelledby="voices-title">
      <div className="wrap">
        <SectionHead id="voices-title" title="What studying with Lumo can feel like">Illustrative stories, not quotes from named customers.</SectionHead>
        <ul className="voices" data-nosnippet>
          {testimonials.map((voice, index) => (
            <Fragment key={voice.name}>
              <li className="card voice"><figure><blockquote>“{voice.quote}”</blockquote><figcaption><span aria-hidden="true">{voice.name[0]}</span><div><b>{voice.name}</b>{voice.role}</div></figcaption></figure></li>
              {index === 0 && <li className="card tour-film"><TourFilm /></li>}
            </Fragment>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Features({ items }: { items: string[] }) {
  return <ul className="plan-features">{items.map((item) => <li key={item}><Check size={18} aria-hidden="true" />{item}</li>)}</ul>;
}

export function Pricing() {
  const [term, setTerm] = useState(1);
  const price = plusPrices[term];
  return (
    <section className="section section-soft" id="pricing" aria-labelledby="pricing-title">
      <div className="wrap">
        <SectionHead id="pricing-title" title="Free, always. Plus when you want more.">Everything you need to start costs nothing. Plus gives you more time with Lumo and quizzes from your own files.</SectionHead>
        <div className="plans">
          <article className="card plan">
            <h3>Free</h3>
            <p className="plan-price">₦0</p>
            <p className="plan-detail">No card needed</p>
            <Features items={freePlan} />
            <a className="button" href={SIGNUP_URL}>Start free</a>
          </article>
          <article className="card plan plan-plus">
            <h3>Plus <span>Not on sale yet</span></h3>
            <div className="terms" role="group" aria-label="Plus billing period">
              {plusPrices.map((option, index) => <button key={option.name} aria-pressed={index === term} onClick={() => setTerm(index)}>{option.name}</button>)}
            </div>
            <div aria-live="polite"><p className="plan-price">{price.price}</p><p className="plan-detail">{price.detail}</p></div>
            <Features items={plusPlan} />
            <a className="button button-mint" href={SIGNUP_URL}>Start on Free for now</a>
          </article>
        </div>
      </div>
    </section>
  );
}
