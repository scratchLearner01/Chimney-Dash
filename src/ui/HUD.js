import Phaser from 'phaser';

const WIDTH = 620;
const HEIGHT = 80;
const TOP = 14;
const RIGHT = 18;

export default class HUD {
  constructor(scene, {
    missTracker,
    scoreEventName = 'score-updated',
    comboEventName = 'combo-updated',
    missEventName = 'gift-missed',
    extraLifeEventName = 'extra-life-updated',
    score = 0,
    multiplier = 1,
    storedLives = 0,
    maxStoredLives = 3,
  } = {}) {
    this.scene = scene;
    this.missTracker = missTracker;
    this.maxStoredLives = maxStoredLives;
    this.container = scene.add.container(0, TOP).setScrollFactor(0).setDepth(1000);

    const panel = scene.add.graphics();
    panel.fillStyle(0x071426, 0.93);
    panel.fillRoundedRect(0, 0, WIDTH, HEIGHT, 12);
    panel.fillStyle(0x223950, 0.24);
    panel.fillRoundedRect(3, 3, WIDTH - 6, HEIGHT - 6, 10);
    panel.lineStyle(1.5, 0x8da9bd, 0.72);
    panel.strokeRoundedRect(0, 0, WIDTH, HEIGHT, 12);
    panel.lineStyle(2, 0xd8b66d, 0.76);
    panel.lineBetween(17, 2, WIDTH - 17, 2);
    panel.lineStyle(1, 0x8196ab, 0.45);
    panel.lineBetween(184, 13, 184, HEIGHT - 13);
    panel.lineBetween(324, 13, 324, HEIGHT - 13);
    panel.lineBetween(496, 13, 496, HEIGHT - 13);

    this.comboPanel = scene.add.graphics();
    this.comboPanel.fillStyle(0x596044, 0.34);
    this.comboPanel.fillRoundedRect(194, 9, 116, 62, 9);
    this.comboPanel.lineStyle(1, 0xe1c681, 0.65);
    this.comboPanel.strokeRoundedRect(194, 9, 116, 62, 9);
    this.container.add([panel, this.comboPanel]);

    const labelStyle = {
      fontFamily: 'Arial, sans-serif',
      fontSize: '11px',
      color: '#c3d1dd',
      fontStyle: 'bold',
      letterSpacing: 1.1,
    };
    const valueStyle = {
      fontFamily: 'Arial, sans-serif',
      fontSize: '24px',
      color: '#ffffff',
      fontStyle: 'bold',
    };

    const scoreLabel = scene.add.text(18, 11, 'SCORE', labelStyle);
    this.scoreValue = scene.add.text(17, 28, String(score), {
      ...valueStyle,
      fontSize: '35px',
      color: '#fff0c0',
    }).setOrigin(0, 0.5);
    const comboLabel = scene.add.text(207, 15, 'COMBO', labelStyle);
    this.comboValue = scene.add.text(207, 39, `x${multiplier}`, {
      ...valueStyle,
      fontSize: '27px',
      color: '#ffe19a',
    }).setOrigin(0, 0.5);

    const missesLabel = scene.add.text(341, 12, 'DELIVERY CHANCES', labelStyle);
    const initialAllowance = missTracker?.allowance ?? 5;
    this.remainingMisses = Math.min(5, Math.max(
      0,
      initialAllowance - (missTracker?.missCount ?? 0),
    ));
    this.missIndicators = [343, 373, 403, 433, 463].map((x) => {
      const indicator = scene.add.graphics().setPosition(x, 49);
      this.container.add(indicator);
      return indicator;
    });
    this.updateMissIndicators();

    const livesLabel = scene.add.text(516, 12, 'EXTRA LIVES', labelStyle);
    this.lifeStar = scene.add.graphics().setPosition(521, 49);
    this.drawLifeStar();
    this.extraLivesValue = scene.add.text(541, 37, String(storedLives), {
      ...valueStyle,
      fontSize: '25px',
      color: '#ffdc83',
    }).setOrigin(0, 0.5);

    this.container.add([
      scoreLabel,
      this.scoreValue,
      comboLabel,
      this.comboValue,
      missesLabel,
      livesLabel,
      this.lifeStar,
      this.extraLivesValue,
    ]);

    this.scoreEventName = scoreEventName;
    this.comboEventName = comboEventName;
    this.missEventName = missEventName;
    this.extraLifeEventName = extraLifeEventName;
    scene.events.on(scoreEventName, this.handleScore, this);
    scene.events.on(comboEventName, this.handleCombo, this);
    scene.events.on(missEventName, this.handleMiss, this);
    scene.events.on(extraLifeEventName, this.handleExtraLife, this);
    scene.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
    this.layout();
  }

