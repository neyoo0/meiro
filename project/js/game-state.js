export const state = {
  // 現在の画面: 'title' | 'settings' | 'game' | 'pause' | 'clear'
  currentScreen: 'title',

  // 音量
  bgmVolume: 0.7,
  seVolume: 0.8,

  // 傾き (ラジアン相当の値)
  tilt: { x: 0, z: 0 },

  // ボール速度・位置
  ball: {
    vx: 0,
    vz: 0,
    mesh: null,     // Three.js Mesh
    radius: 0.4,
  },

  // Three.js オブジェクト
  scene: null,
  camera: null,
  renderer: null,
  mazeModel: null,
  ballModel: null,

  // 衝突判定用ボックス一覧
  colliders: [],

  // ゴール位置
  goalPosition: null,
  goalRadius: 2.0,

  // ゲーム状態
  isPaused: false,
  isCleared: false,

  // 物理パラメータ
  physics: {
    accel: 8.0,
    friction: 0.982,
    bounce: 0.18,
    maxSpeed: 4.5,
    tiltStep: 0.20,
    tiltClamp: 1.0,
    tiltReturn: 0.12,
  },
};
