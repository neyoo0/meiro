import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js';
import { initScene } from './scene.js';
import { loadModels } from './model-loader.js';
import { initInput } from './input.js';
import { updatePhysics } from './physics.js';
import { updateCamera } from './camera.js';
import { checkGoal } from './stage1.js';
import { initUI, showScreen } from './ui.js';
import { state } from './game-state.js';

let lastTime = null;

async function main() {
  initUI();
  initScene();
  initInput();
  showScreen('title');

  try {
    await loadModels();
    console.log('[main] Models loaded.');
  } catch (err) {
    console.warn('[main] Model load failed:', err);
  }

  requestAnimationFrame(gameLoop);
}

function gameLoop(now) {
  requestAnimationFrame(gameLoop);

  const dt = lastTime === null ? 0 : Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  const screen = state.currentScreen;

  if (screen === 'game' && !state.isPaused && !state.isCleared) {
    updatePhysics(dt);
    checkGoal();
  }

  if (screen === 'game' || screen === 'pause') {
    updateCamera(dt);
    state.renderer.render(state.scene, state.camera);
    drawMinimap();
  }
}

function drawMinimap() {
  const canvas = document.getElementById('minimap');
  if (!canvas || !state.mazeModel || !state.ball.mesh) return;

  const ctx = canvas.getContext('2d');
  const W = canvas.width;   // 140
  const H = canvas.height;  // 140
  const R = W / 2;

  ctx.clearRect(0, 0, W, H);

  const mazeBox = new THREE.Box3().setFromObject(state.mazeModel);
  const mazeW = mazeBox.max.x - mazeBox.min.x;
  const mazeD = mazeBox.max.z - mazeBox.min.z;
  if (mazeW <= 0 || mazeD <= 0) return;

  const scale = Math.min((W * 0.86) / mazeW, (H * 0.86) / mazeD);
  const offX = (W - mazeW * scale) / 2;
  const offZ = (H - mazeD * scale) / 2;

  // 左90度回転: (x,z) → (z, W-x) に変換
  const toMapX = (wx, wz) => (wz - mazeBox.min.z) * scale + offZ;
  const toMapZ = (wx, wz) => W - ((wx - mazeBox.min.x) * scale + offX);

  // スタートが下・ゴールが上 → flipZ判定
  const flipZ = state.startPosition && state.goalPosition
    ? state.startPosition.z < state.goalPosition.z
    : false;

  // ── 円形クリップ
  ctx.save();
  ctx.beginPath();
  ctx.arc(R, R, R - 1, 0, Math.PI * 2);
  ctx.clip();

  // 背景
  ctx.fillStyle = 'rgba(8, 12, 28, 0.92)';
  ctx.fillRect(0, 0, W, H);

  // 壁
  for (const box of state.colliders) {
    const x1 = toMapX(box.min.x, box.min.z);
    const z1 = toMapZ(box.min.x, box.min.z);
    const x2 = toMapX(box.max.x, box.max.z);
    const z2 = toMapZ(box.max.x, box.max.z);

    const rx = Math.min(x1, x2);
    const rz = Math.min(z1, z2);
    const rw = Math.max(1.5, Math.abs(x2 - x1));
    const rh = Math.max(1.5, Math.abs(z2 - z1));

    ctx.fillStyle = 'rgba(150, 175, 255, 0.75)';
    ctx.fillRect(rx, rz, rw, rh);
  }

  // スタート（緑）
  if (state.startPosition) {
    const sx = toMapX(state.startPosition.x, state.startPosition.z);
    const sz = toMapZ(state.startPosition.x, state.startPosition.z);
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(sx, sz, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // ゴール（シアン）
  if (state.goalPosition) {
    const gx = toMapX(state.goalPosition.x, state.goalPosition.z);
    const gz = toMapZ(state.goalPosition.x, state.goalPosition.z);
    ctx.fillStyle = '#00ffcc';
    ctx.beginPath();
    ctx.arc(gx, gz, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // プレイヤー（黄）
  const bx = toMapX(state.ball.mesh.position.x, state.ball.mesh.position.z);
  const bz = toMapZ(state.ball.mesh.position.x, state.ball.mesh.position.z);
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(bx, bz, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // ラベル
  ctx.font = 'bold 8px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,255,204,0.85)';
  ctx.fillText('GOAL', R, 10);
  ctx.fillStyle = 'rgba(74,222,128,0.85)';
  ctx.fillText('START', R, H - 3);

  ctx.restore();

  // 外枠
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(R, R, R - 1, 0, Math.PI * 2);
  ctx.stroke();
}

main();
