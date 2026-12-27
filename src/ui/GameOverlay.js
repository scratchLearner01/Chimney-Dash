import Phaser from 'phaser';

const PANEL_COLOR = 0x0b1c2c;
const PANEL_BORDER = 0xd5b46d;
const BUTTON_COLOR = 0x274960;

export default class GameOverlay {
  constructor(scene, { onStart, onResume, onRestart }) {
    this.scene = scene;
    this.onStart = onStart;
    this.onResume = onResume;
    this.onRestart = onRestart;
    this.state = 'start';
    this.container = scene.add.container(0, 0)
      .setScrollFactor(0)
      .setDepth(1500);

    this.render();
    scene.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  showStart() {
    this.state = 'start';
    this.render();
  }

  showPause() {
    this.state = 'pause';
    this.render();
  }

  showGameOver(score) {
    this.state = 'game-over';
    this.score = score;
    this.render();
  }

  hide() {
    this.state = 'hidden';
    this.render();
  }

  render() {
    this.container.removeAll(true);
    if (this.state === 'hidden') {
      this.container.setVisible(false);
      return;
    }

    this.container.setVisible(true);
    const width = this.scene.cameras.main.width;
    const height = this.scene.cameras.main.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const startScreen = this.state === 'start';
    const panelWidth = startScreen ? 560 : 440;
    const panelHeight = startScreen ? 360 : 280;

    const backdrop = this.scene.add.rectangle(
      centerX,
      centerY,
      width,
      height,
      0x07111e,
      0.78,
    );
    const panel = this.scene.add.graphics();
    panel.fillStyle(PANEL_COLOR, 0.97);
    panel.fillRoundedRect(
      centerX - panelWidth / 2,
      centerY - panelHeight / 2,
      panelWidth,
      panelHeight,
      22,
    );
    panel.lineStyle(2, PANEL_BORDER, 0.9);
    panel.strokeRoundedRect(
      centerX - panelWidth / 2,
      centerY - panelHeight / 2,
      panelWidth,
      panelHeight,
      22,
    );
    panel.lineStyle(1, 0x829cb0, 0.42);
    panel.lineBetween(
      centerX - panelWidth / 2 + 30,
      centerY - panelHeight / 2 + 17,
      centerX + panelWidth / 2 - 30,
      centerY - panelHeight / 2 + 17,
    );

    this.container.add([backdrop, panel]);
    if (this.state === 'start') this.renderStart(centerX, centerY);
    else if (this.state === 'pause') this.renderPause(centerX, centerY);
    else this.renderGameOver(centerX, centerY);
  }

  renderStart(centerX, centerY) {
    this.container.add([
      this.makeText(centerX, centerY - 112, "SANTA'S CHIMNEY RUSH", 34, '#fff0c6'),
      this.makeText(centerX, centerY - 70, 'A Christmas night delivery run', 18, '#b9ccda'),
      this.makeText(centerX, centerY - 21, 'Move with Arrow Keys or W / S', 16, '#e8f1f7'),
      this.makeText(centerX, centerY + 8, 'Drop gifts with Space or X', 16, '#e8f1f7'),
      this.makeText(centerX, centerY + 37, 'Avoid birds and buildings', 16, '#e8f1f7'),
    ]);
    this.addButton(centerX, centerY + 111, 'START RUN', this.onStart);
  }

  renderPause(centerX, centerY) {
    this.container.add([
      this.makeText(centerX, centerY - 75, 'PAUSED', 36, '#fff0c6'),
      this.makeText(centerX, centerY - 35, 'Take a breath, Santa.', 17, '#b9ccda'),
    ]);
    this.addButton(centerX, centerY + 24, 'RESUME', this.onResume);
    this.addButton(centerX, centerY + 91, 'RESTART RUN', this.onRestart);
  }

  renderGameOver(centerX, centerY) {
    this.container.add([
      this.makeText(centerX, centerY - 66, 'GAME OVER', 36, '#fff0c6'),
      this.makeText(centerX, centerY - 24, 'Final score: ' + this.score, 19, '#d5e3ed'),
    ]);
    this.addButton(centerX, centerY + 57, 'RESTART RUN', this.onRestart);
  }

  makeText(x, y, text, fontSize, color) {
    return this.scene.add.text(x, y, text, {
      fontFamily: 'Arial, sans-serif',
      fontSize: fontSize + 'px',
      color,
      fontStyle: 'bold',
      align: 'center',
    }).setOrigin(0.5);
  }

  addButton(x, y, label, callback) {
    const background = this.scene.add.rectangle(x, y, 220, 50, BUTTON_COLOR, 1)
      .setStrokeStyle(1.5, PANEL_BORDER, 0.85)
      .setInteractive({ useHandCursor: true });
    const text = this.makeText(x, y, label, 17, '#fff4d7');
    background.on('pointerover', () => background.setFillStyle(0x38627a, 1));
    background.on('pointerout', () => background.setFillStyle(BUTTON_COLOR, 1));
    background.on('pointerdown', callback);
    this.container.add([background, text]);
  }

  layout() {
    this.render();
  }

  destroy() {
    this.scene.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this);
    this.scene.events.off(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
    this.container.destroy();
  }
}
