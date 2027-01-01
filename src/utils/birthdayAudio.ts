// Plays the custom uploaded Happy Birthday MP3 audio when the visitor opens the surprise,
// with Web Audio API SFX for gift opening, blowing out candles, and wish sparkles.

export const BIRTHDAY_AUDIO_SRC =
  '/assets/aistudio/Happy_birthday_____Meme__MemeCut__CapCut__capcutpioneer__pioneertemplate__MP3__00637b50.mp3';

const NOTE = {
  C5: 523.25,
  E5: 659.25,
  G5: 783.99,
};

class BirthdayAudioEngine {
  private audioEl: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isMuted = false;

  private ensureAudioEl(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioEl) {
      this.audioEl = new Audio(BIRTHDAY_AUDIO_SRC);
      this.audioEl.loop = true;
      this.audioEl.preload = 'auto';
      this.audioEl.volume = 0.85;
      this.audioEl.muted = this.isMuted;
    }
    return this.audioEl;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.28;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainLevel = 0.22
  ) {
    if (!this.ctx || !this.masterGain || freq <= 0) return;

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(gainLevel, startTime + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.96);

    osc.connect(env);
    env.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  startMusic(restart = false) {
    const audio = this.ensureAudioEl();
    if (!audio) return;
    audio.muted = this.isMuted;
    if (restart) {
      try {
        audio.currentTime = 0;
      } catch {
        // Ignore if metadata isn't ready yet
      }
    }
    if (audio.paused) {
      audio.play().catch(() => {
        // Browser may require another user interaction if blocked
      });
    }
  }

  stopMusic(reset = false) {
    if (!this.audioEl) return;
    this.audioEl.pause();
    if (reset) {
      try {
        this.audioEl.currentTime = 0;
      } catch {
        // ignore
      }
    }
  }

  toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    const audio = this.ensureAudioEl();
    if (audio) {
      audio.muted = this.isMuted;
      if (!this.isMuted && audio.paused) {
        audio.play().catch(() => {});
      }
    }
    const ctx = this.ensureContext();
    if (ctx && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.28, ctx.currentTime, 0.05);
    }
    return this.isMuted;
  }

  getMuted(): boolean {
    return this.isMuted;
  }

  playGiftOpenSfx() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const notes = [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C5 * 2];
    const now = ctx.currentTime;
    notes.forEach((n, i) => {
      this.playTone(n, now + i * 0.065, 0.28, 'triangle', 0.14);
    });
  }

  playBlowSfx() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const bufferSize = Math.floor(ctx.sampleRate * 0.24);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 0.22);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.42, ctx.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.23);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start();
  }

  playWishSparkleSfx() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const arp = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    const now = ctx.currentTime;
    arp.forEach((f, idx) => {
      this.playTone(f, now + idx * 0.075, 0.55, 'sine', 0.16);
    });
  }

  playFireworkBoomSfx(intensity = 1) {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Deep low thump for rocket burst
    const duration = 0.36;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.2);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(620 * intensity, now);
    lowpass.frequency.exponentialRampToValueAtTime(95, now + duration);

    const gain = ctx.createGain();
    const vol = Math.min(0.45, 0.28 * intensity);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);

    // Quick high crackle pops after the boom
    const crackleCount = 2 + Math.floor(Math.random() * 3);
    for (let c = 0; c < crackleCount; c++) {
      const t = now + 0.06 + Math.random() * 0.24;
      const osc = ctx.createOscillator();
      const eg = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(900 + Math.random() * 1400, t);
      eg.gain.setValueAtTime(0.001, t);
      eg.gain.linearRampToValueAtTime(0.045, t + 0.004);
      eg.gain.exponentialRampToValueAtTime(0.001, t + 0.032);
      osc.connect(eg);
      eg.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.038);
    }
  }
}

export const birthdayAudio = new BirthdayAudioEngine();
