import Phaser from 'phaser';

export default class ExtraLifeSystem {
  constructor(scene, missTracker, {
    maxStoredLives = 3,
    collectedEventName = 'christmas-star-collected',
    updatedEventName = 'extra-life-updated',
    missCountedEventName = 'gift-miss-counted',
  } = {}) {
    this.scene = scene;
    this.missTracker = missTracker;
    this.maxStoredLives = Math.max(0, maxStoredLives);
    this.collectedEventName = collectedEventName;
    this.updatedEventName = updatedEventName;
    this.missCountedEventName = missCountedEventName;
    this.storedLives = 0;
    this.lastHandledMissCount = 0;
    this.collectedStars = new WeakSet();

    scene.events.on(collectedEventName, this.handleStarCollected, this);
    scene.events.on(missCountedEventName, this.handleMissCounted, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  handleStarCollected(collection) {
    const star = collection?.star;
    if (!star || (typeof star !== 'object' && typeof star !== 'function')) return;
    if (this.collectedStars.has(star)) return;
    this.collectedStars.add(star);

    const gained = this.storedLives < this.maxStoredLives;
    if (gained) this.storedLives += 1;
    this.emitUpdate({ reason: gained ? 'collected' : 'capacity-reached', gained, star });
  }

  handleMissCounted(miss) {
    if (!Number.isFinite(miss?.missCount) || miss.missCount <= this.lastHandledMissCount) return;
    this.lastHandledMissCount = miss.missCount;

    if (miss.missCount < this.missTracker.allowance || this.storedLives <= 0) return;

    this.storedLives -= 1;
    this.missTracker.allowance += 1;
    this.emitUpdate({
      reason: 'consumed',
      gained: false,
      missCount: miss.missCount,
      restoredMissAllowance: 1,
    });
  }

  emitUpdate(details) {
    this.scene.events.emit(this.updatedEventName, {
      ...details,
      storedLives: this.storedLives,
      lives: this.storedLives,
      maxStoredLives: this.maxStoredLives,
    });
  }

  destroy() {
    this.scene.events.off(this.collectedEventName, this.handleStarCollected, this);
    this.scene.events.off(this.missCountedEventName, this.handleMissCounted, this);
    this.scene.events.off(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }
}
