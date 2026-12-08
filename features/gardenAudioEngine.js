// Cozy Ambient Garden Soundscape Synthesizer (100% Offline Web Audio API)
// Layers three gentle, soothing elements when visiting or tapping My Garden:
// 1. Light Cascading Waterfall Sound (warm dual-filtered flowing pink noise + gentle mist LFO)
// 2. Peaceful Nature Ambience (soft meadow breeze + delicate woodland bird chirps)
// 3. Smooth Cozy Music-Box / Felt-Piano Background Melody (warm pentatonic chords with soft echo)

export function createGardenSoundscape() {
  let ctx = null;
  let masterGain = null;
  let waterfallSource = null;
  let melodyTimer = null;
  let birdTimer = null;
  let isPlaying = false;
  let isMuted = false;

  // Warm F-major pentatonic sanctuary progression (frequencies in Hz)
  const CHORD_PROGRESSION = [
    [174.61, 261.63, 329.63, 392.0, 440.0, 523.25], // Fmaj9
    [130.81, 261.63, 329.63, 392.0, 493.88, 587.33], // Cmaj9
    [146.83, 220.0, 293.66, 349.23, 440.0, 523.25], // Dm9
    [116.54, 233.08, 293.66, 349.23, 440.0, 587.33], // Bbmaj9
  ];
  let stepIndex = 0;

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx =
      typeof window !== 'undefined' &&
      (window.AudioContext || window.webkitAudioContext);
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.connect(ctx.destination);
    return ctx;
  }

  function startWaterfallAndBreeze() {
    if (!ctx || waterfallSource) return;

    // Generate 3-second seamless pink-brown noise buffer for soft organic water & breeze
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch += 1) {
      const out = noiseBuffer.getChannelData(ch);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i += 1) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        out[i] = (b0 + b1 + b2 + white * 0.018) * 0.35;
      }
    }

    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    // Layer A: Light warm waterfall stream (lowpass 520Hz + highpass 140Hz so no rumble/hiss)
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 145;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 540;

    const waterGain = ctx.createGain();
    waterGain.gain.value = 0.22;

    // Layer B: Soft waterfall splash mist + gentle leaf breeze modulated by a slow breathing LFO
    const mistBp = ctx.createBiquadFilter();
    mistBp.type = 'bandpass';
    mistBp.frequency.value = 1150;
    mistBp.Q.value = 0.85;

    const mistGain = ctx.createGain();
    mistGain.gain.value = 0.045;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.16; // gentle 6-second water/breeze wave
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.018;
    lfo.connect(lfoDepth);
    lfoDepth.connect(mistGain.gain);
    lfo.start();

    src.connect(hp);
    hp.connect(lp);
    lp.connect(waterGain);
    waterGain.connect(masterGain);

    src.connect(mistBp);
    mistBp.connect(mistGain);
    mistGain.connect(masterGain);

    src.start();
    waterfallSource = { src, lfo };
  }

  function playGentleNote(freq, duration = 2.6, volume = 0.065) {
    if (!ctx || isMuted || !isPlaying) return;
    const now = ctx.currentTime;

    // Warm felt-piano / kalimba tone: pure fundamental sine + soft octave-fifth harmonic
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const toneFilter = ctx.createBiquadFilter();
    toneFilter.type = 'lowpass';
    toneFilter.frequency.setValueAtTime(1100, now);
    toneFilter.frequency.exponentialRampToValueAtTime(360, now + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(volume, now + 0.08);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const subGain = ctx.createGain();
    subGain.gain.value = 0.14;

    // Soft dreamy echo delay
    const delay = ctx.createDelay();
    delay.delayTime.value = 0.36;
    const delayGain = ctx.createGain();
    delayGain.gain.value = 0.24;

    osc1.connect(toneFilter);
    osc2.connect(subGain);
    subGain.connect(toneFilter);

    toneFilter.connect(env);
    env.connect(masterGain);
    env.connect(delay);
    delay.connect(delayGain);
    delayGain.connect(masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.45);
    osc2.stop(now + duration + 0.45);
  }

  function playBirdChirp() {
    if (!ctx || isMuted || !isPlaying) return;
    const now = ctx.currentTime;
    const base = 1950 + Math.random() * 550;
    const notes = Math.random() > 0.4 ? 2 : 3;

    for (let n = 0; n < notes; n += 1) {
      const t0 = now + n * 0.13;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, t0);
      osc.frequency.exponentialRampToValueAtTime(base * 1.24, t0 + 0.055);
      osc.frequency.exponentialRampToValueAtTime(base * 1.06, t0 + 0.11);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.018, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.115);

      osc.connect(g);
      g.connect(masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.13);
    }
  }

  function scheduleLoops() {
    if (melodyTimer) clearInterval(melodyTimer);
    if (birdTimer) clearInterval(birdTimer);

    // Gentle arpeggiated cozy BGM note every ~950ms
    melodyTimer = setInterval(() => {
      if (!isPlaying || isMuted || !ctx) return;
      const chordIdx = Math.floor(stepIndex / 6) % CHORD_PROGRESSION.length;
      const chord = CHORD_PROGRESSION[chordIdx];
      const noteInStep = stepIndex % 6;

      if (noteInStep === 0) {
        // Warm bass root + soft melody fifth
        playGentleNote(chord[0], 3.4, 0.058);
        setTimeout(() => playGentleNote(chord[2], 2.8, 0.048), 180);
      } else {
        const pick = chord[1 + ((noteInStep + chordIdx) % (chord.length - 1))];
        if (Math.random() > 0.18) {
          playGentleNote(pick, 2.5, 0.046);
        }
      }
      stepIndex += 1;
    }, 920);

    // Delicate woodland bird chirp every ~4.5 seconds
    birdTimer = setInterval(() => {
      if (!isPlaying || isMuted || !ctx) return;
      if (Math.random() > 0.25) {
        playBirdChirp();
      }
    }, 4400);
  }

  return {
    start() {
      const audio = ensureContext();
      if (!audio) return;
      if (audio.state === 'suspended') {
        audio.resume().catch(() => {});
      }
      isPlaying = true;
      startWaterfallAndBreeze();
      scheduleLoops();
      const targetVol = isMuted ? 0.0001 : 0.72;
      masterGain.gain.cancelScheduledValues(audio.currentTime);
      masterGain.gain.setTargetAtTime(targetVol, audio.currentTime, 0.45);
    },
    resumeOnTap() {
      if (!isPlaying) {
        this.start();
        return;
      }
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    },
    setMuted(muted) {
      isMuted = Boolean(muted);
      if (ctx && masterGain) {
        const target = isMuted ? 0.0001 : 0.72;
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.2);
      }
    },
    stop() {
      isPlaying = false;
      if (melodyTimer) {
        clearInterval(melodyTimer);
        melodyTimer = null;
      }
      if (birdTimer) {
        clearInterval(birdTimer);
        birdTimer = null;
      }
      if (ctx && masterGain) {
        try {
          masterGain.gain.cancelScheduledValues(ctx.currentTime);
          masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.18);
        } catch (_e) {}
      }
      setTimeout(() => {
        if (!isPlaying && ctx) {
          try {
            if (waterfallSource) {
              waterfallSource.src.stop();
              waterfallSource.lfo.stop();
              waterfallSource = null;
            }
            ctx.close();
          } catch (_e) {}
          ctx = null;
          masterGain = null;
        }
      }, 450);
    },
  };
}
