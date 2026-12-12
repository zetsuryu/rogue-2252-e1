// Procedural sound: every noise Lanternfall makes is synthesised here
// with WebAudio oscillators and filtered noise. No audio files, no
// network, and nothing plays until the player first interacts.

let audioContext = null;
let masterGain = null;
let muted = false;

/** Create/resume the context. Must be called from a user gesture. */
export function unlockAudio() {
  if (typeof window === 'undefined') return;
  if (!audioContext) {
    const Constructor = window.AudioContext || window.webkitAudioContext;
    if (!Constructor) return;
    audioContext = new Constructor();
    masterGain = audioContext.createGain();
    masterGain.gain.value = muted ? 0 : 0.5;
    masterGain.connect(audioContext.destination);
  }
  if (audioContext.state === 'suspended') audioContext.resume();
}

export function setMuted(value) {
  muted = Boolean(value);
  if (masterGain && audioContext) {
    masterGain.gain.setValueAtTime(muted ? 0 : 0.5, audioContext.currentTime);
  }
  return muted;
}

export function toggleMuted() {
  return setMuted(!muted);
}

export function isMuted() {
  return muted;
}

/** One enveloped oscillator note. */
function playTone({ frequency, endFrequency, type = 'sine', duration = 0.15, volume = 0.2, delay = 0 }) {
  if (!audioContext || muted) return;
  const start = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency) {
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), start + duration);
  }
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(masterGain);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

/** A burst of filtered noise: splashes, thuds, paper. */
function playNoise({ duration = 0.15, volume = 0.15, filterFrequency = 900, delay = 0, type = 'lowpass' }) {
  if (!audioContext || muted) return;
  const start = audioContext.currentTime + delay;
  const frames = Math.max(1, Math.floor(audioContext.sampleRate * duration));
  const buffer = audioContext.createBuffer(1, frames, audioContext.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) channel[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  const filter = audioContext.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = filterFrequency;
  const gain = audioContext.createGain();
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter).connect(gain).connect(masterGain);
  source.start(start);
}

/** Named sound effects, tiered by importance like the visual juice. */
export const SOUND_EFFECTS = {
  uiClick() {
    playTone({ frequency: 660, endFrequency: 520, type: 'triangle', duration: 0.07, volume: 0.08 });
  },
  cardDraw() {
    playNoise({ duration: 0.09, volume: 0.06, filterFrequency: 2600, type: 'highpass' });
  },
  cardPlay() {
    playNoise({ duration: 0.12, volume: 0.1, filterFrequency: 1800, type: 'bandpass' });
    playTone({ frequency: 440, endFrequency: 660, type: 'triangle', duration: 0.1, volume: 0.07 });
  },
  attackHit() {
    playNoise({ duration: 0.16, volume: 0.22, filterFrequency: 700 });
    playTone({ frequency: 180, endFrequency: 70, type: 'sawtooth', duration: 0.16, volume: 0.14 });
  },
  heavyHit() {
    playNoise({ duration: 0.3, volume: 0.3, filterFrequency: 420 });
    playTone({ frequency: 120, endFrequency: 42, type: 'sawtooth', duration: 0.32, volume: 0.2 });
  },
  blockGain() {
    playTone({ frequency: 320, endFrequency: 480, type: 'triangle', duration: 0.14, volume: 0.1 });
    playNoise({ duration: 0.1, volume: 0.05, filterFrequency: 1200 });
  },
  blockedHit() {
    playTone({ frequency: 240, type: 'square', duration: 0.08, volume: 0.06 });
    playNoise({ duration: 0.08, volume: 0.08, filterFrequency: 900 });
  },
  playerHurt() {
    playTone({ frequency: 300, endFrequency: 140, type: 'sawtooth', duration: 0.22, volume: 0.16 });
  },
  poisonTick() {
    playTone({ frequency: 520, endFrequency: 300, type: 'sine', duration: 0.18, volume: 0.09 });
    playNoise({ duration: 0.14, volume: 0.05, filterFrequency: 3000, type: 'highpass' });
  },
  healChime() {
    playTone({ frequency: 523, type: 'sine', duration: 0.25, volume: 0.1 });
    playTone({ frequency: 784, type: 'sine', duration: 0.3, volume: 0.09, delay: 0.09 });
  },
  goldClink() {
    playTone({ frequency: 1560, type: 'triangle', duration: 0.09, volume: 0.08 });
    playTone({ frequency: 2090, type: 'triangle', duration: 0.12, volume: 0.07, delay: 0.06 });
  },
  relicFanfare() {
    [523, 659, 784, 1046].forEach((frequency, i) =>
      playTone({ frequency, type: 'triangle', duration: 0.28, volume: 0.11, delay: i * 0.09 }));
  },
  enemyDeath() {
    playTone({ frequency: 400, endFrequency: 60, type: 'triangle', duration: 0.4, volume: 0.16 });
    playNoise({ duration: 0.35, volume: 0.14, filterFrequency: 600 });
  },
  turnBell() {
    playTone({ frequency: 880, type: 'sine', duration: 0.35, volume: 0.09 });
    playTone({ frequency: 1320, type: 'sine', duration: 0.25, volume: 0.05 });
  },
  victoryChord() {
    [392, 523, 659, 784].forEach((frequency, i) =>
      playTone({ frequency, type: 'triangle', duration: 0.7, volume: 0.12, delay: i * 0.13 }));
  },
  defeatDrone() {
    playTone({ frequency: 196, endFrequency: 98, type: 'sawtooth', duration: 1.1, volume: 0.12 });
    playTone({ frequency: 147, endFrequency: 73, type: 'sine', duration: 1.2, volume: 0.12, delay: 0.1 });
  },
  bubblePop() {
    playTone({ frequency: 900, endFrequency: 1500, type: 'sine', duration: 0.08, volume: 0.05 });
  },
};

/** Play a named effect; unknown names are ignored, never thrown. */
export function playSound(name) {
  const effect = SOUND_EFFECTS[name];
  if (effect) {
    try {
      effect();
    } catch {
      // Sound must never break the game.
    }
  }
}
