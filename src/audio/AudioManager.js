import Phaser from 'phaser';

const MAX_CONCURRENT_EFFECTS = {
  test: 1,
  plingeling: 2,
  poof: 1,
  splat: 1,
  whistle: 1,
};

export default class AudioManager {
  constructor(scene, config) {
    this.config = config;
    this.scene = null;
    this.musicSound = null;
    this.musicVolume = config.musicVolume;
    this.sfxVolume = config.sfxVolume;
    this.muted = config.muted;
    this.musicMuted = false;
    this.sfxMuted = false;
    this.activeEffects = new Map();
    this.attachScene(scene);
  }

  attachScene(scene) {
    if (this.scene === scene) return;
    if (this.scene) this.detachScene(this.scene);

    this.scene = scene;
    this.birdCollisionPlayed = false;
    const eventBindings = [
      [this.config.giftReleasedEventName, this.handleGiftReleased],
      [this.config.giftDeliveredEventName, this.handleGiftDelivered],
      [this.config.giftMissedEventName, this.handleGiftMissed],
      [this.config.starCollectedEventName, this.handleStarCollected],
      [this.config.gameOverEventName, this.handleGameOver],
    ];
    this.eventBindings = eventBindings;
    for (const [eventName, handler] of eventBindings) {
      scene.events.on(eventName, handler, this);
    }

    this.firstInteractionHandler = () => this.startMusic();
    scene.input.once('pointerdown', this.firstInteractionHandler, this);
    scene.input.keyboard?.once('keydown', this.firstInteractionHandler, this);
    this.sceneShutdownHandler = () => this.detachScene(scene);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.sceneShutdownHandler);
  }

  startMusic() {
    const scene = this.scene;
    const key = this.config.musicKey;
    if (!scene || !key || !scene.cache.audio.exists(key)) return false;
    if (!this.musicSound) {
      this.musicSound = scene.sound.getAll(key).find((sound) => sound.isPlaying)
        ?? scene.sound.add(key, { loop: true, volume: this.musicVolume });
    }
    this.musicSound.setLoop(true);
    this.musicSound.setRate(this.config.musicRate ?? 1);
    this.musicSound.setVolume(this.musicVolume);
    this.musicSound.setMute(this.muted || this.musicMuted);
    if (this.musicSound.isPlaying) return true;
    return this.musicSound.play();
  }

  stopMusic() {
    if (this.musicSound?.isPlaying) this.musicSound.stop();
  }

  handleGiftReleased() {
    this.playEffect(this.config.giftFlightSoundKey, {
      volume: this.config.giftFlightVolume,
      maxConcurrent: 1,
    });
  }

  handleGiftDelivered() {
    this.playEffect(this.config.deliverySoundKey, {
      volume: this.config.deliveryVolume,
      maxConcurrent: 2,
    });
  }

  handleGiftMissed(miss) {
    if (miss?.reason !== 'rooftop') return;
    this.playEffect(this.config.roofLandingSoundKey, {
      volume: this.config.roofLandingVolume,
      maxConcurrent: 1,
    });
  }

  handleStarCollected() {
    this.playEffect(this.config.deliverySoundKey, {
      volume: this.config.starVolume,
      detune: this.config.starDetune,
      maxConcurrent: 2,
    });
  }

  handleGameOver(gameOver) {
    if (gameOver?.reason === 'bird-collision' && !this.birdCollisionPlayed) {
      this.birdCollisionPlayed = true;
      this.playEffect(this.config.birdCollisionSoundKey, {
        volume: this.config.birdCollisionVolume,
        maxConcurrent: 1,
      });
    }
    this.stopMusic();
  }

  playEffect(key, { volume = 1, detune = 0, maxConcurrent = null } = {}) {
    const scene = this.scene;
    if (!scene || !key || !scene.cache.audio.exists(key)) return false;

    const active = this.activeEffects.get(key) ?? new Set();
    const limit = maxConcurrent ?? MAX_CONCURRENT_EFFECTS[key] ?? 1;
    if (active.size >= limit) return false;

    const sound = scene.sound.add(key, {
      loop: false,
      detune,
      volume: this.sfxVolume * volume,
    });
    sound.audioManagerGain = volume;
    sound.setMute(this.muted || this.sfxMuted);
    active.add(sound);
    this.activeEffects.set(key, active);

    const cleanup = () => {
      active.delete(sound);
      if (active.size === 0) this.activeEffects.delete(key);
      scene.sound.remove(sound);
    };
    sound.once('complete', cleanup);
    if (!sound.play()) {
      cleanup();
      return false;
    }
    return true;
  }

  setMusicVolume(volume) {
    this.musicVolume = Phaser.Math.Clamp(volume, 0, 1);
    this.musicSound?.setVolume(this.musicVolume);
  }

  setSfxVolume(volume) {
    this.sfxVolume = Phaser.Math.Clamp(volume, 0, 1);
    for (const effects of this.activeEffects.values()) {
      for (const sound of effects) sound.setVolume(this.sfxVolume * sound.audioManagerGain);
    }
  }

  setMusicMuted(muted) {
    this.musicMuted = Boolean(muted);
    this.musicSound?.setMute(this.muted || this.musicMuted);
  }

  setSfxMuted(muted) {
    this.sfxMuted = Boolean(muted);
    for (const effects of this.activeEffects.values()) {
      for (const sound of effects) sound.setMute(this.muted || this.sfxMuted);
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this.musicSound?.setMute(this.muted || this.musicMuted);
    for (const effects of this.activeEffects.values()) {
      for (const sound of effects) sound.setMute(this.muted || this.sfxMuted);
    }
  }

  detachScene(scene) {
    if (this.scene !== scene) return;
    for (const [eventName, handler] of this.eventBindings) {
      scene.events.off(eventName, handler, this);
    }
    scene.events.off(Phaser.Scenes.Events.SHUTDOWN, this.sceneShutdownHandler);
    scene.input.off('pointerdown', this.firstInteractionHandler, this);
    scene.input.keyboard?.off('keydown', this.firstInteractionHandler, this);
    for (const effects of this.activeEffects.values()) {
      for (const sound of effects) {
        sound.stop();
        scene.sound.remove(sound);
      }
    }
    this.activeEffects.clear();
    this.scene = null;
  }
}
