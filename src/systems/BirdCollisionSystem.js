import Phaser from 'phaser';

export default class BirdCollisionSystem {
  constructor(scene, santa, birdSpawner, {
    eventName = 'game-over',
    hitboxScale = 0.82,
  } = {}) {
    this.scene = scene;
    this.santa = santa;
    this.birdSpawner = birdSpawner;
    this.eventName = eventName;
    this.hitboxScale = hitboxScale;
    this.triggered = false;
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  check() {
    if (this.triggered || !this.santa.active) return false;
    const santaHalfWidth = this.santa.width * this.hitboxScale / 2;
    const santaHalfHeight = this.santa.height * this.hitboxScale / 2;

    for (const bird of this.birdSpawner.birds) {
      const birdHalfWidth = bird.width * this.hitboxScale / 2;
      const birdHalfHeight = bird.height * this.hitboxScale / 2;
      const overlaps = Math.abs(this.santa.x - bird.x) < santaHalfWidth + birdHalfWidth
        && Math.abs(this.santa.y - bird.y) < santaHalfHeight + birdHalfHeight;
      if (!overlaps) continue;

      this.triggered = true;
      this.scene.events.emit(this.eventName, {
        reason: 'bird-collision',
        bird,
        santa: this.santa,
      });
      return true;
    }
    return false;
  }

  destroy() {
    this.scene.events.off(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }
}
