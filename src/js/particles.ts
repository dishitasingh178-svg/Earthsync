/**
 * EarthSync - Background 2D Canvas Particle Engine
 * Creates drifting digital specs, floating coordinates, and deep space ambient dust
 * behind the glassmorphic HUD panels to enrich depth and texture.
 */

export class BackgroundParticles {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private dots: Array<{ x: number; y: number; vx: number; vy: number; radius: number; opacity: number; pulseSpeed: number; angle: number }> = [];
  private animationId: number | null = null;
  private isEmergency: boolean = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.resizeCanvas();
    this.initParticles();
    
    window.addEventListener('resize', this.resizeCanvas.bind(this));
    this.animate();
  }

  private resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  private initParticles() {
    this.dots = [];
    const count = Math.min(Math.floor(window.innerWidth / 15), 100);

    for (let i = 0; i < count; i++) {
      this.dots.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        radius: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.4 + 0.1,
        pulseSpeed: 0.01 + Math.random() * 0.02,
        angle: Math.random() * Math.PI
      });
    }
  }

  public setEmergencyMode(enabled: boolean) {
    this.isEmergency = enabled;
  }

  private animate() {
    this.animationId = requestAnimationFrame(this.animate.bind(this));

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw a subtle, premium vignetted scanline overlay across the background
    this.drawScanlines();

    // Render & update floating digital particles
    const dotColor = this.isEmergency ? 'rgba(255, 30, 46,' : 'rgba(0, 240, 255,';

    this.dots.forEach((dot) => {
      // Update position
      dot.x += dot.vx;
      dot.y += dot.vy;

      // Pulse opacity
      dot.angle += dot.pulseSpeed;
      const currentOpacity = dot.opacity + Math.sin(dot.angle) * 0.15;

      // Wrap-around screen limits
      if (dot.x < 0) dot.x = this.canvas.width;
      if (dot.x > this.canvas.width) dot.x = 0;
      if (dot.y < 0) dot.y = this.canvas.height;
      if (dot.y > this.canvas.height) dot.y = 0;

      // Render dot with neon glow
      this.ctx.shadowBlur = 10;
      this.ctx.shadowColor = this.isEmergency ? '#ff1e2e' : '#00f0ff';
      this.ctx.fillStyle = `${dotColor}${Math.max(0, currentOpacity)})`;
      
      this.ctx.beginPath();
      this.ctx.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
      this.ctx.fill();

      // Occasionally draw a tiny technical coordinate text string floating
      if (dot.radius > 2.0 && Math.random() > 0.995) {
        this.ctx.shadowBlur = 0;
        this.ctx.fillStyle = this.isEmergency ? 'rgba(255, 30, 46, 0.25)' : 'rgba(0, 240, 255, 0.25)';
        this.ctx.font = '8px monospace';
        this.ctx.fillText(
          `QT-${Math.floor(dot.x)},${Math.floor(dot.y)}`,
          dot.x + 8,
          dot.y + 4
        );
      }
    });

    // Reset shadow properties for other rendering context
    this.ctx.shadowBlur = 0;
  }

  private drawScanlines() {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.015)';
    // Scanline row spacing
    const spacing = 4;
    for (let y = 0; y < this.canvas.height; y += spacing) {
      this.ctx.fillRect(0, y, this.canvas.width, 1);
    }
  }

  public destroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    window.removeEventListener('resize', this.resizeCanvas);
  }
}
