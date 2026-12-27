import Phaser from 'phaser';

const SNOW_PARTICLES = [
  { offsetX: -10, offsetY: 0, radius: 3, driftX: -10, riseY: -12 },
  { offsetX: -4, offsetY: 1, radius: 2, driftX: -5, riseY: -17 },
  { offsetX: 5, offsetY: 1, radius: 3, driftX: 6, riseY: -14 },
  { offsetX: 11, offsetY: 0, radius: 2, driftX: 12, riseY: -10 },
  { offsetX: 0, offsetY: -1, radius: 2, driftX: 1, riseY: -20 },
];

export default class LandingFeedback {
  constructor(scene) {
    this.scene = scene;
  }

  play(gift) {
    const poof = this.scene.add.image(gift.x, gift.y, 'poof')
      .setDisplaySize(44, 36)
      .setDepth(3)
      .setAlpha(0.92);
    this.scene.tweens.add({
      targets: poof,
      scale: 1.4,
      alpha: 0,
      duration: 280,
      ease: 'Quad.easeOut',
      onComplete: () => poof.destroy(),
    });

    for (const particle of SNOW_PARTICLES) {
      const puff = this.scene.add.circle(
        gift.x + particle.offsetX,
        gift.y + particle.offsetY,
        particle.radius,
        0xf3fbff,
        0.95,
      ).setDepth(3);
      this.scene.tweens.add({
        targets: puff,
        x: puff.x + particle.driftX,
        y: puff.y + particle.riseY,
        alpha: 0,
        scale: 0.2,
        duration: 240,
        ease: 'Quad.easeOut',
        onComplete: () => puff.destroy(),
      });
    }

    this.scene.tweens.add({
      targets: gift,
      scaleX: 1.1,
      scaleY: 0.9,
      duration: 55,
      yoyo: true,
      ease: 'Sine.easeOut',
    });
  }
}
