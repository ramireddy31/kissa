// Measures how a voice clip sounds, from its samples alone: pitch, loudness, speed and breath.
// A whisper has almost no pitch, a shout is higher and brighter, sadness is slower and lower.
const FRAME = 0.04, STEP = 0.02;
const median = (list) => { const s = [...list].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0; };
const at = (list, share) => { const s = [...list].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * share))] : 0; };

// The pitch of one frame (YIN), or 0 when the voice cords are not sounding.
function pitchOf(x, from, size, rate) {
  const low = Math.floor(rate / 500), high = Math.min(Math.ceil(rate / 70), size - 1);
  let sum = 0;
  const d = new Float32Array(high + 1);
  for (let lag = 1; lag <= high; lag++) {
    let e = 0;
    for (let i = from; i < from + size; i++) { const v = x[i] - (x[i + lag] ?? 0); e += v * v; }
    sum += e; d[lag] = sum ? (e * lag) / sum : 1;
  }
  for (let lag = low; lag < high; lag++) {
    if (d[lag] >= 0.18) continue;
    while (lag + 1 < high && d[lag + 1] < d[lag]) lag++;
    return rate / lag;
  }
  return 0;
}

// The spoken moments of a clip, each with its time, loudness and pitch (0 when only breath is heard).
export function listen(samples, rate) {
  // 8 kHz is enough for a voice's pitch, and much faster.
  const every = Math.max(1, Math.round(rate / 8000)), x = new Float32Array(Math.floor(samples.length / every));
  for (let i = 0; i < x.length; i++) { let s = 0; for (let k = 0; k < every; k++) s += samples[i * every + k]; x[i] = s / every; }
  const r = rate / every, size = Math.round(r * FRAME), step = Math.round(r * STEP), frames = [];
  for (let i = 0; i + size * 2 < x.length; i += step) {
    let e = 0; for (let k = i; k < i + size; k++) e += x[k] * x[k];
    frames.push({ i, level: 10 * Math.log10(e / size + 1e-10) });
  }
  const top = at(frames.map((f) => f.level), 0.95), spoken = frames.filter((f) => f.level > top - 30);
  for (const f of spoken) f.pitch = pitchOf(x, f.i, size, r);
  return { r, size, spoken };
}

export function measure(samples, rate) {
  const { r, size, spoken } = listen(samples, rate);
  const pitched = spoken.filter((f) => f.pitch), notes = pitched.map((f) => 12 * Math.log2(f.pitch / 100));
  const half = (list) => (list.length ? list.filter((f) => f.pitch).length / list.length : 0), mid = spoken.length >> 1;
  const first = spoken[0]?.i ?? 0, last = (spoken.at(-1)?.i ?? 0) + size;
  return {
    seconds: +((last - first) / r).toFixed(2), // without the silence around it
    loud: +(10 * Math.log10(spoken.reduce((n, f) => n + 10 ** (f.level / 10), 0) / (spoken.length || 1))).toFixed(1),
    pitch: Math.round(100 * 2 ** (median(notes) / 12)),
    range: +(at(notes, 0.9) - at(notes, 0.1)).toFixed(1), // in semitones
    voiced: +half(spoken).toFixed(2), // the share of the speech with a sounding pitch
    voicedStart: +half(spoken.slice(0, mid)).toFixed(2), voicedEnd: +half(spoken.slice(mid)).toFixed(2),
  };
}
