/* =========================================================
   Aiman Afia · Sky World Portfolio
   A floating-island world made with Three.js.
   Each island is one section of the portfolio.
   ========================================================= */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

/* ---------- 1. ISLAND SETTINGS (edit names / positions here) ---------- */
const ISLANDS = {
  about:    { label: "🏙️ Studio Tower · About", pos: [0, 0, 0],      size: 7.5 },
  robotics: { label: "🤖 Robotics Lab",         pos: [-22, 3, -8],   size: 5.5 },
  trophies: { label: "🏆 Hall of Trophies",     pos: [25, 4, -5],   size: 5 },
  gallery:  { label: "🎨 Floating Gallery",     pos: [-17, -2, 16],  size: 6 },
  stage:    { label: "🎤 The Stage",            pos: [19, -1, 15],   size: 5.5 },
  contact:  { label: "📡 Signal Tower",         pos: [17, 10, -28],    size: 4.5 },
};

const GUIDE_LINES = {
  home: "Hi, I'm Aiman! Tap any floating island to explore my world.",
  about: "This tower is me: engineer by day, artist by night.",
  robotics: "Welcome to my lab! The drone is a little shy, it keeps flying around.",
  trophies: "My trophy shelf! The 3MT award is my favourite one.",
  gallery: "These are my 2D backgrounds. Tap a painting to see it big!",
  stage: "Mic check... 1, 2! I love hosting shows.",
  contact: "Send a signal and I'll reply. Promise!",
};
const FUN_LINES = [
  "Did you know? I drew every background in my gallery myself.",
  "Drag to spin the world. Scroll or pinch to zoom!",
  "Robots + art = my favourite combination.",
  "Fun fact: I hosted CASCADE 1.0!",
  "Psst... try turning the music on ♪",
];

/* ---------- 2. BASIC SETUP ---------- */
const canvas = document.getElementById("world");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xcfe3ff, 60, 170);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 600);
const HOME = { pos: new THREE.Vector3(0, 20, 58), target: new THREE.Vector3(0, 2, -2) };
camera.position.set(0, 70, 120);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 10;
controls.maxDistance = 95;
controls.maxPolarAngle = Math.PI * 0.6;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.25;
controls.target.copy(HOME.target);

/* ---------- 3. SKY, LIGHT, PLANET ---------- */
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: {
    top: { value: new THREE.Color(0x3a78d4) },
    mid: { value: new THREE.Color(0xa9d8ff) },
    bottom: { value: new THREE.Color(0xf0c8ec) },
  },
  vertexShader: `varying vec3 vPos; void main(){ vPos = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; varying vec3 vPos;
    void main(){ float h = vPos.y;
      vec3 c = h > 0.0 ? mix(mid, top, smoothstep(0.0, 0.6, h)) : mix(mid, bottom, smoothstep(0.0, 0.35, -h));
      gl_FragColor = vec4(c, 1.0); }`,
});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), skyMat));

// Big pale planet in the sky (like in the reference art)
const planet = new THREE.Mesh(
  new THREE.SphereGeometry(45, 48, 32),
  new THREE.MeshBasicMaterial({ color: 0xdde8ff, transparent: true, opacity: 0.55, fog: false })
);
planet.position.set(-150, 110, -260);
scene.add(planet);
const ring = new THREE.Mesh(
  new THREE.TorusGeometry(72, 1.6, 8, 90),
  new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, fog: false })
);
ring.position.copy(planet.position);
ring.rotation.set(1.2, 0.3, 0.4);
scene.add(ring);

scene.add(new THREE.HemisphereLight(0xdff0ff, 0xb59ad8, 1.1));
const sun = new THREE.DirectionalLight(0xfff1d6, 2.2);
sun.position.set(30, 50, 25);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 140 });
scene.add(sun);

/* ---------- 4. HELPERS ---------- */
const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85, ...extra });

function softCircleTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.45, "rgba(255,255,255,0.85)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
const puffTex = softCircleTexture();

