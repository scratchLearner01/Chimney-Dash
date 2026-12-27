import Phaser from 'phaser';

export default class BuildingCollisionSystem {
  constructor(scene, santa, houseSpawner, { eventName = 'game-over' } = {}) {
    this.scene = scene;
    this.santa = santa;
    this.houseSpawner = houseSpawner;
    this.eventName = eventName;
    this.triggered = false;
  }

  check() {
    if (this.triggered || this.scene.gameState !== 'playing' || !this.santa.active) return false;
    const characterParts = this.santa.getCollisionRects();

    for (const house of this.houseSpawner.houses) {
      const solids = [
        { part: 'house', bounds: house.getBuildingBounds() },
        { part: 'chimney', bounds: house.chimney.getCollisionBounds() },
      ];
      for (const solid of solids) {
        if (!characterParts.some((character) => Phaser.Geom.Rectangle.Overlaps(character, solid.bounds))) {
          continue;
        }

        this.triggered = true;
        this.scene.events.emit(this.eventName, {
          reason: 'building-collision',
          building: house,
          part: solid.part,
          santa: this.santa,
        });
        return true;
      }
    }
    return false;
  }
}
