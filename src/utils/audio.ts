// Web Audio API synthesized sound generator & ambient background music engine for zero-latency, cross-platform interactive game audio

export type TrashCategoryType = 'organik' | 'anorganik' | 'b3' | 'residu' | 'kertas' | 'elektronik' | string;

export interface PickupSoundOptions {
  category?: TrashCategoryType;
  combo?: number;
  isWater?: boolean;
  isAir?: boolean;
  isGolden?: boolean;
}

class SoundController {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private noiseBuffer: AudioBuffer | null = null;

  // Background Music (BGM) Engine State
  private bgmGain: GainNode | null = null;
  private isBgmPlaying: boolean = false;
  private bgmTimer: number | null = null;
  private currentStep: number = 0;
  private nextStepTime: number = 0;
  private readonly BPM: number = 108;
  private readonly SECONDS_PER_BEAT: number = 60 / 108;
  private readonly STEP_DURATION: number = (60 / 108) / 4; // 16th note steps

  constructor() {
    try {
      const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('cpa_muted') : null;
      this.muted = saved === 'true';
    } catch {
      this.muted = false;
    }

    // Auto-resume AudioContext on first user interaction in browser
    if (typeof window !== 'undefined') {
      const unlockAudio = () => {
        try {
          this.resume();
          if (!this.muted && !this.isBgmPlaying) {
            this.startBGM();
          }
        } catch {
          // ignore
        }
        try {
          window.removeEventListener('pointerdown', unlockAudio);
          window.removeEventListener('keydown', unlockAudio);
          window.removeEventListener('click', unlockAudio);
        } catch {
          // ignore
        }
      };

      try {
        window.addEventListener('pointerdown', unlockAudio, { passive: true });
        window.addEventListener('keydown', unlockAudio, { passive: true });
        window.addEventListener('click', unlockAudio, { passive: true });
      } catch {
        // ignore
      }
    }
  }

