import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js';
import { state } from './game-state.js';

const LERP_SPEED = 8.0;
const _targetPos = new THREE.Vector3();

export function updateCamera(dt) {
  if (!state.ball.mesh || !state.camera) return;

  const ballPos = state.ball.mesh.position;
  const cam = state.camera;

  // 真上から見る（ボールの真上）
  _targetPos.set(ballPos.x, ballPos.y + 20, ballPos.z);

  cam.position.lerp(_targetPos, LERP_SPEED * dt);

  // 真下を向く・上方向を-Z（ゴール方向が画面上）
  cam.up.set(0, 0, -1);
  cam.lookAt(ballPos);
}