  updateMissIndicators() {
    this.missIndicators.forEach((indicator, index) => {
      indicator.clear();
      const available = index < this.remainingMisses;
      indicator.fillStyle(available ? 0xffd87a : 0x182b3f, available ? 0.98 : 0.95);
      indicator.fillCircle(0, 0, 8);
      indicator.lineStyle(available ? 1.5 : 1, available ? 0xffe9ae : 0x6d8295, available ? 0.9 : 0.76);
      indicator.strokeCircle(0, 0, 8);
      if (available) {
        indicator.fillStyle(0xffffff, 0.74);
        indicator.fillCircle(-2, -2, 2);
      }
    });
  }

  drawLifeStar() {
    this.lifeStar.fillStyle(0xffd46a, 0.96);
    this.lifeStar.lineStyle(1, 0xfff0b2, 0.95);
    this.lifeStar.fillPoints(this.starPoints(10, 4.5), true);
    this.lifeStar.strokePoints(this.starPoints(10, 4.5), true);
  }

  starPoints(outerRadius, innerRadius) {
    return Array.from({ length: 10 }, (_, index) => {
      const radius = index % 2 === 0 ? outerRadius : innerRadius;
      const angle = -Math.PI / 2 + index * Math.PI / 5;
      return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
    });
  }

  pulse(target, scale = 1.1) {
    this.scene.tweens.killTweensOf(target);
    target.setScale(1);
    this.scene.tweens.add({
      targets: target,
      scale,
      duration: 130,
      yoyo: true,
      ease: 'Sine.easeOut',
    });
  }

  handleScore(update) {
    if (!Number.isFinite(update?.score)) return;
    this.scoreValue.setText(String(update.score));
    this.pulse(this.scoreValue, 1.12);
  }

  handleCombo(update) {
    if (!Number.isFinite(update?.multiplier)) return;
    this.comboValue.setText(`x${update.multiplier}`);
    this.comboValue.setColor(update.multiplier > 1 ? '#fff0b7' : '#ffe19a');
    this.pulse(this.comboPanel, 1.035);
    this.pulse(this.comboValue, 1.1);
  }

  handleMiss(miss) {
    const allowance = miss?.missAllowance ?? this.missTracker?.allowance ?? 5;
    const previous = this.remainingMisses;
    this.remainingMisses = Math.min(5, Math.max(0, miss?.remainingMisses
      ?? allowance - (miss?.missCount ?? this.missTracker?.missCount ?? 0)));
    this.updateMissIndicators();

    const changedIndex = this.remainingMisses < previous
      ? this.remainingMisses
      : Math.min(4, Math.max(0, this.remainingMisses - 1));
    if (this.missIndicators[changedIndex]) this.pulse(this.missIndicators[changedIndex], 1.22);
  }

  handleExtraLife(update) {
    const lives = update?.storedLives ?? update?.lives;
    if (!Number.isFinite(lives)) return;
    this.extraLivesValue.setText(String(lives));
    this.pulse(this.lifeStar, update.reason === 'collected' ? 1.24 : 1.12);
    this.pulse(this.extraLivesValue, 1.12);
  }

  layout() {
    const cameraWidth = this.scene.cameras.main.width;
    const scale = Math.min(1, Math.max(0.1, (cameraWidth - 24) / WIDTH));
    this.container.setScale(scale);
    this.container.setPosition(Math.max(12, cameraWidth - WIDTH * scale - RIGHT), TOP);
  }

  destroy() {
    this.scene.events.off(this.scoreEventName, this.handleScore, this);
    this.scene.events.off(this.comboEventName, this.handleCombo, this);
    this.scene.events.off(this.missEventName, this.handleMiss, this);
    this.scene.events.off(this.extraLifeEventName, this.handleExtraLife, this);
    this.scene.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this);
    this.scene.events.off(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
    this.container.destroy();
  }
}
