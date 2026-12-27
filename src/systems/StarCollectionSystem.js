import Phaser from 'phaser';

export default class StarCollectionSystem {
  constructor(scene, santa, starSpawner, { eventName = 'christmas-star-collected' } = {}) {
    this.scene = scene;
    this.santa = santa;
    this.starSpawner = starSpawner;
    this.eventName = eventName;
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  update() {
    const santaHalfWidth = this.santa.width / 2;
    const santaHalfHeight = this.santa.height / 2;
    for (const star of this.starSpawner.stars) {
      if (star.collected) continue;
      const overlaps = Math.abs(this.santa.x - star.x) < santaHalfWidth + star.collectionRadius
        && Math.abs(this.santa.y - star.y) < santaHalfHeight + star.collectionRadius;
      if (!overlaps || !star.tryCollect()) continue;

      this.playCollectionEffect(star.x, star.y);
      this.scene.events.emit(this.eventName, { star, x: star.x, y: star.y });
    }
  }

  playCollectionEffect(x, y) {
    const effect = this.scene.add.graphics().setPosition(x, y).setDepth(5);
    effect.fillStyle(0xffe27a, 0.9);
    for (let index = 0; index < 8; index += 1) {
      const angle = index * Math.PI / 4;
      const radius = 15;
      const centerX = Math.cos(angle) * radius;
      const centerY = Math.sin(angle) * radius;
      effect.fillPoints([
        { x: centerX, y: centerY - 4 },
        { x: centerX + 2, y: centerY },
        { x: centerX, y: centerY + 4 },
        { x: centerX - 2, y: centerY },
      ], true);
    }
    this.scene.tweens.add({
      targets: effect,
      scale: 1.9,
      alpha: 0,
      duration: 260,
      onComplete: () => effect.destroy(),
    });
  }

  destroy() {
    this.scene.events.off(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }
}
