let context: AudioContext | undefined;

/** Browsers block sound until the person has clicked or typed, so call this on the first of either. */
export function unlockChime() {
  context ??= new AudioContext();
  void context.resume();
}

/** A loud two-note bell, rung three times. Generated here so there is no audio file to load. */
export function playChime() {
  if (!context || context.state !== "running") return;
  const start = context.currentTime;
  [0, 0.8, 1.6].forEach((ring) => {
    [1046.5, 1568].forEach((frequency, i) => {
      const at = start + ring + i * 0.18;
      const tone = context!.createOscillator();
      const volume = context!.createGain();
      // A triangle wave cuts through background noise better than a pure sine.
      tone.type = "triangle";
      tone.frequency.value = frequency;
      // Two notes overlap, so 0.5 each is as loud as it can go without distorting.
      volume.gain.setValueAtTime(0.0001, at);
      volume.gain.exponentialRampToValueAtTime(0.5, at + 0.015);
      volume.gain.setValueAtTime(0.5, at + 0.3);
      volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.75);
      tone.connect(volume).connect(context!.destination);
      tone.start(at);
      tone.stop(at + 0.75);
    });
  });
}
