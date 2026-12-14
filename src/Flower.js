
import * as THREE from 'three';

export class Flower {
  constructor(type = 'lily', color = 0xa6d9cf, initialBloom = 0.12) {
    this.type = type;
    this.group = new THREE.Group();
    this.head = new THREE.Group();
    this.petals = [];
    this.pollen = [];
    this.time = 0;
    this.bloom = initialBloom;

    this.createStem();
    this.createLeaves();

    this.head.position.set(0, 2.08, 0);
    this.group.add(this.head);

    this.createPetals();
    this.createCenter();
    this.setBloom(initialBloom);
  }

  // --------------------------------------------------
  // TALLO
  // --------------------------------------------------

  createStem() {
    const points = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.025, 0.65, 0),
      new THREE.Vector3(0.025, 1.35, 0.015),
      new THREE.Vector3(0, 2.08, 0)
    ];

    const curve = new THREE.CatmullRomCurve3(points);

    const stem = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 64, 0.025, 8, false),
      new THREE.MeshPhysicalMaterial({
        color: 0x527f75,
        roughness: 0.42,
        metalness: 0.12,
        emissive: 0x163c36,
        emissiveIntensity: 0.45
      })
    );

    this.group.add(stem);

    // Línea luminosa sobre el tallo
    const highlight = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 64, 0.005, 5, false),
      new THREE.MeshBasicMaterial({
        color: 0xa6d9cf,
        transparent: true,
        opacity: 0.48
      })
    );

    this.group.add(highlight);
  }

  // --------------------------------------------------
  // HOJAS
  // --------------------------------------------------

  createLeaves() {
    for (let i = 0; i < 3; i++) {
      const angle = i * Math.PI * 2 / 3 + 0.5;

      const start = new THREE.Vector3(
        0,
        0.48 + i * 0.2,
        0
      );

      const middle = new THREE.Vector3(
        Math.cos(angle) * 0.48,
        0.88 + i * 0.12,
        Math.sin(angle) * 0.25
      );

      const end = new THREE.Vector3(
        Math.cos(angle) * 0.95,
        1.18 + i * 0.12,
        Math.sin(angle) * 0.48
      );

      const curve = new THREE.QuadraticBezierCurve3(
        start,
        middle,
        end
      );

      const leaf = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 36, 0.022, 7, false),
        new THREE.MeshPhysicalMaterial({
          color: 0x527f75,
          roughness: 0.5,
          metalness: 0.08,
          emissive: 0x163c36,
          emissiveIntensity: 0.25
        })
      );

      this.group.add(leaf);
    }
  }

  // --------------------------------------------------
  // GEOMETRÍA DE LOS PÉTALOS
  // --------------------------------------------------

  

	petalPoint(u, v, length, width, cup, curveAmount) {
	// El pétalo nace por debajo del centro.
	const x = u * length;

	// Ensanchamiento: permite que la base envuelva
	// parcialmente el centro de la flor.
	const shape =
		(0.24 + 0.76 * Math.pow(
		Math.sin(Math.PI * u),
		0.72
		)) *
		(1 - 0.92 * Math.pow(u, 10));

	const asymmetry =
		1 + 0.09 * Math.sin(u * Math.PI * 2);

	const spread = v * width * shape * asymmetry;

	// Primera curva: el pétalo sube y recubre el centro.
	const rise =
		0.32 * Math.exp(
		-Math.pow((u - 0.24) / 0.22, 2)
		);

	// Segunda curva: una pequeña ondulación en el medio.
	const middleDip =
		0.045 * Math.exp(
		-Math.pow((u - 0.68) / 0.15, 2)
		);

	// La punta vuelve a caer.
	const tipDrop = 0.12 * Math.pow(u, 3);

	const naturalCurve =
		-0.22 + rise - middleDip - tipDrop;

	// Curvatura transversal del pétalo.
	const transverseCup =
		cup * Math.sin(Math.PI * u) * (1 - v * v);

	// Ondulación suave en los bordes.
	const wave =
		Math.sin(v * Math.PI * 3 + u * 5) *
		Math.pow(Math.abs(v), 2) *
		0.018;

	return new THREE.Vector3(
		x,
		naturalCurve + transverseCup + wave,
		spread
	);
	}



  createPetalGeometry(length, width, cup, curveAmount) {
    const rows = 44;
    const cols = 24;

    const positions = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i <= rows; i++) {
      const u = i / rows;

      for (let j = 0; j <= cols; j++) {
        const v = (j / cols) * 2 - 1;

        const p = this.petalPoint(
          u,
          v,
          length,
          width,
          cup,
          curveAmount
        );

        positions.push(p.x, p.y, p.z);
        uvs.push(j / cols, u);
      }
    }

    for (let i = 0; i < rows; i++) {
	for (let j = 0; j < cols; j++) {
		const a = i * (cols + 1) + j;
		const b = a + cols + 1;

		// Invertimos el sentido de las caras
		// para orientar las normales hacia la cara visible.
		indices.push(
		a, a + 1, b,
		b, a + 1, b + 1
		);
	}
	}

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(positions, 3)
    );

    geometry.setAttribute(
      'uv',
      new THREE.Float32BufferAttribute(uvs, 2)
    );

    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    return geometry;
  }

  // --------------------------------------------------
  // CREACIÓN DE LOS PÉTALOS
  // --------------------------------------------------

  