function windowTexture(cols, rows, wall, glass, lit = 0.12) {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = wall; g.fillRect(0, 0, 256, 512);
  const cw = 256 / cols, rh = 512 / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    g.fillStyle = Math.random() < lit ? "#ffe39a" : glass;
    g.fillRect(i * cw + 4, j * rh + 4, cw - 8, rh - 8);
    g.fillStyle = "rgba(255,255,255,0.25)";
    g.fillRect(i * cw + 6, j * rh + 6, (cw - 12) * 0.35, rh - 12);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------- 5. CLOUD SEA ---------- */
const clouds = new THREE.Group();
scene.add(clouds);
function addPuff(x, y, z, s, opacity = 0.95, tint = 0xffffff) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: tint, transparent: true, opacity, depthWrite: false }));
  sp.position.set(x, y, z);
  sp.scale.set(s, s * 0.6, 1);
  sp.userData.speed = 0.3 + Math.random() * 0.6;
  clouds.add(sp);
  return sp;
}
for (let i = 0; i < 260; i++) {
  const r = 10 + Math.random() * 130, a = Math.random() * Math.PI * 2;
  const tint = Math.random() < 0.25 ? 0xf6dcf2 : 0xffffff;
  addPuff(Math.cos(a) * r, -16 - Math.random() * 6, Math.sin(a) * r, 14 + Math.random() * 22, 0.9, tint);
}
// a few clouds floating between the islands
for (let i = 0; i < 28; i++) {
  const r = 15 + Math.random() * 45, a = Math.random() * Math.PI * 2;
  addPuff(Math.cos(a) * r, -4 + Math.random() * 16, Math.sin(a) * r, 5 + Math.random() * 7, 0.75);
}

/* ---------- 6. ISLAND BUILDER ---------- */
const islandGroups = {};   // key -> THREE.Group
const clickable = [];      // meshes the mouse can hit
const animated = [];       // functions called every frame

function makeIsland(key, { pos, size }) {
  const group = new THREE.Group();
  group.position.set(...pos);
  group.userData = { key, baseY: pos[1], phase: Math.random() * 6 };

  // grass top
  const top = new THREE.Mesh(new THREE.CylinderGeometry(size, size * 0.92, 1.3, 10), mat(0x8fd16a));
  top.receiveShadow = true;
  group.add(top);
  // soil rim
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(size * 0.93, size * 0.85, 1.2, 10), mat(0xb98a60));
  rim.position.y = -1.1;
  group.add(rim);
  // rocky bottom (cone pointing down, jittered so it looks hand-made)
  const rockGeo = new THREE.ConeGeometry(size * 0.86, size * 1.9, 10, 4);
  const p = rockGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) < size * 0.9) {
      p.setX(i, p.getX(i) * (0.85 + Math.random() * 0.3));
      p.setZ(i, p.getZ(i) * (0.85 + Math.random() * 0.3));
    }
  }
  rockGeo.computeVertexNormals();
  const rock = new THREE.Mesh(rockGeo, mat(0x8e7fa8));
  rock.rotation.x = Math.PI;
  rock.position.y = -1.7 - size * 0.95;
  group.add(rock);

  // small trees
  const treeCount = Math.round(size * 0.8);
  for (let i = 0; i < treeCount; i++) {
    const a = Math.random() * Math.PI * 2, r = size * (0.7 + Math.random() * 0.22);
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.7, 5), mat(0x7a5434));
    trunk.position.y = 0.35;
    const leafColor = [0x5fae5a, 0x7cc46a, 0xf2a7d8][Math.floor(Math.random() * 3)];
    const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55 + Math.random() * 0.3, 0), mat(leafColor));
    leaves.position.y = 1.05;
    leaves.castShadow = true;
    tree.add(trunk, leaves);
    tree.position.set(Math.cos(a) * r, 0.65, Math.sin(a) * r);
    group.add(tree);
  }

  // tiny floating rocks underneath
  for (let i = 0; i < 3; i++) {
    const s = 0.4 + Math.random() * 0.6;
    const pebble = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), mat(0x9d8fbc));
    pebble.position.set((Math.random() - 0.5) * size * 1.6, -size * 1.6 - Math.random() * 3, (Math.random() - 0.5) * size * 1.6);
    pebble.userData.spin = Math.random() * 0.02;
    animated.push(() => (pebble.rotation.y += pebble.userData.spin));
    group.add(pebble);
  }

  scene.add(group);
  islandGroups[key] = group;
  return group;
}

/* ---------- 7. WHAT STANDS ON EACH ISLAND ---------- */

