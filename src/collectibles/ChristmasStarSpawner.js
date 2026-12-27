import Phaser from 'phaser';
import ChristmasStar from './ChristmasStar.js';

export default class ChristmasStarSpawner {
  constructor(scene, config) {
    this.scene = scene;
    this.config = config;
    this.stars = [];
    this.elapsedMs = 0;
    this.viewportWidth = scene.scale.gameSize.width;
    this.viewportHeight = scene.scale.gameSize.height;
    this.nextSpawnAt = Phaser.Math.Between(config.initialDelayMinMs, config.initialDelayMaxMs);

    scene.scale.on(Phaser.Scale.Events.RESIZE, this.resize, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  spawnStar(y = null) {
    const sky = this.config.skySpawn;
    const halfHeight = 27;
    const heightOffset = this.viewportHeight - sky.referenceHeight;
    const boundaryY = sky.bottomBoundaryY + heightOffset;
    const minY = Math.ceil(Math.max(
      sky.topY,
      this.config.minimumHeight,
      halfHeight + this.config.bobAmplitude,
    ));
    const maxY = Math.floor(Math.min(
      this.config.maximumHeight,
      boundaryY - halfHeight - this.config.bobAmplitude,
      this.viewportHeight - halfHeight - this.config.bobAmplitude,
    ));
    const requestedY = y ?? Phaser.Math.Between(minY, maxY);
    const starY = Phaser.Math.Clamp(requestedY, minY, maxY);
    const star = new ChristmasStar(this.scene, {
      x: this.viewportWidth + 28,
      y: starY,
      bobAmplitude: this.config.bobAmplitude,
      bobFrequency: this.config.bobFrequency,
      phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
    });
    this.stars.push(star);
    return star;
  }

  update(_time, delta, worldScrollSpeed) {
    this.elapsedMs += delta;
    for (const star of this.stars) star.update(delta, worldScrollSpeed);
    this.stars = this.stars.filter((star) => {
      if (!star.collected && star.x + star.width / 2 >= -this.config.offscreenPadding) return true;
      star.destroy();
      return false;
    });

    if (this.elapsedMs < this.nextSpawnAt) return;
    if (this.stars.length < this.config.maxConcurrentStars) this.spawnStar();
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
    this.stars.forEach((star) => star.destroy());
    this.stars = [];
  }
}
