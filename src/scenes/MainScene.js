import Phaser from 'phaser';
import {
  BACKGROUND_COLOR,
  ANTI_SKIP_CONFIG,
  AUDIO_CONFIG,
  BIRD_CONFIG,
  CHRISTMAS_STAR_CONFIG,
  DELIVERY_CONFIG,
  ENVIRONMENT_CONFIG,
  EXTRA_LIFE_CONFIG,
  GIFT_CONFIG,
  HOUSE_CONFIG,
  MISS_CONFIG,
  ROOFTOP_CONFIG,
  SCORING_CONFIG,
  SCROLL_SPEED_CONFIG,
} from '../config/gameConfig.js';
import ScrollingEnvironment from '../environment/ScrollingEnvironment.js';
import GiftDeliveryDetector from '../gifts/GiftDeliveryDetector.js';
import GiftLauncher from '../gifts/GiftLauncher.js';
import GiftMissTracker from '../gifts/GiftMissTracker.js';
import HouseSpawner from '../world/HouseSpawner.js';
import RooftopLandingSystem from '../world/RooftopLandingSystem.js';
import Santa from '../players/Santa.js';
import ScoringSystem from '../scoring/ScoringSystem.js';
import HUD from '../ui/HUD.js';
import BirdSpawner from '../obstacles/BirdSpawner.js';
import BirdCollisionSystem from '../systems/BirdCollisionSystem.js';
import ExtraLifeSystem from '../systems/ExtraLifeSystem.js';
import ChristmasStarSpawner from '../collectibles/ChristmasStarSpawner.js';
import StarCollectionSystem from '../systems/StarCollectionSystem.js';
import HouseSkipTracker from '../systems/HouseSkipTracker.js';
import BuildingCollisionSystem from '../systems/BuildingCollisionSystem.js';
import GameOverlay from '../ui/GameOverlay.js';
import TouchControls from '../ui/TouchControls.js';
import {
  ASSET_BASE_PATH,
  ASSET_FILES,
  AUDIO_BASE_PATH,
  AUDIO_FILES,
} from '../config/assetManifest.js';
import AudioManager from '../audio/AudioManager.js';

export default class MainScene extends Phaser.Scene {
  constructor() {
    super('MainScene');
  }

  init() {
    // Scene initialization hook.
  }

  preload() {
    for (const [key, filename] of Object.entries(ASSET_FILES)) {
      this.load.image(key, ASSET_BASE_PATH + filename);
    }
    for (const [key, filename] of Object.entries(AUDIO_FILES)) {
      this.load.audio(key, AUDIO_BASE_PATH + filename);
    }
  }

  create() {
    this.gameOver = false;
    this.gameState = 'ready';
    if (!this.game.audioManager) {
      this.game.audioManager = new AudioManager(this, AUDIO_CONFIG);
    }
    this.audioManager = this.game.audioManager;
    this.audioManager.attachScene(this);
    this.cameras.main.setBackgroundColor(BACKGROUND_COLOR);
    this.environment = new ScrollingEnvironment(this, ENVIRONMENT_CONFIG);
    this.houseSpawner = new HouseSpawner(this, HOUSE_CONFIG);
    this.santa = new Santa(this, {
      x: 220,
      y: this.cameras.main.centerY,
      movementSpeed: 360,
    });
    this.giftLauncher = new GiftLauncher(this, this.santa, this.environment, GIFT_CONFIG);
    this.touchControls = new TouchControls(this, {
      onMovement: (movement) => this.santa.setTouchMovement(movement),
      onGift: () => {
        if (this.gameState === 'playing') this.giftLauncher.requestRelease(this.time.now);
      },
    });
    this.deliveryDetector = new GiftDeliveryDetector(this, DELIVERY_CONFIG);
    this.giftMissTracker = new GiftMissTracker(this, MISS_CONFIG);
    this.houseSkipTracker = new HouseSkipTracker(
      this,
      this.santa,
      this.giftMissTracker,
      ANTI_SKIP_CONFIG,
    );
    this.extraLifeSystem = new ExtraLifeSystem(this, this.giftMissTracker, EXTRA_LIFE_CONFIG);
    this.christmasStarSpawner = new ChristmasStarSpawner(this, CHRISTMAS_STAR_CONFIG);
    this.starCollectionSystem = new StarCollectionSystem(
      this,
      this.santa,
      this.christmasStarSpawner,
      { eventName: CHRISTMAS_STAR_CONFIG.collectedEventName },
    );
    this.rooftopLandingSystem = new RooftopLandingSystem(this, ROOFTOP_CONFIG);
    this.scoringSystem = new ScoringSystem(this, SCORING_CONFIG);
    this.hud = new HUD(this, {
      missTracker: this.giftMissTracker,
      scoreEventName: SCORING_CONFIG.scoreEventName,
      comboEventName: SCORING_CONFIG.comboEventName,
      missEventName: MISS_CONFIG.eventName,
      extraLifeEventName: EXTRA_LIFE_CONFIG.updatedEventName,
      score: this.scoringSystem.score,
      multiplier: this.scoringSystem.multiplier,
      storedLives: this.extraLifeSystem.storedLives,
      maxStoredLives: EXTRA_LIFE_CONFIG.maxStoredLives,
    });
    this.birdSpawner = new BirdSpawner(this, BIRD_CONFIG);
    this.birdCollisionSystem = new BirdCollisionSystem(
      this,
      this.santa,
      this.birdSpawner,
      BIRD_CONFIG,
    );
    this.buildingCollisionSystem = new BuildingCollisionSystem(
      this,
      this.santa,
      this.houseSpawner,
      { eventName: MISS_CONFIG.gameOverEventName },
    );
    this.sceneKeys = this.input.keyboard.addKeys({
      start: Phaser.Input.Keyboard.KeyCodes.ENTER,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      pause: Phaser.Input.Keyboard.KeyCodes.P,
      escape: Phaser.Input.Keyboard.KeyCodes.ESC,
    });
    this.gameOverlay = new GameOverlay(this, {
      onStart: () => this.startRun(),
      onResume: () => this.resumeRun(),
      onRestart: () => this.restartRun(),
    });
    this.events.once(MISS_CONFIG.gameOverEventName, this.handleGameOver, this);
    this.events.on(SCORING_CONFIG.scoreEventName, this.updateScrollSpeedFromScore, this);
    this.events.on(Phaser.Scenes.Events.POST_UPDATE, this.resolveGiftOutcomes, this);
  }