  private initCtx() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && !this.bgmGain) {
        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.setValueAtTime(this.muted ? 0 : 0.13, this.ctx.currentTime);
        this.bgmGain.connect(this.ctx.destination);
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch (e) {
      // AudioContext unavailable or blocked by policy
      console.warn('AudioContext init warning:', e);
    }
  }

  public resume() {
    try {
      this.initCtx();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // ignore
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('cpa_muted', String(this.muted));
      }
    } catch {
      // ignore
    }

    try {
      // Update BGM volume smoothly
      if (this.ctx && this.bgmGain) {
        const now = this.ctx.currentTime;
        this.bgmGain.gain.cancelScheduledValues(now);
        if (this.muted) {
          this.bgmGain.gain.setTargetAtTime(0, now, 0.05);
        } else {
          this.initCtx();
          this.bgmGain.gain.setTargetAtTime(0.13, now, 0.15);
          if (!this.isBgmPlaying) {
            this.startBGM();
          }
        }
      } else if (!this.muted && !this.isBgmPlaying) {
        this.startBGM();
      }
    } catch {
      // ignore
    }

    return this.muted;
  }

  // Create or get cached noise buffer for realistic impacts and debris sounds
  private getNoiseBuffer(): AudioBuffer | null {
    if (!this.ctx) return null;
    if (!this.noiseBuffer) {
      const bufferSize = this.ctx.sampleRate * 1.5;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.noiseBuffer;
  }

  // =========================================================================
  // BACKGROUND MUSIC (BGM) SYNTHESIZER & SCHEDULER
  // =========================================================================

  /**
   * Starts the ambient, cheerful procedural soundtrack looping seamlessly
   */
  public startBGM() {
    this.initCtx();
    if (!this.ctx) return;
    if (this.isBgmPlaying) return;

    this.isBgmPlaying = true;
    this.nextStepTime = this.ctx.currentTime + 0.05;
    this.currentStep = 0;

    // Apply mute state to BGM Gain
    if (this.bgmGain) {
      this.bgmGain.gain.setValueAtTime(this.muted ? 0 : 0.13, this.ctx.currentTime);
    }

    // Schedule next notes using Web Audio clock lookahead
    this.scheduleBGM();
  }

  public stopBGM() {
    this.isBgmPlaying = false;
    if (this.bgmTimer) {
      window.clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public pauseBGM() {
    if (this.ctx && this.bgmGain) {
      this.bgmGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
  }

  public resumeBGM() {
    if (!this.muted && this.ctx && this.bgmGain) {
      this.bgmGain.gain.setTargetAtTime(0.13, this.ctx.currentTime, 0.15);
    }
    if (!this.isBgmPlaying) {
      this.startBGM();
    }
  }

  private scheduleBGM = () => {
    if (!this.isBgmPlaying || !this.ctx || !this.bgmGain) return;

    const lookAheadTime = 0.25; // 250ms lookahead window
    while (this.nextStepTime < this.ctx.currentTime + lookAheadTime) {
      this.playStep(this.currentStep, this.nextStepTime);
      this.nextStepTime += this.STEP_DURATION;
      this.currentStep = (this.currentStep + 1) % 64; // 64 steps = 4 bars loop (16 beats)
    }

    this.bgmTimer = window.setTimeout(this.scheduleBGM, 80);
  };

  /**
   * Play specific note events at scheduled audio time for 64-step musical sequence
   */
  private playStep(step: number, time: number) {
    if (!this.ctx || !this.bgmGain) return;

    // Harmonized Musical Chords across 4 bars (16 steps per bar):
    // Bar 1 (0-15):  Cmaj7  [C4, E4, G4, B4] (Bass: C3 / 130.81 Hz)
    // Bar 2 (16-31): Am7    [A3, C4, E4, G4] (Bass: A2 / 110.00 Hz)
    // Bar 3 (32-47): Fmaj7  [F3, A3, C4, E4] (Bass: F2 / 87.31 Hz)
    // Bar 4 (48-63): G9sus4 [G3, C4, D4, F4] (Bass: G2 / 98.00 Hz)

    const bar = Math.floor(step / 16);
    const stepInBar = step % 16;

    // 1. WARM AMBIENT PAD / CHORD SWELL (Every bar start, gentle sustained warmth)
    if (stepInBar === 0) {
      const chordVoicings = [
        [261.63, 329.63, 392.00, 493.88], // Cmaj7 (C4, E4, G4, B4)
        [220.00, 261.63, 329.63, 392.00], // Am7 (A3, C4, E4, G4)
        [174.61, 220.00, 261.63, 329.63], // Fmaj7 (F3, A3, C4, E4)
        [196.00, 261.63, 293.66, 349.23], // G9sus (G3, C4, D4, F4)
      ];
      const chord = chordVoicings[bar] || chordVoicings[0];
      this.synthPadChord(chord, time, this.SECONDS_PER_BEAT * 3.8);
    }

    // 2. BOUNCY ROUNDED BASSLINE (On beats 1 and 3 of each bar)
    if (stepInBar === 0 || stepInBar === 8) {
      const bassNotes = [
        [130.81, 196.00], // C3, G3
        [110.00, 164.81], // A2, E3
        [87.31, 130.81],  // F2, C3
        [98.00, 146.83],  // G2, D3
      ];
      const noteFreq = stepInBar === 0 ? bassNotes[bar][0] : bassNotes[bar][1];
      this.synthBassNote(noteFreq, time, this.SECONDS_PER_BEAT * 1.5);
    }

    // 3. CHEERFUL AMBIENT KALIMBA & BELL MELODIES
    // Pentatonic scale notes (C5, D5, E5, G5, A5, C6, D6, E6)
    const melodyMap: { [step: number]: number } = {
      // Bar 1 (Cmaj7)
      0: 523.25,  // C5
      3: 659.25,  // E5
      6: 783.99,  // G5
      10: 987.77, // B5
      12: 1046.50,// C6
      14: 783.99, // G5

      // Bar 2 (Am7)
      16: 880.00, // A5
      19: 659.25, // E5
      22: 783.99, // G5
      26: 1046.50,// C6
      28: 1174.66,// D6
      30: 880.00, // A5

      // Bar 3 (Fmaj7)
      32: 698.46, // F5
      35: 880.00, // A5
      38: 1046.50,// C6
      42: 1318.51,// E6
      44: 1046.50,// C6
      46: 880.00, // A5

      // Bar 4 (G9sus4 -> G)
      48: 783.99, // G5
      51: 987.77, // B5
      54: 1174.66,// D6
      58: 987.77, // B5
      60: 783.99, // G5
      62: 659.25  // E5
    };

    if (melodyMap[step]) {
      this.synthKalimbaNote(melodyMap[step], time, 0.4);
    }

    // 4. GENTLE ORGANIC PERCUSSION (Soft wooden clicks on beats 2 & 4)
    if (stepInBar === 4 || stepInBar === 12) {
      this.synthWoodClick(time);
    }
  }

  /**
   * Warm ambient pad chord synthesizer
   */
  private synthPadChord(frequencies: number[], time: number, duration: number) {
    if (!this.ctx || !this.bgmGain) return;

    frequencies.forEach((freq) => {
      if (!this.ctx || !this.bgmGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);

      // Smooth slow attack and release
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.045, time + 0.45);
      gain.gain.setValueAtTime(0.045, time + duration - 0.5);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

      osc.connect(gain);
      gain.connect(this.bgmGain);

      osc.start(time);
      osc.stop(time + duration);
    });
  }

  /**
   * Warm rounded triangle bass synthesizer
   */
  private synthBassNote(freq: number, time: number, duration: number) {
    if (!this.ctx || !this.bgmGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.16, time + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(this.bgmGain);

    osc.start(time);
    osc.stop(time + duration);
  }

  /**
   * Cheerful kalimba/bell melody synthesizer
   */
  private synthKalimbaNote(freq: number, time: number, duration: number) {
    if (!this.ctx || !this.bgmGain) return;

    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    // Harmonic bell shimmer (2x frequency)
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, time);

    gain.gain.setValueAtTime(0.12, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.bgmGain);

    osc.start(time);
    osc2.start(time);
    osc.stop(time + duration);
    osc2.stop(time + duration);
  }

  /**
   * Soft ambient wood percussion click
   */
  private synthWoodClick(time: number) {
    if (!this.ctx || !this.bgmGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(750, time);
    osc.frequency.exponentialRampToValueAtTime(120, time + 0.035);

    gain.gain.setValueAtTime(0.04, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.035);

    osc.connect(gain);
    gain.connect(this.bgmGain);

    osc.start(time);
    osc.stop(time + 0.035);
  }

  // =========================================================================
  // INTERACTIVE TRASH PICKUP & CLEANING SOUND LIBRARY
  // =========================================================================

  /**
   * Main interactive trash pick-up sound effect with dynamic pitching & category timbre
   */
  public playPickupTrash(options?: PickupSoundOptions) {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const { category, combo = 0, isWater = false, isGolden = false } = options || {};

    if (isGolden) {
      this.playGoldenSparkle();
      return;
    }

    if (isWater) {
      this.playWaterSplash(combo);
      return;
    }

    const now = this.ctx.currentTime;
    // Calculate harmonic combo multiplier (+5.5% pitch per combo count, up to 12)
    const pitchMultiplier = Math.pow(1.055, Math.min(12, combo));

    if (category === 'organik') {
      // Warm, gentle organic pop-thud
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(260 * pitchMultiplier, now);
      osc.frequency.exponentialRampToValueAtTime(520 * pitchMultiplier, now + 0.08);

      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (category === 'anorganik') {
      // Crisp snappy plastic crunch/pop
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(440 * pitchMultiplier, now);
      osc.frequency.exponentialRampToValueAtTime(880 * pitchMultiplier, now + 0.07);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(660 * pitchMultiplier, now);
      osc2.frequency.exponentialRampToValueAtTime(1320 * pitchMultiplier, now + 0.06);

      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.08);
      osc2.stop(now + 0.08);
    } else if (category === 'b3') {
      // Cyber hazard warning zap / sparkle chirp
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(600 * pitchMultiplier, now);
      osc.frequency.exponentialRampToValueAtTime(220 * pitchMultiplier, now + 0.12);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } else {
      // Standard cheerful pop with dynamic combo pitch
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(360 * pitchMultiplier, now);
      osc.frequency.exponentialRampToValueAtTime(720 * pitchMultiplier, now + 0.08);

      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    }
  }

  /**
   * Water ripple & realistic splash sound for ocean & river cleaning (Level 4)
   */
  public playWaterSplash(combo: number = 0) {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const pitch = 1 + Math.min(0.5, combo * 0.05);

    // 1. Water Bubble Plop 1 (gliding frequency sweep)
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(560 * pitch, now);
    osc1.frequency.exponentialRampToValueAtTime(160 * pitch, now + 0.16);

    gain1.gain.setValueAtTime(0.24, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc1.connect(gain1);
    gain1.connect(this.ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.16);

    // 2. Water Droplet Plop 2 (high pitch secondary bubble)
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(920 * pitch, now + 0.04);
    osc2.frequency.exponentialRampToValueAtTime(320 * pitch, now + 0.22);

    gain2.gain.setValueAtTime(0.18, now + 0.04);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc2.connect(gain2);
    gain2.connect(this.ctx.destination);
    osc2.start(now + 0.04);
    osc2.stop(now + 0.22);

    // 3. Water Surface Splash Spray Noise
    const noiseBuf = this.getNoiseBuffer();
    if (noiseBuf) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuf;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400 * pitch, now);
      filter.frequency.exponentialRampToValueAtTime(600 * pitch, now + 0.2);
      filter.Q.setValueAtTime(3.5, now);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.28, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.ctx.destination);

      noise.start(now);
      noise.stop(now + 0.2);
    }
  }

  /**
   * Orbital Space Laser Blast (Level 3 Space Defense)
   */
  public playLaserBlast(combo: number = 0) {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const pitch = Math.pow(1.06, Math.min(10, combo));

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1400 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(120 * pitch, now + 0.16);

    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  /**
   * Suction / Pipe Unclogging pluck (Level 6 City Defense)
   */
  public playSuctionUnclog(combo: number = 0) {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const pitch = Math.pow(1.06, Math.min(10, combo));

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(620 * pitch, now + 0.14);

    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  /**
   * Classic pop
   */
  public playPop() {
    this.playPickupTrash();
  }

  /**
   * Quick UI click
   */
  public playClick() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(960, this.ctx.currentTime + 0.04);

    gain.gain.setValueAtTime(0.14, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.04);
  }

  public playTick() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.03);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.03);
  }

  public playCatch() {
    this.playPickupTrash({ category: 'anorganik' });
  }

  public playSortSuccess() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 arpeggio

    notes.forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.05);

      gain.gain.setValueAtTime(0.2, now + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.14);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.14);
    });
  }

  public playCorrect() {
    this.playSortSuccess();
  }

  public playWrong() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, this.ctx.currentTime); // A3
    osc.frequency.linearRampToValueAtTime(130, this.ctx.currentTime + 0.22);

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.22);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.22);
  }

  // =========================================================================
  // LEVEL COMPLETION & VICTORY CELEBRATION SOUND EFFECTS
  // =========================================================================

  /**
   * Triumphant Level Completion Fanfare with ascending arpeggio and shimmer
   */
  public playLevelComplete() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [
      { f: 523.25, d: 0.12, t: 0 },      // C5
      { f: 659.25, d: 0.12, t: 0.09 },   // E5
      { f: 783.99, d: 0.12, t: 0.18 },   // G5
      { f: 987.77, d: 0.15, t: 0.27 },   // B5
      { f: 1046.50, d: 0.45, t: 0.36 }   // C6
    ];

    notes.forEach(n => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, now + n.t);

      gain.gain.setValueAtTime(0.24, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + n.t);
      osc.stop(now + n.t + n.d);
    });

    // High sparkle chime
    const sparkleNotes = [1318.51, 1567.98, 2093.00];
    sparkleNotes.forEach((f, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + 0.4 + i * 0.06);
      gain.gain.setValueAtTime(0.15, now + 0.4 + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4 + i * 0.06 + 0.25);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + 0.4 + i * 0.06);
      osc.stop(now + 0.4 + i * 0.06 + 0.25);
    });
  }

  /**
   * Star reveal chime when 1st, 2nd, or 3rd star pops on modal
   */
  public playStarReveal(starIndex: number) {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const freqs = [783.99, 1046.50, 1318.51]; // G5, C6, E6
    const baseFreq = freqs[Math.max(0, Math.min(2, starIndex - 1))];

    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(baseFreq * 1.5, now); // Fifth harmonic

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.35);
    osc2.stop(now + 0.35);
  }

  /**
   * Grand fanfare for all victory & secret level
   */
  public playFanfare() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const chords = [
      { f: 523.25, t: 0, d: 0.15 },
      { f: 659.25, t: 0.14, d: 0.15 },
      { f: 783.99, t: 0.28, d: 0.2 },
      { f: 1046.50, t: 0.46, d: 0.6 }
    ];

    chords.forEach(c => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(c.f, now + c.t);

      gain.gain.setValueAtTime(0.28, now + c.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + c.t + c.d);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + c.t);
      osc.stop(now + c.t + c.d);
    });
  }

  // =========================================================================
  // GAINING LIVES & REJUVENATION SOUND EFFECTS
  // =========================================================================

  /**
   * Warm, magical life-gain sound effect (+0.5 or +1.0 life)
   * Dual-stage ascending heart pulse + shimmering restorative chime
   */
  public playGainLife() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // 1. Warm organic heartbeat pulse
    const heartOsc = this.ctx.createOscillator();
    const heartGain = this.ctx.createGain();
    heartOsc.type = 'sine';
    heartOsc.frequency.setValueAtTime(90, now);
    heartOsc.frequency.exponentialRampToValueAtTime(45, now + 0.15);
    heartGain.gain.setValueAtTime(0.3, now);
    heartGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    heartOsc.connect(heartGain);
    heartGain.connect(this.ctx.destination);
    heartOsc.start(now);
    heartOsc.stop(now + 0.15);

    // 2. Ascending celestial restorative chord (A4 -> C#5 -> E5 -> A5)
    const notes = [
      { f: 440.00, t: 0.08, d: 0.25 }, // A4
      { f: 554.37, t: 0.15, d: 0.28 }, // C#5
      { f: 659.25, t: 0.22, d: 0.32 }, // E5
      { f: 880.00, t: 0.29, d: 0.45 }  // A5
    ];

    notes.forEach(n => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, now + n.t);

      gain.gain.setValueAtTime(0.24, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + n.t);
      osc.stop(now + n.t + n.d);
    });

    // 3. Shimmering high harmonics
    const shimmer = [1108.73, 1318.51, 1760.00];
    shimmer.forEach((f, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + 0.35 + i * 0.05);
      gain.gain.setValueAtTime(0.12, now + 0.35 + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35 + i * 0.05 + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + 0.35 + i * 0.05);
      osc.stop(now + 0.35 + i * 0.05 + 0.3);
    });
  }

  public playGoldenSparkle() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const freqs = [659.25, 783.99, 987.77, 1318.51, 1567.98, 2093.00]; // E5 to C7
    freqs.forEach((f, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.04);

      gain.gain.setValueAtTime(0.24, now + i * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.28);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.28);
    });
  }

  // =========================================================================
  // BAD ENDING FALLING TRASH ANIMATION & IMPACT SOUNDSCAPE
  // =========================================================================

  /**
   * Dramatic Emergency Hazard Siren
   */
  public playSiren() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.linearRampToValueAtTime(750, now + 0.22);
    osc.frequency.linearRampToValueAtTime(320, now + 0.44);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.48);
  }

  /**
   * Rapid clutter rattling sound for sky trash falling animation
   */
  public playTrashRainingClatter() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    for (let i = 0; i < 5; i++) {
      const delay = Math.random() * 0.3;
      const freq = 300 + Math.random() * 600;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = Math.random() > 0.5 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + delay);
      osc.frequency.exponentialRampToValueAtTime(80, now + delay + 0.06);

      gain.gain.setValueAtTime(0.12, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.06);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + delay);
      osc.stop(now + delay + 0.06);
    }
  }

  /**
   * Heavy crunch & impact thud when trash pile crushes down
   */
  public playTrashImpact() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // Sub-bass heavy thump
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.35);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.35);

    // Filtered noise crash
    const noiseBuf = this.getNoiseBuffer();
    if (noiseBuf) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, now);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.28, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.ctx.destination);

      noise.start(now);
      noise.stop(now + 0.3);
    }
  }

  /**
   * Massive dumpster crash & catastrophic landslide sound
   */
  public playDumpsterCrash() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    this.playTrashImpact();

    // Secondary reverberating metallic rumble
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(80, now + 0.05);
    osc.frequency.exponentialRampToValueAtTime(25, now + 0.5);
    gain.gain.setValueAtTime(0.3, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now + 0.05);
    osc.stop(now + 0.5);
  }

  public playTrashThud() {
    this.playTrashImpact();
  }

  // =========================================================================
  // BOUNCING EARTH COMPANION CHEER & VOICE SYNTHESIZER
  // =========================================================================

  /**
   * Cheerful high-energy companion melody when Earth is clicked/tapped
   */
  public playEarthCompanionCheer() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Ascending major pentatonic joy arpeggio (C5 -> E5 -> G5 -> A5 -> C6 -> E6)
    const notes = [
      { f: 523.25, d: 0.1, t: 0 },
      { f: 659.25, d: 0.1, t: 0.07 },
      { f: 783.99, d: 0.1, t: 0.14 },
      { f: 880.00, d: 0.1, t: 0.21 },
      { f: 1046.50, d: 0.16, t: 0.28 },
      { f: 1318.51, d: 0.45, t: 0.35 }
    ];

    notes.forEach(n => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, now + n.t);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(n.f * 2, now + n.t);

      gain.gain.setValueAtTime(0.24, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);

      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + n.t);
      osc2.start(now + n.t);
      osc.stop(now + n.t + n.d);
      osc2.stop(now + n.t + n.d);
    });

    // Cute sparkle shimmer chime on top
    const sparkles = [1567.98, 2093.00, 2637.02];
    sparkles.forEach((f, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + 0.38 + i * 0.05);
      gain.gain.setValueAtTime(0.16, now + 0.38 + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38 + i * 0.05 + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + 0.38 + i * 0.05);
      osc.stop(now + 0.38 + i * 0.05 + 0.3);
    });
  }

  /**
   * Spoken voice using Web Speech API (Indonesian friendly voice)
   */
  public speakEarthGratitude() {
    if (this.muted) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      window.speechSynthesis.cancel(); // cancel any ongoing speech
      const utterance = new SpeechSynthesisUtterance("Terima kasih sudah menyelamatkanku!");
      utterance.lang = 'id-ID';
      utterance.rate = 1.05;
      utterance.pitch = 1.35; // friendly cute slightly higher pitch
      utterance.volume = 1.0;

      // Try finding Indonesian voice if available
      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find(v => v.lang.startsWith('id') || v.name.toLowerCase().includes('indonesia'));
      if (idVoice) {
        utterance.voice = idVoice;
      }

      window.speechSynthesis.speak(utterance);
    } catch {
      // SpeechSynthesis not supported or blocked
    }
  }

  public playTrashBin() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(110, this.ctx.currentTime + 0.18);

    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.18);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.18);
  }

  /**
   * Gloomy Game Over Mourning Melody
   */
  public playGameOver() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [
      { f: 440.00, d: 0.2, t: 0 },      // A4
      { f: 415.30, d: 0.2, t: 0.18 },   // Ab4
      { f: 392.00, d: 0.2, t: 0.36 },   // G4
      { f: 349.23, d: 0.55, t: 0.54 }   // F4
    ];

    notes.forEach(n => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.f, now + n.t);

      gain.gain.setValueAtTime(0.24, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + n.t);
      osc.stop(now + n.t + n.d);
    });
  }
}

export const sound = new SoundController();
