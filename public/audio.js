// Recording, and splitting long recordings into clips Saaras accepts.
const RATE = 16000;
const MAX_CLIP = 28; // seconds. The limit is 30.

export async function startRecording({ limit, onTick, onDone, raw = false }) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !raw, noiseSuppression: !raw } });
  const recorder = new MediaRecorder(stream);
  const parts = [];
  const began = Date.now();
  recorder.ondataavailable = (e) => parts.push(e.data);
  const timer = setInterval(() => {
    const s = Math.floor((Date.now() - began) / 1000);
    onTick(s);
    if (s >= limit) stop();
  }, 250);
  const stop = () => recorder.state !== "inactive" && recorder.stop();
  recorder.onstop = () => {
    clearInterval(timer);
    stream.getTracks().forEach((t) => t.stop());
    onDone(new Blob(parts, { type: recorder.mimeType }));
  };
  recorder.start();
  return stop;
}

export async function toSamples(blob) {
  const probe = new OfflineAudioContext(1, 1, RATE);
  const decoded = await probe.decodeAudioData(await blob.arrayBuffer());
  const ctx = new OfflineAudioContext(1, Math.ceil(decoded.duration * RATE), RATE);
  const source = ctx.createBufferSource();
  source.buffer = decoded;
  source.connect(ctx.destination);
  source.start();
  return (await ctx.startRendering()).getChannelData(0);
}

// Cuts at the quietest moment near the end of each clip, so words are not split.
export function split(samples, rate = RATE, max = MAX_CLIP) {
  const clips = [];
  const size = max * rate, frame = Math.floor(rate / 20);
  let start = 0;
  while (samples.length - start > size) {
    let cut = start + size, quiet = Infinity;
    for (let at = start + size - 8 * rate; at + frame <= start + size; at += frame) {
      let energy = 0;
      for (let i = at; i < at + frame; i++) energy += samples[i] * samples[i];
      if (energy <= quiet) { quiet = energy; cut = at + (frame >> 1); }
    }
    clips.push(samples.subarray(start, cut));
    start = cut;
  }
  if (samples.length - start > rate / 4 || !clips.length) clips.push(samples.subarray(start));
  return clips;
}

export function toWav(samples, rate = RATE) {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const word = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  word(0, "RIFF"); view.setUint32(4, 36 + samples.length * 2, true); word(8, "WAVEfmt ");
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  word(36, "data"); view.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 32767, true));
  return new Blob([view], { type: "audio/wav" });
}
