import { adaptiveRender } from "../showroom/resolution";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { prepareStage, portraitFov, portraitOffset } from "../showroom/lighting.js";

function sculptRobotMaterials(model) {
  model.traverse((node) => {
    if (!node.isMesh) return;
    node.castShadow = true;
    node.receiveShadow = true;
    const mats = Array.isArray(node.material) ? node.material : [node.material];
    node.material = mats.length === 1 ? mats[0].clone() : mats.map((m) => m.clone());
    const cloned = Array.isArray(node.material) ? node.material : [node.material];
    for (const m of cloned) {
      const name = (m.name || "").toLowerCase();
      const lum = m.color ? m.color.r * 0.299 + m.color.g * 0.587 + m.color.b * 0.114 : 0.5;
      if (name.includes("visor") || name.includes("glass")) {
        m.color?.set(0x060b14);
        m.roughness = 0.13;
        m.metalness = 0.56;
      } else if (name.includes("ceramic") || lum > 0.48) {
        m.color?.set(0xdbe6ee);
        m.roughness = 0.28;
        m.metalness = 0.39;
      } else {
        m.color?.set(0x16202c);
        m.roughness = 0.33;
        m.metalness = 0.5;
      }
    }
  });
}

function makeContactShadowTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(2, 7, 17, 0.82)");
  grad.addColorStop(1, "rgba(2, 7, 17, 0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function buildRibbon(points, color, radius = 0.011, dashed = false) {
  if (!points || points.length < 2) return null;
  const pts = points.map(([x, y]) => new THREE.Vector3(x, y, dashed ? 0.008 : 0.012));
  // Deduplicate consecutive identical points
  const clean = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (pts[i].distanceToSquared(clean[clean.length - 1]) > 1e-6) clean.push(pts[i]);
  }
  if (clean.length < 2) return null;
  if (dashed) {
    const geo = new THREE.BufferGeometry().setFromPoints(clean);
    const mat = new THREE.LineDashedMaterial({
      color,
      dashSize: 0.14,
      gapSize: 0.09,
      transparent: true,
      opacity: 0.86,
    });
    const line = new THREE.Line(geo, mat);
    line.computeLineDistances();
    return line;
  }
  const curve = new THREE.CatmullRomCurve3(clean);
  const segs = Math.min(240, Math.max(24, clean.length * 2));
  const geo = new THREE.TubeGeometry(curve, segs, radius, 7, false);
  return new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92 })
  );
}

