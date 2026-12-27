import Phaser from 'phaser';

const PLAYER_WIDTH = 280;
const PLAYER_HEIGHT = 140;
const DEFAULT_MOVEMENT_SPEED = 360;
const TEAM_SCALE = 0.78;
const GIFT_PULL_MS = 170;
const GIFT_RELEASE_MS = 245;
const GIFT_ACTION_END_MS = 340;

export default class Santa extends Phaser.GameObjects.Container {
  constructor(scene, { x, y, movementSpeed = DEFAULT_MOVEMENT_SPEED }) {
    super(scene, x, y);

    this.movementSpeed = movementSpeed;
    this.touchUp = false;
    this.touchDown = false;
    this.horizontalVelocityX = 0;
    this.giftActionActive = false;
    this.giftReleaseCallback = null;
    this.giftReleased = false;
    this.reindeerFrame = 1;
    this.reindeerElapsed = 0;
    this.keys = scene.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.UP,
      w: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.DOWN,
      s: Phaser.Input.Keyboard.KeyCodes.S,
    });

    this.reins = scene.add.graphics();
    this.reins.lineStyle(2, 0x47352b, 0.95);
    this.reins.lineBetween(-38, 0, -24, -7);
    this.reins.lineBetween(40, -8, 59, -12);
    this.reins.lineStyle(1, 0xc99545, 0.9);
    this.reins.lineBetween(-38, -2, -24, -9);
    this.reins.lineBetween(40, -10, 59, -14);

    this.santaSprite = scene.add.image(-90, 18, 'santa1')
      .setOrigin(0.5, 1)
      .setDisplaySize(134 * TEAM_SCALE, 90 * TEAM_SCALE)
      .setFlipX(true);
    this.reindeerSprite = scene.add.image(8, 18, 'reindeer1')
      .setOrigin(0.5, 1)
      .setDisplaySize(82 * TEAM_SCALE, 75 * TEAM_SCALE)
      .setFlipX(true);
    this.rudolphSprite = scene.add.image(94, 18, 'rudolph1')
      .setOrigin(0.5, 1)
      .setDisplaySize(89 * TEAM_SCALE, 75 * TEAM_SCALE)
      .setFlipX(true);

    this.add([this.reins, this.santaSprite, this.reindeerSprite, this.rudolphSprite]);
    this.setSize(PLAYER_WIDTH, PLAYER_HEIGHT);
    scene.add.existing(this);
  }

  requestGiftRelease(onRelease) {
    if (this.giftActionActive) return false;
    this.giftActionActive = true;
    this.giftReleaseCallback = onRelease;
    this.giftReleased = false;
    this.santaSprite.setTexture('santa3');

    this.pullTimer = this.scene.time.delayedCall(GIFT_PULL_MS, () => {
      this.santaSprite.setTexture('santa2');
    });
    this.releaseTimer = this.scene.time.delayedCall(
      GIFT_RELEASE_MS,
      this.releaseGiftAtAnimationFrame,
      [],
      this,
    );
    this.returnTimer = this.scene.time.delayedCall(GIFT_ACTION_END_MS, () => {
      this.santaSprite.setTexture('santa1');
      this.giftActionActive = false;
      this.giftReleaseCallback = null;
    });
    return true;
  }

  releaseGiftAtAnimationFrame() {
    if (!this.giftActionActive || this.giftReleased) return;
    this.giftReleased = true;
    const release = this.giftReleaseCallback;
    this.giftReleaseCallback = null;
    release?.();
  }

  getCollisionRects() {
    return [this.santaSprite, this.reindeerSprite, this.rudolphSprite].map((sprite) => (
      new Phaser.Geom.Rectangle(
        this.x + sprite.x - sprite.displayWidth / 2,
        this.y + sprite.y - sprite.displayHeight,
        sprite.displayWidth,
        sprite.displayHeight,
      )
    ));
  }

  setTouchMovement({ up = false, down = false } = {}) {
    this.touchUp = Boolean(up);
    this.touchDown = Boolean(down);
  }

  update(_time, delta) {
    const movingUp = this.keys.up.isDown || this.keys.w.isDown || this.touchUp;
    const movingDown = this.keys.down.isDown || this.keys.s.isDown || this.touchDown;
    const direction = Number(movingDown) - Number(movingUp);

    if (direction !== 0) {
      const nextY = this.y + direction * this.movementSpeed * (delta / 1000);
      const halfHeight = PLAYER_HEIGHT / 2;
      const cameraHeight = this.scene.cameras.main.height;
      this.y = Phaser.Math.Clamp(nextY, halfHeight, cameraHeight - halfHeight);
    }

    this.reindeerElapsed += delta;
    if (this.reindeerElapsed >= 150) {
      this.reindeerElapsed %= 150;
      this.reindeerFrame = this.reindeerFrame === 1 ? 2 : 1;
      this.reindeerSprite.setTexture('reindeer' + this.reindeerFrame);
      this.rudolphSprite.setTexture('rudolph' + this.reindeerFrame);
    }
  }
}
