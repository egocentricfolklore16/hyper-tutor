import * as THREE from 'three';

export type LumoVersion = 'classic' | 'tutor' | 'graduate' | 'focus';

const COLOR = {
  deep: '#0a2d14', green: '#14562a', leaf: '#247a38', lime: '#a3f03a',
  belly: '#a3b96c', bellyShade: '#7f9a4c', spot: '#17552a', face: '#d3e58c', faceRim: '#8fb648',
  beak: '#1b2320', tongue: '#d8697a', foot: '#e0812f', claw: '#1c1a18',
};

/** Deterministic noise, so every Lumo grows the same feathers. */
function randomizer(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/**
 * One feather: root at the origin, tip at -Y, face towards +Z.
 * `stops` are the root and tip colours, multiplied with any instance colour.
 */
function featherGeometry({ bend = 0.12, rows = 4, root = '#8f8f8f', tip = '#ffffff', tipStart = 0, point = 0.35 } = {}) {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const from = new THREE.Color(root);
  const to = new THREE.Color(tip);
  for (let row = 0; row <= rows; row += 1) {
    const t = row / rows;
    // Widest about two thirds down, rounded at the tip.
    const width = 0.5 * Math.pow(Math.sin(Math.PI * Math.pow(t * 0.94 + 0.05, 1.5 - point)), 0.6);
    const lift = bend * t * t;
    const shade = from.clone().lerp(to, THREE.MathUtils.smoothstep(t, tipStart, 1));
    for (const side of [-1, 0, 1]) {
      positions.push(side * width, -t, lift + (side === 0 ? 0.09 * Math.sin(Math.PI * t) : 0));
      colors.push(shade.r, shade.g, shade.b);
    }
    if (row < rows) {
      const a = row * 3;
      indices.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

type Plume = { flow: THREE.Vector3; color: THREE.Color; length: number; width: number; tilt: number } | null;

/** Covers an ellipsoid in feathers. `style` decides each one from its position. */
function plumage(count: number, radii: THREE.Vector3, geometry: THREE.BufferGeometry, material: THREE.Material, style: (p: THREE.Vector3, random: () => number) => Plume, seed: number) {
  const random = randomizer(seed);
  const matrices: THREE.Matrix4[] = [];
  const colors: THREE.Color[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let index = 0; index < count; index += 1) {
    const y = 1 - (2 * (index + 0.5)) / count;
    const ring = Math.sqrt(1 - y * y);
    const angle = golden * index;
    const unit = new THREE.Vector3(Math.cos(angle) * ring, y, Math.sin(angle) * ring);
    const position = unit.clone().multiply(radii);
    const plume = style(position, random);
    if (!plume) continue;
    const normal = unit.clone().divide(radii).normalize();
    const flow = plume.flow.clone().addScaledVector(normal, -plume.flow.dot(normal));
    if (flow.lengthSq() < 1e-4) continue;
    const up = flow.normalize().negate();
    const basis = new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(up, normal), up, normal);
    basis.multiply(new THREE.Matrix4().makeRotationX(-plume.tilt)).multiply(new THREE.Matrix4().makeRotationZ((random() - 0.5) * 0.35));
    basis.scale(new THREE.Vector3(plume.width, plume.length, plume.length));
    basis.setPosition(position);
    matrices.push(basis);
    colors.push(plume.color);
  }
  const mesh = new THREE.InstancedMesh(geometry, material, matrices.length);
  matrices.forEach((matrix, index) => { mesh.setMatrixAt(index, matrix); mesh.setColorAt(index, colors[index]); });
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function irisTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d')!;
  const c = size / 2;
  context.fillStyle = '#12351c';
  context.fillRect(0, 0, size, size);
  // The texture spans the full eyeball, so the iris covers about four fifths of it.
  const gradient = context.createRadialGradient(c, c, 34, c, c, 100);
  gradient.addColorStop(0, '#4f9a24');
  gradient.addColorStop(0.35, '#9bdb3c');
  gradient.addColorStop(0.75, '#cdf36c');
  gradient.addColorStop(1, '#79bb3a');
  context.fillStyle = gradient;
  context.beginPath(); context.arc(c, c, 100, 0, Math.PI * 2); context.fill();
  context.strokeStyle = 'rgba(40, 100, 25, .22)';
  context.lineWidth = 1.5;
  for (let ray = 0; ray < 90; ray += 1) {
    const angle = (ray / 90) * Math.PI * 2;
    context.beginPath();
    context.moveTo(c + Math.cos(angle) * 48, c + Math.sin(angle) * 48);
    context.lineTo(c + Math.cos(angle) * (74 + (ray % 5) * 5), c + Math.sin(angle) * (74 + (ray % 5) * 5));
    context.stroke();
  }
  context.fillStyle = '#060a07';
  context.beginPath(); context.arc(c, c, 52, 0, Math.PI * 2); context.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Sphere whose texture is projected straight on from the front. */
function eyeballGeometry(radius: number) {
  const geometry = new THREE.SphereGeometry(radius, 40, 28);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let index = 0; index < position.count; index += 1) {
    const front = position.getZ(index) > 0;
    uv.setXY(index, front ? position.getX(index) / radius / 2 + 0.5 : 0, front ? position.getY(index) / radius / 2 + 0.5 : 0);
  }
  return geometry;
}

const BODY = new THREE.Vector3(1.08, 1.05, 0.96);
const HEAD = new THREE.Vector3(1.02, 0.82, 0.84);
const EYE = { x: 0.37, y: 0.03, radius: 0.33 };
const BELLY = { width: 0.86, height: 0.94, y: -0.1 };

/** Smooth, softly mottled belly with neat oval spots, projected from the front. */
function bellyTexture() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d')!;
  const random = randomizer(31);
  const gradient = context.createLinearGradient(0, 0, 0, size);
  gradient.addColorStop(0, COLOR.belly);
  gradient.addColorStop(1, COLOR.bellyShade);
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  for (let hair = 0; hair < 5200; hair += 1) {
    const x = random() * size;
    const y = random() * size;
    context.strokeStyle = random() > 0.5 ? 'rgba(225, 240, 165, .16)' : 'rgba(70, 105, 35, .13)';
    context.lineWidth = 1 + random() * 2;
    context.beginPath(); context.moveTo(x, y); context.lineTo(x + (random() - 0.5) * 8, y + 16 + random() * 18); context.stroke();
  }
  context.fillStyle = COLOR.spot;
  for (let row = 0; row < 6; row += 1) {
    for (let column = -3; column <= 3; column += 1) {
      const x = (column + (row % 2) * 0.5) * 0.27;
      const y = 0.52 - row * 0.235;
      if ((x / 0.78) ** 2 + ((y - BELLY.y) / 0.85) ** 2 > 1) continue;
      context.beginPath();
      context.ellipse((x / BODY.x / 2 + 0.5) * size, (0.5 - y / BODY.y / 2) * size, 25, 41, (random() - 0.5) * 0.25, 0, Math.PI * 2);
      context.fill();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function buildWing(small: THREE.BufferGeometry, material: THREE.Material, density: number) {
  const wing = new THREE.Group();
  const primary = featherGeometry({ bend: 0.1, rows: 10, root: COLOR.deep, tip: COLOR.lime, tipStart: 0.55, point: 0.5 });
  const covert = featherGeometry({ bend: 0.12, rows: 7, root: COLOR.deep, tip: COLOR.leaf, tipStart: 0.35, point: 0.45 });
  const fan = (geometry: THREE.BufferGeometry, count: number, length: [number, number], width: number, z: number) => {
    for (let index = 0; index < count; index += 1) {
      const t = index / (count - 1);
      const feather = new THREE.Mesh(geometry, material);
      feather.position.set(-0.05 * (1 - t), -0.12 - 0.62 * t, z + 0.012 * index);
      feather.rotation.z = -THREE.MathUtils.lerp(1.45, -0.12, t);
      const size = THREE.MathUtils.lerp(length[0], length[1], Math.sin(t * Math.PI * 0.62));
      feather.scale.set(width, size, size);
      feather.castShadow = true;
      feather.receiveShadow = true;
      wing.add(feather);
    }
  };
  fan(primary, 9, [0.5, 0.92], 0.34, -0.05);
  fan(covert, 8, [0.34, 0.6], 0.3, 0.06);
  fan(covert, 8, [0.34, 0.6], 0.3, -0.2);
  const armRadii = new THREE.Vector3(0.21, 0.47, 0.15);
  const arm = plumage(Math.round(420 * density), armRadii, small, material, (p, random) => ({
    flow: new THREE.Vector3(-0.35, -1, 0), color: new THREE.Color(COLOR.green).lerp(new THREE.Color(COLOR.deep), random() * 0.6),
    length: 0.2, width: 0.12, tilt: 0.12,
  }), 77);
  const core = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: COLOR.deep, roughness: 1 }));
  core.scale.copy(armRadii).multiplyScalar(0.97);
  const upper = new THREE.Group();
  upper.position.y = -0.34;
  upper.add(core, arm);
  wing.add(upper);
  return wing;
}

function buildFoot() {
  const foot = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: COLOR.foot, roughness: 0.62 });
  const nail = new THREE.MeshStandardMaterial({ color: COLOR.claw, roughness: 0.3 });
  for (const angle of [-0.55, 0, 0.55]) {
    const toe = new THREE.Group();
    const flesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.24, 6, 14), skin);
    flesh.rotation.x = Math.PI / 2;
    flesh.position.z = 0.17;
    const claw = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.15, 12), nail);
    claw.rotation.x = Math.PI / 2 + 0.45;
    claw.position.set(0, -0.015, 0.41);
    flesh.castShadow = claw.castShadow = true;
    toe.add(flesh, claw);
    toe.rotation.y = angle;
    foot.add(toe);
  }
  const ankle = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.12, 6, 14), skin);
  ankle.position.y = 0.1;
  foot.add(ankle);
  return foot;
}

