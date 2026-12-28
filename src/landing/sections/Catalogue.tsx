import { useState } from 'react';
import { ArrowRight, Bookmark, Check } from 'lucide-react';
import { audiences, AUTH_URL, courseCategories, courses, freePlan, plusPlan, plusPrices, testimonials } from '../content';
import { track } from '../analytics';
import { SectionHead } from './shared';

export function Audience() {
  return (
    <section className="section" id="audience" aria-labelledby="audience-title">
      <SectionHead id="audience-title" title="Whatever you’re studying for" />
      <div className="audiences">
        {audiences.map((audience) => (
          <div className="audience" key={audience.name}>
            <h3>{audience.name}</h3>
            <ul>{audience.points.map((point) => <li key={point}>{point}</li>)}</ul>
            <a href={AUTH_URL} aria-label={`Start free: ${audience.name}`}>Start free <ArrowRight size={16} aria-hidden="true" /></a>
          </div>
        ))}
      </div>
    </section>
  );
}

const SAVED_KEY = 'ht-saved-courses';

function readSaved(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]');
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
  } catch { return []; }
}

export function Courses() {
  const [filter, setFilter] = useState<(typeof courseCategories)[number]>('All');
  const [saved, setSaved] = useState(readSaved);
  const visible = courses.filter((course) => filter === 'All' || course.category === filter);
  const toggleSaved = (id: string) => {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    setSaved(next);
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };
  return (
    <section className="section section-tint" id="courses" aria-labelledby="courses-title">
      <div className="section-inner">
        <SectionHead id="courses-title" title="Pick a course and start today">Pick one and begin, or tell Lumo what you want to learn and build your own.</SectionHead>
        <div className="filters" role="group" aria-label="Filter courses">
          {courseCategories.map((item) => <button key={item} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}
        </div>
        <ul className="course-list">
          {visible.map((course) => (
            <li className="course" key={course.id}>
              <div><h3>{course.title}</h3><p>{course.summary}</p></div>
              <a className="course-start" href={AUTH_URL} aria-label={`Start ${course.title}`} onClick={() => track('course_card_click', { course: course.title })}>Start</a>
              <button className="icon-button" aria-label={`Save ${course.title}`} aria-pressed={saved.includes(course.id)} onClick={() => toggleSaved(course.id)}><Bookmark size={19} fill={saved.includes(course.id) ? 'currentColor' : 'none'} /></button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Voices() {
  const [lead, ...others] = testimonials;
  return (
    <section className="section" id="stories" aria-labelledby="voices-title">
      <h2 className="sr-only" id="voices-title">What learners say</h2>
      <figure className="voice-lead"><blockquote>{lead.quote}</blockquote><figcaption><b>{lead.name}</b> {lead.role}</figcaption></figure>
      <div className="voices">
        {others.map((voice) => <figure key={voice.name}><blockquote>{voice.quote}</blockquote><figcaption><b>{voice.name}</b> {voice.role}</figcaption></figure>)}
      </div>
      <p className="fine-print">Illustrative stories, not quotes from named customers.</p>
    </section>
  );
}

function Features({ items }: { items: string[] }) {
  return <ul className="plan-features">{items.map((item) => <li key={item}><Check size={18} aria-hidden="true" />{item}</li>)}</ul>;
}

export function Pricing() {
  return (
    <section className="section" id="pricing" aria-labelledby="pricing-title">
      <SectionHead id="pricing-title" title="Free, always. Plus when you want more.">Everything you need to start costs nothing. Plus gives you more time with Lumo and quizzes from your own files.</SectionHead>
      <div className="plans">
        <article className="plan">
          <h3>Free</h3>
          <p className="plan-price">₦0</p>
          <Features items={freePlan} />
          <a className="button" href={AUTH_URL}>Start free</a>
        </article>
        <article className="plan plan-plus">
          <div>
            <h3>Plus <span>Not on sale yet</span></h3>
            <Features items={plusPlan} />
          </div>
          <dl className="plan-prices">
            {plusPrices.map((option) => <div key={option.name}><dt>{option.name}</dt><dd><b>{option.price}</b>{option.detail}</dd></div>)}
          </dl>
        </article>
      </div>
    </section>
  );
}
