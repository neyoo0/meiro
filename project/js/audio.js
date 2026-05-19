import { state } from './game-state.js';

const bgmTracks = {
  title: 'BGM/タイトル.mp3',
  settings: 'BGM/設定.mp3',
  game: 'BGM/ステージ1.mp3',
  clear: 'BGM/クリア画面.mp3',
};

let currentBGM = null;
let currentBGMKey = null;
let hitAudio = null;
let isHitting = false;  // 壁に触れている間はtrue

export function initAudio() {
  hitAudio = new Audio('効果音/衝突音.mp3');
  hitAudio.volume = state.seVolume;
}

export function playBGM(key) {
  if (currentBGMKey === key) return;
  if (currentBGM) {
    currentBGM.pause();
    currentBGM.currentTime = 0;
  }
  const src = bgmTracks[key];
  if (!src) return;
  const audio = new Audio(src);
  audio.loop = true;
  audio.volume = state.bgmVolume;
  audio.play().catch(() => {});
  currentBGM = audio;
  currentBGMKey = key;
}

export function stopBGM() {
  if (currentBGM) {
    currentBGM.pause();
    currentBGM.currentTime = 0;
    currentBGM = null;
    currentBGMKey = null;
  }
}

export function setBGMVolume(v) {
  state.bgmVolume = v;
  if (currentBGM) currentBGM.volume = v;
}

export function setSEVolume(v) {
  state.seVolume = v;
  if (hitAudio) hitAudio.volume = v;
}

export function playHit(intensity = 1.0) {
  if (isHitting) return;   // 壁接触中は鳴らさない
  if (!hitAudio) return;
  isHitting = true;        // 接触フラグON
  const snd = hitAudio.cloneNode();
  snd.volume = Math.min(1, state.seVolume * (0.5 + intensity * 0.5));
  snd.play().catch(() => {});
}

// physics.js からフレームごとに呼ぶ：壁に触れていないフレームでフラグをOFF
export function notifyWallExit() {
  isHitting = false;
}