function buildCap() {
  const cap = new THREE.Group();
  const cloth = new THREE.MeshStandardMaterial({ color: '#14231d', roughness: 0.8 });
  const gold = new THREE.MeshStandardMaterial({ color: '#f5b82e', roughness: 0.45, metalness: 0.2 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 0.26, 40), cloth);
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.05, 1.32), cloth);
  board.position.y = 0.15;
  board.rotation.y = Math.PI / 4;
  const button = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), gold);
  button.position.y = 0.19;
  const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.2, 0), new THREE.Vector3(0.45, 0.2, 0.3), new THREE.Vector3(0.68, 0.14, 0.42), new THREE.Vector3(0.7, -0.22, 0.44),
  ]), 24, 0.014, 8), gold);
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 16), gold);
  tassel.position.set(0.7, -0.32, 0.44);
  cap.add(base, board, button, cord, tassel);
  cap.position.set(0, 0.84, -0.02);
  cap.rotation.set(-0.06, 0, -0.08);
  cap.traverse((child) => { child.castShadow = true; });
  return cap;
}

function buildHeadphones() {
  const set = new THREE.Group();
  const shell = new THREE.MeshPhysicalMaterial({ color: '#f8fafc', roughness: 0.3, clearcoat: 0.6 });
  const pad = new THREE.MeshStandardMaterial({ color: '#047857', roughness: 0.7 });
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.06, 16, 60, Math.PI), shell);
  band.scale.y = 0.92;
  set.add(band);
  for (const side of [-1, 1]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.31, 0.16, 36), shell);
    const cushion = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.085, 14, 36), pad);
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 32), pad);
    cup.rotation.z = Math.PI / 2;
    cup.position.x = side * 1.12;
    cushion.rotation.y = Math.PI / 2;
    cushion.position.x = side * 1.02;
    badge.rotation.z = Math.PI / 2;
    badge.position.x = side * 1.21;
    set.add(cup, cushion, badge);
  }
  set.traverse((child) => { child.castShadow = true; });
  return set;
}

