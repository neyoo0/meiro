import { state } from './game-state.js';

const TILT = 0.4;
let swipeStart = null;

export function initInput() {

  // ===== キーボード =====
  window.addEventListener('keydown', (e) => {
    if (state.currentScreen !== 'game' || state.isPaused) return;
    switch (e.key) {
      case 'w': case 'W': case 'ArrowUp':
        state.tilt.x = -TILT; break;  // 前（-Z方向）
      case 's': case 'S': case 'ArrowDown':
        state.tilt.x =  TILT; break;  // 後（+Z方向）
      case 'a': case 'A': case 'ArrowLeft':
        state.tilt.z = -TILT; break;  // 左（-X方向）
      case 'd': case 'D': case 'ArrowRight':
        state.tilt.z =  TILT; break;  // 右（+X方向）
    }
  });

  window.addEventListener('keyup', (e) => {
    switch (e.key) {
      case 'w': case 'W': case 'ArrowUp':
      case 's': case 'S': case 'ArrowDown':
        state.tilt.x = 0; break;
      case 'a': case 'A': case 'ArrowLeft':
      case 'd': case 'D': case 'ArrowRight':
        state.tilt.z = 0; break;
    }
  });

  // ===== スワイプ =====
  window.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    swipeStart = { x: t.clientX, y: t.clientY };
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!swipeStart || state.currentScreen !== 'game' || state.isPaused) return;
    const t = e.touches[0];
    const dx = t.clientX - swipeStart.x;
    const dy = t.clientY - swipeStart.y;
    const dead = 10;

    // スワイプ右 → +X、スワイプ下 → +Z（キーと同じ向き）
    state.tilt.z = Math.abs(dx) > dead ? Math.sign(dx) * TILT : 0;
    state.tilt.x = Math.abs(dy) > dead ? Math.sign(dy) * TILT : 0;
  }, { passive: true });

  window.addEventListener('touchend', () => {
    swipeStart = null;
    state.tilt.x = 0;
    state.tilt.z = 0;
  });
}
