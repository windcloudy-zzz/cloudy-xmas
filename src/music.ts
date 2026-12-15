// A quiet music-box arrangement of the traditional Christmas carol, in G.
const bars = [
  "62:1",
  "67:1 67:.5 69:.5 67:.5 66:.5",
  "64:1 64:1 64:1",
  "69:1 69:.5 71:.5 69:.5 67:.5",
  "66:1 62:1 62:1",
  "71:1 71:.5 72:.5 71:.5 69:.5",
  "67:1 64:1 62:.5 62:.5",
  "64:1 69:1 66:1",
  "67:2 62:1",
  "67:1 67:1 67:1",
  "66:2 66:1",
  "67:1 66:1 64:1",
  "62:2 69:1",
  "71:1 69:.5 67:.5 74:.5 62:.5",
  "62:1 64:1 62:.5 62:.5",
  "64:1 69:1 66:1",
  "67:3",
];
const chords = [0, 43, 48, 45, 50, 47, 48, 45, 43, 43, 50, 48, 47, 43, 48, 50, 43];

export async function playMusic() {
  const ctx = new AudioContext();
  try {
    await ctx.resume();
  } catch {
    await ctx.close();
    throw new Error("audio unavailable");
  }
  const master = ctx.createGain();
  master.gain.value = 0.28;
  master.connect(ctx.destination);
  const beat = 0.585;
  function note(midi: number, start: number, volume: number, tail: number) {
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    for (const [overtone, level] of [
      [1, 1],
      [2.005, 0.21],
      [3.01, 0.074],
      [4.18, 0.025],
    ]) {
      const osc = ctx.createOscillator(),
        gain = ctx.createGain();
      const decay = tail / Math.sqrt(overtone);
      osc.frequency.value = freq * overtone;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(volume * level, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.00005, start + decay);
      osc.connect(gain).connect(master);
      osc.start(start);
      osc.stop(start + decay + 0.04);
    }
  }
  let nextBar = ctx.currentTime + 0.04,
    position = 0;
  function schedule() {
    while (nextBar < ctx.currentTime + 1.1) {
      const root = chords[position];
      if (root) {
        note(root + 12, nextBar, 0.15, 2.4);
        note(root + 19, nextBar + beat, 0.081, 1.8);
        note(root + 24, nextBar + 2 * beat, 0.061, 1.6);
      }
      for (const item of bars[position].split(" ")) {
        const [pitch, length] = item.split(":").map(Number);
        note(pitch + 12, nextBar, 0.22, 1.42 + length * 0.27);
        nextBar += beat * length;
      }
      if (++position === bars.length) {
        position = 0;
        nextBar += 1.65;
      }
    }
  }
  schedule();
  const timer = window.setInterval(schedule, 500);
  const visibility = () => {
    if (document.hidden) void ctx.suspend();
    else void ctx.resume();
  };
  document.addEventListener("visibilitychange", visibility);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", visibility);
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.055);
    setTimeout(() => void ctx.close(), 250);
  };
}
