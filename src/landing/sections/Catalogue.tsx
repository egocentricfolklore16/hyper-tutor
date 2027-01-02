import { useState } from 'react';
import { Check } from 'lucide-react';
import { audiences, SIGNUP_URL, courseCategories, courses, freePlan, plusPlan, plusPrices } from '../content';
import { track } from '../analytics';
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

export function Courses() {
  const [filter, setFilter] = useState<(typeof courseCategories)[number]>('All');
  const [openId, setOpenId] = useState(courses[0].id);
  const inCategory = (category: typeof filter) => courses.filter((course) => category === 'All' || course.category === category);
  const visible = inCategory(filter);
  const choose = (category: typeof filter) => {
    setFilter(category);
    const next = inCategory(category);
    if (!next.some((course) => course.id === openId)) setOpenId(next[0].id);
  };
  return (
    <section className="section section-soft" id="courses" aria-labelledby="courses-title">
      <div className="wrap">
        <div className="split-head">
          <h2 id="courses-title">What will you study?</h2>
          <p>These are examples. In the app you name your own course, add its topics and your files, and study it with Lumo.</p>
        </div>
        <div className="course-filters" role="group" aria-label="Filter examples">
          {courseCategories.map((item) => <button key={item} aria-pressed={filter === item} onClick={() => choose(item)}>{item} <span>{inCategory(item).length}</span></button>)}
        </div>
        <ul className="catalogue">
          {visible.map((course) => {
            const open = course.id === openId;
            return (
              <li key={course.id}>
                <h3><button className="catalogue-row" aria-expanded={open} aria-controls={`course-${course.id}`} onClick={() => setOpenId(course.id)}>{course.title}<span>{course.category}</span></button></h3>
                <div className="syllabus" id={`course-${course.id}`} hidden={!open}>
                  <p className="syllabus-title" aria-hidden="true">{course.title}</p>
                  <p>{course.summary}</p>
                  <h4>Topics you could add</h4>
                  <ol>{course.topics.map((topic) => <li key={topic}>{topic}</li>)}</ol>
                  <div className="syllabus-actions">
                    <a className="button" href={SIGNUP_URL} aria-label={`Start free with ${course.title}`} onClick={() => track('course_card_click', { course: course.title })}>Start free</a>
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

export function Film() {
  return (
    <section className="section" id="film" aria-labelledby="film-title">
      <div className="wrap">
        <SectionHead id="film-title" title="See it before you sign up">The whole app in under a minute.</SectionHead>
        <div className="card tour-film"><TourFilm /></div>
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
