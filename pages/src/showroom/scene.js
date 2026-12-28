import * as THREE from 'three';
import { addObstacles } from './obstacles.js';

export const dockWorld = [0, 0];

export function showroom(scene, patrol = false, studioOnly = false) {
  scene.background = new THREE.Color(studioOnly ? 0x132030 : 0x0d1826);
  scene.fog = new THREE.FogExp2(studioOnly ? 0x152336 : 0x0e1b2b, studioOnly ? 0.048 : 0.021);

  const hemi = new THREE.HemisphereLight(0xdff2ff, 0x1f3247, 0.84);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xfff4e0, 2.55);
  key.position.set(3.5, -4.5, 8.5);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x6ad6ff, 2.75);
  rim.position.set(-4.5, 3.8, 3.8);
  scene.add(rim);

  const group = addObstacles(scene, { studioOnly });
  const grid = new THREE.GridHelper(48, 96, 0x7cb6dc, 0x415e78);
  grid.rotation.x = Math.PI / 2;
  grid.position.z = 0.0015;
  if (Array.isArray(grid.material)) {
    grid.material.forEach((m, idx) => {
      m.transparent = true;
      m.opacity = idx === 0 ? 0.28 : 0.17;
    });
  } else {
    grid.material.transparent = true;
    grid.material.opacity = 0.22;
  }
  group.add(grid);

  if (patrol) {
    group.rotation.z = Math.PI;
    group.position.set(...dockWorld, 0);
    key.position.set(dockWorld[0] - 3.5, dockWorld[1] + 4.5, 8.5);
    key.target.position.set(...dockWorld, 0);
    scene.add(key.target);
  }
  return group;
}
