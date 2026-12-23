export function generateCharacterRigCode(
  topic: string,
  aspectRatio: string,
  fps: number,
  mode: string
): string {
  return `// REDZ ANIMATION KIT — CHARACTER ANIMATION ENGINE V2
// Topic: ${JSON.stringify(topic)}
// Format: ${aspectRatio} | FPS: ${fps}
// Procedural hierarchical character rig — Three.js 0.170.0

import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const DESCRIPTION = ${JSON.stringify(topic)}.toLowerCase();
const has = (...words) => words.some(w => DESCRIPTION.includes(w));
const COLORS = {
  merah:0xe34b4b, red:0xe34b4b, biru:0x397bd1, blue:0x397bd1,
  hijau:0x35a66b, green:0x35a66b, kuning:0xe5bd35, yellow:0xe5bd35,
  ungu:0x8956c9, purple:0x8956c9, hitam:0x202431, black:0x202431,
  putih:0xe8edf4, white:0xe8edf4, orange:0xe58a35, oranye:0xe58a35,
  pink:0xe58eb4, emas:0xd6ad42, gold:0xd6ad42, cokelat:0x916344,
  brown:0x916344, cyan:0x35c9d8
};
let characterColor = 0x9babc0;
for (const [name, color] of Object.entries(COLORS)) {
  if (DESCRIPTION.includes(name)) { characterColor = color; break; }
}
const animal = has("cat","kucing","fox","rubah","dog","anjing","wolf","serigala","rabbit","kelinci");
const hasTail = animal || has("tail","ekor","dragon","naga");
const hasWings = has("wing","sayap","dragon","naga","bird","burung","angel","malaikat");
const hasHorns = has("horn","tanduk","dragon","naga","demon","iblis","unicorn");
const robot = has("robot","android","mecha","cyborg","droid");

const CONFIG = {
  mode: ${JSON.stringify(mode)},
  fps: ${fps},
  aspectRatio: ${JSON.stringify(aspectRatio)}
};

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101827);
scene.fog = new THREE.Fog(0x101827, 12, 32);

const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 3.1, 10);
camera.lookAt(0, 1.5, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.style.margin = "0";
document.body.style.overflow = "hidden";
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xc8e5ff, 0x263044, 2.1));

const key = new THREE.DirectionalLight(0xffe5ca, 3.2);
key.position.set(-4, 8, 5);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
scene.add(key);

const rim = new THREE.PointLight(0x38cfff, 35, 16);
rim.position.set(3, 4, -3);
scene.add(rim);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(40, 40),
  new THREE.MeshStandardMaterial({ color: 0x253449, roughness: 0.9 })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

function material(color, roughness = 0.7, emissive = 0x000000) {
  return new THREE.MeshStandardMaterial({
    color, roughness, emissive
  });
}

function ellipsoid(parent, size, position, mat) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(1, 24, 18), mat
  );
  mesh.scale.set(...size);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function createRig(options) {
  const root = new THREE.Group();
  root.position.x = options.x;
  scene.add(root);

  const fur = material(options.fur);
  const hoodie = material(options.hoodie);
  const accent = material(0x35dfff, 0.35, 0x087b9d);
  const white = material(0xffffff, 0.25);
  const pupil = material(0x111827, 0.2);
  const shoe = material(0x111827);
  const joint = {};

  // Torso and hoodie
  const torso = new THREE.Group();
  torso.position.y = 1.15;
  root.add(torso);
  joint.torso = torso;

  ellipsoid(torso, [0.55, 0.68, 0.36], [0, 0, 0], hoodie);
  ellipsoid(torso, [0.16, 0.22, 0.025], [0, 0.08, 0.37], accent);

  // Head pivot
  const head = new THREE.Group();
  head.position.set(0, 0.82, 0.02);
  torso.add(head);
  joint.head = head;

  ellipsoid(head, [0.55, 0.52, 0.47], [0, 0, 0], fur);

  // Animal ears only when requested by the description
  if (animal) {
    const earL = ellipsoid(head, [0.18, 0.34, 0.15], [-0.35, 0.42, 0], fur);
    const earR = ellipsoid(head, [0.18, 0.34, 0.15], [0.35, 0.42, 0], fur);
    earL.rotation.z = 0.28;
    earR.rotation.z = -0.28;
  }
  if (hasHorns) {
    ellipsoid(head, [0.11, 0.28, 0.11], [-0.24, 0.48, 0], material(0xe4bd62));
    ellipsoid(head, [0.11, 0.28, 0.11], [0.24, 0.48, 0], material(0xe4bd62));
  }

  // Eyes
  const eyeL = ellipsoid(head, [0.115, 0.15, 0.055], [-0.2, 0.02, 0.405], white);
  const eyeR = ellipsoid(head, [0.115, 0.15, 0.055], [0.2, 0.02, 0.405], white);
  ellipsoid(head, [0.052, 0.075, 0.035], [-0.19, 0.01, 0.45], pupil);
  ellipsoid(head, [0.052, 0.075, 0.035], [0.21, 0.01, 0.45], pupil);

  // Optional forehead detail
  if (has("glowing","glow","bercahaya","star","bintang","mark","tanda","symbol","simbol")) {
    ellipsoid(head, [0.09, 0.09, 0.045], [0, 0.29, 0.43], accent);
  }

  // Nose and mouth
  ellipsoid(head, [0.055, 0.035, 0.04], [0, -0.13, 0.43], pupil);

  // Shoulder and arm pivots
  function makeArm(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.52, 0.42, 0);
    torso.add(pivot);
    ellipsoid(pivot, [0.16, 0.37, 0.17], [0, -0.28, 0], hoodie);
    ellipsoid(pivot, [0.14, 0.14, 0.14], [0, -0.58, 0], fur);
    return pivot;
  }

  joint.leftArm = makeArm(-1);
  joint.rightArm = makeArm(1);

  // Hip and leg pivots
  const hips = new THREE.Group();
  hips.position.y = -0.53;
  torso.add(hips);

  function makeLeg(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.23, 0, 0);
    hips.add(pivot);
    ellipsoid(pivot, [0.19, 0.38, 0.2], [0, -0.31, 0], hoodie);
    ellipsoid(pivot, [0.22, 0.12, 0.3], [0, -0.65, 0.08], shoe);
    return pivot;
  }

  joint.leftLeg = makeLeg(-1);
  joint.rightLeg = makeLeg(1);

  // Articulated tail chain
  const tailRoot = new THREE.Group();
  tailRoot.position.set(0, -0.12, -0.3);
  torso.add(tailRoot);
  joint.tail = tailRoot;

  let parent = tailRoot;
  const tailSegments = [];

  if (hasTail) for (let i = 0; i < 5; i++) {
    const segment = new THREE.Group();
    segment.position.set(0, 0.04, -0.18);
    parent.add(segment);

    ellipsoid(
      segment,
      [0.16 - i * 0.012, 0.17 - i * 0.012, 0.25],
      [0, 0, -0.15],
      i === 4 ? white : fur
    );

    tailSegments.push(segment);
    parent = segment;
  }

  return {
    root, torso, head, joint, tailSegments,
    eyes: [eyeL, eyeR],
    phase: options.phase || 0
  };
}

// A single original character generated from the user's description.
const character = createRig({
  x: 0,
  fur: characterColor,
  hoodie: robot ? 0x526477 : (has("black","hitam") ? 0x202431 : 0x27364c),
  phase: 0
});

// Optional wings for creatures or characters that describe them.
if (hasWings) {
  for (const side of [-1, 1]) {
    const wing = ellipsoid(character.torso, [0.34, 0.62, 0.1],
      [side * 0.52, 0.25, -0.24], material(characterColor));
    wing.rotation.z = side * -0.5;
  }
}

const clock = new THREE.Clock();

function animateRig(character, time, phase) {
  const j = character.joint;
  const t = time + phase;

  const walking = CONFIG.mode === "walk" || CONFIG.mode === "interact";
  const movement = walking ? Math.sin(t * 5) : Math.sin(t * 1.5) * 0.08;

  character.root.position.y = Math.abs(movement) * 0.045;
  character.torso.rotation.z = walking ? Math.sin(t * 5) * 0.035 : 0;
  character.head.rotation.y = Math.sin(t * 0.8) * 0.08;
  character.head.rotation.x = Math.sin(t * 1.1) * 0.035;

  j.leftLeg.rotation.x = walking ? movement * 0.65 : 0;
  j.rightLeg.rotation.x = walking ? -movement * 0.65 : 0;
  j.leftArm.rotation.x = walking ? -movement * 0.48 : Math.sin(t) * 0.08;
  j.rightArm.rotation.x = walking ? movement * 0.48 : -Math.sin(t) * 0.08;

  if (j.tail) {
    j.tail.rotation.x = Math.sin(t * 2.2) * 0.12;
    j.tail.rotation.y = Math.sin(t * 1.7) * 0.2;
  }

  character.tailSegments.forEach((segment, i) => {
    segment.rotation.x = Math.sin(t * 2.5 - i * 0.45) * 0.12;
    segment.rotation.y = Math.cos(t * 2 - i * 0.4) * 0.1;
  });

  // Natural periodic blink
  const blink = Math.pow(Math.max(0, Math.cos(t * 0.7)), 28);
  character.eyes.forEach(eye => {
    eye.scale.y = 0.15 * Math.max(0.08, 1 - blink * 0.92);
  });
}

function animate() {
  requestAnimationFrame(animate);
  const time = clock.getElapsedTime();

  animateRig(character, time, character.phase);

  camera.position.x = Math.sin(time * 0.16) * 0.22;
  camera.lookAt(0, 1.45, 0);

  renderer.render(scene, camera);
}

animate();

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
});
`;
}
