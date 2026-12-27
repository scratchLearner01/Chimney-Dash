import Phaser from 'phaser';

export default class ScoringSystem {
  constructor(scene, {
    basePoints = 100,
    maxMultiplier = 5,
    deliveriesPerMultiplier = 1,
    deliveryEventName = 'gift-delivered',
    missEventName = 'gift-missed',
    scoreEventName = 'score-updated',
    comboEventName = 'combo-updated',
  } = {}) {
    this.scene = scene;
    this.basePoints = basePoints;
    this.maxMultiplier = Math.max(1, maxMultiplier);
    this.deliveriesPerMultiplier = Math.max(1, deliveriesPerMultiplier);
    this.deliveryEventName = deliveryEventName;
    this.missEventName = missEventName;
    this.scoreEventName = scoreEventName;
    this.comboEventName = comboEventName;

    this.score = 0;
    this.combo = 0;
    this.multiplier = 1;
    this.scoredGifts = new WeakSet();

    scene.events.on(this.deliveryEventName, this.handleDelivery, this);
    scene.events.on(this.missEventName, this.handleMiss, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  handleDelivery(delivery) {
    const gift = delivery?.gift;
    if (!gift || (typeof gift !== 'object' && typeof gift !== 'function')) return;
    if (this.scoredGifts.has(gift)) return;

    this.scoredGifts.add(gift);
    this.combo += 1;
    this.multiplier = Math.min(
      this.maxMultiplier,
      1 + Math.floor((this.combo - 1) / this.deliveriesPerMultiplier),
    );

    const pointsAwarded = this.basePoints * this.multiplier;
    this.score += pointsAwarded;
    const update = {
      score: this.score,
      pointsAwarded,
      basePoints: this.basePoints,
      combo: this.combo,
      multiplier: this.multiplier,
      gift,
      delivery,
    };

    this.scene.events.emit(this.comboEventName, {
      combo: this.combo,
      multiplier: this.multiplier,
      score: this.score,
      reason: 'delivery',
      gift,
    });
    this.scene.events.emit(this.scoreEventName, update);
  }

  handleMiss(miss) {
    this.combo = 0;
    this.multiplier = 1;
    this.scene.events.emit(this.comboEventName, {
      combo: this.combo,
      multiplier: this.multiplier,
      score: this.score,
      reason: 'miss',
      miss,
    });
  }

  destroy() {
    this.scene.events.off(this.deliveryEventName, this.handleDelivery, this);
    this.scene.events.off(this.missEventName, this.handleMiss, this);
    this.scene.events.off(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }
}
