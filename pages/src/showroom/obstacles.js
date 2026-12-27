import * as THREE from 'three';

// Dark Architectural OMEGA Motion Studio & Smart Warehouse Scenery.
export function addObstacles(scene, { studioOnly = false } = {}) {
  const group = new THREE.Group();
  scene.add(group);

  const mat = (color, roughness = 0.78, metalness = 0.14, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

  // Matte dark slate-navy studio floor
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(56, 56),
    mat(0x1b293a, 0.83, 0.2)
  );
  ground.position.z = -0.012;
  ground.receiveShadow = true;
  group.add(ground);

  // Precision "+" registration marks across the studio floor (Z-up)
  const marks = [];
  const span = studioOnly ? 8 : 13;
  const step = studioOnly ? 1.0 : 1.5;
  for (let x = -span; x <= span; x += step) {
    for (let y = -span; y <= span; y += step) {
      for (const [a, b] of [[0.04, 0.0035], [0.0035, 0.04]]) {
        marks.push(
          x - a, y - b, 0.0025,
          x + a, y - b, 0.0025,
          x + a, y + b, 0.0025,
          x - a, y - b, 0.0025,
          x + a, y + b, 0.0025,
          x - a, y + b, 0.0025
        );
      }
    }
  }
  const markGeo = new THREE.BufferGeometry();
  markGeo.setAttribute('position', new THREE.Float32BufferAttribute(marks, 3));
  group.add(
    new THREE.Mesh(
      markGeo,
      new THREE.MeshBasicMaterial({
        color: 0x9ce3ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.34,
      })
    )
  );

  if (studioOnly) {
    // Subtle concentric metric rings for tracking & perturbation distance reference
    for (const r of [0.8, 1.8, 3.2]) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(r - 0.012, r + 0.012, 72),
        new THREE.MeshBasicMaterial({
          color: 0x64efd2,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: r === 0.8 ? 0.24 : 0.13,
        })
      );
      ring.position.z = 0.003;
      group.add(ring);
    }
    return group;
  }

  // Architectural Smart Facility / Showroom materials (dark Motion Studio palette)
  const walnut = mat(0x7c5c41, 0.62, 0.12);
  const basalt = mat(0x233346, 0.86, 0.18);
  const basaltTrim = mat(0x2e435b, 0.65, 0.3);
  const graphite = mat(0x141d28, 0.38, 0.56);
  const steelBlue = mat(0x27425e, 0.45, 0.42);
  const slateSofa = mat(0x314659, 0.84, 0.08);
  const sageSofa = mat(0x364d4b, 0.84, 0.08);
  const linen = mat(0xc8d2dc, 0.8, 0.06);
  const terracotta = mat(0xb36a52, 0.72, 0.08);
  const amberMat = mat(0xd8a24a, 0.55, 0.2);
  const leaf = mat(0x3d6854, 0.76, 0.06);
  const lampGlow = new THREE.MeshStandardMaterial({
    color: 0xffe4bd,
    emissive: 0xffb35c,
    emissiveIntensity: 0.7,
    roughness: 0.4,
  });

  function box(parent, size, pos, material) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    m.position.set(...pos);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function zone(x, y) {
    const g = new THREE.Group();
    g.position.set(x, y, 0);
    group.add(g);
    return g;
  }
  function platform(g, w, d) {
    box(g, [w + 0.08, d + 0.08, 0.018], [0, 0, 0.009], basaltTrim);
    box(g, [w, d, 0.026], [0, 0, 0.016], basalt);
  }
  function table(g, x, y, w, d, h) {
    box(g, [w, d, 0.075], [x, y, h], walnut);
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) {
        box(g, [0.065, 0.065, h], [x + a * (w / 2 - 0.11), y + b * (d / 2 - 0.11), h / 2], graphite);
      }
    }
  }
  function chair(g, x, y, rot = 0) {
    const c = new THREE.Group();
    c.position.set(x, y, 0);
    c.rotation.z = rot;
    g.add(c);
    box(c, [0.48, 0.48, 0.09], [0, 0, 0.46], sageSofa);
    box(c, [0.48, 0.075, 0.44], [0, 0.21, 0.71], sageSofa);
    for (const a of [-0.18, 0.18]) {
      for (const b of [-0.18, 0.18]) {
        box(c, [0.04, 0.04, 0.42], [a, b, 0.21], graphite);
      }
    }
  }
  function sofa(g, x, y, color) {
    box(g, [2.45, 0.94, 0.26], [x, y, 0.34], color);
    box(g, [2.45, 0.17, 0.62], [x, y + 0.39, 0.68], color);
    for (const a of [-1.14, 1.14]) box(g, [0.17, 0.94, 0.46], [x + a, y, 0.54], color);
    for (const a of [-0.7, 0, 0.7]) box(g, [0.64, 0.7, 0.11], [x + a, y - 0.05, 0.52], color);
  }
  function sign(x, y, code, title) {
    const g = zone(x, y);
    for (const a of [-1.32, 1.32]) box(g, [0.055, 0.055, 2.7], [a, 0, 1.35], graphite);
    box(g, [2.95, 0.09, 0.48], [0, 0, 2.6], graphite);
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0c1828';
    ctx.fillRect(0, 0, 768, 128);
    ctx.strokeStyle = '#365573';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 764, 124);
    ctx.fillStyle = '#64efd2';
    ctx.font = '600 30px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(code, 34, 77);
    ctx.fillStyle = '#eef5ff';
    ctx.font = '600 36px system-ui, sans-serif';
    ctx.fillText(title, 152, 79);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    for (const side of [-0.052, 0.052]) {
      const label = new THREE.Mesh(
        new THREE.PlaneGeometry(2.82, 0.43),
        new THREE.MeshBasicMaterial({ map: texture })
      );
      label.rotation.x = Math.PI / 2;
      if (side > 0) label.rotation.y = Math.PI;
      label.position.set(0, side, 2.6);
      g.add(label);
    }
  }
  function cylinder(g, r1, r2, h, x, y, z, material) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 18), material);
    m.rotation.x = Math.PI / 2;
    m.position.set(x, y, z);
    m.castShadow = true;
    g.add(m);
    return m;
  }
  function plant(g, x, y) {
    cylinder(g, 0.21, 0.16, 0.36, x, y, 0.18, graphite);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4;
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), leaf);
      m.scale.set(0.65, 1, 1.65);
      m.position.set(x + Math.cos(a) * 0.15, y + Math.sin(a) * 0.15, 0.54 + i * 0.06);
      g.add(m);
    }
  }
  function lamp(g, x, y) {
    cylinder(g, 0.18, 0.18, 0.035, x, y, 0.02, graphite);
    cylinder(g, 0.022, 0.022, 1.52, x, y, 0.78, graphite);
    cylinder(g, 0.19, 0.31, 0.34, x, y, 1.54, lampGlow);
  }

  // Four architectural islands framing the 4 m central cross aisles
  const living = zone(-5, 5);
  platform(living, 5.4, 5.4);
  sofa(living, 0, 1.4, slateSofa);
  table(living, 0, -0.1, 1.5, 0.75, 0.42);
  chair(living, -1.7, -1.4, Math.PI / 3);
  box(living, [2.4, 0.5, 0.52], [0, -2.2, 0.26], walnut);
  sign(-5, 8.2, '01 /', 'LIVING ZONE');

  const dining = zone(5, 5);
  platform(dining, 5.4, 5.4);
  table(dining, 0, 0, 2.1, 1.05, 0.76);
  for (const x of [-0.65, 0.65]) {
    chair(dining, x, 1.05, 0);
    chair(dining, x, -1.05, Math.PI);
  }
  box(dining, [2.8, 0.55, 0.86], [0, 2.2, 0.43], basaltTrim);
  sign(5, 8.2, '02 /', 'DINING ZONE');

  const bedroom = zone(-5, -5);
  platform(bedroom, 5.4, 5.4);
  box(bedroom, [2.1, 2.5, 0.3], [0, 0, 0.24], walnut);
  box(bedroom, [1.95, 2.35, 0.22], [0, 0, 0.5], linen);
  box(bedroom, [2.15, 0.12, 1.05], [0, 1.25, 0.53], walnut);
  box(bedroom, [1.96, 1.28, 0.045], [0, -0.5, 0.63], terracotta);
  for (const x of [-0.52, 0.52]) box(bedroom, [0.75, 0.45, 0.13], [x, 0.78, 0.68], linen);
  for (const x of [-1.55, 1.55]) table(bedroom, x, 0.7, 0.54, 0.54, 0.52);
  sign(-5, -8.2, '03 /', 'REST ZONE');

  const office = zone(5, -5);
  platform(office, 5.4, 5.4);
  table(office, 0, 1, 2.2, 0.85, 0.76);
  chair(office, 0, 0, Math.PI);
  box(office, [0.86, 0.06, 0.5], [0, 1.15, 1.1], graphite);
  box(office, [0.07, 0.18, 0.2], [0, 1.15, 0.86], graphite);
  sofa(office, 0, -1.8, sageSofa);
  sign(5, -8.2, '04 /', 'WORKSPACE');

  const wallMat = mat(0x1f2e40, 0.8, 0.22);
  for (const g of [living, dining, bedroom, office]) {
    box(g, [5.4, 0.1, 1.72], [0, 2.65, 0.86], wallMat);
    box(g, [0.1, 1.3, 1.72], [-2.65, 2.05, 0.86], wallMat);
    box(g, [0.9, 0.04, 0.62], [0, 2.58, 1.22], walnut);
    box(g, [0.78, 0.015, 0.5], [0, 2.55, 1.22], basaltTrim);
    plant(g, 2.15, 1.85);
  }
  for (const x of [-0.7, 0.65]) {
    const cushion = box(living, [0.46, 0.17, 0.42], [x, 1.64, 0.82], x < 0 ? terracotta : amberMat);
    cushion.rotation.y = x * 0.15;
  }
  lamp(living, -2.1, 1.5);
  lamp(bedroom, 2.1, -1.65);
  lamp(office, 2.1, -1.8);
  cylinder(dining, 0.11, 0.08, 0.26, 0, 0, 0.92, terracotta);

  // Dispatch / Welcome terminal
  const welcome = zone(0, -11);
  box(welcome, [3.4, 0.8, 0.94], [0, 0, 0.47], steelBlue);
  box(welcome, [3.55, 0.95, 0.08], [0, 0, 0.98], walnut);
  box(welcome, [3.4, 0.025, 0.08], [0, -0.413, 0.78], new THREE.MeshBasicMaterial({ color: 0x64efd2 }));
  sign(0, -12, '00 /', 'PATROL TERMINAL');

  // Perimeter high-bay warehouse racks
  const toteDark = mat(0x2b3d52, 0.68, 0.24);
  for (const x of [-10, 10]) {
    for (const y of [-4, 3]) {
      const rack = zone(x, y);
      for (const a of [-0.5, 0.5]) {
        for (const b of [-2.3, 0, 2.3]) {
          box(rack, [0.07, 0.07, 2.5], [a, b, 1.25], steelBlue);
        }
      }
      for (const z of [0.15, 1.05, 1.95]) {
        box(rack, [1.15, 4.8, 0.075], [0, 0, z], walnut);
        for (let j = 0; j < 4; j++) {
          box(rack, [0.8, 0.84, 0.5], [0, -1.8 + j * 1.2, z + 0.29], j % 2 ? toteDark : walnut);
          box(
            rack,
            [0.016, 0.28, 0.09],
            [x < 0 ? 0.411 : -0.411, -1.8 + j * 1.2, z + 0.32],
            new THREE.MeshBasicMaterial({ color: j % 2 ? 0x64efd2 : 0xffaa6b })
          );
        }
      }
    }
  }

  // Glowing 0.55 m station dwell beacons (placed at (-x, -y) so patrol z=PI rotation lands on exact world stations)
  const stationCoords = [
    [0, 0, 0x64efd2],     // Dock
    [0, 3, 0xffaa6b],     // Inbound
    [5.8, 0.6, 0x64efd2], // Inventory
    [1.2, 2.6, 0xffaa6b], // Dispatch
  ];
  for (const [sx, sy, col] of stationCoords) {
    const beacon = new THREE.Group();
    beacon.position.set(-sx, -sy, 0.004);
    const outer = new THREE.Mesh(
      new THREE.RingGeometry(0.525, 0.555, 64),
      new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true, opacity: 0.62 })
    );
    const fill = new THREE.Mesh(
      new THREE.CircleGeometry(0.54, 48),
      new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true, opacity: 0.09 })
    );
    const core = new THREE.Mesh(
      new THREE.CircleGeometry(0.06, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    core.position.z = 0.001;
    beacon.add(fill, outer, core);
    group.add(beacon);
  }

  return group;
}
