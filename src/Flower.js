import * as THREE from 'three';

export class Flower {
  static PALETTES = {
    stargazer: {
      base: 0xe875a8,
      throat: 0xf5d6df,
      tip: 0xc92d75,
      vein: 0xffe6ef,
      edge: 0xffd6e5,
      center: 0xeaa0c4,
      filament: 0xffc45a,
      anther: 0xe87932,
      pollen: 0xffc45a,
      emissive: 0x71304f
    },
    playtime: {
      base: 0xe99abb,
      throat: 0xf4c744,
      tip: 0xd72d78,
      vein: 0xffe078,
      edge: 0xf7c5df,
      center: 0xe9a6c6,
      filament: 0xffc34d,
      anther: 0xe87932,
      pollen: 0xffd05a,
      emissive: 0x75405b
    }
  };

  constructor(variant = 'stargazer', initialBloom = 0.12) {
    this.variant = variant;
    this.palette = Flower.PALETTES[variant] || Flower.PALETTES.stargazer;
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
  // TALLO: verde opaco, ligeramente curvado y orgánico
  // --------------------------------------------------

  createStem() {
    const points = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.035, 0.58, 0.008),
      new THREE.Vector3(0.025, 1.28, 0.018),
      new THREE.Vector3(0, 2.08, 0)
    ];

    const curve = new THREE.CatmullRomCurve3(points);

    const stemMaterial = new THREE.MeshStandardMaterial({
      color: 0x477b55,
      roughness: 0.72,
      metalness: 0.0
    });

