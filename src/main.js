
import * as THREE from 'three';
import { Flower } from './Flower.js';

// DOM
const container = document.getElementById('canvas-container');
const slider = document.getElementById('bloom-slider');
const bloomValue = document.getElementById('bloom-value');
const lockButton = document.getElementById('lock-btn');
const lockLabel = document.getElementById('lock-label');
const lockIcon = document.getElementById('lock-icon');
const rotationLabel = document.getElementById('rotation-label');
const chapterCounter = document.getElementById('chapter-counter');

if (!container) {
	  throw new Error('No se encontró #canvas-container');
	  }

	  // STATE
	  let bloom = 0.12;
	  let locked = false;
	  let dragging = false;
	  let rotationDirection = 1;
	  let previousX = 0;
	  let previousY = 0;
	  let activeChapter = 0;

	  const clock = new THREE.Clock();

	  // SCENE
	  const scene = new THREE.Scene();
	  scene.background = new THREE.Color(0x070b16);
	  scene.fog = new THREE.FogExp2(0x070b16, 0.025);

	  const camera = new THREE.PerspectiveCamera(
	  	  38,
	  	    container.clientWidth / Math.max(container.clientHeight, 1),
	  	      0.1,
	  	        100
	  	        );

	  	        camera.position.set(0, 3.1, 8.8);
	  	        camera.lookAt(0, 1.45, 0);

	  	        // RENDERER
	  	        const renderer = new THREE.WebGLRenderer({
	  	        	  antialias: true,
	  	        	    alpha: false
	  	        	    });

	  	        	    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
	  	        	    renderer.setSize(container.clientWidth, container.clientHeight);
	  	        	    renderer.outputColorSpace = THREE.SRGBColorSpace;
	  	        	    renderer.toneMapping = THREE.ACESFilmicToneMapping;
	  	        	    renderer.toneMappingExposure = 1.25;

	  	        	    renderer.domElement.style.display = 'block';
	  	        	    renderer.domElement.style.width = '100%';
	  	        	    renderer.domElement.style.height = '100%';
	  	        	    renderer.domElement.style.touchAction = 'pan-y';

	  	        	    container.appendChild(renderer.domElement);

	  	        	    // LIGHTS
	  	        	    scene.add(new THREE.AmbientLight(0xc6d9ed, 1.25));

	  	        	    const mainLight = new THREE.DirectionalLight(0xffffff, 2.8);
	  	        	    mainLight.position.set(3, 7, 5);
	  	        	    scene.add(mainLight);

	  	        	    const cyanLight = new THREE.PointLight(0x8fd9d0, 18, 16);
	  	        	    cyanLight.position.set(-4, 3, 2);
	  	        	    scene.add(cyanLight);

	  	        	    const violetLight = new THREE.PointLight(0x9887e9, 15, 16);
	  	        	    violetLight.position.set(3, 4, -4);
	  	        	    scene.add(violetLight);

	  	        	    const warmLight = new THREE.PointLight(0xe9a9c8, 8, 12);
	  	        	    warmLight.position.set(0, 4, 3);
	  	        	    scene.add(warmLight);

	  	        	    // COMPOSITION
	  	        	    const composition = new THREE.Group();
	  	        	    scene.add(composition);

	  	        	    // FLOWERS
	  	        	    const flowers = {
	  	        	    	  lily: new Flower('lily', 0xe4c9df, 0.12),
	  	        	    	    tulip: new Flower('tulip', 0xd979a4, 0.12)
	  	        	    	    };

	  	        	    	    Object.values(flowers).forEach(flower => {
	  	        	    	    	  flower.group.visible = false;
	  	        	    	    	    composition.add(flower.group);
	  	        	    	    	    });

	  	        	    	    	    // ACTIVE FLOWER
	  	        	    	    	    function getActiveFlower() {
	  	        	    	    	    	  if (activeChapter === 1) return flowers.lily;
	  	        	    	    	    	    if (activeChapter === 2) return flowers.tulip;
	  	        	    	    	    	      return null;
	  	        	    	    	    	      }

	  	        	    	    	    	      function showFlower() {
	  	        	    	    	    	      	  Object.values(flowers).forEach(flower => {
	  	        	    	    	    	      	  	    flower.group.visible = false;
	  	        	    	    	    	      	  	      });

	  	        	    	    	    	      	  	        const active = getActiveFlower();

	  	        	    	    	    	      	  	          if (!active) {
	  	        	    	    	    	      	  	          	    composition.position.set(0, 0, 0);
	  	        	    	    	    	      	  	          	        return;
	  	        	    	    	    	      	  	          	          }

	  	        	    	    	    	      	  	          	            active.group.visible = true;
	  	        	    	    	    	      	  	          	              active.setBloom(bloom);

	  	        	    	    	    	      	  	          	                if (window.innerWidth <= 650) {
	  	        	    	    	    	      	  	          	                	    composition.position.set(0, -0.2, 0);
	  	        	    	    	    	      	  	          	                	      } else {
	  	        	    	    	    	      	  	          	                	      	    composition.position.set(
	  	        	    	    	    	      	  	          	                	      	    	      activeChapter === 1 ? 1.15 : -1.15,
	  	        	    	    	    	      	  	          	                	      	    	            0,
	  	        	    	    	    	      	  	          	                	      	    	                  0
	  	        	    	    	    	      	  	          	                	      	    	                      );
	  	        	    	    	    	      	  	          	                	      	    	                        }
	  	        	    	    	    	      	  	          	                	      	    	                        }

	  	        	    	    	    	      	  	          	                	      	    	                        // COSMIC PARTICLES
	  	        	    	    	    	      	  	          	                	      	    	                        function createParticles(count, color, size, opacity, spread) {
	  	        	    	    	    	      	  	          	                	      	    	                        	  const positions = [];

	  	        	    	    	    	      	  	          	                	      	    	                        	    for (let i = 0; i < count; i++) {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    positions.push(
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	      (Math.random() - 0.5) * spread.x,
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	            (Math.random() - 0.5) * spread.y,
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                  (Math.random() - 0.5) * spread.z
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                      );
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                        }

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                          const geometry = new THREE.BufferGeometry();

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            geometry.setAttribute(
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	    'position',
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	        new THREE.Float32BufferAttribute(positions, 3)
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	          );

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            const material = new THREE.PointsMaterial({
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	    color,
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	        size,
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	            transparent: true,
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                opacity,
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                    sizeAttenuation: true,
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                        blending: THREE.AdditiveBlending,
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                            depthWrite: false
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                              });

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                const points = new THREE.Points(geometry, material);
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                  scene.add(points);

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    return points;
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    }

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    const stars = createParticles(
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	  1100,
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	    0xd8e7ff,
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	      0.018,
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	        0.75,
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          { x: 35, y: 24, z: 28 }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          );

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          const dust = createParticles(
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	  220,
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	    0xa6d9cf,
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	      0.027,
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	        0.38,
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          { x: 16, y: 12, z: 12 }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          );

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          // BLOOM CONTROL
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          function updateBloom(value) {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	  bloom = THREE.MathUtils.clamp(value, 0, 1);

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	    const flower = getActiveFlower();

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      if (flower) {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	    flower.setBloom(bloom);
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	      }

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        if (slider) {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	    slider.value = String(Math.round(bloom * 100));
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	      }

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        if (bloomValue) {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	    bloomValue.textContent = `${Math.round(bloom * 100)}%`;
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      }

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      if (slider) {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  slider.addEventListener('input', event => {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	    updateBloom(Number(event.target.value) / 100);
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      });
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      }

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      // LOCK CONTROL
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      if (lockButton) {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  lockButton.addEventListener('click', () => {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	    locked = !locked;

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	        lockButton.classList.toggle('active', locked);

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            if (lockLabel) {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	      lockLabel.textContent = locked ? 'LOCK ON' : 'LOCK OFF';
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	          }

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              if (lockIcon) {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	      lockIcon.textContent = locked ? '◉' : '○';
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	          }

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              if (rotationLabel) {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	      rotationLabel.textContent = locked
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	              ? 'MANUAL ROTATION'
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                      : 'AUTOMATIC ROTATION';
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                          }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            });
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            }

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            // POINTER INTERACTION
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            const canvas = renderer.domElement;

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            canvas.addEventListener('pointerdown', event => {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	  dragging = true;
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	    previousX = event.clientX;
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	      previousY = event.clientY;
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        canvas.setPointerCapture(event.pointerId);
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        });

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        canvas.addEventListener('pointermove', event => {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	  if (!dragging) return;

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	    const deltaX = event.clientX - previousX;
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	      const deltaY = event.clientY - previousY;

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	        previousX = event.clientX;
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	          previousY = event.clientY;

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            if (locked) {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	    composition.rotation.y += deltaX * 0.008;
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	        composition.rotation.x += deltaY * 0.005;

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            composition.rotation.x = THREE.MathUtils.clamp(
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	      composition.rotation.x,
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	            -0.65,
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                  0.65
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                      );
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        } else if (Math.abs(deltaX) > 0) {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	    rotationDirection = deltaX > 0 ? 1 : -1;
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	        updateBloom(bloom + deltaX * 0.003);
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          });

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          function stopDragging() {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  dragging = false;
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  }

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  canvas.addEventListener('pointerup', stopDragging);
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  canvas.addEventListener('pointercancel', stopDragging);
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  canvas.addEventListener('lostpointercapture', stopDragging);

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  // CHAPTER NAVIGATION
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  function activateChapter(index) {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	  if (index === activeChapter) return;

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	    activeChapter = index;
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	      bloom = index === 1 || index === 2 ? 0.12 : 0;

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	        composition.rotation.set(0, 0, 0);

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          if (chapterCounter) {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	    chapterCounter.textContent =
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	          `${String(index).padStart(2, '0')} / 03`;
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	            }

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	              showFlower();
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                updateBloom(bloom);
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                }

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                const chapters = document.querySelectorAll('.chapter');

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                const observer = new IntersectionObserver(entries => {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  entries.forEach(entry => {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	    if (!entry.isIntersecting) return;

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	        const index = Number(entry.target.dataset.chapter);

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            if (!Number.isNaN(index)) {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	      activateChapter(index);
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	          }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            });
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            }, {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  threshold: 0.55
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  });

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  chapters.forEach(chapter => observer.observe(chapter));

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  // RESIZE
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  function resize() {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	  const width = container.clientWidth;
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	    const height = container.clientHeight;

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	      if (!width || !height) return;

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	        camera.aspect = width / height;
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	          camera.updateProjectionMatrix();

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	            renderer.setSize(width, height);
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	              renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                showFlower();
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                }

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                window.addEventListener('resize', resize);

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                // ANIMATION
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                function animate() {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	  requestAnimationFrame(animate);

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	    const delta = Math.min(clock.getDelta(), 0.05);
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	      const flower = getActiveFlower();

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        if (!locked && flower && !dragging) {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	    composition.rotation.y += delta * 0.42 * rotationDirection;
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	      }

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	        Object.values(flowers).forEach(item => {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	        	    if (item.group.visible) {
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	        	    	      item.update(delta);
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	        	    	          }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	        	    	            });

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	        	    	              stars.rotation.y += delta * 0.003;
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	        	    	                dust.rotation.y -= delta * 0.008;
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	        	    	                  dust.rotation.x += delta * 0.002;

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	        	    	                    renderer.render(scene, camera);
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	        	    	                    }

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	        	    	                    // INITIALIZE
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	        	    	                    showFlower();
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	        	    	                    updateBloom(bloom);
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	        	    	                    animate();

	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	        	    	                    console.log('Letters & Flowers initialized.');
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	        	    	                    
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	        	    }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        	        })
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                	        }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  	                }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            	  }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            	            }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  	            }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                	  })
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          	                })
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  	          }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          	  }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        	          }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            	                        }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            	            )
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        	            }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            	        })
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              	                            })
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              	              }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            	              }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  	            }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      	  })
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  	      }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      	  })
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        	      }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        	        }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      	        }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          	      }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          	          }
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    	          )
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            	                                    )
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            	            })
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    	                            )
	  	        	    	    	    	      	  	          	                	      	    	                        	    	    )
	  	        	    	    	    	      	  	          	                	      	    	                        	    }
	  	        	    	    	    	      	  	          	                	      	    	                        }
	  	        	    	    	    	      	  	          	                	      	    )
	  	        	    	    	    	      	  	          	                	      }
	  	        	    	    	    	      	  	          	                }
	  	        	    	    	    	      	  	          }
	  	        	    	    	    	      	  })
	  	        	    	    	    	      }
	  	        	    	    	    }
	  	        	    	    })
	  	        	    }
	  	        })
	  )
}
