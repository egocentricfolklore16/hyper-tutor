import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Check, Pause, Play } from 'lucide-react';
import filmMp4 from '../../assets/video/study-night.mp4';
import filmWebm from '../../assets/video/study-night.webm';
import poster from '../../assets/video/study-night.webp';
import { system } from '../content';
import { prefersReducedMotion, useBrowserValue } from '../hooks/useBrowserValue';

function Film() {
  const video = useRef<HTMLVideoElement>(null);
  const reduced = useBrowserValue(prefersReducedMotion, true);
  const [choice, setWanted] = useState<boolean | null>(null);
  const wanted = choice ?? !reduced;
  const [inView, setInView] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => setInView(entries[entries.length - 1].isIntersecting));
    observer.observe(video.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const film = video.current!;
    if (!wanted || !inView) { film.pause(); return; }
    // A browser may refuse to start a video before the visitor has touched the page,
    // or drop the request while the file is still loading, so try again at each chance.
    const start = (event?: Event) => {
      // The button handles its own clicks.
      if ((event?.target as Element | null)?.closest?.('.film-toggle')) return;
      if (film.paused) film.play().catch(() => { /* retried on the next event */ });
    };
    const chances = ['pointerdown', 'keydown', 'touchend'] as const;
    start();
    film.addEventListener('canplay', start);
    chances.forEach((name) => window.addEventListener(name, start));
    return () => {
      film.removeEventListener('canplay', start);
      chances.forEach((name) => window.removeEventListener(name, start));
    };
  }, [wanted, inView]);

  const toggle = () => {
    if (playing) { setWanted(false); return; }
    setWanted(true);
    void video.current?.play().catch(() => { /* the button keeps showing Play */ });
  };

  return (
    <>
      <video ref={video} poster={poster} muted loop playsInline preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} aria-label="A student working at a desk at night while Lumo the owl helps">
        <source src={filmMp4} type="video/mp4" />
        <source src={filmWebm} type="video/webm" />
      </video>
      <button className="icon-button film-toggle" aria-label={playing ? 'Pause the video' : 'Play the video'} onClick={toggle}>{playing ? <Pause size={18} /> : <Play size={18} />}</button>
    </>
  );
}

export function System() {
  return (
    <section className="system" aria-labelledby="system-title">
      <div className="system-track"><div className="system-scene">
        <Film />
      </div></div>
      <div className="wrap system-content">
        <h2 id="system-title">Someone beside you, all the way to exam day</h2>
        <ol>
          {system.map((step, index) => (
            <li className="glass" key={step.title} style={{ '--i': index } as CSSProperties}>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
              <ul>{step.points.map((point) => <li key={point}><Check size={16} aria-hidden="true" />{point}</li>)}</ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