function buildBook() {
  const book = new THREE.Group();
  const cover = new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.6 });
  const paper = new THREE.MeshStandardMaterial({ color: '#fffbea', roughness: 0.9 });
  for (const side of [-1, 1]) {
    const half = new THREE.Group();
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.7, 0.035), cover);
    board.position.x = side * 0.26;
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.63, 0.06), paper);
    pages.position.set(side * 0.245, 0, -0.045);
    half.add(board, pages);
    half.rotation.y = side * 0.32;
    book.add(half);
  }
  book.traverse((child) => { child.castShadow = true; child.receiveShadow = true; });
  return book;
}

export type LumoRig = {
  root: THREE.Group;
  setVersion: (version: LumoVersion) => void;
  cheer: () => void;
  /** Look direction in the range -1 to 1 on both axes. */
  update: (time: number, delta: number, look: { x: number; y: number }) => void;
  dispose: () => void;
};

type WingPose = { x: number; y: number; z: number };
const REST: WingPose = { x: 0.05, y: -1.15, z: 0.22 };
const RAISED: WingPose = { x: 0, y: -0.1, z: 2.1 };
const POINTING: WingPose = { x: -0.15, y: -0.25, z: 1.75 };
const HOLDING: WingPose = { x: -1.0, y: -0.75, z: 0.1 };

