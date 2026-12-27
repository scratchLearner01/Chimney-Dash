import Phaser from 'phaser';

import { CHIMNEY_CONFIG } from '../config/gameConfig.js';

const ART_WIDTH = 120;
const ART_HEIGHT = 42;
const VISIBLE_BODY_WIDTH = 80;

function createSoftSmokeTextures(scene) {
  for (const frame of [1, 2]) {
    const key = 'soft-smoke-' + frame;
    if (scene.textures.exists(key)) continue;
    const source = scene.textures.get('smoke' + frame).getSourceImage();
    const texture = scene.textures.createCanvas(key, source.width, source.height);
    const context = texture.getContext();
    context.drawImage(source, 0, 0);
    context.globalCompositeOperation = 'source-in';
    context.fillStyle = '#e3edf4';
    context.fillRect(0, 0, source.width, source.height);
    context.globalCompositeOperation = 'source-over';
    texture.refresh();
  }
}

export default class Chimney extends Phaser.GameObjects.Container {
  constructor(scene, {
    x,
    y,
    width = CHIMNEY_CONFIG.bodyWidth,
    height = 62,
    openingWidth = CHIMNEY_CONFIG.openingWidth,
    openingHeight = 10,
  }) {
    super(scene, x, y);
    this.chimneyHeight = height;
    createSoftSmokeTextures(scene);
    this.openingWidth = openingWidth;
    this.openingHeight = openingHeight;
    this.smokeFrame = 1;
    this.smokeChangedAt = 0;

    this.snowBase = scene.add.image(0, -ART_HEIGHT / 2, 'chimney')
      .setDisplaySize(ART_WIDTH, ART_HEIGHT);
    this.add(this.snowBase);

    const graphic = scene.add.graphics();
    graphic.fillStyle(0x974747, 1);
    graphic.fillRect(-VISIBLE_BODY_WIDTH / 2, -height, VISIBLE_BODY_WIDTH, height + 2);
    graphic.lineStyle(2, 0x633b3e, 1);
    graphic.strokeRect(-VISIBLE_BODY_WIDTH / 2, -height, VISIBLE_BODY_WIDTH, height + 2);
    graphic.lineStyle(1, 0xc07868, 0.82);
    for (let row = 1; row < Math.floor(height / 19); row += 1) {
      const yLine = -height + row * 19;
      graphic.lineBetween(-VISIBLE_BODY_WIDTH / 2 + 4, yLine, VISIBLE_BODY_WIDTH / 2 - 4, yLine);
    }
    graphic.fillStyle(0xeaf4fb, 1);
    graphic.fillRoundedRect(-VISIBLE_BODY_WIDTH / 2 - 4, -height - 5, VISIBLE_BODY_WIDTH + 8, 9, 3);
    graphic.lineStyle(1, 0xffffff, 0.95);
    graphic.strokeRoundedRect(-VISIBLE_BODY_WIDTH / 2 - 4, -height - 5, VISIBLE_BODY_WIDTH + 8, 9, 3);
    graphic.fillStyle(0x211d25, 1);
    graphic.fillRect(-openingWidth / 2, -height, openingWidth, openingHeight);
    graphic.lineStyle(2, 0x633b3e, 1);
    graphic.lineBetween(-VISIBLE_BODY_WIDTH / 2, -height + openingHeight, -openingWidth / 2, -height + openingHeight);
    graphic.lineBetween(openingWidth / 2, -height + openingHeight, VISIBLE_BODY_WIDTH / 2, -height + openingHeight);
    this.add(graphic);

    this.smoke = scene.add.image(0, -height - 21, 'soft-smoke-1')
      .setDisplaySize(20, 27)
      .setAlpha(0.72);
    this.add(this.smoke);

    this.deliveryOpening = new Phaser.Geom.Rectangle(
      -openingWidth / 2,
      -height,
      openingWidth,
      openingHeight,
    );
    this.setSize(width + 8, height + 8);
    scene.add.existing(this);
  }

  update(time) {
    if (!Number.isFinite(time) || time - this.smokeChangedAt < 420) return;
    this.smokeChangedAt = time;
    this.smokeFrame = this.smokeFrame === 1 ? 2 : 1;
    this.smoke.setTexture('soft-smoke-' + this.smokeFrame);
  }

  getDeliveryBounds() {
    const house = this.parentContainer;
    return new Phaser.Geom.Rectangle(
      house.x + this.x + this.deliveryOpening.x,
      house.y + this.y + this.deliveryOpening.y,
      this.deliveryOpening.width,
      this.deliveryOpening.height,
    );
  }

  getCollisionBounds() {
    const house = this.parentContainer;
    return new Phaser.Geom.Rectangle(
      house.x + this.x - VISIBLE_BODY_WIDTH / 2,
      house.y + this.y - this.chimneyHeight - 5,
      VISIBLE_BODY_WIDTH,
      this.chimneyHeight + 5,
    );
  }
}
