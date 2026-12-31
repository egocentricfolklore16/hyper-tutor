import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildLumo, type LumoVersion } from './buildLumo';

const FRAME = { centre: 0.5, half: 1.95, halfWidth: 2.5 };

export type LumoStage = {
  setVersion: (version: LumoVersion) => void;
  cheer: () => void;
  look: (x: number, y: number) => void;
  /** Adds to the turntable angle, in radians. */
  spin: (radians: number) => void;
  setRunning: (running: boolean) => void;
  dispose: () => void;
};

/** Draws one Lumo into `canvas`. Throws if WebGL is unavailable. */
export function createStage(canvas: HTMLCanvasElement, { still, onFirstFrame }: { still: boolean; onFirstFrame: () => void }): LumoStage {
  const compact = window.matchMedia('(max-width: 760px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, compact ? 1.5 : 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !compact;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const generator = new THREE.PMREMGenerator(renderer);
  const environment = generator.fromScene(new RoomEnvironment(), 0.04);
  generator.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.5;
  const key = new THREE.DirectionalLight('#fff3d6', 2.6);
  key.position.set(-3, 5, 5.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = 0.05;
  key.shadow.radius = 5;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 14 });
  const rim = new THREE.DirectionalLight('#b6ff8a', 2.2);
  rim.position.set(4, 3, -4);
  scene.add(key, rim);

  const lumo = buildLumo(compact ? 0.6 : 1);
  const turntable = new THREE.Group();
  turntable.add(lumo.root);
  scene.add(turntable);

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 40);
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const half = Math.max(FRAME.half, FRAME.halfWidth / camera.aspect);
    camera.position.set(0, FRAME.centre, half / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    camera.updateProjectionMatrix();
    if (still) draw(0.4);
  };

  const gaze = { x: 0, y: 0 };
  let angle = 0;
  let turn = 0;
  let idleFor = 0;
  let frame = 0;
  let last = 0;
  let time = 0;
  let drawn = false;

  function draw(delta: number) {
    time += delta;
    idleFor += delta;
    // Once released, unwind to the nearest front-facing angle.
    if (idleFor > 1.2) {
      const front = Math.round(angle / (Math.PI * 2)) * Math.PI * 2;
      angle += (front - angle) * (1 - Math.exp(-delta * 2.5));
    }
    turn += (angle - turn) * (1 - Math.exp(-delta * 12));
    turntable.rotation.y = turn;
    lumo.update(time, delta, gaze);
    renderer.render(scene, camera);
    if (!drawn) { drawn = true; onFirstFrame(); }
  }
  const loop = (now: number) => {
    draw(Math.min((now - last) / 1000, 0.05));
    last = now;
    frame = requestAnimationFrame(loop);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  // A long first step settles the pose when nothing will animate it.
  const settle = () => { if (still) for (let step = 0; step < 12; step += 1) draw(0.12); };
  return {
    setVersion: (version) => { lumo.setVersion(version); settle(); },
    cheer: () => { if (!still) lumo.cheer(); },
    look: (x, y) => { gaze.x = x; gaze.y = y; },
    spin: (radians) => { angle += radians; idleFor = 0; if (still) draw(0.2); },
    setRunning: (running) => {
      cancelAnimationFrame(frame);
      if (still || !running) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    },
    dispose: () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      lumo.dispose();
      environment.dispose();
      key.shadow.map?.dispose();
      renderer.dispose();
    },
  };
}
