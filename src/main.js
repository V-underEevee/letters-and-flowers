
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
camera.position.set(0, 2.7, 7.4);
camera.lookAt(0, 1.35, 0);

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

const flower = new Flower('lily', 0xe4c9df, bloom);
composition.add(flower.group);

const floorGlow = new THREE.Mesh(
  new THREE.CircleGeometry(1.65, 64),
  new THREE.MeshBasicMaterial({
    color: 0x243c52,
    transparent: true,
    opacity: 0.16,
    depthWrite: false
  })
);
floorGlow.rotation.x = -Math.PI / 2;
floorGlow.position.y = 0.015;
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
  flower.setBloom(bloom);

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
  } else {
    if (Math.abs(dx) > 0) {
      autoDirection = dx > 0 ? 1 : -1;
      updateBloom(bloom + dx * 0.0025);
    }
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
    composition.rotation.y += delta * 0.34 * autoDirection;
  }

  flower.update(delta);
  stars.rotation.y += delta * 0.002;

  renderer.render(scene, camera);
}

updateBloom(bloom);
animate();

console.info('Letters & Flowers: escena 3D iniciada.');
