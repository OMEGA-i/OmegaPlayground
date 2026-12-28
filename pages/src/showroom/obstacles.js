import * as THREE from 'three';

function makeEpoxyFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#182636';
  g.fillRect(0, 0, 512, 512);

  // Subtle industrial epoxy sheen variation across 2x2 concrete slabs
  for (let ty = 0; ty < 2; ty++) {
    for (let tx = 0; tx < 2; tx++) {
      const x0 = tx * 256, y0 = ty * 256;
      const grad = g.createLinearGradient(x0, y0, x0 + 256, y0 + 256);
      grad.addColorStop(0, (tx + ty) % 2 ? 'rgba(130, 178, 220, 0.045)' : 'rgba(18, 30, 46, 0.08)');
      grad.addColorStop(1, 'rgba(95, 145, 190, 0.02)');
      g.fillStyle = grad;
      g.fillRect(x0 + 2, y0 + 2, 252, 252);
    }
  }
  // Expansion joint seams
  g.strokeStyle = 'rgba(10, 18, 28, 0.72)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(256, 0); g.lineTo(256, 512);
  g.moveTo(0, 256); g.lineTo(512, 256);
  g.stroke();
  g.strokeStyle = 'rgba(124, 180, 224, 0.12)';
  g.lineWidth = 1;
  g.strokeRect(0.5, 0.5, 511, 511);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.anisotropy = 8;
  return tex;
}

