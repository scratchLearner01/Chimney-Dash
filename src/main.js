import Phaser from 'phaser';
import MainScene from './scenes/MainScene.js';
import { GAME_CONFIG } from './config/gameConfig.js';

new Phaser.Game({
  ...GAME_CONFIG,
  scene: [MainScene],
});
