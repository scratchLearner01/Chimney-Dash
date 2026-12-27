import Phaser from 'phaser';

export const GAME_CONFIG = {
  type: Phaser.CANVAS,
  parent: 'game',
  canvasStyle: 'touch-action: none; user-select: none; -webkit-user-select: none;',
  width: 1280,
  height: 720,
  backgroundColor: '#171923',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1280,
    height: 720,
  },
  input: {
    activePointers: 3,
    touch: { capture: true },
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
};

export const BACKGROUND_COLOR = GAME_CONFIG.backgroundColor;
export const ENVIRONMENT_CONFIG = {
  scrollSpeed: 180,
};
export const SCROLL_SPEED_CONFIG = {
  initialSpeed: ENVIRONMENT_CONFIG.scrollSpeed,
  scoreStep: 100,
  speedPerScoreStep: 2,
  maxSpeed: 300,
};
export const CHIMNEY_CONFIG = {
  bodyWidth: 80,
  openingWidth: 51,
};
export const HOUSE_CONFIG = {
  minimumQueuedHouses: 3,
  initialOffset: 48,
  minGap: 220,
  maxGap: 310,
  minWidth: 250,
  maxWidth: 340,
  minHeight: 200,
  maxHeight: 320,
  roofPeakHeight: 32,
  chimneyWidth: CHIMNEY_CONFIG.bodyWidth,
  minChimneyHeight: 38,
  maxChimneyHeight: 82,
  chimneyOpeningWidth: CHIMNEY_CONFIG.openingWidth,
  chimneyOpeningHeight: 10,
};
export const SKY_SPAWN_CONFIG = {
  topY: 68,
  referenceHeight: GAME_CONFIG.height,
  bottomBoundaryY: Math.min(
    GAME_CONFIG.height - HOUSE_CONFIG.maxHeight - HOUSE_CONFIG.roofPeakHeight,
    GAME_CONFIG.height - HOUSE_CONFIG.maxHeight + 5 - HOUSE_CONFIG.maxChimneyHeight,
  ),
};
export const GIFT_CONFIG = {
  velocityY: 0,
  gravityY: 420,
  cooldownMs: 350,
  spawnOffsetX: -70,
  spawnOffsetY: -14,
  releaseEventName: 'gift-released',
};
export const DELIVERY_CONFIG = {
  eventName: 'gift-delivered',
};
export const MISS_CONFIG = {
  allowance: 5,
  eventName: 'gift-missed',
  countedEventName: 'gift-miss-counted',
  gameOverEventName: 'game-over',
  offscreenPadding: 64,
};
export const ROOFTOP_CONFIG = {
  giftSpacing: 8,
};
export const SCORING_CONFIG = {
  basePoints: 100,
  maxMultiplier: 5,
  deliveriesPerMultiplier: 1,
  deliveryEventName: DELIVERY_CONFIG.eventName,
  missEventName: MISS_CONFIG.eventName,
  scoreEventName: 'score-updated',
  comboEventName: 'combo-updated',
};
export const BIRD_CONFIG = {
  gameOverEventName: MISS_CONFIG.gameOverEventName,
  initialDelayMinMs: 2500,
  initialDelayMaxMs: 4500,
  minSpawnIntervalMs: 7500,
  maxSpawnIntervalMs: 11500,
  maxConcurrentBirds: 1,
  offscreenPadding: 40,
  skySpawn: SKY_SPAWN_CONFIG,
  maxFlightAmplitude: 28,
  minFlightFrequency: 1.1,
  maxFlightFrequency: 2.2,
  hitboxScale: 0.82,
  variants: [
    {
      type: 'cardinal',
      width: 48,
      height: 38,
      minSpeed: 205,
      maxSpeed: 265,
      colors: { body: 0xd8464b, wing: 0x9f2936, tail: 0x742535, crest: 0xf06a64 },
    },
    {
      type: 'bluejay',
      width: 58,
      height: 40,
      minSpeed: 225,
      maxSpeed: 290,
      colors: { body: 0x4d91cf, wing: 0x285b98, tail: 0x203f72 },
    },
    {
      type: 'owl',
      width: 52,
      height: 48,
      minSpeed: 175,
      maxSpeed: 235,
      colors: { body: 0x9b6a43, wing: 0x69462f, face: 0xf2d9aa },
    },
  ],
};
export const CHRISTMAS_STAR_CONFIG = {
  collectedEventName: 'christmas-star-collected',
  initialDelayMinMs: 4500,
  initialDelayMaxMs: 7500,
  minSpawnIntervalMs: 12500,
  maxSpawnIntervalMs: 19000,
  maxConcurrentStars: 2,
  minimumHeight: 90,
  maximumHeight: 630,
  offscreenPadding: 42,
  bobAmplitude: 9,
  bobFrequency: 1.5,
  skySpawn: SKY_SPAWN_CONFIG,
};
export const EXTRA_LIFE_CONFIG = {
  maxStoredLives: 3,
  collectedEventName: CHRISTMAS_STAR_CONFIG.collectedEventName,
  updatedEventName: 'extra-life-updated',
  missCountedEventName: MISS_CONFIG.countedEventName,
};
export const AUDIO_CONFIG = {
  musicKey: 'jinglebells',
  musicVolume: 0.25,
  musicRate: 0.9,
  sfxVolume: 0.7,
  muted: false,
  giftReleasedEventName: GIFT_CONFIG.releaseEventName,
  giftDeliveredEventName: DELIVERY_CONFIG.eventName,
  giftMissedEventName: MISS_CONFIG.eventName,
  starCollectedEventName: CHRISTMAS_STAR_CONFIG.collectedEventName,
  gameOverEventName: MISS_CONFIG.gameOverEventName,
  giftFlightSoundKey: 'test',
  deliverySoundKey: 'plingeling',
  roofLandingSoundKey: 'poof',
  birdCollisionSoundKey: 'splat',
  giftFlightVolume: 0.18,
  deliveryVolume: 0.5,
  starVolume: 0.4,
  starDetune: 150,
  roofLandingVolume: 0.24,
  birdCollisionVolume: 0.62,
};
export const ANTI_SKIP_CONFIG = {
  housesPerMiss: 2,
  eventName: 'house-skipped',
  missReason: 'skipped-houses',
  deliveryEventName: DELIVERY_CONFIG.eventName,
};