  update(time, delta) {
    if (this.gameState === 'ready') {
      if (Phaser.Input.Keyboard.JustDown(this.sceneKeys.start)
        || Phaser.Input.Keyboard.JustDown(this.sceneKeys.space)) this.startRun();
      else return;
    } else if (this.gameState === 'paused') {
      if (Phaser.Input.Keyboard.JustDown(this.sceneKeys.pause)
        || Phaser.Input.Keyboard.JustDown(this.sceneKeys.escape)) this.resumeRun();
      else return;
    } else if (this.gameState === 'game-over') {
      if (Phaser.Input.Keyboard.JustDown(this.sceneKeys.start)
        || Phaser.Input.Keyboard.JustDown(this.sceneKeys.space)) this.restartRun();
      return;
    } else if (this.gameState !== 'playing') return;

    if (Phaser.Input.Keyboard.JustDown(this.sceneKeys.pause)
      || Phaser.Input.Keyboard.JustDown(this.sceneKeys.escape)) {
      this.pauseRun();
      return;
    }
    this.environment.update(time, delta);
    this.houseSpawner.update(time, delta, this.environment.scrollSpeed);
    this.houseSkipTracker.update([
      ...this.houseSpawner.houses,
      ...this.houseSpawner.removedHouses,
    ], time);
    this.santa.update(time, delta);
    this.giftLauncher.update(time);
    this.christmasStarSpawner.update(time, delta, this.environment.scrollSpeed);
    this.starCollectionSystem.update();
    this.birdSpawner.update(time, delta);
    this.birdCollisionSystem.check();
    if (!this.gameOver) this.buildingCollisionSystem.check();
  }

  resolveGiftOutcomes(time, delta) {
    if (this.gameState !== 'playing' || this.gameOver) return;
    this.deliveryDetector.update(this.giftLauncher.gifts, this.houseSpawner.houses, time);
    this.rooftopLandingSystem.update(
      this.giftLauncher.gifts,
      this.houseSpawner.houses,
      this.giftMissTracker,
      time,
      delta,
    );
    this.giftMissTracker.update(this.giftLauncher.gifts, time);
  }

  handleGameOver(gameOver) {
    if (this.gameOver) return;
    this.touchControls.releaseAll();
    this.gameOver = true;
    this.gameOverData = gameOver;
    this.gameState = 'game-over';
    this.physics.world.pause();
    this.gameOverlay.showGameOver(this.scoringSystem.score);
  }

  startRun() {
    if (this.gameState !== 'ready') return;
    this.gameState = 'playing';
    this.touchControls.releaseAll();
    this.gameOverlay.hide();
    this.physics.world.resume();
  }

  pauseRun() {
    if (this.gameState !== 'playing') return;
    this.gameState = 'paused';
    this.touchControls.releaseAll();
    this.physics.world.pause();
    this.gameOverlay.showPause();
  }

  resumeRun() {
    if (this.gameState !== 'paused') return;
    this.gameState = 'playing';
    this.touchControls.releaseAll();
    this.gameOverlay.hide();
    this.physics.world.resume();
  }

  restartRun() {
    if (this.gameState === 'game-over' || this.gameState === 'paused') {
      this.scene.restart();
    }
  }

  updateScrollSpeedFromScore(update) {
    const score = Math.max(0, update?.score ?? 0);
    const scoreSteps = Math.floor(score / SCROLL_SPEED_CONFIG.scoreStep);
    const speed = Math.min(
      SCROLL_SPEED_CONFIG.maxSpeed,
      SCROLL_SPEED_CONFIG.initialSpeed + scoreSteps * SCROLL_SPEED_CONFIG.speedPerScoreStep,
    );
    this.environment.setScrollSpeed(speed);
  }
}
