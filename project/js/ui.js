import { state } from './game-state.js';
import { playBGM } from './audio.js';
import { initAudio, setBGMVolume, setSEVolume } from './audio.js';
import { initStage1 } from './stage1.js';

// 全画面要素のマップ
const screens = {
  title:    document.getElementById('screen-title'),
  settings: document.getElementById('screen-settings'),
  game:     document.getElementById('screen-game'),
  pause:    document.getElementById('screen-pause'),
  clear:    document.getElementById('screen-clear'),
};

export function showScreen(name) {
  Object.values(screens).forEach(el => el.classList.remove('active'));

  // ポーズはゲーム画面の上に重ねる
  if (name === 'pause') {
    screens.game.classList.add('active');
    screens.pause.classList.add('active');
  } else {
    screens[name]?.classList.add('active');
  }

  state.currentScreen = name;

  // BGM 切り替え
  if (name === 'title')    playBGM('title');
  if (name === 'settings') playBGM('settings');
  if (name === 'game')     playBGM('game');
  if (name === 'clear')    playBGM('clear');
}

export function initUI() {
  // 初回クリック/タップで音声コンテキスト開放
  document.addEventListener('pointerdown', () => {
    initAudio();
    playBGM('title');
  }, { once: true });

  // タイトル画面
  document.getElementById('btn-start').addEventListener('click', () => {
    initStage1();
    showScreen('game');
  });
  document.getElementById('btn-settings').addEventListener('click', () => {
    showScreen('settings');
  });

  // 設定画面
  const bgmSlider = document.getElementById('bgm-volume');
  const seSlider  = document.getElementById('se-volume');
  const bgmDisplay = document.getElementById('bgm-vol-display');
  const seDisplay  = document.getElementById('se-vol-display');

  bgmSlider.addEventListener('input', () => {
    setBGMVolume(parseFloat(bgmSlider.value));
    bgmDisplay.textContent = Math.round(bgmSlider.value * 100) + '%';
  });
  seSlider.addEventListener('input', () => {
    setSEVolume(parseFloat(seSlider.value));
    seDisplay.textContent = Math.round(seSlider.value * 100) + '%';
  });

  document.getElementById('btn-settings-back').addEventListener('click', () => {
    showScreen('title');
  });

  // ゲーム画面 ポーズボタン
  document.getElementById('btn-pause').addEventListener('click', () => {
    togglePause();
  });

  // ポーズ画面
  document.getElementById('btn-resume').addEventListener('click', () => {
    resumeGame();
  });
  document.getElementById('btn-pause-to-title').addEventListener('click', () => {
    state.isPaused = false;
    showScreen('title');
  });

  // クリア画面
  document.getElementById('btn-retry').addEventListener('click', () => {
    initStage1();
    showScreen('game');
  });
  document.getElementById('btn-clear-to-title').addEventListener('click', () => {
    showScreen('title');
  });

  // ESC キー
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape') {
      if (state.currentScreen === 'game') togglePause();
      else if (state.currentScreen === 'pause') resumeGame();
    }
  });

  // タイトル画面 星を生成
  generateTitleStars();
}

function togglePause() {
  if (state.isPaused) {
    resumeGame();
  } else {
    state.isPaused = true;
    showScreen('pause');
  }
}

function resumeGame() {
  state.isPaused = false;
  showScreen('game');
}

function generateTitleStars() {
  const container = document.getElementById('title-stars');
  if (!container) return;
  for (let i = 0; i < 80; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const size = Math.random() * 2.5 + 0.5;
    s.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      --d: ${(Math.random() * 3 + 1.5).toFixed(1)}s;
      --op: ${(Math.random() * 0.5 + 0.3).toFixed(2)};
      animation-delay: ${(Math.random() * 3).toFixed(1)}s;
    `;
    container.appendChild(s);
  }
}
