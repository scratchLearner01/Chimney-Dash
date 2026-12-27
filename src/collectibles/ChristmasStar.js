import Phaser from 'phaser';

const STAR_RADIUS = 17;

export default class ChristmasStar extends Phaser.GameObjects.Container {
  constructor(scene, { x, y, bobAmplitude, bobFrequency, phase }) {
    super(scene, x, y);
    this.baseY = y;
    this.bobAmplitude = bobAmplitude;
    this.bobFrequency = bobFrequency;
    this.phase = phase;
    this.elapsedMs = 0;
    this.collected = false;
    this.collectionRadius = 20;
    this.setSize(STAR_RADIUS * 2 + 8, STAR_RADIUS * 2 + 8);
    this.setDepth(4);

    const glow = scene.add.graphics();
    glow.fillStyle(0xffc83d, 0.1);
    glow.fillCircle(0, 0, 27);
    glow.fillStyle(0xffd45c, 0.16);
    glow.fillCircle(0, 0, 21);
    glow.fillStyle(0xffe79a, 0.18);
    glow.fillCircle(0, 0, 15);
    this.add(glow);
    scene.tweens.add({
      targets: glow,
      alpha: { from: 0.58, to: 1 },
      scale: { from: 0.94, to: 1.06 },
      duration: 900,
      yoyo: true,
      repeat: -1,
    });

    this.starSprite = scene.add.image(0, 0, 'star')
      .setDisplaySize(36, 35);
    this.add(this.starSprite);

    const sparkle = scene.add.graphics();
    sparkle.fillStyle(0xffffff, 0.9);
    sparkle.fillPoints([
      { x: -25, y: -10 }, { x: -23, y: -7 }, { x: -25, y: -4 }, { x: -27, y: -7 },
    ], true);
    sparkle.fillPoints([
      { x: 24, y: 8 }, { x: 26, y: 11 }, { x: 24, y: 14 }, { x: 22, y: 11 },
    ], true);
    this.add(sparkle);
    scene.add.existing(this);
  }

  update(delta, worldScrollSpeed) {
    if (this.collected) return;
    this.elapsedMs += delta;
    this.x -= worldScrollSpeed * (delta / 1000);
    this.y = this.baseY + Math.sin(this.elapsedMs / 1000 * this.bobFrequency + this.phase) * this.bobAmplitude;
    this.starSprite.rotation += delta / 1000 * 0.16;
  }

  tryCollect() {
    if (!this.active || this.collected) return false;
    this.collected = true;
    return true;
  }

}