// ABOUT: tall glass tower, inspired by Aiman's city painting
function buildAbout(g) {
  const tower = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 15, 3.4),
    new THREE.MeshStandardMaterial({ map: windowTexture(6, 22, "#203a63", "#6fa6e6"), roughness: 0.25, metalness: 0.4 })
  );
  tower.position.y = 8.1;
  tower.castShadow = true;
  g.add(tower);
  const crown = new THREE.Mesh(new THREE.ConeGeometry(2.5, 2.6, 4), mat(0xf4d8a6, { flatShading: true }));
  crown.position.y = 16.9; crown.rotation.y = Math.PI / 4;
  g.add(crown);
  // beacon on top
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
  beacon.position.y = 18.4;
  g.add(beacon);
  animated.push((t) => beacon.scale.setScalar(1 + Math.sin(t * 3) * 0.3));

  // smaller pastel buildings around it
  const colors = [["#e4a8e6", "#5b5d9e"], ["#f4d8a6", "#2f4e86"], ["#8fb4ee", "#20345a"], ["#c9b6f2", "#3c3f7a"]];
  const spots = [[-3.6, 2.4], [3.4, 2.2], [-2.6, -3.4], [3.2, -2.8], [0.2, 4.4]];
  spots.forEach(([x, z], i) => {
    const h = 3 + Math.random() * 4;
    const [wall, glass] = colors[i % colors.length];
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.8, h, 1.8),
      new THREE.MeshStandardMaterial({ map: windowTexture(3, Math.round(h * 2), wall, glass, 0.2), roughness: 0.7 }));
    b.position.set(x, h / 2 + 0.65, z);
    b.castShadow = true;
    g.add(b);
  });
}

// ROBOTICS: a rover that drives in circles + a quadcopter that hovers
function buildRobotics(g) {
  const rover = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 1.5), mat(0xf4b81c));
  body.position.y = 0.9; body.castShadow = true;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.8), mat(0x2f4e86));
  head.position.set(0.5, 1.6, 0);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), new THREE.MeshBasicMaterial({ color: 0x66e0ff }));
  eye.position.set(0.92, 1.62, 0);
  rover.add(body, head, eye);
  [[-0.75, 0.8], [0.75, 0.8], [-0.75, -0.8], [0.75, -0.8]].forEach(([x, z]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.35, 12), mat(0x222831));
    w.rotation.x = Math.PI / 2; w.position.set(x, 0.45, z);
    rover.add(w);
  });
  rover.position.y = 0.65;
  g.add(rover);
  animated.push((t) => {
    const a = t * 0.5;
    rover.position.x = Math.cos(a) * 2.6;
    rover.position.z = Math.sin(a) * 2.6;
    rover.rotation.y = -a - Math.PI / 2 + Math.PI; // face the driving direction
  });

  // quadcopter
  const drone = new THREE.Group();
  const core = new THREE.Mesh(new THREE.BoxGeometry(1, 0.3, 1), mat(0x203a63));
  drone.add(core);
  const props = [];
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([x, z]) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.12), mat(0x9aa8bf));
    arm.position.set(x * 0.5, 0, z * 0.5);
    arm.rotation.y = Math.atan2(z, x) * -1;
    const prop = new THREE.Mesh(new THREE.BoxGeometry(1, 0.04, 0.12), mat(0xf2a7d8));
    prop.position.set(x, 0.18, z);
    props.push(prop);
    drone.add(arm, prop);
  });
  drone.position.set(-1, 5, 0);
  g.add(drone);
  animated.push((t) => {
    props.forEach((p) => (p.rotation.y += 0.9));
    drone.position.y = 5 + Math.sin(t * 1.6) * 0.6;
    drone.position.x = Math.sin(t * 0.6) * 2;
    drone.rotation.z = Math.sin(t * 0.6) * 0.15;
  });

  // workbench + antenna
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1, 1.2), mat(0xb98a60));
  bench.position.set(-2.8, 1.15, -2.2); bench.castShadow = true;
  g.add(bench);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4, 6), mat(0x9aa8bf));
  mast.position.set(3, 2.6, -2.5);
  g.add(mast);
}

