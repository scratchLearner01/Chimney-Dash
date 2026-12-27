import Phaser from 'phaser';
import Gift from './Gift.js';

export default class GiftLauncher {
  constructor(scene, santa, environment, config) {
    this.scene = scene;
    this.santa = santa;
    this.environment = environment;
    this.config = config;
    this.gifts = new Set();
    this.nextReleaseTime = 0;
    this.keys = scene.input.keyboard.addKeys({
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      x: Phaser.Input.Keyboard.KeyCodes.X,
    });

    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  update(time) {
    const spacePressed = Phaser.Input.Keyboard.JustDown(this.keys.space);
    const xPressed = Phaser.Input.Keyboard.JustDown(this.keys.x);
    if (spacePressed || xPressed) this.requestRelease(time);
  }

  requestRelease(time = this.scene.time.now) {
    if (time < this.nextReleaseTime) return false;
    const accepted = this.santa.requestGiftRelease(() => this.releaseGift());
    if (accepted) this.nextReleaseTime = time + this.config.cooldownMs;
    return accepted;
  }

  releaseGift() {
    // Physics uses camera-relative screen coordinates. The scrolling world makes
    // Santa's world velocity equal to the scroll speed, so the matching screen
    // velocity for a released gift is Santa's screen velocity (zero while x is fixed).
    const scrollVelocityX = this.environment.scrollSpeed;
    const santaWorldVelocityX = this.santa.horizontalVelocityX + scrollVelocityX;
    const giftScreenVelocityX = santaWorldVelocityX - scrollVelocityX;
    const gift = new Gift(
      this.scene,
      this.santa.x + this.config.spawnOffsetX,
      this.santa.y + this.config.spawnOffsetY,
      { ...this.config, velocityX: giftScreenVelocityX },
    );
    this.gifts.add(gift);
    this.scene.events.emit(this.config.releaseEventName ?? 'gift-released', { gift });
    return gift;
  }

  destroy() {
    this.gifts.forEach((gift) => gift.destroy());
    this.gifts.clear();
  }
}
