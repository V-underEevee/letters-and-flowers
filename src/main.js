import * as THREE from 'three';
import { Flower } from './Flower.js';

const container = document.getElementById('canvas-container');
const slider = document.getElementById('bloom-slider');
const bloomValue = document.getElementById('bloom-value');
const lockButton = document.getElementById('lock-btn');
const lockLabel = document.getElementById('lock-label');
const lockIcon = document.getElementById('lock-icon');

if (!container) {
  throw new Error('No se encontró el elemento #canvas-container.');
}

let bloom = 0.12;
let locked = false;
let dragging = false;
let previousX = 0;
let previousY = 0;
let autoDirection = 1;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070b16);
scene.fog = new THREE.FogExp2(0x070b16, 0.035);

const camera = new THREE.PerspectiveCamera(
  38,
  container.clientWidth / Math.max(container.clientHeight, 1),
  0.1,
  100
);
camera.position.set(0, 3.15, 9.2);
camera.lookAt(0, 1.55, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: false
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
renderer.domElement.style.display = 'block';
renderer.domElement.style.width = '100%';
renderer.domElement.style.height = '100%';
renderer.domElement.style.touchAction = 'pan-y';
container.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xc7d8ec, 1.45));

const keyLight = new THREE.DirectionalLight(0xffffff, 2.7);
keyLight.position.set(3, 6, 5);
scene.add(keyLight);

const cyanLight = new THREE.PointLight(0x8fd9d0, 22, 13);
cyanLight.position.set(-3, 3, 2);
scene.add(cyanLight);

const pinkLight = new THREE.PointLight(0xb88acb, 16, 12);
pinkLight.position.set(3, 3, -3);
scene.add(pinkLight);

const composition = new THREE.Group();
scene.add(composition);

// Los tres tallos nacen muy próximos y se abren gradualmente hacia las flores.
// El lirio central queda un poco más alto y adelantado para que se distingan
// las tres variedades sin perder la silueta compacta del ramo.
const flowerConfigs = [
  {
    variant: 'stargazer',
    position: [-0.13, 0, -0.12],
    scale: 1.00,
    lean: 0.155,
    yaw: -0.58,
    bloomOffset: 0.015
  },
  {
    variant: 'playtime',
    position: [0.015, 0.045, 0.22],
    scale: 1.075,
    lean: -0.015,
    yaw: 0.18,
    bloomOffset: -0.025
  },
  {
    variant: 'stargazer',
    position: [0.13, 0, -0.10],
    scale: 0.965,
    lean: -0.17,
    yaw: 0.62,
    bloomOffset: 0.025
  }
];

const flowers = flowerConfigs.map(config => {
  const flower = new Flower(config.variant, bloom);

  flower.group.position.set(...config.position);
  flower.group.scale.setScalar(config.scale);

  // La inclinación se aplica desde la base: los tallos se acercan abajo
  // y las cabezas se separan arriba, como un ramo sostenido con la mano.
  flower.group.rotation.z = config.lean;
  flower.group.rotation.y = config.yaw;

  flower.setBloom(
    THREE.MathUtils.clamp(bloom + config.bloomOffset, 0, 1)
  );

  composition.add(flower.group);
  return { flower, bloomOffset: config.bloomOffset };
});

// Atadura discreta que reúne visualmente los tres tallos.
const stemBinding = new THREE.Mesh(
  new THREE.TorusGeometry(0.205, 0.018, 8, 48),
  new THREE.MeshStandardMaterial({
    color: 0x315f43,
    roughness: 0.78,
    metalness: 0.0
  })
);
stemBinding.rotation.x = Math.PI / 2;
stemBinding.position.set(0, 0.43, 0.015);
composition.add(stemBinding);

// Pequeño segundo giro de fibra, para que la atadura parezca una cinta vegetal.
const bindingAccent = new THREE.Mesh(
  new THREE.TorusGeometry(0.205, 0.006, 6, 48),
  new THREE.MeshStandardMaterial({
    color: 0x78a66d,
    roughness: 0.72,
    metalness: 0.0
  })
);
bindingAccent.rotation.x = Math.PI / 2;
bindingAccent.position.set(0, 0.465, 0.015);
composition.add(bindingAccent);

const floorGlow = new THREE.Mesh(
  new THREE.CircleGeometry(2.35, 64),
  new THREE.MeshBasicMaterial({
    color: 0x243c52,
    transparent: true,
    opacity: 0.16,
    depthWrite: false
  })
);
floorGlow.rotation.x = -Math.PI / 2;
floorGlow.position.y = 0.012;
composition.add(floorGlow);

function createStars() {
  const count = 850;
  const positions = [];

  for (let i = 0; i < count; i++) {
    positions.push(
      (Math.random() - 0.5) * 24,
      (Math.random() - 0.5) * 16,
      (Math.random() - 0.5) * 18
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );

  const material = new THREE.PointsMaterial({
    color: 0xcbdcf5,
    size: 0.018,
    transparent: true,
    opacity: 0.65,
    depthWrite: false
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);
  return points;
}

const stars = createStars();

function updateBloom(value) {
  bloom = THREE.MathUtils.clamp(value, 0, 1);

  flowers.forEach(({ flower, bloomOffset }) => {
    flower.setBloom(
      THREE.MathUtils.clamp(bloom + bloomOffset, 0, 1)
    );
  });

  if (slider) {
    slider.value = String(Math.round(bloom * 100));
  }

  if (bloomValue) {
    bloomValue.textContent = `${Math.round(bloom * 100)}%`;
  }
}

if (slider) {
  slider.addEventListener('input', () => {
    updateBloom(Number(slider.value) / 100);
  });
}

if (lockButton) {
  lockButton.addEventListener('click', () => {
    locked = !locked;
    lockButton.classList.toggle('active', locked);
    lockButton.setAttribute('aria-pressed', String(locked));

    if (lockLabel) {
      lockLabel.textContent = locked ? 'LOCK ON' : 'LOCK OFF';
    }

    if (lockIcon) {
      lockIcon.textContent = locked ? '◉' : '○';
    }
  });
}

const canvas = renderer.domElement;

canvas.addEventListener('pointerdown', event => {
  dragging = true;
  previousX = event.clientX;
  previousY = event.clientY;
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener('pointermove', event => {
  if (!dragging) return;

  const dx = event.clientX - previousX;
  const dy = event.clientY - previousY;

  previousX = event.clientX;
  previousY = event.clientY;

  if (locked) {
    composition.rotation.y += dx * 0.008;
    composition.rotation.x = THREE.MathUtils.clamp(
      composition.rotation.x + dy * 0.005,
      -0.55,
      0.55
    );
  } else if (Math.abs(dx) > 0) {
    autoDirection = dx > 0 ? 1 : -1;
    updateBloom(bloom + dx * 0.0025);
  }
});

function stopDragging() {
  dragging = false;
}

canvas.addEventListener('pointerup', stopDragging);
canvas.addEventListener('pointercancel', stopDragging);
canvas.addEventListener('lostpointercapture', stopDragging);

function resize() {
  const width = container.clientWidth;
  const height = container.clientHeight;
  if (!width || !height) return;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
}

window.addEventListener('resize', resize);

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);

  if (!locked && !dragging) {
    composition.rotation.y += delta * 0.24 * autoDirection;
  }

  flowers.forEach(({ flower }) => flower.update(delta));
  stars.rotation.y += delta * 0.002;
  renderer.render(scene, camera);
}

updateBloom(bloom);
animate();

console.info('Letters & Flowers: ramo unido de dos Stargazer y una Playtime iniciado.');