// TROPHIES: a golden cup on a pedestal + floating stars
function buildTrophies(g) {
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.9, 1.6, 8), mat(0xf3efe6));
  pedestal.position.y = 1.45; pedestal.castShadow = true;
  g.add(pedestal);
  const pts = [];
  [[0, 0], [0.9, 0], [0.9, 0.2], [0.3, 0.4], [0.25, 1.4], [0.6, 1.7], [1.3, 2.4], [1.4, 3.6], [1.2, 3.6], [1.1, 2.6], [0, 2.3]]
    .forEach(([x, y]) => pts.push(new THREE.Vector2(x, y)));
  const cup = new THREE.Mesh(new THREE.LatheGeometry(pts, 24),
    new THREE.MeshStandardMaterial({ color: 0xf4b81c, metalness: 0.85, roughness: 0.25, side: THREE.DoubleSide }));
  cup.position.y = 2.25; cup.castShadow = true;
  g.add(cup);
  animated.push((t) => (cup.rotation.y = t * 0.6));

  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.35 : 0.8, a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    i ? starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r) : starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.25, bevelEnabled: false });
  for (let i = 0; i < 5; i++) {
    const star = new THREE.Mesh(starGeo, new THREE.MeshStandardMaterial({ color: 0xffe27a, emissive: 0x6b4c00, metalness: 0.5 }));
    const a = (i / 5) * Math.PI * 2;
    g.add(star);
    animated.push((t) => {
      star.position.set(Math.cos(a + t * 0.4) * 3.6, 6 + Math.sin(t * 2 + i) * 0.5, Math.sin(a + t * 0.4) * 3.6);
      star.rotation.y = t * 2 + i;
    });
  }
}

// GALLERY: Aiman's real paintings in floating frames
const loader = new THREE.TextureLoader();
const ARTWORKS = ["art-city.jpg", "art-sunset.jpg", "art-building.jpg", "art-bedroom.jpg", "art-classroom.jpg", "art-eye-flower.jpg"];
function buildGallery(g) {
  ARTWORKS.forEach((file, i) => {
    const tex = loader.load(`assets/${file}`, (t) => {
      // keep each painting's real proportions
      const ratio = t.image.width / t.image.height;
      frame.scale.set(ratio, 1, 1);
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    const frame = new THREE.Group();
    const border = new THREE.Mesh(new THREE.BoxGeometry(3.3, 3.3, 0.2), mat(0xfff7ea));
    const art = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
    art.position.z = 0.11;
    const back = art.clone(); back.position.z = -0.11; back.rotation.y = Math.PI;
    frame.add(border, art, back);
    g.add(frame);
    const a = (i / ARTWORKS.length) * Math.PI * 2;
    animated.push((t) => {
      const ang = a + t * 0.18;
      frame.position.set(Math.cos(ang) * 5.2, 4.2 + Math.sin(t * 1.2 + i) * 0.5, Math.sin(ang) * 5.2);
      frame.lookAt(g.position.x + Math.cos(ang) * 20, g.position.y + 4.2, g.position.z + Math.sin(ang) * 20);
    });
  });
  // giant paint brush in the middle
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 5, 8), mat(0xe86a8f));
  handle.position.y = 3.3; handle.rotation.z = 0.25;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.3, 8), mat(0x7cc3ee));
  tip.position.set(-0.65, 6.3, 0); tip.rotation.z = 0.25;
  g.add(handle, tip);
}

