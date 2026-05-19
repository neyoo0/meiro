import * as THREE from 'three';
import { state } from './game-state.js';

export function initScene() {
  const canvas = document.getElementById('game-canvas');

  // レンダラー
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  state.renderer = renderer;

  // シーン
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000010);
  scene.fog = new THREE.FogExp2(0x000510, 0.025);
  state.scene = scene;

  // カメラ (2.5D 視点: 斜め上から)
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 300);
  camera.position.set(0, 22, 18);
  camera.lookAt(0, 0, 0);
  state.camera = camera;

  // 環境光
  const ambientLight = new THREE.AmbientLight(0x1a1040, 1.5);
  scene.add(ambientLight);

  // メイン指向性ライト
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
  dirLight.position.set(10, 20, 10);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(1024, 1024);
  dirLight.shadow.camera.near = 0.5;
  dirLight.shadow.camera.far = 100;
  dirLight.shadow.camera.left = -30;
  dirLight.shadow.camera.right = 30;
  dirLight.shadow.camera.top = 30;
  dirLight.shadow.camera.bottom = -30;
  scene.add(dirLight);

  // ネオン紫ポイントライト (迷路の雰囲気)
  const purpleLight = new THREE.PointLight(0x8b5cf6, 2.0, 40);
  purpleLight.position.set(0, 8, 0);
  scene.add(purpleLight);

  // 青系ポイントライト
  const blueLight = new THREE.PointLight(0x38bdf8, 1.5, 40);
  blueLight.position.set(-10, 6, -10);
  scene.add(blueLight);

  // 星パーティクル背景
  addStarParticles(scene);

  // リサイズ処理
  function onResize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (canvas.width !== w || canvas.height !== h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
  }
  window.addEventListener('resize', onResize);
  onResize();
}

function addStarParticles(scene) {
  const geo = new THREE.BufferGeometry();
  const count = 600;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3 + 0] = (Math.random() - 0.5) * 200;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 80 + 30;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 200;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.18,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.7,
  });
  scene.add(new THREE.Points(geo, mat));
}
