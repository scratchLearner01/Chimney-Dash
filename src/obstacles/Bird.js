import Phaser from 'phaser';

export default class Bird extends Phaser.GameObjects.Container {
  constructor(scene, { x, y, variant, speed, amplitude, frequency, phase }) {
    super(scene, x, y);
    this.variant = variant;
    this.speed = speed;
    this.baseY = y;
    this.amplitude = amplitude;
    this.frequency = frequency;
    this.phase = phase;
    this.elapsedMs = 0;
    this.setSize(variant.width, variant.height);
    this.setDepth(3);

    const graphic = scene.add.graphics();
    this.drawBird(graphic, variant);
    this.add(graphic);
    scene.add.existing(this);
  }

  update(delta) {
    const elapsedSeconds = delta / 1000;
    this.elapsedMs += delta;
    this.x -= this.speed * elapsedSeconds;
    this.y = this.baseY + Math.sin(this.elapsedMs / 1000 * this.frequency + this.phase) * this.amplitude;
  }

  drawBird(graphic, variant) {
    const { type, colors } = variant;
    if (type === 'cardinal') {
      graphic.fillStyle(colors.tail, 1);
      graphic.fillTriangle(-13, 3, -variant.width / 2, -5, -variant.width / 2 + 3, 14);
      graphic.fillStyle(colors.body, 1);
      graphic.fillEllipse(-1, 2, variant.width * 0.64, variant.height * 0.64);
      graphic.fillStyle(colors.wing, 1);
      graphic.fillEllipse(-4, 0, variant.width * 0.38, variant.height * 0.34);
      graphic.fillCircle(variant.width * 0.27, -variant.height * 0.2, variant.height * 0.25);
      graphic.fillTriangle(variant.width * 0.39, -variant.height * 0.24, variant.width / 2, -variant.height * 0.13, variant.width * 0.39, -variant.height * 0.04);
      graphic.fillStyle(0xffffff, 1);
      graphic.fillCircle(variant.width * 0.29, -variant.height * 0.23, 2);
      graphic.fillStyle(0x101827, 1);
      graphic.fillCircle(variant.width * 0.3, -variant.height * 0.23, 1);
      graphic.fillStyle(colors.crest, 1);
      graphic.fillTriangle(variant.width * 0.18, -variant.height * 0.38, variant.width * 0.34, -variant.height * 0.52, variant.width * 0.32, -variant.height * 0.27);
      return;
    }

    if (type === 'bluejay') {
      graphic.fillStyle(colors.tail, 1);
      graphic.fillTriangle(-variant.width * 0.12, 4, -variant.width / 2, -variant.height * 0.18, -variant.width / 2, variant.height * 0.32);
      graphic.fillStyle(colors.body, 1);
      graphic.fillEllipse(0, 2, variant.width * 0.64, variant.height * 0.58);
      graphic.fillStyle(colors.wing, 1);
      graphic.fillPoints([
        { x: -variant.width * 0.28, y: -variant.height * 0.03 },
        { x: variant.width * 0.18, y: -variant.height * 0.28 },
        { x: variant.width * 0.1, y: variant.height * 0.2 },
        { x: -variant.width * 0.23, y: variant.height * 0.19 },
      ], true);
      graphic.fillStyle(colors.body, 1);
      graphic.fillCircle(variant.width * 0.29, -variant.height * 0.16, variant.height * 0.23);
      graphic.fillTriangle(variant.width * 0.19, -variant.height * 0.32, variant.width * 0.27, -variant.height * 0.52, variant.width * 0.35, -variant.height * 0.27);
      graphic.fillStyle(0xf4c95d, 1);
      graphic.fillTriangle(variant.width * 0.4, -variant.height * 0.19, variant.width / 2, -variant.height * 0.09, variant.width * 0.4, -variant.height * 0.01);
      graphic.fillStyle(0xffffff, 1);
      graphic.fillCircle(variant.width * 0.31, -variant.height * 0.19, 2);
      graphic.fillStyle(0x101827, 1);
      graphic.fillCircle(variant.width * 0.32, -variant.height * 0.19, 1);
      return;
    }

    graphic.fillStyle(colors.wing, 1);
    graphic.fillTriangle(-variant.width * 0.08, 2, -variant.width / 2, -variant.height * 0.4, -variant.width * 0.32, variant.height * 0.39);
    graphic.fillTriangle(variant.width * 0.08, 2, variant.width * 0.32, variant.height * 0.39, variant.width / 2, -variant.height * 0.4);
    graphic.fillStyle(colors.body, 1);
    graphic.fillEllipse(0, 2, variant.width * 0.57, variant.height * 0.64);
    graphic.fillCircle(0, -variant.height * 0.18, variant.height * 0.27);
    graphic.fillStyle(colors.face, 1);
    graphic.fillCircle(-variant.width * 0.11, -variant.height * 0.18, variant.height * 0.11);
    graphic.fillCircle(variant.width * 0.11, -variant.height * 0.18, variant.height * 0.11);
    graphic.fillStyle(0x101827, 1);
    graphic.fillCircle(-variant.width * 0.11, -variant.height * 0.18, 2);
    graphic.fillCircle(variant.width * 0.11, -variant.height * 0.18, 2);
    graphic.fillStyle(0xf0b84e, 1);
    graphic.fillTriangle(-5, -variant.height * 0.03, 5, -variant.height * 0.03, 0, variant.height * 0.1);
  }
}
