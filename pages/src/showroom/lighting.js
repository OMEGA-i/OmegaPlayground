import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { showroom } from './scene.js';

export const portraitFov = 34;
export function portraitOffset(height, yaw = 0) {
  return new THREE.Vector3(3.08, -0.74, 0.58)
    .applyAxisAngle(new THREE.Vector3(0, 0, 1), yaw)
    .multiplyScalar(height / 0.78);
}

export function prepareStage(scene, renderer, yUp = false, studioOnly = false) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const stage = new THREE.Scene();
  showroom(stage, true, studioOnly);
  scene.background = stage.background;
  scene.fog = stage.fog;

  const sky = stage.children.find((o) => o.isHemisphereLight);
  sky.position.set(0, 0, 1);

  const lights = stage.children.filter((o) => o.isDirectionalLight);
  const sun = lights[0];
  sun.target.position.set(0, 0, 0.7);
  sun.position.copy(sun.target.position).add(new THREE.Vector3(3.6, -4.2, 7.6));
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -7.5,
    right: 7.5,
    top: 7.5,
    bottom: -7.5,
    near: 0.2,
    far: 26,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0002;
  sun.shadow.normalBias = 0.01;

  const group = new THREE.Group();
  group.add(...stage.children.slice());
  if (yUp) group.rotation.x = -Math.PI / 2;
  scene.add(group, sun.target);

  const room = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const reflections = pmrem.fromScene(room, 0.05);
  scene.environment = reflections.texture;
  scene.environmentIntensity = 0.48;
  if (!yUp) scene.environmentRotation.x = Math.PI / 2;
  room.dispose();
  pmrem.dispose();

  return {
    sun,
    dispose() {
      sun.shadow.dispose();
      reflections.dispose();
    },
  };
}
