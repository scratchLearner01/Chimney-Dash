import Phaser from 'phaser';
import Chimney from './Chimney.js';

const ROOF_OVERHANG = 12;
const ROOF_BASE_OFFSET = 4;
const ROOF_SNOW_THICKNESS = 14;
const ROOF_FASCIA_DEPTH = 30;
const SNOW_SURFACE_OFFSET = 8;
const LIGHT_COLORS = [0xd84e57, 0xf0c65b, 0x6dbb8b, 0xa9d8ef];

function drawLightString(graphic, from, to, count) {
  graphic.lineStyle(1.5, 0x344a43, 0.95);
  graphic.lineBetween(from.x, from.y, to.x, to.y);
  for (let index = 0; index <= count; index += 1) {
    const amount = index / count;
    const x = Phaser.Math.Linear(from.x, to.x, amount);
    const y = Phaser.Math.Linear(from.y, to.y, amount) + 17;
    graphic.fillStyle(LIGHT_COLORS[index % LIGHT_COLORS.length], 1);
    graphic.fillCircle(x, y, 3);
    graphic.fillStyle(0xffffff, 0.72);
    graphic.fillCircle(x - 0.8, y - 0.8, 0.8);
  }
}

export default class House extends Phaser.GameObjects.Container {
  constructor(scene, {
    x,
    groundY,
    width,
    height,
    chimneyWidth,
    chimneyHeight,
    chimneyOffset,
    chimneyOpeningWidth,
    chimneyOpeningHeight,
    roofPeakHeight = 32,
  }) {
    super(scene, x, groundY);
    this.previousX = x;
    this.houseWidth = width;
    this.houseHeight = height;
    this.roofPeakHeight = roofPeakHeight;

    const structure = scene.add.graphics();
    structure.fillStyle(Phaser.Utils.Array.GetRandom([0x874b52, 0x4c716b, 0x695577, 0x8a654b]), 1);
    structure.fillRect(0, -height, width, height);
    structure.fillStyle(0xf1cf83, 1);
    for (let y = -height + 42; y < -82; y += 72) {
      structure.fillRect(28, y, 18, 20);
      structure.fillRect(width - 46, y, 18, 20);
      structure.lineStyle(2, 0x56424b, 1);
      structure.lineBetween(37, y, 37, y + 20);
      structure.lineBetween(width - 46, y + 10, width - 28, y + 10);
    }
    structure.fillStyle(0x493541, 1);
    structure.fillRect(width / 2 - 20, -62, 40, 62);
    structure.fillStyle(0xb9d2ca, 1);
    structure.fillRect(width / 2 - 13, -54, 26, 20);
    structure.lineStyle(2, 0x644c4b, 1);
    structure.strokeRect(width / 2 - 13, -54, 26, 20);
    structure.fillStyle(0x3b765a, 1);
    structure.fillCircle(width / 2, -43, 10);
    structure.fillStyle(0x493541, 1);
    structure.fillCircle(width / 2, -43, 5);
    structure.fillStyle(0xd84e57, 1);
    structure.fillCircle(width / 2 - 5, -54, 3);
    structure.fillCircle(width / 2 + 1, -56, 3);
    this.add(structure);

    const roofBaseY = -height + ROOF_BASE_OFFSET;
    const snowTopY = roofBaseY - SNOW_SURFACE_OFFSET;
    const left = { x: -ROOF_OVERHANG, y: snowTopY };
    const right = { x: width + ROOF_OVERHANG, y: snowTopY };
    const roofWidth = right.x - left.x;
    const graphic = scene.add.graphics();
    graphic.fillStyle(0x55434a, 1);
    graphic.fillRoundedRect(left.x, roofBaseY, roofWidth, ROOF_FASCIA_DEPTH, 4);
    graphic.fillStyle(0xeaf4fb, 1);
    graphic.fillRoundedRect(left.x, snowTopY, roofWidth, ROOF_SNOW_THICKNESS, 7);
    graphic.fillStyle(0x8297a7, 0.58);
    graphic.fillRoundedRect(left.x + 5, snowTopY + ROOF_SNOW_THICKNESS - 4, roofWidth - 10, 4, 2);
    graphic.fillStyle(0xffffff, 0.98);
    for (let index = 0; index <= 8; index += 1) {
      const x = left.x + roofWidth * index / 8;
      graphic.fillCircle(x, snowTopY + ROOF_SNOW_THICKNESS - 1, 5);
    }
    graphic.lineStyle(2, 0x3b323b, 0.9);
    graphic.lineBetween(left.x, roofBaseY + ROOF_FASCIA_DEPTH - 1, right.x, roofBaseY + ROOF_FASCIA_DEPTH - 1);
    drawLightString(graphic, left, right, 10);
    this.add(graphic);

    const chimneyX = Phaser.Math.Clamp(chimneyOffset, chimneyWidth / 2 + 2, width - chimneyWidth / 2 - 2);
    const chimneySurfaceY = this.getRoofSurfaceY(x + chimneyX, x);
    this.chimney = new Chimney(scene, {
      x: chimneyX,
      y: chimneySurfaceY - groundY,
      width: chimneyWidth,
      height: chimneyHeight,
      openingWidth: chimneyOpeningWidth,
      openingHeight: chimneyOpeningHeight,
    });
    this.add(this.chimney);

    this.setSize(width + ROOF_OVERHANG * 2, height + chimneyHeight + roofPeakHeight);
    this.setDepth(-1);
    scene.add.existing(this);
  }

  getRoofSurfaceY(worldX, houseX = this.x, horizontalPadding = 0) {
    const localX = worldX - houseX;
    const leftX = -ROOF_OVERHANG;
    const rightX = this.houseWidth + ROOF_OVERHANG;
    if (localX < leftX - horizontalPadding || localX > rightX + horizontalPadding) return null;

    return this.y - this.houseHeight + ROOF_BASE_OFFSET - SNOW_SURFACE_OFFSET;
  }

  getBuildingBounds() {
    const top = this.getRoofSurfaceY(this.x, this.x);
    return new Phaser.Geom.Rectangle(
      this.x - ROOF_OVERHANG,
      top,
      this.houseWidth + ROOF_OVERHANG * 2,
      this.y - top,
    );
  }

  updatePosition(distance, time) {
    this.previousX = this.x;
    this.x -= distance;
    this.chimney.update(time);
  }
}
