import Phaser from 'phaser';
import House from './House.js';

export default class HouseSpawner {
  constructor(scene, config) {
    this.scene = scene;
    this.config = config;
    this.houses = [];
    this.removedHouses = [];
    this.viewportWidth = scene.scale.gameSize.width;
    this.groundY = scene.scale.gameSize.height;
    this.spawnLead = config.maxWidth * 2 + config.maxGap;

    this.ensureHouseQueue();
    scene.scale.on(Phaser.Scale.Events.RESIZE, this.resize, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  createHouse(x) {
    const width = Phaser.Math.Between(this.config.minWidth, this.config.maxWidth);
    const height = Phaser.Math.Between(this.config.minHeight, this.config.maxHeight);
    const chimneyWidth = this.config.chimneyWidth;
    const chimneyHeight = Phaser.Math.Between(
      this.config.minChimneyHeight,
      this.config.maxChimneyHeight,
    );
    const chimneyOffset = Phaser.Math.Between(chimneyWidth + 22, width - chimneyWidth - 22);

    const house = new House(this.scene, {
      x,
      groundY: this.groundY,
      width,
      height,
      chimneyWidth,
      chimneyHeight,
      chimneyOffset,
      chimneyOpeningWidth: this.config.chimneyOpeningWidth,
      chimneyOpeningHeight: this.config.chimneyOpeningHeight,
      roofPeakHeight: this.config.roofPeakHeight,
    });
    this.houses.push(house);
    return house;
  }

  spawnNextHouse() {
    const rightmost = this.houses.reduce(
      (right, house) => (house.x + house.houseWidth > right.x + right.houseWidth ? house : right),
      this.houses[0],
    );
    const gap = Phaser.Math.Between(this.config.minGap, this.config.maxGap);
    this.createHouse(rightmost.x + rightmost.houseWidth + gap);
  }

  ensureHouseQueue() {
    if (this.houses.length === 0) {
      this.createHouse(this.viewportWidth + this.config.initialOffset);
    }

    while (this.houses.length < this.config.minimumQueuedHouses) {
      this.spawnNextHouse();
    }

    let rightmost = this.houses.reduce((right, house) =>
      house.x + house.houseWidth > right.x + right.houseWidth ? house : right,
    );
    while (rightmost.x < this.viewportWidth + this.spawnLead) {
      this.spawnNextHouse();
      rightmost = this.houses[this.houses.length - 1];
    }
  }

  update(time, delta, scrollSpeed) {
    this.removedHouses = [];
    const distance = scrollSpeed * (delta / 1000);
    for (const house of this.houses) {
      house.updatePosition(distance, time);
    }

    this.houses = this.houses.filter((house) => {
      if (house.x + house.houseWidth >= 0) return true;
      this.removedHouses.push(house);
      house.destroy();
      return false;
    });

    this.ensureHouseQueue();
  }

  resize(gameSize) {
    this.viewportWidth = gameSize.width;
    this.groundY = gameSize.height;
    for (const house of this.houses) {
      house.y = this.groundY;
    }
    this.ensureHouseQueue();
  }

  destroy() {
    this.scene.scale.off(Phaser.Scale.Events.RESIZE, this.resize, this);
    this.houses.forEach((house) => house.destroy());
    this.houses = [];
    this.removedHouses = [];
  }
}

