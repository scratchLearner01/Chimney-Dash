import Phaser from 'phaser';

const BUTTON_RADIUS = 48;
const BUTTON_FILL = 0x10253a;
const BUTTON_EDGE = 0xe4c77e;

export default class TouchControls {
  constructor(scene, { onMovement, onGift }) {
    this.scene = scene;
    this.onMovement = onMovement;
    this.onGift = onGift;
    const browserHasTouch = typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0;
    const hasCoarsePointer = typeof window !== 'undefined'
      && window.matchMedia?.('(pointer: coarse)').matches;
    this.enabled = scene.sys.game.device.input.touch || browserHasTouch || hasCoarsePointer;
    this.held = { up: false, down: false };
    this.container = scene.add.container(0, 0)
      .setScrollFactor(0)
      .setDepth(1100)
      .setVisible(this.enabled);

    this.upButton = this.addButton('UP', () => this.setHeld('up', true), () => this.setHeld('up', false));
    this.downButton = this.addButton('DOWN', () => this.setHeld('down', true), () => this.setHeld('down', false));
    this.giftButton = this.addButton('DROP', () => this.onGift?.(), () => {});
    scene.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
    this.layout();
  }

  addButton(label, onPress, onRelease) {
    const radius = label === 'DROP' ? 54 : BUTTON_RADIUS;
    const button = this.scene.add.circle(0, 0, radius, BUTTON_FILL, 0.76)
      .setStrokeStyle(3, BUTTON_EDGE, 0.9)
      .setInteractive();
    const text = this.scene.add.text(0, 0, label, {
      fontFamily: 'Arial, sans-serif',
      fontSize: label === 'DROP' ? '22px' : '25px',
      fontStyle: 'bold',
      color: '#fff4d7',
    }).setOrigin(0.5);
    this.container.add([button, text]);

    button.on('pointerdown', (pointer) => {
      pointer.event?.preventDefault?.();
      button.setFillStyle(0x315675, 0.92);
      onPress();
    });
    const release = () => {
      button.setFillStyle(BUTTON_FILL, 0.76);
      onRelease();
    };
    button.on('pointerup', release);
    button.on('pointerupoutside', release);
    button.on('pointerout', release);
    return { button, text, radius };
  }

  setHeld(direction, value) {
    this.held[direction] = value;
    this.onMovement?.({ up: this.held.up, down: this.held.down });
  }

  releaseAll() {
    this.held.up = false;
    this.held.down = false;
    this.onMovement?.({ up: false, down: false });
    for (const entry of [this.upButton, this.downButton, this.giftButton]) {
      entry.button.setFillStyle(BUTTON_FILL, 0.76);
    }
  }

  layout() {
    if (!this.enabled) return;
    const width = this.scene.cameras.main.width;
    const height = this.scene.cameras.main.height;
    const displayScale = Math.max(0.2, this.scene.scale.displayScale.x || 1);
    const controlScale = Phaser.Math.Clamp(0.54 / displayScale, 1, 2.25);
    const displayedScale = displayScale * controlScale;
    const margin = 22 / displayedScale;
    const leftX = margin + BUTTON_RADIUS;
    const downY = height / controlScale - margin - BUTTON_RADIUS;
    const gap = 12 / displayedScale;
    this.container.setScale(controlScale);
    this.upButton.button.setPosition(leftX, downY - BUTTON_RADIUS * 2 - gap);
    this.upButton.text.setPosition(this.upButton.button.x, this.upButton.button.y);
    this.downButton.button.setPosition(leftX, downY);
    this.downButton.text.setPosition(leftX, downY);
    const giftX = width / controlScale - margin - 54;
    this.giftButton.button.setPosition(giftX, height / controlScale - margin - 54);
    this.giftButton.text.setPosition(giftX, this.giftButton.button.y);
  }

  destroy() {
    this.releaseAll();
    this.scene.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this);
    this.scene.events.off(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
    this.container.destroy();
  }
}
