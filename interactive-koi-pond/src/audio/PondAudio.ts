/**
 * Pure Web Audio API procedural soundscape for the Interactive 3D Koi Pond:
 *  - Splash bursts + underwater plunge plops + secondary sparkling droplets
 *  - Soft pentatonic musical water droplets (Suikinkutsu-inspired)
 *  - Gentle undulating swimming water ambience modulated by fish count & energy
 *  - Stereo pattering rainfall soundscape
 *  - Deep swirling whirlpool rushing water with LFO modulation
 *  - Smooth fade-in/fade-out on Sound toggle and automatic pause/resume on tab visibility change
 */
export class PondAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;

  // Continuous ambience nodes
  private swimGain: GainNode | null = null;
  private swimFilter: BiquadFilterNode | null = null;
  private rainGain: GainNode | null = null;
  private rainBrightGain: GainNode | null = null;
  private whirlGain: GainNode | null = null;
  private whirlFilter: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private enabled = false;
  private suspendTimer: number | null = null;
  private lastDropTime = 0;

  // Warm D-major / Japanese Hirajoshi-adjacent luminous pentatonic frequencies (Hz)
  private readonly pentatonicNotes = [
    587.33, // D5
    659.25, // E5
    739.99, // F#5
    880.0,  // A5
    987.77, // B5
    1174.66,// D6
    1318.51,// E6
    1479.98,// F#6
  ];

  constructor() {
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): boolean {
    if (this.ctx) return true;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    // Master gain starts silent for smooth fade-in
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);
    this.masterGain = master;

    // Build reusable stereo white & warm pink noise buffers (3 seconds seamless)
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 3;
    const whiteBuf = ctx.createBuffer(2, length, sampleRate);
    const pinkBuf = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const w = whiteBuf.getChannelData(ch);
      const p = pinkBuf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const rand = Math.random() * 2 - 1;
        w[i] = rand;
        // Paul Kellet's refined pink noise filter
        b0 = 0.99886 * b0 + rand * 0.0555179;
        b1 = 0.99332 * b1 + rand * 0.0750759;
        b2 = 0.96900 * b2 + rand * 0.1538520;
        b3 = 0.86650 * b3 + rand * 0.3104856;
        b4 = 0.55000 * b4 + rand * 0.5329522;
        b5 = -0.7616 * b5 - rand * 0.0168980;
        p[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + rand * 0.5362) * 0.065;
        b6 = rand * 0.115926;
      }
    }
    this.noiseBuffer = whiteBuf;

    // -----------------------------------------------------------------------
    // 1. GENTLE SWIMMING / TRANQUIL WATER AMBIENCE
    // -----------------------------------------------------------------------
    const swimSrc = ctx.createBufferSource();
    swimSrc.buffer = pinkBuf;
    swimSrc.loop = true;

    const swimFilter = ctx.createBiquadFilter();
    swimFilter.type = 'bandpass';
    swimFilter.frequency.value = 340;
    swimFilter.Q.value = 0.85;

    // Slow organic water movement LFO
    const swimLfo = ctx.createOscillator();
    swimLfo.frequency.value = 0.24;
    const swimLfoGain = ctx.createGain();
    swimLfoGain.gain.value = 110;
    swimLfo.connect(swimLfoGain);
    swimLfoGain.connect(swimFilter.frequency);
    swimLfo.start();

    const swimGain = ctx.createGain();
    swimGain.gain.value = 0.0;

    swimSrc.connect(swimFilter);
    swimFilter.connect(swimGain);
    swimGain.connect(master);
    swimSrc.start();

    this.swimFilter = swimFilter;
    this.swimGain = swimGain;

    // -----------------------------------------------------------------------
    // 2. RAIN SOUNDSCAPE (warm body + crisp water surface patter)
    // -----------------------------------------------------------------------
    const rainBodySrc = ctx.createBufferSource();
    rainBodySrc.buffer = pinkBuf;
    rainBodySrc.loop = true;
    const rainBodyFilter = ctx.createBiquadFilter();
    rainBodyFilter.type = 'lowpass';
    rainBodyFilter.frequency.value = 1850;
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.0;
    rainBodySrc.connect(rainBodyFilter);
    rainBodyFilter.connect(rainGain);
    rainGain.connect(master);
    rainBodySrc.start();

    const rainBrightSrc = ctx.createBufferSource();
    rainBrightSrc.buffer = whiteBuf;
    rainBrightSrc.loop = true;
    const rainBrightFilter = ctx.createBiquadFilter();
    rainBrightFilter.type = 'bandpass';
    rainBrightFilter.frequency.value = 3600;
    rainBrightFilter.Q.value = 0.7;
    const rainBrightGain = ctx.createGain();
    rainBrightGain.gain.value = 0.0;
    rainBrightSrc.connect(rainBrightFilter);
    rainBrightFilter.connect(rainBrightGain);
    rainBrightGain.connect(master);
    rainBrightSrc.start();

    this.rainGain = rainGain;
    this.rainBrightGain = rainBrightGain;

    // -----------------------------------------------------------------------
    // 3. WHIRLPOOL SWIRLING CURRENT SOUNDSCAPE
    // -----------------------------------------------------------------------
    const whirlSrc = ctx.createBufferSource();
    whirlSrc.buffer = pinkBuf;
    whirlSrc.loop = true;

    const whirlFilter = ctx.createBiquadFilter();
    whirlFilter.type = 'bandpass';
    whirlFilter.frequency.value = 360;
    whirlFilter.Q.value = 1.6;

    // Hypnotic swirling rotation modulation
    const whirlLfo = ctx.createOscillator();
    whirlLfo.frequency.value = 0.62;
    const whirlLfoGain = ctx.createGain();
    whirlLfoGain.gain.value = 175;
    whirlLfo.connect(whirlLfoGain);
    whirlLfoGain.connect(whirlFilter.frequency);
    whirlLfo.start();

    const whirlGain = ctx.createGain();
    whirlGain.gain.value = 0.0;

    whirlSrc.connect(whirlFilter);
    whirlFilter.connect(whirlGain);
    whirlGain.connect(master);
    whirlSrc.start();

    this.whirlFilter = whirlFilter;
    this.whirlGain = whirlGain;

    return true;
  }

  public async setEnabled(next: boolean): Promise<boolean> {
    this.enabled = next;
    if (this.suspendTimer !== null) {
      window.clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }

    if (next) {
      if (!this.ensureContext() || !this.ctx || !this.masterGain) {
        this.enabled = false;
        return false;
      }
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.85, now + 0.34);

      // Play one delicate welcoming water droplet chime when sound turns on
      this.playMusicalDrop(0.55);
      return true;
    } else {
      this.fadeOutAndSuspend(0.38);
      return false;
    }
  }

  public async toggle(): Promise<boolean> {
    return this.setEnabled(!this.enabled);
  }

  private fadeOutAndSuspend(durationSec: number): void {
    if (!this.ctx || !this.masterGain) return;
    if (this.suspendTimer !== null) {
      window.clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }
    const ctx = this.ctx;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    this.suspendTimer = window.setTimeout(() => {
      this.suspendTimer = null;
      if (this.ctx && (!this.enabled || document.hidden) && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => undefined);
      }
    }, Math.round(durationSec * 1000) + 45);
  }

  private readonly handleVisibilityChange = (): void => {
    if (!this.ctx || !this.masterGain) return;

    if (document.hidden) {
      if (this.ctx.state === 'running') {
        this.fadeOutAndSuspend(0.18);
      }
    } else if (this.enabled) {
      if (this.suspendTimer !== null) {
        window.clearTimeout(this.suspendTimer);
        this.suspendTimer = null;
      }
      this.ctx
        .resume()
        .then(() => {
          if (!this.ctx || !this.masterGain || !this.enabled || document.hidden) return;
          const now = this.ctx.currentTime;
          this.masterGain.gain.cancelScheduledValues(now);
          this.masterGain.gain.setValueAtTime(0.0001, now);
          this.masterGain.gain.linearRampToValueAtTime(0.85, now + 0.35);
        })
        .catch(() => undefined);
    }
  };

  /**
   * Smoothly modulates continuous water ambience (swimming, rain, whirlpool).
   */
  public updateAmbience(
    swimEnergy: number,
    fishCount: number,
    rainIntensity: number,
    whirlpoolStrength: number,
  ): void {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    // Gentle swimming water swish scales softly with number & activity of koi
    if (this.swimGain && this.swimFilter) {
      const fishFactor = Math.min(1.0, fishCount / 18);
      const targetSwim = 0.028 + fishFactor * (0.045 + Math.min(0.05, swimEnergy * 0.025));
      this.swimGain.gain.setTargetAtTime(targetSwim, now, 0.25);
      this.swimFilter.frequency.setTargetAtTime(280 + Math.min(260, swimEnergy * 95), now, 0.3);
    }

    // Rain soundscape
    if (this.rainGain && this.rainBrightGain) {
      this.rainGain.gain.setTargetAtTime(rainIntensity * 0.28, now, 0.22);
      this.rainBrightGain.gain.setTargetAtTime(rainIntensity * 0.048, now, 0.22);
    }

    // Whirlpool swirling current
    if (this.whirlGain && this.whirlFilter) {
      this.whirlGain.gain.setTargetAtTime(whirlpoolStrength * 0.26, now, 0.24);
      this.whirlFilter.Q.setTargetAtTime(1.2 + whirlpoolStrength * 1.1, now, 0.25);
    }
  }

  /**
   * Layered realistic koi plunge splash + underwater cavity plop + trailing droplets.
   */
  public playSplash(intensity = 1.0): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.noiseBuffer || document.hidden) {
      return;
    }
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const amp = Math.max(0.45, Math.min(1.35, intensity));

    // 1. Underwater cavity plop (upward resonant pitch sweep)
    const plopOsc = ctx.createOscillator();
    const plopGain = ctx.createGain();
    plopOsc.type = 'sine';
    const baseF = 135 + Math.random() * 45;
    plopOsc.frequency.setValueAtTime(baseF, now);
    plopOsc.frequency.exponentialRampToValueAtTime(baseF * 2.45, now + 0.13);

    plopGain.gain.setValueAtTime(0.0001, now);
    plopGain.gain.linearRampToValueAtTime(0.24 * amp, now + 0.015);
    plopGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    plopOsc.connect(plopGain);
    plopGain.connect(this.masterGain);
    plopOsc.start(now);
    plopOsc.stop(now + 0.24);

    // 2. Water spray burst (swept bandpass filtered noise)
    const spraySrc = ctx.createBufferSource();
    spraySrc.buffer = this.noiseBuffer;
    const sprayFilter = ctx.createBiquadFilter();
    sprayFilter.type = 'bandpass';
    sprayFilter.Q.value = 1.1;
    sprayFilter.frequency.setValueAtTime(1950, now);
    sprayFilter.frequency.exponentialRampToValueAtTime(620, now + 0.42);

    const sprayGain = ctx.createGain();
    sprayGain.gain.setValueAtTime(0.0001, now);
    sprayGain.gain.linearRampToValueAtTime(0.24 * amp, now + 0.022);
    sprayGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);

    spraySrc.connect(sprayFilter);
    sprayFilter.connect(sprayGain);
    sprayGain.connect(this.masterGain);
    spraySrc.start(now, Math.random() * 1.5, 0.5);

    // 3. Sparkling secondary water droplets falling back into the pond
    const dropCount = 3;
    for (let i = 0; i < dropCount; i++) {
      const delay = 0.16 + i * 0.085 + Math.random() * 0.06;
      this.scheduleWaterDropChime(now + delay, 0.38 * amp, true);
    }
  }

  /**
   * Soft musical pentatonic water droplet sound (triggered on ripples & gentle touches).
   */
  public playMusicalDrop(intensity = 0.5): void {
    if (!this.enabled || !this.ctx || !this.masterGain || document.hidden) return;
    const now = this.ctx.currentTime;
    if (now - this.lastDropTime < 0.075) return;
    this.lastDropTime = now;
    this.scheduleWaterDropChime(now, Math.min(0.85, Math.max(0.2, intensity)), true);
  }

  /**
   * Delicate subtle raindrop plink during rainfall.
   */
  public playRainDrop(): void {
    if (!this.enabled || !this.ctx || !this.masterGain || document.hidden) return;
    const now = this.ctx.currentTime;
    if (now - this.lastDropTime < 0.14) return;
    this.lastDropTime = now;
    this.scheduleWaterDropChime(now, 0.16 + Math.random() * 0.12, Math.random() < 0.55);
  }

  private scheduleWaterDropChime(startTime: number, volume: number, musical: boolean): void {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;

    const targetFreq = musical
      ? this.pentatonicNotes[Math.floor(Math.random() * this.pentatonicNotes.length)]
      : 720 + Math.random() * 680;

    // Authentic water droplet acoustic signature: quick upward pitch glide into resonant sine decay
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(targetFreq * 0.84, startTime);
    osc.frequency.exponentialRampToValueAtTime(targetFreq, startTime + 0.028);
    osc.frequency.exponentialRampToValueAtTime(targetFreq * 1.015, startTime + 0.24);

    // Subtle soft harmonic overtone for crystalline bell-like warmth
    const overtone = ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(targetFreq * 2.0, startTime);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.0001, startTime);
    overGain.gain.linearRampToValueAtTime(0.022 * volume, startTime + 0.008);
    overGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.11);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(0.11 * volume, startTime + 0.009);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + (musical ? 0.55 : 0.18));

    osc.connect(env);
    overtone.connect(overGain);
    overGain.connect(env);
    env.connect(this.masterGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + 0.6);
    overtone.stop(startTime + 0.15);
  }

  public dispose(): void {
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    if (this.suspendTimer !== null) {
      window.clearTimeout(this.suspendTimer);
    }
    if (this.ctx) {
      this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
  }
}
