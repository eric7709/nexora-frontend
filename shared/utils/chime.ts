let context: AudioContext | undefined;

/** Browsers block sound until the person has clicked or typed, so call this on the first of either. */
export function unlockChime() {
  context ??= new AudioContext();
  void context.resume();
}

/** A soft two-note bell, generated here so there is no audio file to load. */
export function playChime() {
  if (!context || context.state !== "running") return;
  const start = context.currentTime;
  [1046.5, 1568].forEach((frequency, i) => {
    const at = start + i * 0.13;
    const tone = context!.createOscillator();
    const volume = context!.createGain();
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0.0001, at);
    volume.gain.exponentialRampToValueAtTime(0.18, at + 0.015);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.7);
    tone.connect(volume).connect(context!.destination);
    tone.start(at);
    tone.stop(at + 0.7);
  });
}
