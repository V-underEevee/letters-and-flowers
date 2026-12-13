
import * as THREE from 'three';

export class Flower {
  constructor(type = 'lily', color = 0xe4c9df, initialBloom = 0.12) {
    this.type = type;
    this.color = new THREE.Color(color);
    this.group = new THREE.Group();
    this.head = new THREE.Group();
    this.petals = [];
    this.pollen = [];
    this.time = 0;
    this.bloom = initialBloom;

    this.createStem();
    this.createLeaves();

    this.group.add(this.head);
    this.head.position.y = 2.05;

    this.createPetals();
    this.createCenter();
    this.setBloom(initialBloom);
  }

  createStem() {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.025, 0.65, 0),
      new THREE.Vector3(-0.035, 1.35, 0.015),
      new THREE.Vector3(0, 2.08, 0)
    ]);

    const stem = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 48, 0.035, 10, false),
      new THREE.MeshStandardMaterial({
        color: 0x426f68,
        roughness: 0.55,
        emissive: 0x102d28,
        emissiveIntensity: 0.25
      })
    );

    this.group.add(stem);
  }

  createLeaves() {
    for (let i = 0; i < 3; i++) {
      const angle = i * Math.PI * 2 / 3 + 0.4;

      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0.48 + i * 0.23, 0),
        new THREE.Vector3(
          Math.cos(angle) * 0.55,
          0.9 + i * 0.18,
          Math.sin(angle) * 0.35
        ),
        new THREE.Vector3(
          Math.cos(angle) * 1.05,
          1.25 + i * 0.12,
          Math.sin(angle) * 0.55
        )
      );

      const leaf = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 28, 0.018, 6, false),
        new THREE.MeshStandardMaterial({
          color: 0x527f70,
          roughness: 0.7
        })
      );

      this.group.add(leaf);
    }
  }

  petalPoint(u, v, length, width, cup) {
    const y = u * length;
    const spread = Math.sin(Math.PI * u * 0.82) * width;
    const x = v * spread;
    const z = cup * (1 - v * v) * Math.sin(Math.PI * u);

    return new THREE.Vector3(x, y, z);
  }

  createPetalGeometry(length, width, cup) {
    const rows = 30;
    const cols = 16;

    const positions = [];
    const indices = [];
    const uvs = [];

    for (let i = 0; i <= rows; i++) {
      const u = i / rows;

      for (let j = 0; j <= cols; j++) {
        const v = j / cols * 2 - 1;
        const p = this.petalPoint(u, v, length, width, cup);

        positions.push(p.x, p.y, p.z);
        uvs.push(j / cols, u);
      }
    }

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const a = i * (cols + 1) + j;
        const b = a + cols + 1;

        indices.push(
          a, b, a + 1,
          b, b + 1, a + 1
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

  createPetals() {
    const isLily = this.type === 'lily';

    const count = 6;
    const length = isLily ? 1.28 : 1.12;
    const width = isLily ? 0.43 : 0.48;
    const cup = isLily ? 0.13 : 0.18;

    for (let i = 0; i < count; i++) {
      const pivot = new THREE.Group();

      pivot.rotation.y =
        i * Math.PI * 2 / count +
        (isLily ? 0 : Math.PI / 6);

      this.head.add(pivot);

      const geometry = this.createPetalGeometry(
        length,
        width,
        cup
      );

      const material = new THREE.MeshPhysicalMaterial({
        color: this.color,
        roughness: 0.38,
        metalness: 0.04,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.96,
        clearcoat: 0.45,
        clearcoatRoughness: 0.3,
        emissive: this.color,
        emissiveIntensity: 0.055
      });

      const petal = new THREE.Mesh(geometry, material);
      pivot.add(petal);

      const wire = new THREE.LineSegments(
        new THREE.WireframeGeometry(geometry),
        new THREE.LineBasicMaterial({
          color: 0xb9e6df,
          transparent: true,
          opacity: 0.31
        })
      );

      wire.scale.setScalar(1.002);
      pivot.add(wire);

      const veinPoints = [];

      for (let k = 0; k <= 24; k++) {
        const u = k / 24;

        veinPoints.push(
          this.petalPoint(u, 0, length, width, cup)
            .add(new THREE.Vector3(0, 0, 0.008))
        );
      }

      const vein = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(veinPoints),
          32,
          0.009,
          5,
          false
        ),
        new THREE.MeshBasicMaterial({
          color: 0xe9d9e8,
          transparent: true,
          opacity: 0.7
        })
      );

      pivot.add(vein);

      this.petals.push({
        pivot,
        length,
        index: i,
        count
      });
    }
  }

  createCenter() {
    const center = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 20, 16),
      new THREE.MeshStandardMaterial({
        color: 0xd6b879,
        roughness: 0.42,
        emissive: 0x6e4b1d,
        emissiveIntensity: 0.45
      })
    );

    this.head.add(center);

    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI * 2 / 6;

      const end = new THREE.Vector3(
        Math.cos(angle) * 0.34,
        0.48 + (i % 2) * 0.08,
        Math.sin(angle) * 0.34
      );

      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0.03, 0),
        new THREE.Vector3(
          end.x * 0.65,
          0.32,
          end.z * 0.65
        ),
        end
      );

      const filament = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 16, 0.012, 6, false),
        new THREE.MeshStandardMaterial({
          color: 0xe5c77d,
          emissive: 0x805b27,
          emissiveIntensity: 0.5
        })
      );

      this.head.add(filament);

      const anther = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 10, 8),
        new THREE.MeshStandardMaterial({
          color: 0xe7b85f,
          emissive: 0x8c551c,
          emissiveIntensity: 0.8
        })
      );

      anther.position.copy(end);
      this.head.add(anther);
    }

    const pollenGeometry = new THREE.BufferGeometry();
    const positions = [];

    for (let i = 0; i < 90; i++) {
      const r = 0.2 + Math.random() * 0.65;
      const a = Math.random() * Math.PI * 2;

      positions.push(
        Math.cos(a) * r,
        Math.random() * 0.85,
        Math.sin(a) * r
      );
    }

    pollenGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(positions, 3)
    );

    const pollen = new THREE.Points(
      pollenGeometry,
      new THREE.PointsMaterial({
        color: 0xf0d99a,
        size: 0.025,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );

    this.head.add(pollen);
    this.pollen.push(pollen);
  }

  setBloom(value) {
    this.bloom = THREE.MathUtils.clamp(value, 0, 1);

    const t = this.bloom;

    this.petals.forEach(({ pivot, index, count }) => {
      const angle = index * Math.PI * 2 / count;

      const closed = 0.12;
      const open = this.type === 'lily' ? 0.88 : 0.68;

      pivot.rotation.z = THREE.MathUtils.lerp(
        closed,
        open,
        t
      );

      pivot.rotation.x = Math.sin(angle) *
        THREE.MathUtils.lerp(0.08, 0.22, t);

      pivot.position.y = Math.sin(t * Math.PI) * 0.035;
    });

    this.pollen.forEach(points => {
      points.material.opacity = 0.08 + t * 0.55;
    });
  }

  update(delta) {
    this.time += delta;

    this.head.rotation.z = Math.sin(this.time * 0.7) * 0.018;

    this.pollen.forEach(points => {
      points.rotation.y += delta * 0.18;
    });
  }
}
