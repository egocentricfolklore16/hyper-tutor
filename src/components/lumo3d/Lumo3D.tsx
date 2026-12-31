import { useEffect, useRef, useState, type PointerEvent, type Ref, useImperativeHandle } from 'react';
import { HyperOwl } from '../mascot/HyperOwl';
import type { LumoVersion } from './buildLumo';
import type { LumoStage } from './stage';
import './lumo3d.css';

export type { LumoVersion };
export type Lumo3DHandle = { spin: (radians: number) => void; cheer: () => void };

type Props = {
  version?: LumoVersion;
  /** Shown in place of the 3D owl until it is ready, or if the device can't draw it. */
  fallbackSize: number;
  className?: string;
  label: string;
  /** Lets people drag to turn Lumo around. */
  turnable?: boolean;
  ref?: Ref<Lumo3DHandle>;
};

/** The 3D owl. three.js only downloads when one of these comes near the screen. */
export function Lumo3D({ version = 'classic', fallbackSize, className = '', label, turnable = false, ref }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<LumoStage | null>(null);
  const latestVersion = useRef(version);
  const dragFrom = useRef<number | null>(null);
  const [near, setNear] = useState(false);
  const [state, setState] = useState<'waiting' | 'ready' | 'failed'>('waiting');

  useImperativeHandle(ref, () => ({
    spin: (radians) => stage.current?.spin(radians),
    cheer: () => stage.current?.cheer(),
  }), []);

  useEffect(() => {
    latestVersion.current = version;
    stage.current?.setVersion(version);
    stage.current?.cheer();
  }, [version]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNear(true);
      observer.disconnect();
    }, { rootMargin: '400px' });
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!near || connection?.saveData) return;
    let cancelled = false;
    let cleanUp = () => {};
    void import('./stage').then(({ createStage }) => {
      const surface = canvas.current;
      if (cancelled || !surface) return;
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const lumo = createStage(surface, { still, onFirstFrame: () => setState('ready') });
      stage.current = lumo;
      lumo.setVersion(latestVersion.current);

      let onScreen = false;
      const run = () => lumo.setRunning(onScreen && !document.hidden);
      const visibility = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; run(); });
      visibility.observe(surface);
      const follow = (event: globalThis.PointerEvent) => {
        const bounds = surface.getBoundingClientRect();
        const reach = (value: number, size: number) => Math.max(-1, Math.min(1, value / size));
        lumo.look(
          reach(event.clientX - bounds.left - bounds.width / 2, window.innerWidth * 0.45),
          -reach(event.clientY - bounds.top - bounds.height * 0.4, window.innerHeight * 0.6),
        );
      };
      const lost = (event: Event) => { event.preventDefault(); lumo.setRunning(false); setState('failed'); };
      document.addEventListener('visibilitychange', run);
      window.addEventListener('pointermove', follow, { passive: true });
      window.addEventListener('owl:happy', lumo.cheer);
      surface.addEventListener('webglcontextlost', lost);
      cleanUp = () => {
        visibility.disconnect();
        document.removeEventListener('visibilitychange', run);
        window.removeEventListener('pointermove', follow);
        window.removeEventListener('owl:happy', lumo.cheer);
        surface.removeEventListener('webglcontextlost', lost);
        lumo.dispose();
        stage.current = null;
      };
    }).catch(() => { if (!cancelled) setState('failed'); });
    return () => { cancelled = true; cleanUp(); };
  }, [near]);

  const drag = (event: PointerEvent) => {
    if (dragFrom.current === null) return;
    stage.current?.spin((event.clientX - dragFrom.current) * 0.011);
    dragFrom.current = event.clientX;
  };
  const release = () => { dragFrom.current = null; };

  return (
    <div
      ref={box}
      className={`lumo3d ${turnable ? 'is-turnable' : ''} ${className}`}
      data-state={state}
      role="img"
      aria-label={label}
      onClick={() => stage.current?.cheer()}
      {...(turnable && {
        onPointerDown: (event: PointerEvent<HTMLDivElement>) => { dragFrom.current = event.clientX; event.currentTarget.setPointerCapture(event.pointerId); },
        onPointerMove: drag, onPointerUp: release, onPointerCancel: release,
      })}
    >
      <canvas ref={canvas} aria-hidden="true" />
      {state !== 'ready' && <div className="lumo3d-fallback" aria-hidden="true"><HyperOwl pose="wings-up" size={fallbackSize} /></div>}
    </div>
  );
}
