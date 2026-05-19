import { state } from './game-state.js';
import { resetBallToStart } from './physics.js';
import { showScreen } from './ui.js';
import { playBGM } from './audio.js';

export function initStage1() {
  resetBallToStart();
}

export function checkGoal() {
  if (state.isCleared) return;
  if (!state.goalPosition || !state.ball.mesh) return;

  const dist = state.ball.mesh.position.distanceTo(state.goalPosition);
  if (dist < state.goalRadius) {
    state.isCleared = true;
    playBGM('clear');
    // 少し間を置いてクリア画面へ
    setTimeout(() => {
      showScreen('clear');
    }, 600);
  }
}