// STAGE: little theatre with spotlight and microphone
function buildStage(g) {
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.8, 0.8, 24, 1, false, 0, Math.PI), mat(0x6b4a7a));
  floor.position.y = 1.05; floor.rotation.y = Math.PI / 2; floor.castShadow = true;
  g.add(floor);
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.4, 5, 0.4), mat(0x3a2a55));
  backWall.position.set(0, 3.5, -0.1);
  g.add(backWall);
  [-1, 1].forEach((side) => {
    const curtain = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 5, 8), mat(0xe86a8f));
    curtain.position.set(side * 3.1, 3.5, 0.4);
    g.add(curtain);
  });
  const standMat = mat(0x222831);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 6), standMat);
  stand.position.set(0, 2.55, 1.6);
  const mic = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), mat(0x9aa8bf, { metalness: 0.6, flatShading: false }));
  mic.position.set(0, 3.75, 1.6);
  g.add(stand, mic);
  // spotlight beam
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.8, 7, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
  beam.position.set(0, 5.2, 1.6);
  g.add(beam);
  animated.push((t) => {
    beam.position.x = Math.sin(t * 0.9) * 1.4;
    beam.material.opacity = 0.14 + Math.sin(t * 3) * 0.05;
  });
  // floating music notes
  for (let i = 0; i < 4; i++) {
    const note = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 8), new THREE.MeshBasicMaterial({ color: [0xf2a7d8, 0xc9b6f2, 0x7cc3ee, 0xf4b81c][i] }));
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.8, 0.06), note.material);
    stem.position.set(0.22, 0.4, 0);
    note.add(stem);
    g.add(note);
    animated.push((t) => {
      const k = (t * 0.35 + i / 4) % 1;
      note.position.set(Math.sin(i * 2 + t) * 2, 2 + k * 6, 1 + Math.cos(i) * 1.2);
      note.scale.setScalar(Math.sin(k * Math.PI));
    });
  }
}

// CONTACT: radio tower sending signal rings
function buildContact(g) {
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.8, 9, 6, 6, true),
    new THREE.MeshStandardMaterial({ color: 0xe86a8f, wireframe: true }));
  tower.position.y = 5.1;
  g.add(tower);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 9, 6), mat(0xf3efe6));
  pole.position.y = 5.1;
  g.add(pole);
  const light = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 12), new THREE.MeshBasicMaterial({ color: 0xff4d6d }));
  light.position.y = 9.8;
  g.add(light);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 3), mat(0xf3efe6, { side: THREE.DoubleSide }));
  dish.position.set(1.6, 2.2, 1.2); dish.rotation.x = -1;
  g.add(dish);
  const rings = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 6, 40),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true }));
    r.rotation.x = Math.PI / 2; r.position.y = 9.8;
    rings.push(r); g.add(r);
  }
  // little mailbox
  const box = new THREE.Mesh(new THREE.BoxGeometry(1, 0.8, 0.7), mat(0x2f4e86));
  box.position.set(-2, 1.9, 1.4);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.2, 6), mat(0x7a5434));
  post.position.set(-2, 1.0, 1.4);
  g.add(box, post);
  animated.push((t) => {
    light.material.color.setHex(Math.sin(t * 4) > 0 ? 0xff4d6d : 0x7a1f2f);
    rings.forEach((r, i) => {
      const k = (t * 0.5 + i / 3) % 1;
      r.scale.setScalar(1 + k * 6);
      r.material.opacity = 1 - k;
    });
  });
}

const BUILDERS = { about: buildAbout, robotics: buildRobotics, trophies: buildTrophies, gallery: buildGallery, stage: buildStage, contact: buildContact };
Object.entries(ISLANDS).forEach(([key, info]) => {
  const g = makeIsland(key, info);
  BUILDERS[key](g);
  g.traverse((o) => { if (o.isMesh) { o.userData.island = key; clickable.push(o); } });
});

/* ---------- 8. BRIDGES BETWEEN ISLANDS ---------- */
function bridge(a, b) {
  const A = new THREE.Vector3(...ISLANDS[a].pos).add(new THREE.Vector3(0, 0.6, 0));
  const B = new THREE.Vector3(...ISLANDS[b].pos).add(new THREE.Vector3(0, 0.6, 0));
  const mid = A.clone().lerp(B, 0.5); mid.y -= 2.5;
  const curve = new THREE.CatmullRomCurve3([A, mid, B]);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.22, 6), mat(0xf3efe6));
  scene.add(tube);
  // glowing lanterns along the bridge
  for (let i = 1; i < 6; i++) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe39a }));
    lamp.position.copy(curve.getPoint(i / 6)).add(new THREE.Vector3(0, 0.35, 0));
    scene.add(lamp);
  }
}
["robotics", "trophies", "gallery", "stage", "contact"].forEach((k) => bridge("about", k));

