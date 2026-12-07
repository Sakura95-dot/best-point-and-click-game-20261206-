// Synthesized sound effects, no audio files: a click, a pickup chime and a little
// lantern-lighting arpeggio, all made with the Web Audio API. Nothing plays until
// the player has clicked once (browsers require a gesture), and M mutes everything.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (!context) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        context = new AudioContext();
      } catch {
        context = null;
      }
    }
    if (context && context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }

  /** One short tone: `freq` Hz, `seconds` long, `type` waveform, `gain` loudness. */
  function tone(freq, seconds, type, gain, delay = 0) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(gain, start + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  }

  return {
    /** Call from any click so the audio context is allowed to start. */
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    play(name) {
      if (name === 'click') tone(660, 0.07, 'triangle', 0.12);
      else if (name === 'pickup') {
        tone(523, 0.12, 'sine', 0.16);
        tone(784, 0.18, 'sine', 0.16, 0.09);
      } else if (name === 'success') {
        [523, 659, 784, 1047].forEach((freq, i) => tone(freq, 0.35, 'sine', 0.16, i * 0.11));
      }
    },
  };
}
