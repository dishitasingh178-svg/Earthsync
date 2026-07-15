/**
 * EarthSync - Web Audio API Synthesizer
 * Custom sci-fi sound effects & robotic voice synthesizer.
 */

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private ambientHum: { osc1: OscillatorNode; osc2: OscillatorNode; lfo: OscillatorNode; filter: BiquadFilterNode; gain: GainNode } | null = null;
  private alarmNode: { osc1: OscillatorNode; osc2: OscillatorNode; gain: GainNode } | null = null;
  private scanNode: { osc: OscillatorNode; filter: BiquadFilterNode; gain: GainNode } | null = null;
  private isMuted: boolean = false;
  private voices: SpeechSynthesisVoice[] = [];

  constructor() {
    // Lazy-initialize on first user interaction to satisfy browser policies
    if (typeof window !== 'undefined') {
      window.speechSynthesis?.addEventListener('voiceschanged', () => {
        this.voices = window.speechSynthesis.getVoices();
      });
      this.voices = window.speechSynthesis?.getVoices() || [];
    }
  }

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      if (this.ambientHum) this.ambientHum.gain.gain.value = 0;
      if (this.alarmNode) this.alarmNode.gain.gain.value = 0;
      if (this.scanNode) this.scanNode.gain.gain.value = 0;
    } else {
      if (this.ambientHum) this.ambientHum.gain.gain.value = 0.25;
      if (this.alarmNode) this.alarmNode.gain.gain.value = 0.3;
      if (this.scanNode) this.scanNode.gain.gain.value = 0.15;
    }
    return this.isMuted;
  }

  public getMuted() {
    return this.isMuted;
  }

  // --- SCI-FI UI SOUNDS ---

  public playClick() {
    this.initContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1800, now);
    osc.frequency.exponentialRampToValueAtTime(100, now + 0.08);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1500, now);
    filter.Q.setValueAtTime(10, now);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playHover() {
    this.initContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.05);

    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  }

  public playGlitch() {
    this.initContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    // Generate a quick static explosion of frequency
    const duration = 0.15;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(80, now);
    // Random frequencies to simulate digital disruption
    for (let i = 0; i < 5; i++) {
      osc.frequency.setValueAtTime(Math.random() * 2000 + 100, now + (duration * i) / 5);
    }

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  // --- AMBIENT SPACE HUM ---

  public startHum() {
    this.initContext();
    if (!this.ctx || this.ambientHum) return;

    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();

    // Low-frequency base rumbling
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(55, now); // A1 note

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(110, now); // A2 note

    // LFO to slowly modulate the low-pass filter frequency for movement
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.15, now); // Very slow (0.15 Hz)
    lfoGain.gain.setValueAtTime(40, now);    // Modulate filter by +/- 40Hz

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(150, now);
    filter.Q.setValueAtTime(3, now);

    gain.gain.setValueAtTime(this.isMuted ? 0 : 0.25, now);

    // Connections
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    // Start
    osc1.start(now);
    osc2.start(now);
    lfo.start(now);

    this.ambientHum = { osc1, osc2, lfo, filter, gain };
  }

  public stopHum() {
    if (!this.ctx || !this.ambientHum) return;
    const now = this.ctx.currentTime;
    try {
      this.ambientHum.gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      const hum = this.ambientHum;
      setTimeout(() => {
        hum.osc1.stop();
        hum.osc2.stop();
        hum.lfo.stop();
      }, 600);
    } catch (e) {}
    this.ambientHum = null;
  }

  // --- SCANNING SONIC BEAM ---

  public startScanSound() {
    this.initContext();
    if (!this.ctx || this.scanNode) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(350, now);
    
    // Sweep the frequency up and down periodically
    const duration = 100;
    for (let t = 0; t < duration; t += 1.5) {
      osc.frequency.linearRampToValueAtTime(650, now + t);
      osc.frequency.linearRampToValueAtTime(350, now + t + 0.75);
    }

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(450, now);
    filter.Q.setValueAtTime(8, now);

    gain.gain.setValueAtTime(this.isMuted ? 0 : 0.15, now);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);

    this.scanNode = { osc, filter, gain };
  }

  public stopScanSound() {
    if (!this.ctx || !this.scanNode) return;
    const now = this.ctx.currentTime;
    try {
      this.scanNode.gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      const node = this.scanNode;
      setTimeout(() => {
        node.osc.stop();
      }, 400);
    } catch (e) {}
    this.scanNode = null;
  }

  // --- RED ALERT ALARM ---

  public startAlarm() {
    this.initContext();
    if (!this.ctx || this.alarmNode) return;

    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(300, now);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(305, now); // Beats frequency

    gain.gain.setValueAtTime(this.isMuted ? 0 : 0.18, now);

    // Create a rhythmic pulsing siren modulation
    const pulseRate = 0.6; // 0.6 seconds cycle
    const pulses = 500;
    for (let i = 0; i < pulses; i++) {
      const t = now + i * pulseRate;
      osc1.frequency.linearRampToValueAtTime(450, t);
      osc1.frequency.linearRampToValueAtTime(300, t + pulseRate / 2);
      
      osc2.frequency.linearRampToValueAtTime(455, t);
      osc2.frequency.linearRampToValueAtTime(305, t + pulseRate / 2);

      // Pulse volume in-sync
      gain.gain.linearRampToValueAtTime(this.isMuted ? 0 : 0.22, t);
      gain.gain.linearRampToValueAtTime(this.isMuted ? 0 : 0.05, t + pulseRate / 2);
    }

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(now);
    osc2.start(now);

    this.alarmNode = { osc1, osc2, gain };
  }

  public stopAlarm() {
    if (!this.ctx || !this.alarmNode) return;
    const now = this.ctx.currentTime;
    try {
      this.alarmNode.gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      const node = this.alarmNode;
      setTimeout(() => {
        node.osc1.stop();
        node.osc2.stop();
      }, 600);
    } catch (e) {}
    this.alarmNode = null;
  }

  // --- PORTAL WHOOSH ---

  public playPortalSound() {
    this.initContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(80, now);
    osc.frequency.exponentialRampToValueAtTime(2400, now + 4.0);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(100, now);
    filter.frequency.exponentialRampToValueAtTime(8000, now + 4.0);
    filter.Q.setValueAtTime(5, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.35, now + 2.5);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 4.2);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 4.5);
  }

  // --- TEXTURE CRACKLE (FAIL STATE) ---

  public playExplosion() {
    this.initContext();
    if (!this.ctx || this.isMuted) return;

    const now = this.ctx.currentTime;
    // Low rumble + noise burst
    const osc = this.ctx.createOscillator();
    const noise = this.ctx.createOscillator(); // Or filtered low-freq osc
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.linearRampToValueAtTime(30, now + 2.5);

    noise.type = 'sawtooth';
    noise.frequency.setValueAtTime(90, now);
    for (let i = 0; i < 20; i++) {
      noise.frequency.setValueAtTime(Math.random() * 80 + 30, now + i * 0.1);
    }

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 3.0);

    osc.connect(gain);
    noise.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    noise.start(now);
    osc.stop(now + 3.0);
    noise.stop(now + 3.0);
  }

  // --- ROBOTIC SPEECH SYNTHESIS ---

  public speak(text: string, onEnd?: () => void) {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      if (onEnd) onEnd();
      return;
    }

    // Cancel current speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Attempt to pick a robotic/futuristic voice (Google US English, Microsoft David, etc.)
    if (this.voices.length === 0) {
      this.voices = window.speechSynthesis.getVoices();
    }
    
    // Prefer English voices with a lower, robotic sounding profile
    const englishVoices = this.voices.filter(v => v.lang.startsWith('en'));
    const selectedVoice = englishVoices.find(v => v.name.includes('Google') || v.name.includes('Natural')) ||
                           englishVoices.find(v => v.name.includes('Male')) ||
                           englishVoices[0];

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.pitch = 0.75; // Low-pitched, robotic feel
    utterance.rate = 0.95;  // Slightly measured pace
    utterance.volume = this.isMuted ? 0 : 0.9;

    if (onEnd) {
      utterance.onend = () => {
        onEnd();
      };
      utterance.onerror = () => {
        onEnd();
      };
    }

    window.speechSynthesis.speak(utterance);
  }
}
