import Phaser from 'phaser';
import Bird from './Bird.js';

export default class BirdSpawner {
  constructor(scene, config) {
    this.scene = scene;
    this.config = config;
    this.birds = [];
    this.elapsedMs = 0;
    this.viewportWidth = scene.scale.gameSize.width;
    this.viewportHeight = scene.scale.gameSize.height;
    this.nextSpawnAt = Phaser.Math.Between(config.initialDelayMinMs, config.initialDelayMaxMs);

    scene.scale.on(Phaser.Scale.Events.RESIZE, this.resize, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  spawnBird(variantChoice = null) {
    const variant = typeof variantChoice === 'string'
      ? this.config.variants.find((entry) => entry.type === variantChoice)
      : variantChoice ?? Phaser.Utils.Array.GetRandom(this.config.variants);
    if (!variant) return null;

    const amplitude = this.config.maxFlightAmplitude;
    const halfHeight = variant.height / 2 + 2;
    const heightOffset = this.viewportHeight - this.config.skySpawn.referenceHeight;
    const boundaryY = this.config.skySpawn.bottomBoundaryY + heightOffset;
    const minY = Math.ceil(Math.max(this.config.skySpawn.topY, halfHeight + amplitude));
    const maxY = Math.floor(Math.min(
      boundaryY - halfHeight - amplitude,
      this.viewportHeight - halfHeight - amplitude,
    ));
    const y = minY <= maxY
      ? Phaser.Math.Between(minY, maxY)
      : this.viewportHeight / 2;
    const speed = Phaser.Math.Between(variant.minSpeed, variant.maxSpeed);
    const bird = new Bird(this.scene, {
      x: this.viewportWidth + variant.width / 2,
      y,
      variant,
      speed,
      amplitude: Phaser.Math.Between(0, amplitude),
      frequency: Phaser.Math.FloatBetween(this.config.minFlightFrequency, this.config.maxFlightFrequency),
      phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
    });
    this.birds.push(bird);
    return bird;
  }

  update(_time, delta) {
    this.elapsedMs += delta;
    for (const bird of this.birds) bird.update(delta);

    this.birds = this.birds.filter((bird) => {
      if (bird.x + bird.width / 2 >= -this.config.offscreenPadding) return true;
      bird.destroy();
      return false;
    });

    if (this.elapsedMs < this.nextSpawnAt) return;
    if (this.birds.length < this.config.maxConcurrentBirds) this.spawnBird();
    this.nextSpawnAt = this.elapsedMs + Phaser.Math.Between(
      this.config.minSpawnIntervalMs,
      this.config.maxSpawnIntervalMs,
    );
  }

  resize(gameSize) {
    this.viewportWidth = gameSize.width;
    this.viewportHeight = gameSize.height;
  }

  destroy() {
    this.scene.scale.off(Phaser.Scale.Events.RESIZE, this.resize, this);
    this.birds.forEach((bird) => bird.destroy());
    this.birds = [];
  }
}