    const stem = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 72, 0.029, 10, false),
      stemMaterial
    );

    stem.name = 'lily-stem';
    this.group.add(stem);
  }

  // --------------------------------------------------
  // HOJAS: láminas verdes opacas, ubicadas cerca de arriba
  // --------------------------------------------------

  createLeafGeometry(length, width, lift, twist = 0) {
    const rows = 28;
    const cols = 12;
    const positions = [];
    const indices = [];

    for (let i = 0; i <= rows; i++) {
      const u = i / rows;
      const taper = Math.pow(Math.sin(Math.PI * u), 0.82);
      const halfWidth = width * taper;

      for (let j = 0; j <= cols; j++) {
        const v = (j / cols) * 2 - 1;

        const x = u * length;
        const z = v * halfWidth;
        const y =
          lift * Math.sin(Math.PI * u * 0.78) +
          0.055 * Math.sin(Math.PI * u) * (1 - v * v) +
          twist * v * u;

        positions.push(x, y, z);
      }
    }

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const a = i * (cols + 1) + j;
        const b = a + cols + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(positions, 3)
    );
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
  }

  createLeaves() {
    const leafMaterial = new THREE.MeshStandardMaterial({
      color: 0x568b5b,
      roughness: 0.68,
      metalness: 0.0,
      side: THREE.DoubleSide
    });

    const veinMaterial = new THREE.MeshStandardMaterial({
      color: 0x8eb47a,
      roughness: 0.72,
      metalness: 0.0
    });

    // Tres hojas en la zona superior del tallo, con direcciones distintas.
    const leaves = [
      { y: 1.12, angle: 0.25, length: 0.72, width: 0.105, lift: 0.20, twist: 0.025 },
      { y: 1.42, angle: 2.55, length: 0.62, width: 0.095, lift: 0.17, twist: -0.02 },
      { y: 1.62, angle: 4.55, length: 0.52, width: 0.082, lift: 0.14, twist: 0.02 }
    ];

    leaves.forEach((leafData, index) => {
      const leafGroup = new THREE.Group();
      leafGroup.position.set(0, leafData.y, 0);
      leafGroup.rotation.y = leafData.angle;
      leafGroup.rotation.z = index === 1 ? -0.10 : 0.08;

      const geometry = this.createLeafGeometry(
        leafData.length,
        leafData.width,
        leafData.lift,
        leafData.twist
      );

      const leaf = new THREE.Mesh(geometry, leafMaterial);
      leaf.name = `lily-leaf-${index + 1}`;
      leafGroup.add(leaf);

      // Nervadura central también opaca, en un verde algo más claro.
      const veinPoints = [];
      for (let k = 0; k <= 20; k++) {
        const u = k / 20;
        veinPoints.push(
          new THREE.Vector3(
            u * leafData.length,
            leafData.lift * Math.sin(Math.PI * u * 0.78) + 0.058 * Math.sin(Math.PI * u),
            0
          )
        );
      }

      const vein = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(veinPoints),
          28,
          0.0045,
          5,
          false
        ),
        veinMaterial
      );
      leafGroup.add(vein);

      this.group.add(leafGroup);
    });
  }

  // --------------------------------------------------
  // GEOMETRÍA DE LOS PÉTALOS
  // --------------------------------------------------

  petalPoint(u, v, length, width, cup, curveAmount) {
    const x = u * length;

    // Base algo más ancha para que los pétalos abracen mejor el centro.
    const shape =
      (0.50 + 0.50 * Math.pow(
        Math.sin(Math.PI * u),
        0.72
      )) *
      (1 - 0.92 * Math.pow(u, 10));

    const asymmetry =
      1 + 0.09 * Math.sin(u * Math.PI * 2);

    const spread = v * width * shape * asymmetry;

    const rise =
      0.32 * Math.exp(
        -Math.pow((u - 0.24) / 0.22, 2)
      );

    const middleDip =
      0.045 * Math.exp(
        -Math.pow((u - 0.68) / 0.15, 2)
      );

    const tipDrop = 0.12 * Math.pow(u, 3);

    const naturalCurve =
      -0.25 + rise - middleDip - tipDrop;

    const transverseCup =
      cup * Math.sin(Math.PI * u) * (1 - v * v);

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

  createPetalGeometry(length, width, cup, curveAmount, layerIndex = 0) {
    const rows = 56;
    const cols = 30;
    const positions = [];
    const colors = [];
    const uvs = [];
    const indices = [];

    const base = new THREE.Color(this.palette.base);
    const throat = new THREE.Color(this.palette.throat);
    const tip = new THREE.Color(this.palette.tip);
    const paleEdge = new THREE.Color(
      this.variant === 'stargazer' ? 0xffeaf1 : this.palette.edge
    );
    const speckle = new THREE.Color(0xb51f62);

    for (let i = 0; i <= rows; i++) {
      const u = i / rows;

      for (let j = 0; j <= cols; j++) {
        const v = (j / cols) * 2 - 1;
        const p = this.petalPoint(
          u, v, length, width, cup, curveAmount
        );

        positions.push(p.x, p.y, p.z);

        let color = base.clone();

        if (this.variant === 'playtime') {
          const throatFade = 0.88 * (1 - THREE.MathUtils.smoothstep(u, 0.05, 0.50));
          const goldenRib = 0.58 *
            Math.exp(-Math.pow(v / 0.19, 2)) *
            (1 - THREE.MathUtils.smoothstep(u, 0.10, 0.78));
          color.lerp(throat, THREE.MathUtils.clamp(throatFade + goldenRib, 0, 0.96));
        } else {
          // Stargazer: garganta clara, rosa profundo y motas magenta.
          const paleBase = 0.42 * (1 - THREE.MathUtils.smoothstep(u, 0.02, 0.34));
          color.lerp(paleEdge, paleBase);

          const spotA = Math.sin(u * 91 + Math.sin(v * 17) * 2.1);
          const spotB = Math.cos(v * 53 + u * 29);
          const spotMask =
            THREE.MathUtils.smoothstep(u, 0.28, 0.42) *
            (1 - THREE.MathUtils.smoothstep(u, 0.78, 0.92)) *
            THREE.MathUtils.smoothstep(Math.abs(v), 0.18, 0.35);
          const spots = spotMask *
            THREE.MathUtils.smoothstep(spotA * spotB, 0.58, 0.88) * 0.62;
          color.lerp(speckle, spots);
        }

        // Puntas fucsia para ambas variedades.
        const tipWeight = this.variant === 'playtime' ? 0.9 : 0.48;
        color.lerp(tip, tipWeight * THREE.MathUtils.smoothstep(u, 0.80, 0.995));

        // Bordes luminosos: evocan pétalos de cristal.
        const edgeWeight = (this.variant === 'stargazer' ? 0.30 : 0.12) *
          THREE.MathUtils.smoothstep(Math.abs(v), 0.78, 0.99);
        color.lerp(paleEdge, edgeWeight);

        colors.push(color.r, color.g, color.b);
        uvs.push(j / cols, u);
      }
    }

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const a = i * (cols + 1) + j;
        const b = a + cols + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
  }

  // --------------------------------------------------
  // CREACIÓN DE LOS PÉTALOS: cristal rosado translúcido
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

    const petalEmissive = [this.palette.emissive, this.palette.emissive];

    let globalIndex = 0;

    layers.forEach((layer, layerIndex) => {
      for (let i = 0; i < layer.count; i++) {
        const angle =
          (i / layer.count) * Math.PI * 2 +
          layer.offset;

        const radial = new THREE.Group();
        radial.rotation.y = angle;
        this.head.add(radial);

        const pivot = new THREE.Group();
        radial.add(pivot);

        const geometry = this.createPetalGeometry(
          layer.length,
          layer.width,
          layer.cup,
          layer.curve,
          layerIndex
        );

        const material = new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          vertexColors: true,
          roughness: 0.22,
          metalness: 0.04,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          clearcoat: 1.0,
          clearcoatRoughness: 0.12,
          transmission: 0.12,
          thickness: 0.18,
          emissive: petalEmissive[layerIndex],
          emissiveIntensity: 0.20
        });

        const petal = new THREE.Mesh(geometry, material);
        pivot.add(petal);

        // Malla geométrica visible, como un delicado entramado de cristal.
        const wire = new THREE.LineSegments(
          new THREE.WireframeGeometry(geometry),
          new THREE.LineBasicMaterial({
            color: 0xffedf5,
            transparent: true,
            opacity: 0.34,
            depthWrite: false
          })
        );
        wire.scale.setScalar(1.003);
        pivot.add(wire);

        // Nervadura central luminosa.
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
          point.y += 0.010;
          veinPoints.push(point);
        }

        const vein = new THREE.Mesh(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3(veinPoints),
            42,
            0.008,
            5,
            false
          ),
          new THREE.MeshBasicMaterial({
            color: this.palette.vein,
            transparent: true,
            opacity: 0.92
          })
        );
        pivot.add(vein);

        // Bordes perlados de ambos lados del pétalo.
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
            point.y += 0.007;
            edgePoints.push(point);
          }

          const edge = new THREE.Mesh(
            new THREE.TubeGeometry(
              new THREE.CatmullRomCurve3(edgePoints),
              36,
              0.0055,
              4,
              false
            ),
            new THREE.MeshBasicMaterial({
              color: this.palette.edge,
              transparent: true,
              opacity: 0.78
            })
          );
          pivot.add(edge);
        }

        // Pequeño destello en la punta de cada pétalo.
        const tip = new THREE.Mesh(
          new THREE.SphereGeometry(0.018, 10, 8),
          new THREE.MeshBasicMaterial({
            color: this.palette.tip,
            transparent: true,
            opacity: 0.88
          })
        );
        tip.position.copy(
          this.petalPoint(
            0.985,
            0,
            layer.length,
            layer.width,
            layer.cup,
            layer.curve
          )
        );
        pivot.add(tip);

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
        color: this.palette.center,
        roughness: 0.22,
        metalness: 0.03,
        clearcoat: 1.0,
        emissive: 0x9b547c,
        emissiveIntensity: 0.9
      })
    );
    this.head.add(center);

    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 20, 16),
      new THREE.MeshBasicMaterial({
        color: this.palette.center,
        transparent: true,
        opacity: 0.08,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.head.add(halo);
    this.halo = halo;

    // Estambres dorados y anteras naranja rojizas, contrastantes con el centro.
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
          color: this.palette.filament
        })
      );
      this.head.add(filament);

      const anther = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 12, 10),
        new THREE.MeshPhysicalMaterial({
          color: this.palette.anther,
          emissive: 0x9f3d18,
          emissiveIntensity: 1.15,
          roughness: 0.22,
          clearcoat: 1.0
        })
      );
      anther.position.copy(end);
      this.head.add(anther);
    }

    // Polen visible de forma sutil; más adelante tendrá una reacción al movimiento.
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
        color: this.palette.pollen,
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
      const closedAngle = Math.PI / 2;
      const openAngle = 0.12;
      const layerAdjustment =
        petal.layerIndex === 0 ? 0 : -0.12;

      petal.pivot.rotation.z = THREE.MathUtils.lerp(
        closedAngle,
        openAngle + layerAdjustment,
        t
      );

      petal.pivot.rotation.x =
        Math.sin(petal.angle * 2) * 0.10;

      petal.pivot.rotation.y =
        Math.cos(petal.angle * 3) * 0.07;

      petal.pivot.position.y =
        Math.sin(t * Math.PI) * 0.025;

      // Se conserva la transparencia original de los pétalos.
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
