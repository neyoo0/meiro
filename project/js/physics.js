import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js';
import { state } from './game-state.js';
import { playHit, notifyWallExit } from './audio.js';

const _ballSphere   = new THREE.Sphere();
const _closestPoint = new THREE.Vector3();
const _pushDir      = new THREE.Vector3();

export function updatePhysics(dt) {
  if (state.isPaused || state.isCleared) return;
  if (!state.ball.mesh) return;

  const p    = state.physics;
  const ball = state.ball;
  const pos  = ball.mesh.position;

  // 真上視点: tilt.x(W/S) → -Z/+Z、tilt.z(A/D) → -X/+X
  ball.vx += state.tilt.z * p.accel * dt;
  ball.vz += state.tilt.x * p.accel * dt;

  ball.vx *= Math.pow(p.friction, dt * 60);
  ball.vz *= Math.pow(p.friction, dt * 60);

  const speed = Math.hypot(ball.vx, ball.vz);
  if (speed > p.maxSpeed) {
    const ratio = p.maxSpeed / speed;
    ball.vx *= ratio;
    ball.vz *= ratio;
  }

  pos.x += ball.vx * dt;
  pos.z += ball.vz * dt;

  _ballSphere.center.copy(pos);
  _ballSphere.radius = ball.radius;

  let hitThisFrame = false;

  for (const box of state.colliders) {
    if (!box.intersectsSphere(_ballSphere)) continue;

    box.clampPoint(pos, _closestPoint);
    _pushDir.subVectors(pos, _closestPoint);

    const dist = _pushDir.length();
    if (dist < 0.0001) {
      _pushDir.set(0, 0, 1);
    } else {
      _pushDir.divideScalar(dist);
    }

    const overlap = ball.radius - dist;
    if (overlap > 0) {
      pos.x += _pushDir.x * overlap;
      pos.z += _pushDir.z * overlap;

      const dot = ball.vx * _pushDir.x + ball.vz * _pushDir.z;
      if (dot < 0) {
        const intensity = Math.abs(dot) / p.maxSpeed;
        ball.vx -= (1 + p.bounce) * dot * _pushDir.x;
        ball.vz -= (1 + p.bounce) * dot * _pushDir.z;
        playHit(intensity);
        hitThisFrame = true;
      }
    }
  }

  if (!hitThisFrame) notifyWallExit();

  ball.mesh.position.set(pos.x, pos.y, pos.z);

  if (speed > 0.05) {
    const rollAngle = speed * dt * 2;
    const axis = new THREE.Vector3(-ball.vz, 0, ball.vx).normalize();
    ball.mesh.rotateOnWorldAxis(axis, rollAngle);
  }
}

export function resetBallToStart() {
  const ball = state.ball;
  ball.vx = 0;
  ball.vz = 0;
  state.tilt.x = 0;
  state.tilt.z = 0;
  state.isCleared = false;

  if (ball.mesh) {
    const startPos = state.startPosition ?? new THREE.Vector3(0, 0.5, 0);
    ball.mesh.position.copy(startPos);
    ball.mesh.position.y = startPos.y + ball.radius;
    ball.mesh.rotation.set(0, 0, 0);
  }
}
