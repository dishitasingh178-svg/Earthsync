/**
 * EarthSync - Emergency Countdown Timer
 * Handles the 5-minute quantum breakdown countdown, updates degradation percentages,
 * triggers camera shakes, spawns random visual glitches, and activates the failure ending.
 */

export class EmergencyTimer {
  private totalSeconds: number = 300; // 5 minutes standard
  private secondsRemaining: number = 300;
  private intervalId: number | null = null;
  private onTickCallback: ((timeStr: string, progressFraction: number) => void) | null = null;
  private onCompleteCallback: (() => void) | null = null;
  private onPeriodicShake: ((intensity: number) => void) | null = null;
  private onPeriodicPopup: (() => void) | null = null;

  constructor() {}

  public start(
    durationSeconds: number = 300,
    onTick: (timeStr: string, progressFraction: number) => void,
    onComplete: () => void,
    onPeriodicShake: (intensity: number) => void,
    onPeriodicPopup: () => void
  ) {
    this.stop();
    this.totalSeconds = durationSeconds;
    this.secondsRemaining = durationSeconds;
    this.onTickCallback = onTick;
    this.onCompleteCallback = onComplete;
    this.onPeriodicShake = onPeriodicShake;
    this.onPeriodicPopup = onPeriodicPopup;

    // Trigger immediate first tick
    this.tick();

    this.intervalId = window.setInterval(() => {
      this.tick();
    }, 1000);
  }

  public stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private tick() {
    if (this.secondsRemaining <= 0) {
      this.stop();
      if (this.onCompleteCallback) {
        this.onCompleteCallback();
      }
      return;
    }

    this.secondsRemaining--;

    const timeStr = this.formatTime(this.secondsRemaining);
    const progressFraction = this.secondsRemaining / this.totalSeconds; // 1.0 down to 0.0

    if (this.onTickCallback) {
      this.onTickCallback(timeStr, progressFraction);
    }

    // --- ESCALATING DISRUPTION BEHAVIOR ---
    const elapsedSeconds = this.totalSeconds - this.secondsRemaining;

    // A. Spawn warning popup popups on dashboard (random probability)
    // Probability increases as the timer gets lower!
    const popupProbability = elapsedSeconds < 60 ? 0.05 : elapsedSeconds < 150 ? 0.12 : 0.22;
    if (Math.random() < popupProbability && this.onPeriodicPopup) {
      this.onPeriodicPopup();
    }

    // B. Trigger escalating camera shakes
    // Under 60 seconds: frequent violent shakes. Under 180 seconds: moderate.
    if (this.onPeriodicShake) {
      if (this.secondsRemaining < 15) {
        // Ultimate panic: shake every 2 seconds
        if (this.secondsRemaining % 2 === 0) {
          this.onPeriodicShake(0.4); // extremely violent
        }
      } else if (this.secondsRemaining < 60) {
        if (this.secondsRemaining % 5 === 0) {
          this.onPeriodicShake(0.25); // violent
        }
      } else if (this.secondsRemaining % 15 === 0) {
        this.onPeriodicShake(0.12); // minor warning tremors
      }
    }
  }

  private formatTime(totalSecs: number): string {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    const padMin = mins.toString().padStart(2, '0');
    const padSec = secs.toString().padStart(2, '0');
    return `${padMin}:${padSec}`;
  }

  public getSecondsRemaining() {
    return this.secondsRemaining;
  }
}
