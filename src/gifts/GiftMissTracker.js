import Phaser from 'phaser';

export default class GiftMissTracker {
  constructor(scene, {
    allowance = 5,
    eventName = 'gift-missed',
    countedEventName = 'gift-miss-counted',
    gameOverEventName = 'game-over',
    offscreenPadding = 64,
    onMiss = null,
    onGameOver = null,
  } = {}) {
    this.scene = scene;
    this.allowance = allowance;
    this.eventName = eventName;
    this.countedEventName = countedEventName;
    this.gameOverEventName = gameOverEventName;
    this.offscreenPadding = offscreenPadding;
    this.onMiss = onMiss;
    this.onGameOver = onGameOver;
    this.missCount = 0;
    this.gameOverEmitted = false;
  }

  recordMiss(gift, time, reason) {
    if (!gift.resolve('missed')) return false;

    this.missCount += 1;
    const countedMiss = {
      gift,
      x: gift.x,
      y: gift.y,
      time,
      reason,
      missCount: this.missCount,
      missAllowance: this.allowance,
    };
    this.scene.events.emit(this.countedEventName, countedMiss);

    const miss = {
      ...countedMiss,
      missAllowance: this.allowance,
      remainingMisses: Math.max(0, this.allowance - this.missCount),
      allowanceExceeded: this.missCount > this.allowance,
    };
    this.scene.events.emit(this.eventName, miss);
    this.onMiss?.(miss);

    if (this.missCount > this.allowance && !this.gameOverEmitted) {
      this.gameOverEmitted = true;
      const gameOver = { ...miss, reason: 'miss-limit', lastMiss: miss };
      this.scene.events.emit(this.gameOverEventName, gameOver);
      this.onGameOver?.(gameOver);
    }
    return true;
  }

  update(gifts, time) {
    const width = this.scene.scale.gameSize.width;
    const height = this.scene.scale.gameSize.height;

    for (const gift of gifts) {
      if (!gift.active || gift.outcome !== null) continue;

      const outside = gift.x < -this.offscreenPadding
        || gift.x > width + this.offscreenPadding
        || gift.y < -this.offscreenPadding
        || gift.y > height + this.offscreenPadding;
      if (!outside || !this.recordMiss(gift, time, 'offscreen')) continue;

      gifts.delete(gift);
      gift.destroy();
    }
  }
}
