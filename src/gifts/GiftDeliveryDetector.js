import Phaser from 'phaser';

export default class GiftDeliveryDetector {
  constructor(scene, { eventName = 'gift-delivered', onDelivery = null } = {}) {
    this.scene = scene;
    this.eventName = eventName;
    this.onDelivery = onDelivery;
  }

  update(gifts, houses, time) {
    for (const gift of gifts) {
      if (!gift.active || gift.outcome !== null || !gift.body || gift.body.velocity.y <= 0) continue;

      for (const house of houses) {
        const opening = house.chimney.getDeliveryBounds();
        if (!Phaser.Geom.Rectangle.Contains(opening, gift.x, gift.y)) continue;
        if (!gift.resolve('delivered')) break;

        const delivery = {
          gift,
          house,
          chimney: house.chimney,
          x: gift.x,
          y: gift.y,
          time,
        };
        gifts.delete(gift);
        gift.destroy();
        this.scene.events.emit(this.eventName, delivery);
        this.onDelivery?.(delivery);
        break;
      }
    }
  }
}