/* ---------- 9. FLYING SHIPS + SPARKLES ---------- */
const ships = [];
for (let i = 0; i < 4; i++) {
  const ship = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.4, 6), mat(0xf3efe6));
  hull.rotation.x = Math.PI / 2;
  const wing = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.7), mat(0x7cc3ee));
  ship.add(hull, wing);
  ship.userData = { r: 30 + i * 9, h: 10 + i * 4, s: 0.12 + i * 0.03, p: i * 1.7 };
  scene.add(ship);
  ships.push(ship);
}
const sparkGeo = new THREE.BufferGeometry();
const sparkPos = new Float32Array(400 * 3);
for (let i = 0; i < 400; i++) {
  sparkPos[i * 3] = (Math.random() - 0.5) * 120;
  sparkPos[i * 3 + 1] = Math.random() * 40 - 8;
  sparkPos[i * 3 + 2] = (Math.random() - 0.5) * 120;
}
sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.35, map: puffTex, transparent: true, depthWrite: false, opacity: 0.8 }));
scene.add(sparks);

/* ---------- 10. SOUND (made with code, no music files needed) ---------- */
let audio = null, master = null, musicGain = null, musicOn = false, musicTimer = null;

function initAudio() {
  if (audio) return;
  audio = new (window.AudioContext || window.webkitAudioContext)();
  master = audio.createGain(); master.gain.value = 0.6; master.connect(audio.destination);
  musicGain = audio.createGain(); musicGain.gain.value = 0; musicGain.connect(master);
  // soft echo for a dreamy feel
  const delay = audio.createDelay(); delay.delayTime.value = 0.38;
  const fb = audio.createGain(); fb.gain.value = 0.35;
  delay.connect(fb); fb.connect(delay); delay.connect(musicGain);
  musicGain.userData = { delay };
}

function tone(freq, { type = "sine", dur = 0.25, vol = 0.25, when = 0, slideTo = null, dest = master } = {}) {
  if (!audio) return;
  const t = audio.currentTime + when;
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest);
  o.start(t); o.stop(t + dur + 0.05);
}

const sfx = {
  click: () => tone(660, { type: "triangle", dur: 0.12, vol: 0.2, slideTo: 990 }),
  hover: () => tone(1200, { dur: 0.06, vol: 0.05 }),
  chime: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, { dur: 0.6, vol: 0.12, when: i * 0.07 })),
  close: () => tone(700, { type: "triangle", dur: 0.18, vol: 0.15, slideTo: 350 }),
  giggle: () => [880, 1046, 880, 1175].forEach((f, i) => tone(f, { type: "triangle", dur: 0.09, vol: 0.12, when: i * 0.08 })),
  whoosh: () => {
    if (!audio) return;
    const len = audio.sampleRate * 0.9, buf = audio.createBuffer(1, len, audio.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    const src = audio.createBufferSource(); src.buffer = buf;
    const f = audio.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.2;
    f.frequency.setValueAtTime(300, audio.currentTime);
    f.frequency.exponentialRampToValueAtTime(2200, audio.currentTime + 0.8);
    const g = audio.createGain(); g.gain.value = 0.25;
    src.connect(f); f.connect(g); g.connect(master); src.start();
  },
};

// Gentle background music: a slow chord loop plus random "sky bell" notes
const CHORDS = [[174.6, 220, 261.6, 329.6], [220, 261.6, 329.6, 392], [146.8, 174.6, 220, 261.6], [130.8, 164.8, 196, 246.9]];
const BELLS = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
let chordIndex = 0;
function musicStep() {
  const chord = CHORDS[chordIndex++ % CHORDS.length];
  chord.forEach((f) => {
    tone(f, { type: "triangle", dur: 4.2, vol: 0.05, dest: musicGain });
    tone(f * 1.003, { type: "sine", dur: 4.2, vol: 0.04, dest: musicGain });
  });
  for (let i = 0; i < 4; i++) {
    if (Math.random() < 0.7) {
      const f = BELLS[Math.floor(Math.random() * BELLS.length)];
      tone(f, { dur: 1.4, vol: 0.05, when: i * 1 + Math.random() * 0.3, dest: musicGain.userData.delay });
    }
  }
}
function setMusic(on) {
  initAudio();
  musicOn = on;
  const btn = document.getElementById("musicBtn");
  btn.textContent = on ? "♪ Music: on" : "♪ Music: off";
  btn.classList.toggle("on", on);
  musicGain.gain.cancelScheduledValues(audio.currentTime);
  musicGain.gain.linearRampToValueAtTime(on ? 1 : 0, audio.currentTime + 1);
  clearInterval(musicTimer);
  if (on) { musicStep(); musicTimer = setInterval(musicStep, 4000); }
}

