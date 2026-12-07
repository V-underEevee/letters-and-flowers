
import * as THREE from 'three';
import { Flower } from './Flower.js';

// =====================================
// CONFIGURACIÓN
// =====================================

const container = document.getElementById('canvas-container');

const slider = document.getElementById('bloom-slider');
const bloomValue = document.getElementById('bloom-value');

const lockButton = document.getElementById('lock-btn');
const lockLabel = document.getElementById('lock-label');
const lockIcon = document.getElementById('lock-icon');

let bloom = 0.12;
let locked = false;
let rotationDirection = 1;

let dragging = false;
let previousX = 0;
let previousY = 0;

// =====================================
// ESCENA
// =====================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x080d14);
scene.fog = new THREE.Fog(0x080d14, 10, 22);

const camera = new THREE.PerspectiveCamera(
	  38,
	    container.clientWidth / container.clientHeight,
	      0.1,
	        100
	        );

	        camera.position.set(0, 3.3, 9);
	        camera.lookAt(0, 1.65, 0);

	        // =====================================
	        // RENDERIZADOR
	        // =====================================

	        const renderer = new THREE.WebGLRenderer({
	        	  antialias: true,
	        	    alpha: false
	        	    });

	        	    renderer.setPixelRatio(
	        	    	  Math.min(window.devicePixelRatio, 2)
	        	    	  );

	        	    	  renderer.setSize(
	        	    	  	  container.clientWidth,
	        	    	  	    container.clientHeight
	        	    	  	    );

	        	    	  	    renderer.shadowMap.enabled = true;

	        	    	  	    renderer.outputColorSpace = THREE.SRGBColorSpace;

	        	    	  	    renderer.toneMapping = THREE.ACESFilmicToneMapping;
	        	    	  	    renderer.toneMappingExposure = 1.25;

	        	    	  	    container.appendChild(renderer.domElement);

	        	    	  	    // =====================================
	        	    	  	    // ILUMINACIÓN
	        	    	  	    // =====================================

	        	    	  	    const ambient = new THREE.AmbientLight(
	        	    	  	    	  0xc4e8d1,
	        	    	  	    	    1.6
	        	    	  	    	    );

	        	    	  	    	    scene.add(ambient);

	        	    	  	    	    const mainLight = new THREE.DirectionalLight(
	        	    	  	    	    	  0xffffff,
	        	    	  	    	    	    3
	        	    	  	    	    	    );

	        	    	  	    	    	    mainLight.position.set(3, 7, 5);
	        	    	  	    	    	    scene.add(mainLight);

	        	    	  	    	    	    const sideLight = new THREE.PointLight(
	        	    	  	    	    	    	  0x83c5a4,
	        	    	  	    	    	    	    18,
	        	    	  	    	    	    	      15
	        	    	  	    	    	    	      );

	        	    	  	    	    	    	      sideLight.position.set(-4, 3, 2);
	        	    	  	    	    	    	      scene.add(sideLight);

	        	    	  	    	    	    	      const backLight = new THREE.PointLight(
	        	    	  	    	    	    	      	  0x6689d9,
	        	    	  	    	    	    	      	    12,
	        	    	  	    	    	    	      	      12
	        	    	  	    	    	    	      	      );

	        	    	  	    	    	    	      	      backLight.position.set(2, 4, -4);
	        	    	  	    	    	    	      	      scene.add(backLight);

	        	    	  	    	    	    	      	      // =====================================
	        	    	  	    	    	    	      	      // GRUPO PRINCIPAL
	        	    	  	    	    	    	      	      // =====================================

	        	    	  	    	    	    	      	      // Todo lo que esté dentro de este grupo
	        	    	  	    	    	    	      	      // girará junto durante la presentación 360°.

	        	    	  	    	    	    	      	      const composition = new THREE.Group();

	        	    	  	    	    	    	      	      scene.add(composition);

	        	    	  	    	    	    	      	      // =====================================
	        	    	  	    	    	    	      	      // CREACIÓN DE FLORES
	        	    	  	    	    	    	      	      // =====================================

	        	    	  	    	    	    	      	      const tulip = new Flower(
	        	    	  	    	    	    	      	      	  'tulip',
	        	    	  	    	    	    	      	      	    0xd66e91,
	        	    	  	    	    	    	      	      	      -1.25
	        	    	  	    	    	    	      	      	      );

	        	    	  	    	    	    	      	      	      const lily = new Flower(
	        	    	  	    	    	    	      	      	      	  'lily',
	        	    	  	    	    	    	      	      	      	    0xe8d6bd,
	        	    	  	    	    	    	      	      	      	      1.25
	        	    	  	    	    	    	      	      	      	      );

	        	    	  	    	    	    	      	      	      	      composition.add(tulip.group);
	        	    	  	    	    	    	      	      	      	      composition.add(lily.group);

	        	    	  	    	    	    	      	      	      	      composition.scale.setScalar(0.88);

	        	    	  	    	    	    	      	      	      	      // =====================================
	        	    	  	    	    	    	      	      	      	      // BASE VISUAL
	        	    	  	    	    	    	      	      	      	      // =====================================

	        	    	  	    	    	    	      	      	      	      const baseGeometry = new THREE.CylinderGeometry(
	        	    	  	    	    	    	      	      	      	      	  2.5,
	        	    	  	    	    	    	      	      	      	      	    2.5,
	        	    	  	    	    	    	      	      	      	      	      0.025,
	        	    	  	    	    	    	      	      	      	      	        64
	        	    	  	    	    	    	      	      	      	      	        );

	        	    	  	    	    	    	      	      	      	      	        const baseMaterial = new THREE.MeshBasicMaterial({
	        	    	  	    	    	    	      	      	      	      	        	  color: 0x203c34,
	        	    	  	    	    	    	      	      	      	      	        	    wireframe: true,
	        	    	  	    	    	    	      	      	      	      	        	      transparent: true,
	        	    	  	    	    	    	      	      	      	      	        	        opacity: 0.35
	        	    	  	    	    	    	      	      	      	      	        	        });

	        	    	  	    	    	    	      	      	      	      	        	        const base = new THREE.Mesh(
	        	    	  	    	    	    	      	      	      	      	        	        	  baseGeometry,
	        	    	  	    	    	    	      	      	      	      	        	        	    baseMaterial
	        	    	  	    	    	    	      	      	      	      	        	        	    );

	        	    	  	    	    	    	      	      	      	      	        	        	    base.position.y = -0.12;
	        	    	  	    	    	    	      	      	      	      	        	        	    composition.add(base);

	        	    	  	    	    	    	      	      	      	      	        	        	    // =====================================
	        	    	  	    	    	    	      	      	      	      	        	        	    // APERTURA DE PÉTALOS
	        	    	  	    	    	    	      	      	      	      	        	        	    // =====================================

	        	    	  	    	    	    	      	      	      	      	        	        	    function updateBloom(value) {

	        	    	  	    	    	    	      	      	      	      	        	        	    	  bloom = THREE.MathUtils.clamp(value, 0, 1);

	        	    	  	    	    	    	      	      	      	      	        	        	    	    tulip.setBloom(bloom);
	        	    	  	    	    	    	      	      	      	      	        	        	    	      lily.setBloom(bloom);

	        	    	  	    	    	    	      	      	      	      	        	        	    	        slider.value = Math.round(bloom * 100);

	        	    	  	    	    	    	      	      	      	      	        	        	    	          bloomValue.textContent =
	        	    	  	    	    	    	      	      	      	      	        	        	    	              `${Math.round(bloom * 100)}%`;
	        	    	  	    	    	    	      	      	      	      	        	        	    	              }

	        	    	  	    	    	    	      	      	      	      	        	        	    	              // Estado inicial
	        	    	  	    	    	    	      	      	      	      	        	        	    	              updateBloom(bloom);

	        	    	  	    	    	    	      	      	      	      	        	        	    	              // =====================================
	        	    	  	    	    	    	      	      	      	      	        	        	    	              // CONTROL DESLIZANTE
	        	    	  	    	    	    	      	      	      	      	        	        	    	              // =====================================

	        	    	  	    	    	    	      	      	      	      	        	        	    	              slider.addEventListener('input', (event) => {

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  updateBloom(Number(event.target.value) / 100);

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  });

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  // =====================================
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  // BOTÓN LOCK
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  // =====================================

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  lockButton.addEventListener('click', () => {

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	  locked = !locked;

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	    lockButton.classList.toggle('active', locked);

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	      lockLabel.textContent =
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	          locked ? 'LOCK ON' : 'LOCK OFF';

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	            lockIcon.textContent =
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                locked ? '◉' : '○';

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                });

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                // =====================================
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                // INTERACCIÓN CON MOUSE Y TOUCH
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                // =====================================

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                const canvas = renderer.domElement;

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                canvas.addEventListener('pointerdown', (event) => {

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	  dragging = true;

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	    previousX = event.clientX;
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	      previousY = event.clientY;

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        canvas.setPointerCapture(event.pointerId);

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        });

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        canvas.addEventListener('pointermove', (event) => {

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	  if (!dragging) return;

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	    const deltaX = event.clientX - previousX;
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	      const deltaY = event.clientY - previousY;

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	        previousX = event.clientX;
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	          previousY = event.clientY;

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            if (locked) {

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	    // LOCK: rotación manual libre.
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	        composition.rotation.y += deltaX * 0.008;

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	            composition.rotation.x += deltaY * 0.005;

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                composition.rotation.x = THREE.MathUtils.clamp(
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	      composition.rotation.x,
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	            -0.55,
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                  0.55
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                      );

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        } else {

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	    // SIN LOCK: el movimiento horizontal
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	        // modifica la apertura de los pétalos.

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            if (Math.abs(deltaX) > 0) {

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	      rotationDirection = deltaX > 0 ? 1 : -1;

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            updateBloom(
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	        bloom + deltaX * 0.0025
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	              );
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                  }

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    }

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    });

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    function stopDragging() {
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  dragging = false;
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  }

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  canvas.addEventListener('pointerup', stopDragging);
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  canvas.addEventListener('pointercancel', stopDragging);
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  canvas.addEventListener('lostpointercapture', stopDragging);

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  // =====================================
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  // AJUSTE DE PANTALLA
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  // =====================================

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  window.addEventListener('resize', () => {

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	  const width = container.clientWidth;
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	    const height = container.clientHeight;

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	      camera.aspect = width / height;
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	        camera.updateProjectionMatrix();

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          renderer.setSize(width, height);

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          });

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          // =====================================
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          // ANIMACIÓN PRINCIPAL
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          // =====================================

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          const clock = new THREE.Clock();

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          function animate() {

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          	  requestAnimationFrame(animate);

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          	    const delta = Math.min(clock.getDelta(), 0.05);

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          	      // Rotación automática del conjunto.
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          	        // Se detiene al activar LOCK.

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          	          if (!locked) {

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          	          	    composition.rotation.y +=
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          	          	          delta * 0.42 * rotationDirection;

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          	          	            }

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          	          	              // Renderizado.
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          	          	                renderer.render(scene, camera);

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          	          	                }

	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          	          	                animate();
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          	          	                
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          	          }
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  	          }
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    	  })
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            	                    }
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            	            )
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        	            }
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                	                        }
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            	                )
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        	            }
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                	        })
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  	                })
	        	    	  	    	    	    	      	      	      	      	        	        	    	              	  })
	        	    	  	    	    	    	      	      	      	      	        	        	    	              })
	        	    	  	    	    	    	      	      	      	      	        	        	    }
	        	    	  	    	    	    	      	      	      	      	        	        )
	        	    	  	    	    	    	      	      	      	      	        })
	        	    	  	    	    	    	      	      	      	      )
	        	    	  	    	    	    	      	      	      )
	        	    	  	    	    	    	      	      )
	        	    	  	    	    	    	      )
	        	    	  	    	    	    )
	        	    	  	    	    )
	        	    	  	    )
	        	    	  )
	        	    )
	        })
)
