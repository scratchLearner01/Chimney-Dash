import Phaser from 'phaser';

const TILE_TEXTURE_KEY = 'environment-sky-tile';
const TILE_WIDTH = 640;
const SKY_COLOR = 0x172033;
const SNOWFLAKE_COUNT = 38;
const SNOWBALL_COUNT = 28;

export default class ScrollingEnvironment {
  constructor(scene, { scrollSpeed = 180 } = {}) {
    this.scene = scene;
    this.scrollSpeed = scrollSpeed;

    if (!scene.textures.exists(TILE_TEXTURE_KEY)) this.createTileTexture();

    const gameSize = scene.scale.gameSize;
    this.viewportWidth = gameSize.width;
    this.viewportHeight = gameSize.height;
    this.background = scene.add
      .tileSprite(0, 0, gameSize.width, gameSize.height, TILE_TEXTURE_KEY)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(-10);
    this.snowflakes = Array.from({ length: SNOWFLAKE_COUNT }, () => this.createSnowflake());
    this.snowballs = Array.from({ length: SNOWBALL_COUNT }, () => this.createSnowball());

    scene.scale.on(Phaser.Scale.Events.RESIZE, this.resize, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  createSnowflake(y = Phaser.Math.Between(0, this.viewportHeight)) {
    const size = Phaser.Math.FloatBetween(4, 8);
    return this.scene.add.image(
      Phaser.Math.Between(0, this.viewportWidth),
      y,
      'snowflake',
    )
      .setDisplaySize(size, size)
      .setAlpha(Phaser.Math.FloatBetween(0.42, 0.82))
      .setDepth(-5)
      .setData('fallSpeed', Phaser.Math.FloatBetween(24, 52))
      .setData('driftSpeed', Phaser.Math.FloatBetween(5, 16));
  }

  createSnowball(y = Phaser.Math.Between(0, this.viewportHeight)) {
    const radius = Phaser.Math.FloatBetween(1.5, 3.2);
    return this.scene.add.circle(
      Phaser.Math.Between(0, this.viewportWidth),
      y,
      radius,
      0xeaf5ff,
      Phaser.Math.FloatBetween(0.32, 0.7),
    )
      .setDepth(-6)
      .setData('fallSpeed', Phaser.Math.FloatBetween(34, 72))
      .setData('driftSpeed', Phaser.Math.FloatBetween(3, 11));
  }

  createTileTexture() {
    const graphics = this.scene.make.graphics({ add: false });
    graphics.fillStyle(SKY_COLOR, 1);
    graphics.fillRect(0, 0, TILE_WIDTH, 720);

    graphics.fillStyle(0xf4f0df, 0.75);
    [
      [42, 76, 2], [118, 185, 2], [205, 92, 3], [284, 246, 2],
      [352, 128, 2], [438, 66, 2], [526, 214, 3], [594, 105, 2],
      [76, 355, 2], [176, 468, 3], [252, 340, 2], [326, 552, 2],
      [408, 414, 2], [486, 590, 2], [570, 382, 2], [612, 510, 2],
    ].forEach(([x, y, radius]) => graphics.fillCircle(x, y, radius));

    graphics.lineStyle(2, 0xa7bfd8, 0.35);
    [
      [24, 286, 13], [156, 310, 18], [236, 180, 12], [304, 638, 16],
      [382, 282, 14], [464, 500, 18], [548, 326, 13], [618, 42, 12],
    ].forEach(([x, y, length]) => graphics.lineBetween(x, y, x + length, y + 2));

    graphics.generateTexture(TILE_TEXTURE_KEY, TILE_WIDTH, 720);
    graphics.destroy();
  }

  update(_time, delta) {
    const seconds = delta / 1000;
    this.background.tilePositionX += this.scrollSpeed * seconds;
    for (const flake of this.snowflakes) {
      flake.x -= (this.scrollSpeed * 0.08 + flake.getData('driftSpeed')) * seconds;
      flake.y += flake.getData('fallSpeed') * seconds;
      if (flake.y > this.viewportHeight + flake.displayHeight) {
        flake.y = -flake.displayHeight;
        flake.x = Phaser.Math.Between(0, this.viewportWidth);
      }
      if (flake.x < -flake.displayWidth) flake.x = this.viewportWidth + flake.displayWidth;
    }
    for (const snowball of this.snowballs) {
      snowball.x -= (this.scrollSpeed * 0.05 + snowball.getData('driftSpeed')) * seconds;
      snowball.y += snowball.getData('fallSpeed') * seconds;
      if (snowball.y > this.viewportHeight + snowball.radius) {
        snowball.y = -snowball.radius;
        snowball.x = Phaser.Math.Between(0, this.viewportWidth);
      }
      if (snowball.x < -snowball.radius) snowball.x = this.viewportWidth + snowball.radius;
    }
  }

  setScrollSpeed(speed) {
    if (Number.isFinite(speed) && speed >= 0) this.scrollSpeed = speed;
  }

  resize(gameSize) {
    this.viewportWidth = gameSize.width;
    this.viewportHeight = gameSize.height;
    this.background
      .setPosition(0, 0)
      .setSize(gameSize.width, gameSize.height);
  }

  destroy() {
    this.scene.scale.off(Phaser.Scale.Events.RESIZE, this.resize, this);
    this.snowflakes.forEach((flake) => flake.destroy());
    this.snowflakes = [];
    this.snowballs.forEach((snowball) => snowball.destroy());
    this.snowballs = [];
  }
}