/* ---------- 11. LABELS ABOVE ISLANDS ---------- */
const labelLayer = document.getElementById("labels");
const labels = {};
Object.entries(ISLANDS).forEach(([key, info]) => {
  const el = document.createElement("div");
  el.className = "label";
  el.textContent = info.label;
  labelLayer.appendChild(el);
  labels[key] = el;
});
const LABEL_HEIGHT = { about: 20, robotics: 8, trophies: 9, gallery: 9, stage: 8, contact: 12 };
const tmpV = new THREE.Vector3();
function updateLabels() {
  Object.entries(islandGroups).forEach(([key, g]) => {
    tmpV.copy(g.position); tmpV.y += LABEL_HEIGHT[key];
    tmpV.project(camera);
    const el = labels[key];
    const visible = tmpV.z < 1 && Math.abs(tmpV.x) < 1.1 && Math.abs(tmpV.y) < 1.1 && currentIsland !== key;
    el.style.display = visible ? "block" : "none";
    el.style.left = `${(tmpV.x * 0.5 + 0.5) * window.innerWidth}px`;
    el.style.top = `${(-tmpV.y * 0.5 + 0.5) * window.innerHeight}px`;
  });
}

/* ---------- 12. CAMERA FLIGHTS ---------- */
let flight = null, currentIsland = null;
function flyCamera(toPos, toTarget, duration = 1.8) {
  flight = {
    fromPos: camera.position.clone(), fromTarget: controls.target.clone(),
    toPos, toTarget, start: performance.now(), duration: duration * 1000,
  };
  controls.autoRotate = false;
}
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

function flyToIsland(key) {
  const g = islandGroups[key];
  const center = g.position.clone();
  const out = key === "about" ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(center.x, 0, center.z).normalize();
  const dist = key === "about" ? 26 : 19;
  const camPos = center.clone().addScaledVector(out, dist).add(new THREE.Vector3(0, key === "about" ? 10 : 7, 0));
  const target = center.clone().add(new THREE.Vector3(0, key === "about" ? 7 : 3, 0));
  // push the island to the left on wide screens so the panel doesn't cover it
  if (window.innerWidth > 720) {
    const right = new THREE.Vector3().subVectors(target, camPos).cross(camera.up).normalize();
    target.addScaledVector(right, key === "about" ? 7 : 5);
  }
  flyCamera(camPos, target);
}

function goHome() {
  closePanel(true);
  currentIsland = null;
  flyCamera(HOME.pos.clone(), HOME.target.clone());
  setTimeout(() => (controls.autoRotate = true), 1900);
  say(GUIDE_LINES.home);
  setActiveDock(null);
}

/* ---------- 13. PANELS ---------- */
const panel = document.getElementById("panel");
const panelContent = document.getElementById("panelContent");

function openIsland(key) {
  initAudio();
  sfx.whoosh();
  setTimeout(sfx.chime, 650);
  currentIsland = key;
  flyToIsland(key);
  panelContent.innerHTML = "";
  panelContent.appendChild(document.getElementById(`tpl-${key}`).content.cloneNode(true));
  panel.scrollTop = 0;
  setTimeout(() => { panel.classList.add("open"); panel.setAttribute("aria-hidden", "false"); }, 500);
  say(GUIDE_LINES[key], true);
  setActiveDock(key);
}
function closePanel(silent) {
  if (!silent) sfx.close();
  panel.classList.remove("open");
  panel.setAttribute("aria-hidden", "true");
}
document.getElementById("closePanel").addEventListener("click", () => { closePanel(); goHome(); });
document.getElementById("homeBtn").addEventListener("click", () => { initAudio(); sfx.click(); goHome(); });
document.getElementById("musicBtn").addEventListener("click", () => { sfx.click(); setMusic(!musicOn); });

function setActiveDock(key) {
  document.querySelectorAll("#dock button").forEach((b) => b.classList.toggle("active", b.dataset.island === key));
}
document.querySelectorAll("#dock button").forEach((b) =>
  b.addEventListener("click", () => { initAudio(); sfx.click(); openIsland(b.dataset.island); })
);

