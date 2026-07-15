/**
 * EarthSync - AI Assistant & Neural Terminal
 * Operates terminal typewriter animations, speech triggers, idle and focus alerts, and the Konami Code.
 */

import { AudioEngine } from './audio';

export class AIAssistant {
  private audioEngine: AudioEngine;
  private terminalEl: HTMLElement | null = null;
  private typingTimer: number | null = null;
  private idleTimer: number | null = null;
  private lastActivity: number = Date.now();
  private konamiCode: string[] = [
    'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
    'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
    'KeyB', 'KeyA'
  ];
  private konamiIndex: number = 0;
  private onKonamiTrigger: (() => void) | null = null;
  private onIdleWarning: ((msg: string) => void) | null = null;

  constructor(audioEngine: AudioEngine) {
    this.audioEngine = audioEngine;
    this.setupWindowListeners();
    this.resetIdleTimer();
  }

  public setTerminalElement(el: HTMLElement) {
    this.terminalEl = el;
  }

  public setOnKonami(callback: () => void) {
    this.onKonamiTrigger = callback;
  }

  public setOnIdleWarning(callback: (msg: string) => void) {
    this.onIdleWarning = callback;
  }

  /**
   * Smoothly typewriter-prints text inside our neural terminal, 
   * synchronized with digital typing clicks from the Audio Engine.
   */
  public typeText(text: string, speed: number = 25, callback?: () => void) {
    if (this.typingTimer) {
      clearTimeout(this.typingTimer);
    }

    if (!this.terminalEl) {
      if (callback) callback();
      return;
    }

    this.terminalEl.innerHTML = '';
    let index = 0;

    const printNextChar = () => {
      if (!this.terminalEl) return;

      if (index < text.length) {
        // Handle HTML characters or simple chars
        const char = text.charAt(index);
        this.terminalEl.innerHTML += char;
        
        // Dynamic sound blips
        if (index % 2 === 0 && char !== ' ') {
          this.audioEngine.playHover();
        }

        index++;
        this.typingTimer = window.setTimeout(printNextChar, speed);
      } else {
        if (callback) callback();
      }
    };

    printNextChar();
  }

  /**
   * Speak a line out loud and print it on the holographic terminal display
   */
  public report(text: string, vocalText?: string, speed: number = 25, onComplete?: () => void) {
    const speechText = vocalText || text.replace(/<[^>]*>/g, ''); // strip any html tags for speech
    this.typeText(text, speed, onComplete);
    this.audioEngine.speak(speechText);
    this.resetIdleTimer();
  }

  // --- WINDOW FOCUS & IDLE TRACKING ---

  private setupWindowListeners() {
    if (typeof window === 'undefined') return;

    // Browser tab detection
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        // User switched tab
        this.lastActivity = Date.now();
      } else {
        // User returned
        const elapsed = (Date.now() - this.lastActivity) / 1000;
        if (elapsed > 8) {
          this.report(
            `<span class="text-red-500">SYSTEM ALERT:</span> Agent... while you were away, quantum timeline drift intensified. Stability dropped by <span class="font-bold text-red-400">12%</span>.`,
            "Agent... while you were away, timeline stability dropped by 12 percent. Please return to your terminal immediately."
          );
        }
      }
    });

    // Activity resetters
    const resetEvents = ['mousemove', 'keydown', 'click', 'touchstart'];
    resetEvents.forEach(evt => {
      window.addEventListener(evt, () => {
        this.resetIdleTimer();
      });
    });

    // Keyboard Shortcuts & Easter Eggs
    window.addEventListener('keydown', (e) => {
      const targetKey = e.code;
      const expectedKey = this.konamiCode[this.konamiIndex];

      if (targetKey === expectedKey) {
        this.konamiIndex++;
        if (this.konamiIndex === this.konamiCode.length) {
          this.triggerKonami();
          this.konamiIndex = 0;
        }
      } else {
        this.konamiIndex = 0;
      }
    });
  }

  private resetIdleTimer() {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
    }

    this.idleTimer = window.setTimeout(() => {
      this.triggerIdleObserver();
    }, 25000); // Trigger idle alert after 25 seconds of silence
  }

  private triggerIdleObserver() {
    // Generate a contextual idle alert
    const idleAlerts = [
      "Awaiting agent instructions. Reality coordinates are shifting.",
      "Timeline stability is fluctuating. Decision parameters are required.",
      "Warning. System idling. Paradox probability index is slowly rising."
    ];
    const speechAlerts = [
      "Awaiting your decision.",
      "Reality coordinates are shifting. Please respond.",
      "System idling. Paradox probability index is rising."
    ];
    const randomIndex = Math.floor(Math.random() * idleAlerts.length);

    if (this.onIdleWarning) {
      this.onIdleWarning(idleAlerts[randomIndex]);
    }
    
    this.report(
      `<span class="text-cyan-400 font-mono">NEURAL OBSERVER:</span> ${idleAlerts[randomIndex]}`,
      speechAlerts[randomIndex]
    );
  }

  private triggerKonami() {
    this.audioEngine.playGlitch();
    if (this.onKonamiTrigger) {
      this.onKonamiTrigger();
    }
    this.report(
      `<span class="text-green-400 font-bold glow-green">CODENAME ORACLE ACTIVATED:</span> Secret Multiverse Access granted. Locating <span class="text-green-300 font-mono">Earth-777</span>. Stability peaks at <span class="text-green-400 font-bold">100%</span>. Welcome, Developer!`,
      "Accessing Secret Multiverse Coordinate: Earth seven seven seven. Timeline stability is at absolute peak. Welcome to the developer's paradise.",
      15
    );
  }
}