createPetals() {
  const layers = [
    {
      count: 3,
      length: 1.42,
      width: 0.49,
      cup: 0.18,
      curve: 0.12,
      offset: 0
    },
    {
      count: 3,
      length: 1.22,
      width: 0.43,
      cup: 0.23,
      curve: 0.17,
      offset: Math.PI / 3
    }
  ];

  let globalIndex = 0;

  layers.forEach((layer, layerIndex) => {
    for (let i = 0; i < layer.count; i++) {
      const angle =
        (i / layer.count) * Math.PI * 2 +
        layer.offset;

      // Grupo que distribuye el pétalo alrededor
      // del eje vertical de la flor.
      const radial = new THREE.Group();
      radial.rotation.y = angle;
      this.head.add(radial);

      // Grupo que controla la apertura individual.
      const pivot = new THREE.Group();
      radial.add(pivot);

      const geometry = this.createPetalGeometry(
        layer.length,
        layer.width,
        layer.cup,
        layer.curve
      );

      const material = new THREE.MeshPhysicalMaterial({
        color: layerIndex === 0 ? 0x9fc9d9 : 0xb5d9d8,
        roughness: 0.32,
        metalness: 0.12,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
        clearcoat: 0.85,
        clearcoatRoughness: 0.2,
        emissive: 0x315b70,
        emissiveIntensity: 0.28
      });

      const petal = new THREE.Mesh(geometry, material);
      pivot.add(petal);

      // Malla triangular
      const wire = new THREE.LineSegments(
        new THREE.WireframeGeometry(geometry),
        new THREE.LineBasicMaterial({
          color: 0xa6d9cf,
          transparent: true,
          opacity: 0.52,
          depthWrite: false
        })
      );

      wire.scale.setScalar(1.003);
      pivot.add(wire);

      // Nervadura central
      const veinPoints = [];

      for (let k = 0; k <= 35; k++) {
        const u = k / 35;

        const point = this.petalPoint(
          u,
          0,
          layer.length,
          layer.width,
          layer.cup,
          layer.curve
        );

        point.y += 0.009;
        veinPoints.push(point);
      }

      const vein = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(veinPoints),
          42,
          0.007,
          5,
          false
        ),
        new THREE.MeshBasicMaterial({
          color: 0xd5eee9,
          transparent: true,
          opacity: 0.8
        })
      );

      pivot.add(vein);

      // Bordes luminosos
      for (const side of [-1, 1]) {
        const edgePoints = [];

        for (let k = 0; k <= 32; k++) {
          const u = k / 32;

          const point = this.petalPoint(
            u,
            side,
            layer.length,
            layer.width,
            layer.cup,
            layer.curve
          );

          point.y += 0.006;
          edgePoints.push(point);
        }

        const edge = new THREE.Mesh(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3(edgePoints),
            36,
            0.005,
            4,
            false
          ),
          new THREE.MeshBasicMaterial({
            color: 0xa6d9cf,
            transparent: true,
            opacity: 0.48
          })
        );

        pivot.add(edge);
      }

      this.petals.push({
        pivot,
        angle,
        index: globalIndex,
        layerIndex,
        material
      });

      globalIndex++;
    }
  });
}


  // --------------------------------------------------
  // CENTRO, ESTAMBRES Y POLEN
  // --------------------------------------------------

  createCenter() {
    const center = new THREE.Mesh(
      new THREE.SphereGeometry(0.105, 24, 20),
      new THREE.MeshPhysicalMaterial({
        color: 0xdda9c7,
        roughness: 0.28,
        emissive: 0x9b547c,
        emissiveIntensity: 1.15
      })
    );

    this.head.add(center);

    // Pequeño halo central
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 20, 16),
      new THREE.MeshBasicMaterial({
        color: 0xdda9c7,
        transparent: true,
        opacity: 0.08,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );

    this.head.add(halo);

    this.halo = halo;

    // Estambres
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;

      const end = new THREE.Vector3(
        Math.cos(angle) * 0.3,
        0.34 + (i % 2) * 0.1,
        Math.sin(angle) * 0.22
      );

      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0.02, 0),
        new THREE.Vector3(
          end.x * 0.55,
          0.2,
          end.z * 0.55
        ),
        end
      );

      const filament = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 24, 0.009, 6, false),
        new THREE.MeshBasicMaterial({
          color: 0xdda9c7
        })
      );

      this.head.add(filament);

      const anther = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 12, 10),
        new THREE.MeshPhysicalMaterial({
          color: 0xdda9c7,
          emissive: 0xd17da8,
          emissiveIntensity: 1.3,
          roughness: 0.3
        })
      );

      anther.position.copy(end);
      this.head.add(anther);
    }

    // Partículas de polen
    const count = 140;
    const positions = [];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.12 + Math.random() * 0.65;

      positions.push(
        Math.cos(angle) * radius,
        Math.random() * 0.75,
        Math.sin(angle) * radius
      );
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(positions, 3)
    );

    const pollen = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        color: 0xdda9c7,
        size: 0.025,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );

    this.head.add(pollen);
    this.pollen.push(pollen);
  }

  // --------------------------------------------------
  // APERTURA DE LA FLOR
  // --------------------------------------------------


	
	setBloom(value) {
	this.bloom = THREE.MathUtils.clamp(value, 0, 1);

	const t = this.bloom;

	this.petals.forEach(petal => {
		// Cerrado: pétalo vertical.
		// Abierto: pétalo extendido hacia afuera.
		const closedAngle = Math.PI / 2;
		const openAngle = 0.12;

		const layerAdjustment =
		petal.layerIndex === 0 ? 0 : -0.12;

		petal.pivot.rotation.z = THREE.MathUtils.lerp(
		closedAngle,
		openAngle + layerAdjustment,
		t
		);

		// Variación tridimensional entre pétalos.
		petal.pivot.rotation.x =
		Math.sin(petal.angle * 2) * 0.10;

		petal.pivot.rotation.y =
		Math.cos(petal.angle * 3) * 0.07;

		petal.pivot.position.y =
		Math.sin(t * Math.PI) * 0.025;

		petal.material.opacity = THREE.MathUtils.lerp(
		0.48,
		0.78,
		t
		);
	});

	this.pollen.forEach(points => {
		points.material.opacity = 0.08 + t * 0.55;
	});
	}



  // --------------------------------------------------
  // ANIMACIÓN
  // --------------------------------------------------

  update(delta) {
    this.time += delta;

    this.head.rotation.z =
      Math.sin(this.time * 0.55) * 0.012;

    this.head.rotation.x =
      Math.sin(this.time * 0.4) * 0.012;

    this.pollen.forEach(points => {
      points.rotation.y += delta * 0.2;
      points.rotation.x += delta * 0.035;
    });

    if (this.halo) {
      this.halo.scale.setScalar(
        1 + Math.sin(this.time * 2) * 0.08
      );
    }
  }
}