// click any painting in the panel to see it large
panelContent.addEventListener("click", (e) => {
  if (e.target.matches(".gallery img")) {
    sfx.click();
    const lb = document.createElement("div");
    lb.id = "lightbox";
    lb.innerHTML = `<img src="${e.target.src}" alt="${e.target.alt}">`;
    lb.addEventListener("click", () => { sfx.close(); lb.remove(); });
    document.body.appendChild(lb);
  }
});
// every link/button in panels makes a click sound
panelContent.addEventListener("pointerdown", (e) => { if (e.target.closest("a")) sfx.click(); });

/* ---------- 14. GUIDE CHARACTER ---------- */
const bubble = document.getElementById("bubble");
const chibi = document.getElementById("chibi");
function say(text, wave = false) {
  bubble.textContent = text;
  bubble.classList.remove("pop"); void bubble.offsetWidth; bubble.classList.add("pop");
  if (wave) { chibi.classList.remove("wave"); void chibi.offsetWidth; chibi.classList.add("wave"); }
}
let funIndex = 0;
chibi.addEventListener("click", () => {
  initAudio();
  sfx.giggle();
  say(FUN_LINES[funIndex++ % FUN_LINES.length], true);
});

/* ---------- 15. MOUSE: HOVER + CLICK ON ISLANDS ---------- */
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let hovered = null, downAt = null;

function pick(e) {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const hit = raycaster.intersectObjects(clickable, false)[0];
  return hit ? hit.object.userData.island : null;
}
canvas.addEventListener("pointermove", (e) => {
  const key = pick(e);
  if (key !== hovered) {
    if (hovered) labels[hovered].classList.remove("hot");
    hovered = key;
    if (key) { labels[key].classList.add("hot"); sfx.hover(); }
    canvas.classList.toggle("hovering", !!key);
  }
});
canvas.addEventListener("pointerdown", (e) => (downAt = { x: e.clientX, y: e.clientY }));
canvas.addEventListener("pointerup", (e) => {
  // only count it as a click if the mouse barely moved (otherwise it was a drag)
  if (!downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) return;
  const key = pick(e);
  if (key) { sfx.click(); openIsland(key); }
});

/* ---------- 16. INTRO ---------- */
document.getElementById("enterBtn").addEventListener("click", () => {
  initAudio();
  sfx.chime();
  setMusic(true);
  document.getElementById("intro").classList.add("hide");
  flyCamera(HOME.pos.clone(), HOME.target.clone(), 3.2);
  setTimeout(() => { controls.autoRotate = true; say(GUIDE_LINES.home, true); }, 3300);
});

/* ---------- 17. ANIMATION LOOP ---------- */
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  // islands gently float; the hovered one lifts a little
  Object.values(islandGroups).forEach((g) => {
    const lift = hovered === g.userData.key ? 0.8 : 0;
    const targetY = g.userData.baseY + Math.sin(t * 0.8 + g.userData.phase) * 0.5 + lift;
    g.position.y += (targetY - g.position.y) * 0.08;
  });
  animated.forEach((fn) => fn(t));

  clouds.children.forEach((c) => {
    c.position.x += c.userData.speed * 0.02;
    if (c.position.x > 140) c.position.x = -140;
  });
  ships.forEach((s) => {
    const { r, h, s: sp, p } = s.userData;
    const a = t * sp + p;
    s.position.set(Math.cos(a) * r, h + Math.sin(a * 2) * 2, Math.sin(a) * r);
    s.lookAt(Math.cos(a + 0.05) * r, h + Math.sin((a + 0.05) * 2) * 2, Math.sin(a + 0.05) * r);
  });
  sparks.rotation.y = t * 0.01;
  ring.rotation.z = t * 0.02;

  if (flight) {
    const k = Math.min((performance.now() - flight.start) / flight.duration, 1);
    const e = ease(k);
    camera.position.lerpVectors(flight.fromPos, flight.toPos, e);
    controls.target.lerpVectors(flight.fromTarget, flight.toTarget, e);
    if (k >= 1) flight = null;
  }
  controls.update();
  updateLabels();
  renderer.render(scene, camera);
}
animate();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// for testing: expose a hook to jump straight in
window.__world = { openIsland, goHome, camera, controls };
