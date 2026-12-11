// Mechanical Music Box Synthesizer & Sound Effects (Web Audio API)

export class MusicBoxAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.reverbNode = null;
    this.songIndex = 0;
    this.noteIndex = 0;
    this.nextNoteTime = 0;
    this.isPlaying = false;
    this.muted = false;

    // MIDI note -> frequency
    this.songs = [
      {
        name: "We Wish You a Merry Christmas",
        bpm: 138,
        notes: [
          // [midi, beats, harmonyMidi?]
          [62, 1], [67, 1, 55], [67, 0.5], [69, 0.5], [67, 0.5], [66, 0.5],
          [64, 1, 52], [64, 1], [64, 1],
          [69, 1, 57], [69, 0.5], [71, 0.5], [69, 0.5], [67, 0.5],
          [66, 1, 54], [62, 1], [62, 1],
          [71, 1, 59], [71, 0.5], [72, 0.5], [71, 0.5], [69, 0.5],
          [67, 1, 55], [64, 1], [62, 0.5], [62, 0.5],
          [64, 1, 52], [69, 1, 54], [66, 1, 50],
          [67, 2, 55], [0, 1],
          // Bridge
          [62, 1], [67, 1, 55], [67, 1], [67, 1],
          [66, 2, 54], [66, 1],
          [67, 1, 55], [66, 1], [64, 1, 52],
          [62, 2, 50], [69, 1],
          [71, 1, 55], [69, 0.5], [69, 0.5], [67, 0.5], [67, 0.5],
          [74, 1, 54], [62, 1], [62, 0.5], [62, 0.5],
          [64, 1, 52], [69, 1, 54], [66, 1, 50],
          [67, 2.5, 55], [0, 0.5]
        ]
      },
      {
        name: "Jingle Bells",
        bpm: 152,
        notes: [
          [64, 1, 55], [64, 1], [64, 2, 60],
          [64, 1, 55], [64, 1], [64, 2, 60],
          [64, 1, 55], [67, 1], [60, 1.5, 52], [62, 0.5],
          [64, 3, 55], [0, 1],
          [65, 1, 53], [65, 1], [65, 1.5], [65, 0.5],
          [65, 1, 55], [64, 1], [64, 1], [64, 0.5], [64, 0.5],
          [64, 1, 57], [62, 1], [62, 1], [64, 1],
          [62, 2, 55], [67, 2, 59],
          [64, 1, 55], [64, 1], [64, 2, 60],
          [64, 1, 55], [64, 1], [64, 2, 60],
          [64, 1, 55], [67, 1], [60, 1.5, 52], [62, 0.5],
          [64, 3, 55], [0, 1],
          [65, 1, 53], [65, 1], [65, 1.5], [65, 0.5],
          [65, 1, 55], [64, 1], [64, 1], [64, 0.5], [64, 0.5],
          [67, 1, 55], [67, 1], [65, 1, 53], [62, 1, 50],
          [60, 3, 48], [0, 1]
        ]
      },
      {
        name: "Silent Night",
        bpm: 96,
        notes: [
          [67, 1.5, 55], [69, 0.5], [67, 1], [64, 3, 52],
          [67, 1.5, 55], [69, 0.5], [67, 1], [64, 3, 52],
          [74, 2, 59], [74, 1], [71, 3, 55],
          [72, 2, 60], [72, 1], [67, 3, 55],
          [69, 2, 57], [69, 1], [72, 1.5, 60], [71, 0.5], [69, 1],
          [67, 1.5, 55], [69, 0.5], [67, 1], [64, 3, 52],
          [69, 2, 57], [69, 1], [72, 1.5, 60], [71, 0.5], [69, 1],
          [67, 1.5, 55], [69, 0.5], [67, 1], [64, 3, 52],
          [74, 2, 59], [74, 1], [77, 1.5, 62], [74, 0.5], [71, 1],
          [72, 3, 60], [76, 3, 64],
          [72, 1.5, 60], [67, 0.5], [64, 1], [67, 1.5, 55], [65, 0.5], [62, 1],
          [60, 4, 48], [0, 2]
        ]
      }
    ];
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.42;

      // Build lush procedural glass-hall reverb impulse
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 2.2);
      const impulse = this.ctx.createBuffer(2, length, sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          const decay = Math.pow(1 - i / length, 2.8);
          data[i] = (Math.random() * 2 - 1) * decay * 0.45;
        }
      }
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = impulse;

      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.36;
      const dryGain = this.ctx.createGain();
      dryGain.gain.value = 0.78;

      this.bus = this.ctx.createGain();
      this.bus.connect(dryGain);
      this.bus.connect(this.reverbNode);
      this.reverbNode.connect(wetGain);
      dryGain.connect(this.masterGain);
      wetGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.42, this.ctx.currentTime, 0.04);
    }
  }

  setSong(index) {
    this.songIndex = index % this.songs.length;
    this.noteIndex = 0;
  }

  midiToFreq(midi) {
    // Shift up one octave for sparkling celesta/music-box register
    return 440 * Math.pow(2, (midi + 12 - 69) / 12);
  }

  pluckTine(midi, time, velocity = 0.7) {
    if (!this.ctx || midi <= 0) return;
    const freq = this.midiToFreq(midi);

    // Primary tine tone (pure sine)
    const osc1 = this.ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, time);

    // Metallic overtone (2.0x + slight 5.4x bell shimmer)
    const osc2 = this.ctx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2.0, time);

    const osc3 = this.ctx.createOscillator();
    osc3.type = "sine";
    osc3.frequency.setValueAtTime(freq * 5.42, time);

    const g1 = this.ctx.createGain();
    g1.gain.setValueAtTime(0.0001, time);
    g1.gain.linearRampToValueAtTime(0.32 * velocity, time + 0.004);
    g1.gain.exponentialRampToValueAtTime(0.0008, time + 2.3);

    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0.0001, time);
    g2.gain.linearRampToValueAtTime(0.08 * velocity, time + 0.002);
    g2.gain.exponentialRampToValueAtTime(0.0005, time + 0.55);

    const g3 = this.ctx.createGain();
    g3.gain.setValueAtTime(0.0001, time);
    g3.gain.linearRampToValueAtTime(0.035 * velocity, time + 0.0015);
    g3.gain.exponentialRampToValueAtTime(0.0002, time + 0.14);

    osc1.connect(g1).connect(this.bus);
    osc2.connect(g2).connect(this.bus);
    osc3.connect(g3).connect(this.bus);

    osc1.start(time);
    osc2.start(time);
    osc3.start(time);
    osc1.stop(time + 2.4);
    osc2.stop(time + 0.65);
    osc3.stop(time + 0.18);
  }

  // Sparkling ascending music-box arpeggio when opening the 2026 Christmas card
  playCardOpenChime() {
    this.ensureContext();
    const now = this.ctx.currentTime + 0.04;
    const notes = [60, 64, 67, 71, 72, 76, 79];
    notes.forEach((midi, i) => {
      this.pluckTine(midi, now + i * 0.085, 0.62 + i * 0.04);
    });
  }

  // Mechanical ratchet clicks when winding the key
  playWindUpSound() {
    this.ensureContext();
    const now = this.ctx.currentTime;
    const clicks = 6;
    for (let i = 0; i < clicks; i++) {
      const t = now + i * 0.055;
      const osc = this.ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1150 + i * 85, t);
      osc.frequency.exponentialRampToValueAtTime(320, t + 0.025);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);

      osc.connect(g).connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.035);
    }
  }

  // Soft crystal glass chime + snow swirl when shaking the dome
  playShakeSound() {
    this.ensureContext();
    const now = this.ctx.currentTime;

    // Crystal glass ping
    const ping = this.ctx.createOscillator();
    ping.type = "sine";
    ping.frequency.setValueAtTime(2480, now);
    const pg = this.ctx.createGain();
    pg.gain.setValueAtTime(0.0001, now);
    pg.gain.linearRampToValueAtTime(0.09, now + 0.005);
    pg.gain.exponentialRampToValueAtTime(0.0005, now + 0.9);
    ping.connect(pg).connect(this.bus);
    ping.start(now);
    ping.stop(now + 0.95);

    // Filtered noise swirl (snowflakes stirring)
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.55);
    const noiseBuf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(2600, now);
    filter.frequency.exponentialRampToValueAtTime(900, now + 0.5);
    filter.Q.value = 1.6;

    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.001, now);
    ng.gain.linearRampToValueAtTime(0.11, now + 0.08);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    noise.connect(filter).connect(ng).connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.56);
  }

  // Called each animation frame with current spring tension [0..1]
  update(tension) {
    if (tension <= 0.015) {
      this.isPlaying = false;
      return;
    }
    this.ensureContext();
    const now = this.ctx.currentTime;

    if (!this.isPlaying) {
      this.isPlaying = true;
      this.nextNoteTime = now + 0.06;
    }

    // Naturally slow down as spring runs out (like a real mechanical music box!)
    const speedFactor = 0.42 + 0.58 * Math.min(1, tension * 2.2);
    const song = this.songs[this.songIndex];
    const secPerBeat = (60 / song.bpm) / speedFactor;

    while (this.nextNoteTime < now + 0.12) {
      const [midi, beats, harmony] = song.notes[this.noteIndex];
      const vel = 0.55 + 0.35 * Math.min(1, tension * 2);
      if (midi > 0) {
        this.pluckTine(midi, this.nextNoteTime, vel);
      }
      if (harmony && harmony > 0) {
        this.pluckTine(harmony, this.nextNoteTime + 0.008, vel * 0.55);
      }
      this.nextNoteTime += beats * secPerBeat;
      this.noteIndex = (this.noteIndex + 1) % song.notes.length;
    }
  }
}
