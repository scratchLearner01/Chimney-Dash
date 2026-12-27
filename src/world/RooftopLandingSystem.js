import LandingFeedback from './LandingFeedback.js';

export default class RooftopLandingSystem {
  constructor(scene, { giftSpacing = 8 } = {}) {
    this.scene = scene;
    this.giftSpacing = giftSpacing;
    this.landedGifts = new Set();
    this.feedback = new LandingFeedback(scene);
  }

  updateLandedGifts(gifts) {
    for (const gift of this.landedGifts) {
      const house = gift.landedHouse;
      if (!house.active || house.x + house.houseWidth < 0) {
        gift.destroy();
        gifts.delete(gift);
        this.landedGifts.delete(gift);
        continue;
      }

      gift.setPosition(house.x + gift.landingOffsetX, house.y + gift.landingOffsetY);
    }
  }

  surfaceYAt(house, worldX, houseX, halfGiftWidth) {
    return house.getRoofSurfaceY(worldX, houseX, halfGiftWidth);
  }

  update(gifts, houses, missTracker, time, delta) {
    this.updateLandedGifts(gifts);

    for (const gift of gifts) {
      if (!gift.active || gift.landed || gift.outcome !== null || !gift.body) continue;
      if (gift.body.velocity.y <= 0) continue;

      const halfGiftWidth = gift.body.width / 2;
      const halfGiftHeight = gift.body.height / 2;
      const previousX = gift.body.prev.x + halfGiftWidth;
      const previousBottom = gift.body.prev.y + gift.body.height;
      const currentBottom = gift.y + halfGiftHeight;

      for (const house of houses) {
        const previousHouseX = house.previousX ?? house.x;
        const previousRoofY = this.surfaceYAt(house, previousX, previousHouseX, halfGiftWidth);
        const currentRoofY = this.surfaceYAt(house, gift.x, house.x, halfGiftWidth);
        if (previousRoofY === null && currentRoofY === null) continue;

        const startSurfaceY = previousRoofY ?? currentRoofY;
        const endSurfaceY = currentRoofY ?? previousRoofY;
        const wasAboveSurface = previousBottom <= startSurfaceY;
        const crossedSurface = currentBottom >= endSurfaceY;
        if (!wasAboveSurface || !crossedSurface) continue;

        const localX = this.findLandingOffset(gift, house, gift.x - house.x);
        const landingSurfaceY = house.getRoofSurfaceY(house.x + localX, house.x);
        const localY = landingSurfaceY - gift.displayHeight / 2 - house.y;
        if (!gift.landOn(house, localX, localY)) break;

        this.landedGifts.add(gift);
        missTracker.recordMiss(gift, time, 'rooftop');
        this.feedback.play(gift);
        break;
      }
    }
  }

  findLandingOffset(gift, house, preferredX) {
    const halfWidth = gift.displayWidth / 2;
    const minX = halfWidth + 2;
    const maxX = house.houseWidth - halfWidth - 2;
    const preferred = Math.min(maxX, Math.max(minX, preferredX));
    const spacing = gift.displayWidth + this.giftSpacing;
    const occupied = [...this.landedGifts]
      .filter((landedGift) => landedGift.landedHouse === house)
      .map((landedGift) => landedGift.landingOffsetX);
    const candidates = [preferred];

    for (let offset = spacing; offset <= house.houseWidth; offset += spacing) {
      candidates.push(preferred - offset, preferred + offset);
    }

    for (const candidate of candidates) {
      if (candidate < minX || candidate > maxX) continue;
      if (occupied.every((existingX) => Math.abs(existingX - candidate) >= spacing)) return candidate;
    }

    return preferred;
  }
}