function makeFloorStencilTexture(code, label, accentHex = '#64efd2') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 512, 160);
  g.strokeStyle = accentHex;
  g.globalAlpha = 0.55;
  g.lineWidth = 4;
  g.strokeRect(8, 16, 496, 128);
  g.fillStyle = 'rgba(10, 21, 35, 0.62)';
  g.fillRect(10, 18, 492, 124);
  g.globalAlpha = 0.92;
  g.fillStyle = accentHex;
  g.font = '700 32px Consolas, monospace';
  g.fillText(code, 28, 72);
  g.fillStyle = '#dcebfa';
  g.font = '700 34px system-ui, sans-serif';
  g.fillText(label, 28, 118);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGantryBannerTexture(code, title, subtitle, accent = '#64efd2') {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 192;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 1024, 0);
  bg.addColorStop(0, '#091423');
  bg.addColorStop(0.5, '#0f2136');
  bg.addColorStop(1, '#091423');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 192);

  g.strokeStyle = '#355472';
  g.lineWidth = 5;
  g.strokeRect(3, 3, 1018, 186);

  // Left accent bar
  g.fillStyle = accent;
  g.fillRect(18, 24, 10, 144);

  g.fillStyle = accent;
  g.font = '700 32px Consolas, monospace';
  g.fillText(code, 48, 74);

  g.fillStyle = '#f2f7ff';
  g.font = '700 44px system-ui, sans-serif';
  g.fillText(title, 180, 76);

  g.fillStyle = '#9bb5ce';
  g.font = '500 25px Consolas, monospace';
  g.fillText(subtitle, 48, 138);

  // Status pill on right
  g.fillStyle = 'rgba(100, 239, 210, 0.14)';
  g.fillRect(820, 44, 170, 50);
  g.strokeStyle = accent;
  g.lineWidth = 2.5;
  g.strokeRect(820, 44, 170, 50);
  g.fillStyle = accent;
  g.font = '700 23px Consolas, monospace';
  g.fillText('● ONLINE', 846, 77);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeKioskScreenTexture(header, rows, accent = '#64efd2') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const g = c.getContext('2d');
  g.fillStyle = '#071322';
  g.fillRect(0, 0, 512, 320);
  g.strokeStyle = '#2d4d6b';
  g.lineWidth = 6;
  g.strokeRect(3, 3, 506, 314);

  g.fillStyle = '#0f253c';
  g.fillRect(6, 6, 500, 54);
  g.fillStyle = accent;
  g.font = '700 22px Consolas, monospace';
  g.fillText(header, 22, 41);

  rows.forEach(([k, v, col], i) => {
    const y = 104 + i * 52;
    g.fillStyle = '#8fb0cc';
    g.font = '500 20px Consolas, monospace';
    g.fillText(k, 24, y);
    g.fillStyle = col || '#eef6ff';
    g.font = '700 22px Consolas, monospace';
    g.fillText(v, 260, y);
    g.strokeStyle = 'rgba(80, 120, 158, 0.25)';
    g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(22, y + 16); g.lineTo(490, y + 16); g.stroke();
  });

  // Mini waveform bar at bottom
  for (let i = 0; i < 22; i++) {
    const bh = 14 + ((i * 19) % 28);
    g.fillStyle = i % 5 === 0 ? '#ffaa6b' : accent;
    g.globalAlpha = 0.78;
    g.fillRect(24 + i * 21, 294 - bh, 13, bh);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Dark Architectural OMEGA Motion Studio & Smart Autonomous Logistics Facility.
export function addObstacles(scene, { studioOnly = false } = {}) {
  const group = new THREE.Group();
  scene.add(group);

  const mat = (color, roughness = 0.65, metalness = 0.22, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

  // Studio / Facility floor
  const floorMat = studioOnly
    ? mat(0x1b293a, 0.83, 0.2)
    : new THREE.MeshStandardMaterial({
        map: makeEpoxyFloorTexture(),
        roughness: 0.50,
        metalness: 0.24,
      });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(66, 66), floorMat);
  ground.position.z = -0.012;
  ground.receiveShadow = true;
  group.add(ground);

  // Precision "+" registration marks across the floor (Z-up)
  const marks = [];
  const span = studioOnly ? 8 : 13.5;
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
        opacity: studioOnly ? 0.34 : 0.25,
      })
    )
  );

  if (studioOnly) {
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

  // Note: scene.js rotates `group` by z = Math.PI in patrol mode so patrol world (wx, wy)
  // corresponds to group local (-wx, -wy). Build inside `world` sub-group pre-rotated by PI
  // so every coordinate below is authored directly in true Patrol World metres (wx, wy)!
  const world = new THREE.Group();
  world.rotation.z = Math.PI;
  group.add(world);

  // Industrial Robotics & Smart Warehouse PBR Palette
  const deckSlate = mat(0x1f3044, 0.72, 0.26);
  const deckTrim = mat(0x314b68, 0.48, 0.46);
  const steelUpright = mat(0x28435f, 0.42, 0.58);
  const steelDark = mat(0x131e2b, 0.36, 0.64);
  const brushedAlum = mat(0x8fa4ba, 0.30, 0.78);
  const rackBeam = mat(0xc9823b, 0.46, 0.32);
  const palletWood = mat(0x7c5d3f, 0.74, 0.08);
  const crateSlate = mat(0x2c4057, 0.62, 0.24);
  const crateSteel = mat(0x3c5570, 0.54, 0.32);
  const crateAmber = mat(0x9a6538, 0.66, 0.14);
  const toteTeal = mat(0x1f4e5f, 0.45, 0.28);
  const toteGraphite = mat(0x1b2838, 0.48, 0.34);
  const bollardYellow = mat(0xdca03a, 0.42, 0.28);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x7ec8ff,
    transparent: true,
    opacity: 0.22,
    roughness: 0.12,
    metalness: 0.1,
    transmission: 0.45,
  });
  const glowMint = new THREE.MeshBasicMaterial({ color: 0x64efd2 });
  const glowCoral = new THREE.MeshBasicMaterial({ color: 0xffaa6b });
  const glowWarm = new THREE.MeshBasicMaterial({ color: 0xfff1d6 });
  const laneLineMat = new THREE.MeshBasicMaterial({
    color: 0x64efd2,
    transparent: true,
    opacity: 0.26,
    side: THREE.DoubleSide,
  });
  const hazardLineMat = new THREE.MeshBasicMaterial({
    color: 0xffaa6b,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
  });

  function box(parent, size, pos, material, cast = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    m.position.set(...pos);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function cyl(parent, r1, r2, h, pos, material, axis = 'z', segs = 18) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, segs), material);
    if (axis === 'z') m.rotation.x = Math.PI / 2;
    else if (axis === 'x') m.rotation.z = Math.PI / 2;
    m.position.set(...pos);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function addBollard(parent, x, y) {
    cyl(parent, 0.11, 0.12, 0.04, [x, y, 0.02], steelDark, 'z', 16);
    cyl(parent, 0.062, 0.062, 0.86, [x, y, 0.45], bollardYellow, 'z', 16);
    cyl(parent, 0.065, 0.065, 0.12, [x, y, 0.70], steelDark, 'z', 16);
    cyl(parent, 0.065, 0.065, 0.12, [x, y, 0.46], steelDark, 'z', 16);
    cyl(parent, 0.056, 0.062, 0.04, [x, y, 0.89], glowCoral, 'z', 16);
  }

  function addBayDeck(wx, wy) {
    const g = new THREE.Group();
    g.position.set(wx, wy, 0);
    world.add(g);
    // Keep strictly within [-2.68, +2.68] (collision envelope is hx=2.70, hy=2.70)
    box(g, [5.32, 5.32, 0.036], [0, 0, 0.018], deckTrim, false);
    box(g, [5.18, 5.18, 0.044], [0, 0, 0.024], deckSlate, false);
    // Recessed corner LED strips & safety bollards
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        addBollard(g, sx * 2.42, sy * 2.42);
      }
    }
    return g;
  }

  // Modular Industrial Pallet Rack Unit (width along local X, depth along local Y)
  function addRackUnit(parent, lx, ly, rotZ, bays = 2, bayW = 1.85, depth = 0.96, levels = [0.22, 1.18, 2.14], height = 2.68) {
    const r = new THREE.Group();
    r.position.set(lx, ly, 0);
    r.rotation.z = rotZ;
    parent.add(r);

    const totalW = bays * bayW;
    const x0 = -totalW / 2;
    for (let i = 0; i <= bays; i++) {
      const ux = x0 + i * bayW;
      for (const uy of [-depth / 2, depth / 2]) {
        box(r, [0.075, 0.075, height], [ux, uy, height / 2], steelUpright);
        box(r, [0.14, 0.14, 0.025], [ux, uy, 0.03], steelDark, false);
      }
      // Horizontal & diagonal side truss bracing
      for (const z of [0.7, 1.65, 2.52]) {
        box(r, [0.04, depth - 0.06, 0.04], [ux, 0, z], steelDark);
      }
      const brace = box(r, [0.032, depth * 1.18, 0.032], [ux, 0, 1.18], steelDark, false);
      brace.rotation.x = 0.68;
    }

    for (let b = 0; b < bays; b++) {
      const cx = x0 + (b + 0.5) * bayW;
      for (let li = 0; li < levels.length; li++) {
        const z = levels[li];
        for (const uy of [-depth / 2 + 0.035, depth / 2 - 0.035]) {
          box(r, [bayW - 0.06, 0.055, 0.085], [cx, uy, z], rackBeam);
        }
        // Wire/slatted shelf deck
        box(r, [bayW - 0.1, depth - 0.1, 0.025], [cx, 0, z + 0.03], steelDark, false);

        // Stocked Euro-pallets & industrial smart totes/crates
        for (const slot of [-0.44, 0.44]) {
          const sx = cx + slot;
          const seed = Math.abs(Math.round(lx * 7 + ly * 11 + b * 5 + li * 3 + (slot > 0 ? 2 : 1)));
          // Euro pallet base
          box(r, [0.74, depth - 0.16, 0.075], [sx, 0, z + 0.08], palletWood);
          if (li === 1) {
            // Dual stacked KLT smart logistics totes
            const tm = seed % 2 === 0 ? toteTeal : toteGraphite;
            box(r, [0.68, depth - 0.24, 0.30], [sx, 0, z + 0.27], tm);
            box(r, [0.66, depth - 0.26, 0.26], [sx, 0, z + 0.56], toteGraphite);
            box(r, [0.22, 0.018, 0.055], [sx, depth / 2 - 0.11, z + 0.30], seed % 3 === 0 ? glowCoral : glowMint, false);
          } else {
            // Banded industrial cargo container
            const h = li === 2 ? 0.46 : 0.54;
            const cm = seed % 3 === 0 ? crateAmber : seed % 2 === 0 ? crateSlate : crateSteel;
            box(r, [0.70, depth - 0.22, h], [sx, 0, z + 0.12 + h / 2], cm);
            // Strapping bands + RFID status LED
            for (const bx of [-0.2, 0.2]) {
              box(r, [0.025, depth - 0.20, h + 0.01], [sx + bx, 0, z + 0.12 + h / 2], steelDark, false);
            }
            box(r, [0.18, 0.018, 0.05], [sx, depth / 2 - 0.10, z + 0.16 + h * 0.55], seed % 2 ? glowMint : glowCoral, false);
          }
        }
      }
    }
    return r;
  }

  function addGantrySign(parent, lx, ly, rotZ, code, title, subtitle, accent = '#64efd2') {
    const g = new THREE.Group();
    g.position.set(lx, ly, 0);
    g.rotation.z = rotZ;
    parent.add(g);

    for (const sx of [-1.68, 1.68]) {
      box(g, [0.075, 0.075, 2.86], [sx, 0, 1.43], steelDark);
    }
    box(g, [3.62, 0.11, 0.58], [0, 0, 2.72], steelDark);
    const tex = makeGantryBannerTexture(code, title, subtitle, accent);
    const panelMat = new THREE.MeshBasicMaterial({ map: tex });
    for (const side of [-0.06, 0.06]) {
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(3.48, 0.52), panelMat);
      plane.rotation.x = Math.PI / 2;
      if (side < 0) plane.rotation.y = Math.PI;
      plane.position.set(0, side, 2.72);
      g.add(plane);
    }
  }

  function addRollerConveyor(parent, lx, ly, rotZ, length = 3.6, width = 0.82) {
    const g = new THREE.Group();
    g.position.set(lx, ly, 0);
    g.rotation.z = rotZ;
    parent.add(g);

    const h = 0.74;
    // Side rails
    for (const sy of [-width / 2, width / 2]) {
      box(g, [length, 0.06, 0.11], [0, sy, h], steelUpright);
      box(g, [length, 0.03, 0.03], [0, sy, h + 0.065], brushedAlum, false);
    }
    // Support legs
    for (const sx of [-length / 2 + 0.25, 0, length / 2 - 0.25]) {
      for (const sy of [-width / 2 + 0.05, width / 2 - 0.05]) {
        box(g, [0.06, 0.06, h - 0.04], [sx, sy, (h - 0.04) / 2], steelDark);
      }
      box(g, [0.05, width - 0.06, 0.05], [sx, 0, 0.22], steelDark, false);
    }
    // Metallic rollers
    const count = Math.floor(length / 0.18);
    for (let i = 0; i < count; i++) {
      const rx = -length / 2 + 0.14 + i * 0.18;
      const roller = new THREE.Mesh(
        new THREE.CylinderGeometry(0.034, 0.034, width - 0.09, 12),
        brushedAlum
      );
      roller.position.set(rx, 0, h + 0.015);
      g.add(roller);
    }
    // Optical scanner arch over conveyor
    box(g, [0.16, 0.07, 0.74], [0.2, -width / 2 - 0.03, h + 0.37], steelDark);
    box(g, [0.16, 0.07, 0.74], [0.2, width / 2 + 0.03, h + 0.37], steelDark);
    box(g, [0.20, width + 0.14, 0.10], [0.2, 0, h + 0.75], steelDark);
    box(g, [0.04, width - 0.06, 0.025], [0.2, 0, h + 0.69], glowMint, false);

    // Totes moving on conveyor
    for (const [tx, col, led] of [[-1.05, toteTeal, glowMint], [0.22, crateAmber, glowCoral], [1.18, toteGraphite, glowMint]]) {
      box(g, [0.56, 0.48, 0.30], [tx, 0, h + 0.20], col);
      box(g, [0.016, 0.18, 0.07], [tx + 0.285, 0, h + 0.22], led, false);
    }
    return g;
  }

  function addTelemetryKiosk(parent, lx, ly, rotZ, header, rows, accent = '#64efd2') {
    const k = new THREE.Group();
    k.position.set(lx, ly, 0);
    k.rotation.z = rotZ;
    parent.add(k);

    box(k, [0.46, 0.36, 0.04], [0, 0, 0.04], steelDark, false);
    box(k, [0.11, 0.11, 1.18], [0, 0, 0.61], steelDark);
    const head = new THREE.Group();
    head.position.set(0, 0, 1.32);
    head.rotation.x = -0.22;
    k.add(head);
    box(head, [0.84, 0.07, 0.54], [0, 0, 0], steelUpright);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 0.47),
      new THREE.MeshBasicMaterial({ map: makeKioskScreenTexture(header, rows, accent) })
    );
    screen.rotation.x = Math.PI / 2;
    screen.position.set(0, -0.04, 0);
    head.add(screen);
  }

  // =========================================================================
  // 1. FOUR ARCHITECTURAL SMART LOGISTICS BAYS (exact +/-5, +/-5 collision footprints)
  // =========================================================================

  // BAY 01: (-5, +5) — INBOUND RECEIVING & CONVEYOR SORTATION (flanks Inbound (0, 4.6))
  const bayInbound = addBayDeck(-5, 5);
  addRollerConveyor(bayInbound, 1.52, -0.15, Math.PI / 2, 3.8, 0.84);
  addRackUnit(bayInbound, -0.95, 0.1, Math.PI / 2, 2, 2.05, 1.0, [0.22, 1.18, 2.12], 2.66);
  addTelemetryKiosk(bayInbound, 1.82, -2.05, Math.PI / 4, 'INBOUND GATE · 01', [
    ['STATION', 'INBOUND (0, 4.6m)', '#ffaa6b'],
    ['DWELL RULE', '3.0 s @ <=0.28m/s', '#64efd2'],
    ['CONVEYOR', 'ACTIVE · 24 TOTES', '#eef6ff'],
  ], '#ffaa6b');
  addGantrySign(bayInbound, 2.18, -0.1, Math.PI / 2, '01 /', 'INBOUND RECEIVING', 'AUTOMATED CONVEYOR · OPTICAL SCAN', '#ffaa6b');

  // BAY 02: (+5, +5) — DISPATCH & OUTBOUND STAGING (central ring island; north dock faces Dispatch (4.8, 8.6))
  const bayDispatch = addBayDeck(5, 5);
  addRollerConveyor(bayDispatch, -0.1, 1.52, 0, 3.7, 0.84);
  addRackUnit(bayDispatch, -0.1, -0.95, 0, 2, 2.05, 1.0, [0.22, 1.18, 2.12], 2.66);
  addTelemetryKiosk(bayDispatch, -1.92, 1.88, Math.PI * 0.75, 'DISPATCH HUB · 02', [
    ['STATION', 'DISPATCH (4.8,8.6)', '#ffaa6b'],
    ['CLEARANCE', '0 RACK CONTACTS', '#64efd2'],
    ['RING LOOP', 'CLOCKWISE · OK', '#eef6ff'],
  ], '#ffaa6b');
  addGantrySign(bayDispatch, -0.05, 2.20, Math.PI, '02 /', 'DISPATCH & SORT', 'OUTBOUND STAGING · TELEMETRY VERIFIED', '#ffaa6b');

  // BAY 03: (+5, -5) — SMART INVENTORY AS/RS MATRIX (directly across south avenue from Inventory (4.8, 0.0))
  const bayInventory = addBayDeck(5, -5);
  addRackUnit(bayInventory, 0.15, 1.55, Math.PI, 2, 2.12, 1.02, [0.22, 1.16, 2.10], 2.66);
  addRackUnit(bayInventory, 0.15, -0.95, Math.PI, 2, 2.12, 1.02, [0.22, 1.16, 2.10], 2.66);
  addTelemetryKiosk(bayInventory, -1.95, 1.95, Math.PI * 0.85, 'INVENTORY AS/RS · 03', [
    ['STATION', 'INVENTORY (4.8,0m)', '#64efd2'],
    ['DWELL GATE', '4.0 s · r<=0.55m', '#64efd2'],
    ['SKU BINS', '96 ACTIVE · SYNC', '#eef6ff'],
  ], '#64efd2');
  addGantrySign(bayInventory, 0.1, 2.22, Math.PI, '03 /', 'SMART INVENTORY', 'HIGH-DENSITY AS/RS · SKU VERIFICATION', '#64efd2');

  // BAY 04: (-5, -5) — ROBOTICS OPERATIONS & MISSION CONTROL (flanks Dock (0, 0))
  const bayOps = addBayDeck(-5, -5);
  // Glass-walled robotics control enclosure
  for (const px of [-1.05, 0.95]) {
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.04, 2.15), glassMat);
    glass.position.set(px, 2.15, 1.12);
    bayOps.add(glass);
  }
  for (const py of [0.15, 1.45]) {
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.22, 2.15), glassMat);
    glass.position.set(2.15, py, 1.12);
    bayOps.add(glass);
  }
  for (const mx of [-2.02, -0.05, 1.95, 2.15]) {
    box(bayOps, [0.065, 0.065, 2.24], [mx, 2.15, 1.12], steelDark);
  }
  // Curved Mission Control desk + dual widescreen displays
  box(bayOps, [2.6, 0.82, 0.06], [0, 0.75, 0.76], deckTrim);
  box(bayOps, [2.4, 0.68, 0.72], [0, 0.75, 0.38], steelDark);
  for (const [dx, rot, hdr] of [[-0.64, -0.14, 'MUJOCO · 200 Hz'], [0.64, 0.14, 'EGO RGB-D · 25 Hz']]) {
    const mon = new THREE.Group();
    mon.position.set(dx, 0.92, 1.14);
    mon.rotation.z = rot;
    bayOps.add(mon);
    box(mon, [1.12, 0.05, 0.62], [0, 0, 0], steelDark);
    const scr = new THREE.Mesh(
      new THREE.PlaneGeometry(1.04, 0.54),
      new THREE.MeshBasicMaterial({
        map: makeKioskScreenTexture(hdr, [
          ['POLICY', '50 Hz ONNX WBC', '#64efd2'],
          ['CLOCK', 'SHARED RGB-D/STATE', '#eef6ff'],
          ['CONTACTS', '0 / 4,417 SAMPLES', '#64efd2'],
        ]),
      })
    );
    scr.rotation.x = Math.PI / 2;
    scr.position.set(0, 0.032, 0);
    mon.add(scr);
  }
  // Humanoid battery & calibration cabinets at back of Bay 04
  for (const cx of [-1.35, 0, 1.35]) {
    box(bayOps, [1.08, 0.76, 2.05], [cx, -1.45, 1.05], steelUpright);
    box(bayOps, [0.92, 0.03, 1.72], [cx, -1.06, 1.06], steelDark);
    for (let s = 0; s < 4; s++) {
      box(bayOps, [0.62, 0.02, 0.045], [cx, -1.04, 0.52 + s * 0.38], s === 3 ? glowCoral : glowMint, false);
    }
  }
  addGantrySign(bayOps, 0.0, 2.22, Math.PI, '04 /', 'ROBOTICS OPS & SYNC', 'CLOSED-LOOP TELEMETRY · 25 Hz RGB-D', '#64efd2');

  // =========================================================================
  // 2. NORTH PORTAL (zone9 at wx=0, wy=+11) & PERIMETER HIGH-BAY RACKS (zone11..14)
  // =========================================================================
  const northGate = new THREE.Group();
  northGate.position.set(0, 11, 0);
  world.add(northGate);
  box(northGate, [3.48, 0.88, 1.04], [0, 0, 0.52], steelUpright);
  box(northGate, [3.54, 0.94, 0.08], [0, 0, 1.06], deckTrim);
  box(northGate, [3.36, 0.03, 0.07], [0, -0.455, 0.82], glowMint, false);
  addGantrySign(northGate, 0, -0.35, 0, '00 /', 'OMEGA LOGISTICS SECTOR', 'AUTONOMOUS HUMANOID PATROL CORRIDOR', '#64efd2');

  for (const wx of [-10, 10]) {
    for (const wy of [-3, 4]) {
      const perim = new THREE.Group();
      perim.position.set(wx, wy, 0);
      world.add(perim);
      const faceRot = wx > 0 ? Math.PI / 2 : -Math.PI / 2;
      addRackUnit(perim, 0, 0, faceRot, 2, 2.25, 1.02, [0.22, 1.15, 2.08, 2.95], 3.35);
    }
  }
  // East end corridor header facing down the Inventory aisle (x = +9.3, y = 0.5)
  const eastHeader = new THREE.Group();
  eastHeader.position.set(9.35, 0.5, 0);
  world.add(eastHeader);
  addGantrySign(eastHeader, 0, 0, Math.PI / 2, 'E2 /', 'INVENTORY CORRIDOR', 'AISLE CLEARANCE · 50 Hz TRACKING', '#64efd2');

  // =========================================================================
  // 3. ARCHITECTURAL SAFETY CORRIDOR MARKINGS, CHARGING DOCK & DWELL BEACONS
  // =========================================================================
  // Corridor safety boundary lines along the 4 m cross-aisles (outside +/-2.16 m)
  const laneSegs = [
    // North-South main avenue (x = +/-2.14, y in [2.35, 9.8])
    [-2.14, 6.1, 0.045, 7.4], [2.14, 5.0, 0.045, 5.3],
    // South avenue (x = +/-2.14, y in [-9.2, -2.35])
    [-2.14, -5.8, 0.045, 6.8], [2.14, -5.8, 0.045, 6.8],
    // East-West inventory avenue (y = +/-2.14, x in [2.35, 9.2])
    [5.75, -2.14, 6.8, 0.045], [5.0, 2.14, 5.3, 0.045],
    // West avenue (y = +/-2.14, x in [-9.1, -2.35])
    [-5.7, -2.14, 6.7, 0.045], [-5.7, 2.14, 6.7, 0.045],
    // North dispatch corridor (y = 7.86 & y = 9.55, x in [-2.14, 9.25])
    [5.0, 7.86, 5.5, 0.045], [3.55, 9.55, 11.4, 0.045],
    // East high-bay rack corridor (x = 7.86 & x = 9.26, y in [-2.14, 9.55])
    [7.86, 5.0, 0.045, 5.5], [9.26, 3.7, 0.045, 11.7],
  ];
  for (const [lx, ly, lw, ld] of laneSegs) {
    const seg = new THREE.Mesh(new THREE.PlaneGeometry(lw, ld), laneLineMat);
    seg.position.set(lx, ly, 0.003);
    world.add(seg);
  }
  // Central intersection corner brackets
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const h1 = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.05), hazardLineMat);
      h1.position.set(sx * 2.14 - sx * 0.2, sy * 2.14, 0.0035);
      const h2 = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.45), hazardLineMat);
      h2.position.set(sx * 2.14, sy * 2.14 - sy * 0.2, 0.0035);
      world.add(h1, h2);
    }
  }

  // Inductive Charging Pad at Dock (0, 0)
  const dockPad = new THREE.Group();
  dockPad.position.set(0, 0, 0.003);
  world.add(dockPad);
  box(dockPad, [1.24, 1.24, 0.014], [0, 0, 0.004], steelDark, false);
  box(dockPad, [1.10, 1.10, 0.018], [0, 0, 0.007], deckSlate, false);
  for (const s of [-0.48, 0.48]) {
    box(dockPad, [0.86, 0.03, 0.022], [0, s, 0.009], glowMint, false);
    box(dockPad, [0.03, 0.86, 0.022], [s, 0, 0.009], glowMint, false);
  }

  // Glowing 0.55 m station dwell beacons + floor stencil callouts around the clockwise ring loop
  const stations = [
    { x: 0, y: 0, col: 0x64efd2, hex: '#64efd2', code: 'ST-00', name: 'DOCK · CHARGE', ox: -1.18, oy: -0.82 },
    { x: 0, y: 4.6, col: 0xffaa6b, hex: '#ffaa6b', code: 'ST-01', name: 'INBOUND GATE', ox: -1.25, oy: 0.0 },
    { x: 4.8, y: 8.6, col: 0xffaa6b, hex: '#ffaa6b', code: 'ST-02', name: 'DISPATCH HUB', ox: 0.0, oy: 0.86 },
    { x: 4.8, y: 0, col: 0x64efd2, hex: '#64efd2', code: 'ST-03', name: 'INVENTORY DWELL', ox: 0.0, oy: -0.88 },
  ];
  for (const st of stations) {
    const beacon = new THREE.Group();
    beacon.position.set(st.x, st.y, 0.016);
    const outer = new THREE.Mesh(
      new THREE.RingGeometry(0.525, 0.56, 64),
      new THREE.MeshBasicMaterial({ color: st.col, side: THREE.DoubleSide, transparent: true, opacity: 0.76 })
    );
    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(0.24, 0.26, 48),
      new THREE.MeshBasicMaterial({ color: st.col, side: THREE.DoubleSide, transparent: true, opacity: 0.42 })
    );
    const fill = new THREE.Mesh(
      new THREE.CircleGeometry(0.54, 48),
      new THREE.MeshBasicMaterial({ color: st.col, side: THREE.DoubleSide, transparent: true, opacity: 0.11 })
    );
    const core = new THREE.Mesh(
      new THREE.CircleGeometry(0.065, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    core.position.z = 0.001;
    beacon.add(fill, outer, innerRing, core);
    world.add(beacon);

    // Floor stencil callout placard
    const stencil = new THREE.Mesh(
      new THREE.PlaneGeometry(1.36, 0.42),
      new THREE.MeshBasicMaterial({
        map: makeFloorStencilTexture(st.code, st.name, st.hex),
        transparent: true,
        depthWrite: false,
      })
    );
    stencil.position.set(st.x + st.ox, st.y + st.oy, 0.005);
    world.add(stencil);
  }

  // =========================================================================
  // 4. OVERHEAD INDUSTRIAL CEILING TRUSSES & LINEAR LED LUMINAIRES (z = 4.35 m)
  // =========================================================================
  const ceiling = new THREE.Group();
  ceiling.name = 'facilityCeiling';
  world.add(ceiling);
  const trussZ = 4.35;
  for (const ty of [-6, -2, 2, 6, 10]) {
    box(ceiling, [26, 0.14, 0.18], [1.5, ty, trussZ], steelDark, false);
    // Suspended linear warm-white + cyan edge LED light fixtures over the corridors
    for (const lx of [-5.5, 0, 5.0, 8.6]) {
      box(ceiling, [2.4, 0.18, 0.06], [lx, ty, trussZ - 0.14], steelUpright, false);
      box(ceiling, [2.28, 0.11, 0.025], [lx, ty, trussZ - 0.175], glowWarm, false);
    }
  }
  for (const tx of [-8, -2.15, 2.15, 8.6, 11]) {
    box(ceiling, [0.12, 24, 0.16], [tx, 1.5, trussZ + 0.14], steelDark, false);
  }

  return group;
}
