/**
 * Lush procedural Web Audio API soundtrack engine for FOREVER 2.0.
 * Generates warm romantic ambient synth pads, reverb tail, and crystalline arpeggios
 * with real-time AnalyserNode telemetry for the audio visualizer.
 */

const TRACKS = [
  {
    id: 'starlight-vows',
    name: '01. Starlight Vows',
    subtitle: 'Ambient Love Pad • 64 BPM',
    tempoMs: 1875,
    chords: [
      [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
      [146.83, 220.0, 261.63, 329.63, 349.23], // Dm9
      [116.54, 174.61, 220.0, 293.66, 349.23], // Bbmaj7
      [130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9/sus
    ],
    arpNotes: [523.25, 659.25, 783.99, 698.46, 880.0, 783.99, 659.25, 587.33],
  },
  {
    id: 'midnight-conservatory',
    name: '02. Midnight Conservatory',
    subtitle: 'Crystalline Waltz • 72 BPM',
    tempoMs: 1600,
    chords: [
      [164.81, 246.94, 293.66, 369.99, 493.88], // Em9
      [130.81, 196.0, 246.94, 329.63, 392.0], // Cmaj7
      [196.0, 246.94, 293.66, 369.99, 440.0], // Gmaj9
      [146.83, 220.0, 277.18, 369.99, 440.0], // Dmaj9
    ],
    arpNotes: [659.25, 739.99, 987.77, 880.0, 739.99, 587.33, 659.25, 783.99],
  },
];

export class WeddingMusicEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.filter = null;
    this.convolver = null;
    this.analyser = null;
    this.isPlaying = false;
    this.isMuted = false;
    this.volume = 0.42;
    this.trackIndex = 0;
    this.chordStep = 0;
    this.arpStep = 0;
    this.timerId = null;
    this.arpTimerId = null;
    this.activeNodes = new Set();
    this.onStateChange = null;
  }

  get currentTrack() {
    return TRACKS[this.trackIndex];
  }

  get tracks() {
    return TRACKS;
  }

  _initContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;

    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 1450;
    this.filter.Q.value = 0.8;

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 64;
    this.analyser.smoothingTimeConstant = 0.82;

    // Generate lush stereo impulse response for cathedral-glass reverb
    const length = this.ctx.sampleRate * 3.2;
    const impulse = this.ctx.createBuffer(2, length, this.ctx.sampleRate);
    for (let ch = 0; ch < 2; ch += 1) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i += 1) {
        const decay = Math.pow(1 - i / length, 2.6);
        data[i] = (Math.random() * 2 - 1) * decay * 0.45;
      }
    }
    this.convolver = this.ctx.createConvolver();
    this.convolver.buffer = impulse;

    const wetGain = this.ctx.createGain();
    wetGain.gain.value = 0.55;
    const dryGain = this.ctx.createGain();
    dryGain.gain.value = 0.65;

    this.filter.connect(dryGain);
    this.filter.connect(this.convolver);
    this.convolver.connect(wetGain);

    dryGain.connect(this.masterGain);
    wetGain.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
  }

  async play() {
    this._initContext();
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    if (this.isPlaying) return;

    this.isPlaying = true;
    const targetGain = this.isMuted ? 0.0001 : this.volume;
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.55);

    this._scheduleLoop();
    this._notify();
  }

  pause() {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    if (this.timerId) clearInterval(this.timerId);
    if (this.arpTimerId) clearInterval(this.arpTimerId);
    this.timerId = null;
    this.arpTimerId = null;

    if (this.ctx && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.35);
    }
    this._notify();
  }

  togglePlay() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val)));
    if (this.volume > 0.01 && this.isMuted) {
      this.isMuted = false;
    }
    if (this.ctx && this.masterGain && this.isPlaying) {
      const target = this.isMuted ? 0.0001 : this.volume;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    }
    this._notify();
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.ctx && this.masterGain && this.isPlaying) {
      const target = this.isMuted ? 0.0001 : this.volume;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.1);
    }
    this._notify();
  }

  nextTrack() {
    this.trackIndex = (this.trackIndex + 1) % TRACKS.length;
    this.chordStep = 0;
    this.arpStep = 0;
    if (this.isPlaying) {
      if (this.timerId) clearInterval(this.timerId);
      if (this.arpTimerId) clearInterval(this.arpTimerId);
      this._scheduleLoop();
    }
    this._notify();
  }

  _scheduleLoop() {
    const track = this.currentTrack;
    this._triggerPadChord();
    this.timerId = setInterval(() => {
      if (this.isPlaying) this._triggerPadChord();
    }, track.tempoMs * 2);

    this.arpTimerId = setInterval(() => {
      if (this.isPlaying) this._triggerSparkleNote();
    }, track.tempoMs * 0.5);
  }

  _triggerPadChord() {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const track = this.currentTrack;
    const chord = track.chords[this.chordStep % track.chords.length];
    const dur = (track.tempoMs * 2) / 1000 + 1.1;
    this.chordStep += 1;

    chord.forEach((freq, idx) => {
      const oscA = this.ctx.createOscillator();
      const oscB = this.ctx.createOscillator();
      const voiceGain = this.ctx.createGain();

      oscA.type = idx === 0 ? 'triangle' : 'sawtooth';
      oscB.type = 'sine';
      oscA.frequency.setValueAtTime(freq, now);
      oscB.frequency.setValueAtTime(freq * 1.0028, now); // gentle warm chorus detune

      const peak = idx === 0 ? 0.11 : 0.042;
      voiceGain.gain.setValueAtTime(0.0001, now);
      voiceGain.gain.linearRampToValueAtTime(peak, now + 0.9);
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      oscA.connect(voiceGain);
      oscB.connect(voiceGain);
      voiceGain.connect(this.filter);

      oscA.start(now);
      oscB.start(now);
      oscA.stop(now + dur + 0.1);
      oscB.stop(now + dur + 0.1);
    });
  }

  _triggerSparkleNote() {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const track = this.currentTrack;
    const freq = track.arpNotes[this.arpStep % track.arpNotes.length];
    this.arpStep += 1;

    const osc = this.ctx.createOscillator();
    const bell = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    bell.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    bell.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);

    osc.connect(gain);
    bell.connect(gain);
    gain.connect(this.filter);

    osc.start(now);
    bell.start(now);
    osc.stop(now + 1.9);
    bell.stop(now + 1.9);
  }

  getVisualizerLevels(barCount = 12) {
    if (!this.analyser || !this.isPlaying) {
      return new Array(barCount).fill(0.14);
    }
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    const levels = [];
    for (let i = 0; i < barCount; i += 1) {
      const idx = Math.floor((i / barCount) * Math.min(data.length, 24));
      const val = (data[idx] || 0) / 255;
      levels.push(Math.max(0.14, Math.min(1, val * 1.45)));
    }
    return levels;
  }

  _notify() {
    if (typeof this.onStateChange === 'function') {
      this.onStateChange({
        isPlaying: this.isPlaying,
        isMuted: this.isMuted,
        volume: this.volume,
        track: this.currentTrack,
      });
    }
  }
}