/** `density` scales the feather count, for phones. */
export function buildLumo(density = 1): LumoRig {
  const root = new THREE.Group();
  const bird = new THREE.Group();
  root.add(bird);
  const plume = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, side: THREE.DoubleSide });
  const small = featherGeometry();
  const under = new THREE.MeshStandardMaterial({ color: COLOR.deep, roughness: 1 });
  const tint = (a: string, b: string, amount: number) => new THREE.Color(a).lerp(new THREE.Color(b), amount);

  // Body
  const body = new THREE.Group();
  const bellyMap = bellyTexture();
  const torso = new THREE.Mesh(eyeballGeometry(1), new THREE.MeshStandardMaterial({ map: bellyMap, roughness: 0.85 }));
  torso.receiveShadow = true;
  torso.scale.copy(BODY).multiplyScalar(0.975);
  const down = new THREE.Vector3(0, -1, 0);
  body.add(torso, plumage(Math.round(5200 * density), BODY, small, plume, (p, random) => {
    if (p.y > 0.86) return null;
    const reach = (p.x / BELLY.width) ** 2 + ((p.y - BELLY.y) / BELLY.height) ** 2;
    if (p.z > 0 && reach < 0.93) return null;
    const edge = p.z > 0 && reach < 1.12;
    const color = tint(COLOR.green, random() > 0.8 ? COLOR.leaf : COLOR.deep, random() * 0.7);
    return { flow: down, color, length: edge ? 0.15 : 0.23, width: edge ? 0.09 : 0.13, tilt: 0.14 };
  }, 11));
  bird.add(body);

  // Head
  const head = new THREE.Group();
  head.position.set(0, 1.0, 0.08);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), under);
  skull.scale.copy(HEAD).multiplyScalar(0.97);
  head.add(skull, plumage(Math.round(5200 * density), HEAD, small, plume, (p, random) => {
    const side = Math.sign(p.x) || 1;
    const dx = p.x - side * EYE.x;
    const dy = p.y - EYE.y;
    const distance = Math.hypot(dx, dy * 0.93);
    if (p.z > 0 && distance < EYE.radius * 0.8) return null;
    // The dark brow dips to a point between the eyes.
    const brow = p.y > 0.2 && Math.abs(p.x) < (p.y - 0.2) * 0.75;
    if (p.z > 0 && distance < 0.56 && !brow) {
      const rim = THREE.MathUtils.smoothstep(distance, 0.4, 0.56);
      return { flow: new THREE.Vector3(dx, dy, 0), color: tint(COLOR.face, COLOR.faceRim, rim * 0.75 + random() * 0.2), length: 0.2, width: 0.075, tilt: 0.1 };
    }
    return {
      flow: new THREE.Vector3(p.x * 0.5, -0.55 - Math.max(0, -p.y), p.z > 0 ? 0.1 : -0.75),
      color: tint(COLOR.green, random() > 0.72 ? COLOR.leaf : COLOR.deep, random() * 0.75),
      length: 0.24, width: 0.095, tilt: 0.2,
    };
  }, 23));

  // Ear tufts
  const tuft = featherGeometry({ bend: 0.55, rows: 12, root: COLOR.green, tip: COLOR.deep, point: 0.7 });
  const tufts = [-1, 1].map((side) => {
    const group = new THREE.Group();
    group.position.set(side * 0.55, 0.55, 0.08);
    head.add(group);
    return group;
  });
  for (const side of [-1, 1]) {
    [[0.66, 0.78, 0.18], [0.92, 0.7, 0.17], [1.18, 0.56, 0.15], [0.42, 0.5, 0.13]].forEach(([angle, length, width], index) => {
      const feather = new THREE.Mesh(tuft, plume);
      feather.position.set(side * (index * 0.055 - 0.05), 0.05 - index * 0.05, 0.04 - index * 0.05);
      // Point up and out, with the bend curling backwards.
      feather.rotation.set(0.1, 0, Math.PI - side * angle, 'ZYX');
      feather.scale.set(width, length, length * 0.55);
      feather.castShadow = true;
      tufts[side === 1 ? 1 : 0].add(feather);
    });
  }

  // Eyes
  const irisMap = irisTexture();
  const eyeMaterial = new THREE.MeshPhysicalMaterial({ map: irisMap, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.7 });
  const lidMaterial = new THREE.MeshStandardMaterial({ color: '#2a6b38', roughness: 0.85, side: THREE.DoubleSide });
  const rimMaterial = new THREE.MeshStandardMaterial({ color: '#143a1f', roughness: 0.7 });
  const glint = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  const eyeballs: THREE.Mesh[] = [];
  const lids: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const socket = new THREE.Group();
    socket.position.set(side * EYE.x, EYE.y, 0.585);
    socket.rotation.y = side * 0.1;
    const ball = new THREE.Mesh(eyeballGeometry(EYE.radius), eyeMaterial);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(EYE.radius * 0.93, 0.042, 14, 48), rimMaterial);
    rim.position.z = 0.09;
    const lid = new THREE.Mesh(new THREE.SphereGeometry(EYE.radius * 1.045, 36, 16, 0, Math.PI * 2, 0, Math.PI / 2), lidMaterial);
    const big = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 12), glint);
    big.position.set(0.085, 0.115, EYE.radius * 0.93);
    big.scale.z = 0.3;
    const little = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), glint);
    little.position.set(-0.07, -0.09, EYE.radius * 0.965);
    little.scale.z = 0.3;
    socket.add(ball, rim, lid, big, little);
    head.add(socket);
    eyeballs.push(ball);
    lids.push(lid);
  }

  // Beak
  const horn = new THREE.MeshPhysicalMaterial({ color: COLOR.beak, roughness: 0.35, clearcoat: 0.4 });
  const beak = new THREE.Group();
  const upper = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.38, 28), horn);
  upper.rotation.x = Math.PI - 0.32;
  upper.scale.z = 1.15;
  const lower = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 20), horn);
  lower.rotation.x = Math.PI - 0.1;
  lower.position.set(0, -0.23, -0.07);
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.055, 18, 14), new THREE.MeshStandardMaterial({ color: COLOR.tongue, roughness: 0.5 }));
  tongue.position.set(0, -0.17, -0.03);
  beak.add(upper, lower, tongue);
  beak.position.set(0, -0.17, 0.87);
  head.add(beak);
  bird.add(head);

  // Wings: built for the right side, mirrored for the left.
  const wings = [1, -1].map((side) => {
    const mount = new THREE.Group();
    mount.scale.x = side;
    mount.position.set(side * 0.9, 0.42, 0.02);
    const wing = buildWing(small, plume, density);
    mount.add(wing);
    bird.add(mount);
    return wing;
  });

  // Tail and feet
  const tailFeather = featherGeometry({ bend: 0.08, rows: 8, root: COLOR.deep, tip: COLOR.leaf, tipStart: 0.4 });
  for (let index = -2; index <= 2; index += 1) {
    const feather = new THREE.Mesh(tailFeather, plume);
    feather.position.set(index * 0.12, -0.62, -0.66);
    feather.rotation.set(0.75, 0, index * 0.2);
    feather.scale.set(0.28, 0.85, 0.85);
    feather.castShadow = true;
    bird.add(feather);
  }
  const feet = [-1, 1].map((side) => {
    const foot = buildFoot();
    foot.position.set(side * 0.42, -1.1, 0.2);
    foot.rotation.y = side * 0.2;
    root.add(foot);
    return foot;
  });

  // Outfits
  const cap = buildCap();
  const headphones = buildHeadphones();
  const book = buildBook();
  book.position.set(-0.52, -0.05, 1.2);
  book.rotation.set(-0.35, 0.18, 0.06);
  book.scale.setScalar(0.92);
  head.add(cap, headphones);
  bird.add(book);

  let version: LumoVersion = 'classic';
  let cheerUntil = -1;
  let hopStart = -10;
  let clock = 0;
  let nextBlink = 1.8;
  const gaze = { x: 0, y: 0 };
  const current = [{ ...REST }, { ...REST }];

  const setVersion = (next: LumoVersion) => {
    version = next;
    cap.visible = next === 'graduate';
    headphones.visible = next === 'focus';
    book.visible = next === 'tutor';
    // Fold the tufts out of the way of the cap and the headband.
    const fold = next === 'graduate' ? 0.55 : next === 'focus' ? 0.35 : 0;
    tufts.forEach((group, index) => { group.rotation.z = index === 1 ? -fold : fold; });
  };
  setVersion(version);

  const cheer = () => { cheerUntil = clock + 1.5; hopStart = clock; };

  const update = (time: number, delta: number, look: { x: number; y: number }) => {
    clock = time;
    const ease = 1 - Math.exp(-delta * 7);
    const cheering = time < cheerUntil;
    const target: [WingPose, WingPose] = cheering || version === 'graduate' ? [RAISED, RAISED]
      : version === 'tutor' ? [POINTING, HOLDING]
        : version === 'focus' ? [REST, REST] : [RAISED, RAISED];
    const flutter = cheering ? Math.sin(time * 17) * 0.32 : Math.sin(time * 1.7) * 0.07;
    wings.forEach((wing, index) => {
      const pose = current[index];
      (['x', 'y', 'z'] as const).forEach((axis) => { pose[axis] += (target[index][axis] - pose[axis]) * ease; });
      wing.rotation.set(pose.x, pose.y, pose.z + (pose.z > 1 ? flutter : flutter * 0.25));
    });

    gaze.x += (look.x - gaze.x) * ease;
    gaze.y += (look.y - gaze.y) * ease;
    const nod = version === 'focus' ? Math.sin(time * 3.4) * 0.045 : 0;
    head.rotation.set(-gaze.y * 0.2 + nod, gaze.x * 0.42, -gaze.x * 0.07 + Math.sin(time * 0.8) * 0.025);
    eyeballs.forEach((ball) => ball.rotation.set(-gaze.y * 0.28, gaze.x * 0.34, 0));

    if (time > nextBlink + 0.2) nextBlink = time + 2.2 + ((time * 7.13) % 3);
    const blink = time > nextBlink ? Math.sin(((time - nextBlink) / 0.2) * Math.PI) : 0;
    const resting = version === 'focus' && !cheering ? -0.3 : -1.25;
    lids.forEach((lid) => { lid.rotation.x = THREE.MathUtils.lerp(resting, 1.5, Math.max(0, blink)); });

    const breath = Math.sin(time * 2) * 0.012;
    body.scale.set(1 + breath, 1 - breath * 0.6, 1 + breath);
    const hop = time - hopStart;
    const air = hop >= 0 && hop < 0.62 ? Math.sin((hop / 0.62) * Math.PI) : 0;
    root.position.y = air * 0.42;
    bird.scale.y = 1 + air * 0.035;
    feet.forEach((foot) => { foot.rotation.x = air * 0.6; });
  };

  const dispose = () => {
    root.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.geometry.dispose();
      (Array.isArray(child.material) ? child.material : [child.material]).forEach((material: THREE.Material) => material.dispose());
      if (child instanceof THREE.InstancedMesh) child.dispose();
    });
    irisMap.dispose();
    bellyMap.dispose();
  };

  return { root, setVersion, cheer, update, dispose };
}
