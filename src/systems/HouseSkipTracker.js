import Phaser from 'phaser';

export default class HouseSkipTracker {
  constructor(scene, santa, missTracker, {
    housesPerMiss = 2,
    deliveryEventName = 'gift-delivered',
    skippedEventName = 'house-skipped',
    missReason = 'skipped-houses',
  } = {}) {
    this.scene = scene;
    this.santa = santa;
    this.missTracker = missTracker;
    this.housesPerMiss = Math.max(1, housesPerMiss);
    this.deliveryEventName = deliveryEventName;
    this.skippedEventName = skippedEventName;
    this.missReason = missReason;
    this.deliveredHouses = new WeakSet();
    this.countedHouses = new WeakSet();
    this.totalSkippedHouses = 0;
    this.skipsTowardMiss = 0;
    this.penaltiesApplied = 0;

    scene.events.on(deliveryEventName, this.handleDelivery, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  handleDelivery(delivery) {
    if (delivery?.house) this.deliveredHouses.add(delivery.house);
  }

  update(houses, time) {
    if (this.scene.gameOver) return;
    for (const house of houses) {
      if (this.deliveredHouses.has(house) || this.countedHouses.has(house)) continue;
      if (house.x + house.houseWidth >= this.santa.x) continue;

      this.countedHouses.add(house);
      this.totalSkippedHouses += 1;
      this.skipsTowardMiss += 1;
      this.scene.events.emit(this.skippedEventName, {
        house,
        totalSkippedHouses: this.totalSkippedHouses,
        skipsTowardMiss: this.skipsTowardMiss,
      });

      if (this.skipsTowardMiss < this.housesPerMiss) continue;
      this.skipsTowardMiss -= this.housesPerMiss;
      this.penaltiesApplied += 1;
      this.missTracker.recordMiss(this.createSkipRecord(house), time, this.missReason);
      if (this.scene.gameOver) return;
    }
  }

  createSkipRecord(house) {
    return {
      x: this.santa.x,
      y: this.santa.y,
      house,
      active: true,
      outcome: null,
      resolve(outcome) {
        if (this.outcome !== null) return false;
        this.outcome = outcome;
        return true;
      },
    };
  }

  destroy() {
    this.scene.events.off(this.deliveryEventName, this.handleDelivery, this);
    this.scene.events.off(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }
}
