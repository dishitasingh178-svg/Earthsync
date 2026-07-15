/**
 * EarthSync - Holographic Dashboard & HUD Controller
 * Animates circular SVG gauges, counts up/down metrics, and handles theme switches
 * (switching CSS variables from Cyber Cyan to Red Alert).
 */

import { gsap } from 'gsap';

export interface DashboardMetrics {
  timelineHealth: number;
  realityStability: number;
  quantumDrift: number;
  paradoxIndex: number;
  universeCount: number;
  currentEarth: string;
  originalEarth: string;
}

export class DashboardController {
  private theme: 'normal' | 'emergency' = 'normal';

  constructor() {
    this.init();
  }

  private init() {
    // Initial standard theme variables set in CSS, but we can ensure they are initialized
    this.resetTheme();
  }

  /**
   * Smoothly animates a metric numeric value on the HUD
   */
  public animateNumber(elementId: string, startValue: number, endValue: number, duration: number = 2.0, suffix: string = '') {
    const el = document.getElementById(elementId);
    if (!el) return;

    const obj = { val: startValue };
    gsap.to(obj, {
      val: endValue,
      duration: duration,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = Math.round(obj.val) + suffix;
      }
    });
  }

  /**
   * Updates circular SVG gauges for Timeline Health and Reality Stability
   */
  public updateCircularGauge(circleId: string, percentage: number) {
    const circle = document.getElementById(circleId) as unknown as SVGPathElement;
    if (!circle) return;

    // Standard circular path circumference: 2 * PI * R
    // Circle element has r=40, circum=251.2
    const circumference = 251.2;
    const offset = circumference - (percentage / 100) * circumference;

    gsap.to(circle, {
      strokeDashoffset: offset,
      duration: 1.5,
      ease: 'power1.out'
    });
  }

  /**
   * Updates all metrics on the dashboard dynamically with counters
   */
  public updateAllMetrics(metrics: DashboardMetrics, prevMetrics?: DashboardMetrics) {
    const p = prevMetrics || {
      timelineHealth: 100,
      realityStability: 100,
      quantumDrift: 0.04,
      paradoxIndex: 0,
      universeCount: 482000,
      currentEarth: 'Earth-482',
      originalEarth: 'Earth-001'
    };

    // Animate radial gauges
    this.updateCircularGauge('gauge-health', metrics.timelineHealth);
    this.updateCircularGauge('gauge-stability', metrics.realityStability);

    // Animate counts
    this.animateNumber('hud-health-txt', p.timelineHealth, metrics.timelineHealth, 1.5, '%');
    this.animateNumber('hud-stability-txt', p.realityStability, metrics.realityStability, 1.5, '%');
    this.animateNumber('hud-paradox-txt', p.paradoxIndex, metrics.paradoxIndex, 1.5, '%');

    // Floats are updated directly or animated
    const driftEl = document.getElementById('hud-drift-txt');
    if (driftEl) {
      const obj = { val: p.quantumDrift };
      gsap.to(obj, {
        val: metrics.quantumDrift,
        duration: 1.5,
        onUpdate: () => {
          driftEl.textContent = obj.val.toFixed(4) + ' LY';
        }
      });
    }

    // Static text displays
    const curEarthEl = document.getElementById('hud-current-earth');
    if (curEarthEl) curEarthEl.textContent = metrics.currentEarth;

    const origEarthEl = document.getElementById('hud-original-earth');
    if (origEarthEl) origEarthEl.textContent = metrics.originalEarth;

    // Universe count count-up
    this.animateNumber('hud-universes-txt', p.universeCount, metrics.universeCount, 2.0);
  }

  /**
   * Performs high-fidelity screen flash & transitions all CSS variables to Emergency Crimson Red
   */
  public triggerEmergencyTheme() {
    this.theme = 'emergency';

    // 1. Initial visual strobe shockwave
    const flashOverlay = document.createElement('div');
    flashOverlay.className = 'fixed inset-0 bg-red-600/30 mix-blend-color-dodge z-[9999] pointer-events-none';
    document.body.appendChild(flashOverlay);
    gsap.fromTo(flashOverlay, { opacity: 1 }, { opacity: 0, duration: 1.2, onComplete: () => flashOverlay.remove() });

    // 2. Continuous flickering grid background
    document.body.classList.add('emergency-flash');

    // 3. Smoothly sweep CSS variables using GSAP
    gsap.to(':root', {
      '--color-primary': '#ff1e2e',
      '--color-primary-glow': 'rgba(255, 30, 46, 0.4)',
      '--color-accent': '#ff7a00',
      '--color-neon-border': '#ff1e2e',
      '--color-hud-bg': 'rgba(15, 2, 5, 0.85)',
      '--color-grid': 'rgba(255, 30, 46, 0.05)',
      duration: 2.0,
      ease: 'power2.out'
    });

    // Toggle danger status bar glow
    const statusBar = document.getElementById('hud-status-bar');
    if (statusBar) {
      statusBar.classList.remove('bg-cyan-500');
      statusBar.classList.add('bg-red-500', 'animate-pulse');
      statusBar.textContent = 'TIMELINE COLLAPSE IMMINENT';
    }
  }

  /**
   * Resets color styling variables back to standard Space Blue/Cyan themes
   */
  public resetTheme() {
    this.theme = 'normal';
    document.body.classList.remove('emergency-flash');

    gsap.to(':root', {
      '--color-primary': '#00f0ff',
      '--color-primary-glow': 'rgba(0, 240, 255, 0.35)',
      '--color-accent': '#8a2be2',
      '--color-neon-border': '#00f0ff',
      '--color-hud-bg': 'rgba(2, 6, 20, 0.85)',
      '--color-grid': 'rgba(0, 240, 255, 0.04)',
      duration: 1.0
    });

    const statusBar = document.getElementById('hud-status-bar');
    if (statusBar) {
      statusBar.classList.remove('bg-red-500', 'animate-pulse');
      statusBar.classList.add('bg-cyan-500');
      statusBar.textContent = 'TIMELINE SECURITY ACTIVE';
    }
  }

  /**
   * Spawns floating, random warning overlay popups across the screen in red-alert mode
   */
  public spawnWarningPopup() {
    const alerts = [
      'PARADOX LEVEL CRITICAL (94%)',
      'QUANTUM TUNNEL COLLAPSE IN 180s',
      'DIMENSIONAL DRIFT INTENSIFYING',
      'TIMELINE DEGRADATION ACTIVE',
      'COGNITIVE INTERFERENCE SHIELD SUSPENDED'
    ];
    const randAlert = alerts[Math.floor(Math.random() * alerts.length)];

    const container = document.getElementById('warning-popup-container');
    if (!container) return;

    const popup = document.createElement('div');
    popup.className = 'p-3 bg-red-950/90 border border-red-500 rounded text-red-400 font-mono text-xs shadow-lg shadow-red-950/50 backdrop-blur-md relative overflow-hidden flex flex-col gap-1 w-64 pointer-events-auto select-none';
    popup.innerHTML = `
      <div class="flex justify-between items-center border-b border-red-500/30 pb-1">
        <span class="font-bold text-red-500">⚠️ SECURITY THREAT</span>
        <span class="text-[10px] text-red-400 opacity-60">ERR-309</span>
      </div>
      <div>${randAlert}</div>
      <div class="h-1 bg-red-500/20 w-full overflow-hidden rounded-full mt-1">
        <div class="h-full bg-red-500 w-1/3 animate-ping"></div>
      </div>
    `;

    // Place randomly
    const px = Math.random() * 60 + 20; // 20% to 80%
    const py = Math.random() * 60 + 20;
    popup.style.position = 'absolute';
    popup.style.left = `${px}%`;
    popup.style.top = `${py}%`;

    container.appendChild(popup);

    // Initial scale-in
    gsap.from(popup, { scale: 0.3, opacity: 0, duration: 0.4, ease: 'back.out(1.5)' });

    // Auto delete after 4 seconds
    setTimeout(() => {
      gsap.to(popup, {
        scale: 0.8,
        opacity: 0,
        duration: 0.3,
        onComplete: () => popup.remove()
      });
    }, 4000);
  }
}
