// Tiny WebAudio synth: no audio files, just short oscillator blips for picking a
// letter, spelling a word, a wrong word, and the round ending. Created lazily on the
// first user gesture, so it never blocks loading or screenshots.

export function createAudio() {
  let context = null;

  function ensure() {
    if (context === null) {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        context = Ctor ? new Ctor() : null;
      } catch {
        context = null;
      }
    }
    if (context !== null && context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }

  function blip(freq, seconds, type, gainValue, when = 0) {
    const ctx = ensure();
    if (ctx === null) return;
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  return {
    /** A soft tick when a letter is picked. */
    pick() { blip(660, 0.07, 'sine', 0.12); },
    /** A rising two-note chime for a good word. */
    good() { blip(523, 0.12, 'triangle', 0.18); blip(784, 0.2, 'triangle', 0.18, 0.09); },
    /** A low buzz for a word that does not count. */
    bad() { blip(160, 0.22, 'sawtooth', 0.1); },
    /** A short fanfare when the round ends. */
    end() {
      blip(523, 0.15, 'triangle', 0.18);
      blip(659, 0.15, 'triangle', 0.18, 0.12);
      blip(784, 0.3, 'triangle', 0.18, 0.24);
    },
  };
}
