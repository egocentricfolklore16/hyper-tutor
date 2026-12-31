import { useRef, useState } from 'react';
import { Play } from 'lucide-react';
import film from '../../assets/video/full-tour.mp4';
import poster from '../../assets/video/full-tour.webp';

/** The full product tour. It has sound, so it only ever plays when someone asks for it. */
export function TourFilm() {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const start = () => {
    setStarted(true);
    void video.current?.play().catch(() => { /* the browser's own controls are showing by now */ });
    video.current?.focus();
  };
  return (
    <figure>
      <div className="tour-film-frame">
        <video ref={video} src={film} poster={poster} preload="none" playsInline controls={started} tabIndex={started ? 0 : -1} aria-label="Hyper Tutor full tour" />
        {!started && <button onClick={start} aria-label="Play the full tour, 56 seconds, with sound"><Play size={18} fill="currentColor" aria-hidden="true" /></button>}
      </div>
      <figcaption><b>See the full tour</b>56 seconds, with sound</figcaption>
    </figure>
  );
}
