/**
 * Synthesizes a soft music-box celesta chord on gift wrapping/unwrapping.
 * 100% procedural Web Audio API — zero external sound files.
 */
export function playCozyChime(kind: 'wrap' | 'unwrap' | 'place' = 'wrap'): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes =
      kind === 'wrap'
        ? [523.25, 659.25, 783.99, 1046.5]
        : kind === 'unwrap'
          ? [392.0, 523.25, 659.25, 987.77]
          : [587.33];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.085);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.085);
      gain.gain.exponentialRampToValueAtTime(kind === 'place' ? 0.045 : 0.07, now + idx * 0.085 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.085 + (kind === 'place' ? 0.22 : 0.75));

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 0.8);
    });

    window.setTimeout(() => {
      ctx.close().catch(() => undefined);
    }, 1500);
  } catch {
    // audio optional
  }
}
