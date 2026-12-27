import Phaser from 'phaser';

const GIFT_TEXTURE_KEY = 'gift';

export default class Gift extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, { velocityX, velocityY, gravityY, bodySize = 26 }) {
    super(scene, x, y, GIFT_TEXTURE_KEY);
    this.setDisplaySize(30, 25);

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.outcome = null;
    this.landed = false;
    this.landedHouse = null;
    this.body
      .setSize(bodySize, bodySize, true)
      .setAllowGravity(true)
      .setGravityY(gravityY)
      .setCollideWorldBounds(false)
      .setVelocity(velocityX, velocityY);
    this.setDepth(2);
  }

  resolve(outcome) {
    if (this.outcome !== null || !this.active) return false;
    this.outcome = outcome;
    return true;
  }

  landOn(house, offsetX, offsetY) {
    if (!this.active || this.landed || this.outcome !== null) return false;

    this.landed = true;
    this.landedHouse = house;
    this.landingOffsetX = offsetX;
    this.landingOffsetY = offsetY;
    this.body.setVelocity(0, 0).setAcceleration(0, 0).setAllowGravity(false);
    this.body.enable = false;
    this.setPosition(house.x + offsetX, house.y + offsetY);
    return true;
  }
}