export async function makeEye(canvas, signal, cfg, tracking = false) {
  signal.throwIfAborted();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const renderView = adaptiveRender(renderer);
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(48, 1, 0.03, 60);
  camera.up.set(0, 0, 1);

  const stage = prepareStage(scene, renderer, false, tracking);
  const targetHeight = cfg.body === "g1" ? 0.78 : 1.02;
  const vertical = new THREE.Vector3(0, 0, 1);
  const initialOffset = portraitOffset(targetHeight);

  const defaultGlbBase =
    (typeof import.meta !== "undefined" && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL.replace(/\/?$/, "/")
      : "./") + "robots/";
  const glbBase =
    (typeof window !== "undefined" && window.__OMEGA_GLB_BASE__) ||
    defaultGlbBase;
  const glbUrl = cfg.visual ?? (glbBase + (cfg.body === "a3" ? "a3/robot.glb" : "g1.glb"));
  const model = (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(glbUrl)).scene;
  sculptRobotMaterials(model);

  const links = cfg.bodyNames.flatMap((name, i) => {
    const node = model.getObjectByName(name);
    return node ? [[node, i]] : [];
  });
  // Multiple hinge joints may drive one rigid link (e.g. SIH2300).
  const missing = cfg.visual
    ? cfg.tracked.some(name => !model.getObjectByName(name))
    : links.length < cfg.qids.length;
  if (missing) throw Error("Missing robot visual frames");
  const meshBasis = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), cfg.zUp ? 0 : Math.PI / 2);
  scene.add(model);

  // Soft ground shadow pool tracking the pelvis
  const bodyShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.75),
    new THREE.MeshBasicMaterial({
      map: makeContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.75,
    })
  );
  bodyShadow.position.z = 0.004;
  scene.add(bodyShadow);

  const ghost = tracking ? model.clone(true) : null;
  const ghostMaterial =
    ghost &&
    new THREE.MeshBasicMaterial({
      color: 0x64efd2,
      transparent: true,
      opacity: 0.23,
      depthWrite: false,
    });
  const ghostLinks = ghost ? links.map(([node, i]) => [ghost.getObjectByName(node.name), i]) : [];
  if (ghost) {
    ghost.traverse((node) => {
      if (node.isMesh) {
        node.material = ghostMaterial;
        node.castShadow = false;
        node.receiveShadow = false;
      }
    });
    scene.add(ghost);
  }

  let trailGroup = new THREE.Group();
  scene.add(trailGroup);
  function clearTrails() {
    trailGroup.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose?.();
    });
    scene.remove(trailGroup);
    trailGroup = new THREE.Group();
    scene.add(trailGroup);
  }
  function setTrails(measuredXY, referenceXY) {
    clearTrails();
    const m = buildRibbon(measuredXY, 0x64efd2, 0.012, false);
    const r = buildRibbon(referenceXY, 0xffaa6b, 0.009, true);
    if (r) trailGroup.add(r);
    if (m) trailGroup.add(m);
  }

  const target = new THREE.Vector3(),
    offset = new THREE.Vector3(),
    ray = new THREE.Ray();
  const ceiling = scene.getObjectByName("facilityCeiling");
  const racks = tracking
    ? []
    : [
        ...(cfg.racks || []),
        ["east_header", 9.35, 0.5, 0.45, 1.85],
      ].map(
        ([, x, y, hx, hy]) =>
          new THREE.Box3(
            new THREE.Vector3(x - hx - 0.35, y - hy - 0.35, 0),
            new THREE.Vector3(x + hx + 0.35, y + hy + 0.35, 3.55)
          )
      );
  let width = 0,
    height = 0;
  let azimuth = tracking ? 0.68 : 0,
    elevation = 0.06,
    zoom = tracking ? 1.04 : 1.0,
    preset = "orbit",
    viewOffsetX = 0;

  function setPreset(mode) {
    preset = mode;
    elevation = 0.06;
    zoom = tracking ? 1.04 : 1.0;
    if (mode === "orbit") azimuth = tracking ? 0.68 : 0;
    else if (mode === "front") azimuth = 0.18;
    else if (mode === "side") azimuth = Math.PI / 2 + 0.18;
    else if (mode === "top") {
      azimuth = 0;
      elevation = 3.6;
      zoom = 1.15;
    }
  }

  function draw(s, angle = "chase", overlay = true, split = false) {
    const w = canvas.clientWidth || canvas.width,
      h = canvas.clientHeight || canvas.height;
    if (!w || !h) return;
    if (w !== width || h !== height) {
      width = w;
      height = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    model.visible = angle !== "eye";
    bodyShadow.visible = model.visible;
    const fov = model.visible ? portraitFov : 50;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    if (viewOffsetX !== 0 && model.visible) {
      camera.setViewOffset(w, h, viewOffsetX, 0, w, h);
    } else {
      camera.clearViewOffset();
    }

    for (const [node, i] of links) {
      node.position.fromArray(s.linkPositions, 3 * i);
      const q = s.linkRotations,
        index = 4 * i;
      node.quaternion.set(q[index + 1], q[index + 2], q[index + 3], q[index]).multiply(meshBasis);
    }
    const hasWorldRoot =
      s.linkPositions.length >= 6 &&
      Math.abs(s.linkPositions[0]) < 1e-6 &&
      Math.abs(s.linkPositions[1]) < 1e-6 &&
      Math.abs(s.linkPositions[2]) < 1e-6;
    const pelvisX = hasWorldRoot ? s.linkPositions[3] : s.linkPositions[0],
      pelvisY = hasWorldRoot ? s.linkPositions[4] : s.linkPositions[1];
    bodyShadow.position.set(pelvisX, pelvisY, 0.004);

    if (ghost) {
      ghost.visible = model.visible && overlay && Boolean(s.referencePositions);
      if (ghost.visible) {
        for (const [node, i] of ghostLinks) {
          node.position.fromArray(s.referencePositions, 3 * i);
          const q = s.referenceRotations,
            k = 4 * i;
          node.quaternion.set(q[k + 1], q[k + 2], q[k + 3], q[k]).multiply(meshBasis);
        }
      }
    }

    // Keep shadow-casting directional key centered on the robot's current position
    const trackCenterX = tracking ? pelvisX : s.xy[0];
    const trackCenterY = tracking ? pelvisY : s.xy[1];
    stage.sun.target.position.set(trackCenterX, trackCenterY, 0.7);
    stage.sun.position.set(trackCenterX + 3.4, trackCenterY - 3.8, 7.4);

    if (model.visible) {
      target.set(trackCenterX, trackCenterY, targetHeight);
      if (angle === "poster") {
        offset.set(3.05, 1.72, 0.68);
      } else if (preset === "top") {
        offset.set(-0.01, -0.01, 4.6 * (targetHeight / 0.78) * zoom);
      } else {
        offset.copy(initialOffset).applyAxisAngle(vertical, s.yaw + azimuth).multiplyScalar(zoom);
        offset.z += elevation * zoom;
      }
      for (let lift = 0; lift < 18; lift++) {
        ray.set(target, offset.clone().normalize());
        if (
          !racks.some((box) => {
            const hit = ray.intersectBox(box, new THREE.Vector3());
            return hit && hit.distanceTo(target) < offset.length();
          })
        )
          break;
        offset.z += 0.32;
      }
      camera.position.copy(target).add(offset);
      camera.lookAt(target);
      if (ghost?.visible) {
        // Separate along camera right so orbiting keeps the poses aligned.
        const right = new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion);
        ghost.position.copy(right).multiplyScalar(split ? -1.12 : 0);
        if (split) {
          camera.position.addScaledVector(right,-0.56);
          camera.position.addScaledVector(offset,Math.max(0,0.93/camera.aspect-1));
        }
      }
    } else {
      camera.position.fromArray(s.eye);
      camera.lookAt(
        s.eye[0] + Math.cos(s.eyeYaw),
        s.eye[1] + Math.sin(s.eyeYaw),
        s.eye[2] - Math.tan((11 * Math.PI) / 180)
      );
    }
    if (ceiling) ceiling.visible = !model.visible || camera.position.z < 3.4;
    renderView(scene, camera);
  }

  return {
    draw,
    setTrails,
    clearTrails,
    setPreset,
    setViewOffsetX(px) {
      viewOffsetX = px;
    },
    setOrbitAngles(az, el = 0.06, zm = 1.0) {
      preset = "orbit";
      azimuth = az;
      elevation = el;
      zoom = zm;
    },
    orbit(horizontal, vert = 0) {
      if (preset === "top") preset = "orbit";
      azimuth += horizontal;
      elevation = THREE.MathUtils.clamp(elevation + vert, -0.5, 3.2);
    },
    zoomBy(factor) {
      zoom = THREE.MathUtils.clamp(zoom * factor, 0.58, 2.3);
    },
    pickLink(clientX, clientY) {
      const bounds = canvas.getBoundingClientRect();
      const pointer = new THREE.Vector2(
        (2 * (clientX - bounds.left)) / bounds.width - 1,
        1 - (2 * (clientY - bounds.top)) / bounds.height
      );
      const picker = new THREE.Raycaster();
      picker.setFromCamera(pointer, camera);
      let node = picker.intersectObject(model, true)[0]?.object;
      while (node) {
        const link = links.find(([object]) => object === node);
        if (link) return link[1];
        node = node.parent;
      }
      return null;
    },
    horizontalForce(dx, dy) {
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
      right.z = 0;
      right.normalize();
      const forward = new THREE.Vector3().crossVectors(vertical, right);
      const force = right.multiplyScalar(dx).addScaledVector(forward, -dy).multiplyScalar(1.5);
      force.clampLength(0, 110);
      return force.toArray();
    },
    dispose() {
      clearTrails();
      stage.dispose();
      scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        o.geometry?.dispose();
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
        else o.material?.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
