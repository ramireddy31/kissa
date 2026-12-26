// Turns a studio-size WAV into a small one (mono, 16,000 samples a second), so a dubbed reply is quick to open.
export function smallWav(file, rate = 16000) {
  const view = new DataView(file.buffer, file.byteOffset, file.byteLength);
  const word = (at) => file.subarray(at, at + 4).toString("latin1");
  if (word(0) !== "RIFF" || word(8) !== "WAVE") throw new Error("This is not a WAV file.");
  let format, start = 0, size = 0;
  for (let at = 12; at + 8 <= file.length && !size;) {
    const length = view.getUint32(at + 4, true);
    if (word(at) === "fmt ") format = { channels: view.getUint16(at + 10, true), rate: view.getUint32(at + 12, true), bits: view.getUint16(at + 22, true) };
    if (word(at) === "data") { start = at + 8; size = Math.min(length, file.length - start); }
    at += 8 + length + (length % 2);
  }
  if (!format || !size || ![16, 24, 32].includes(format.bits)) throw new Error("This WAV file cannot be read.");
  const { channels, bits } = format, step = bits / 8, frames = Math.floor(size / (step * channels));
  // The top 16 bits of a sample are enough for speech.
  const sample = (frame) => { let sum = 0; for (let c = 0; c < channels; c++) sum += view.getInt16(start + (frame * channels + c) * step + step - 2, true); return sum / channels; };
  const total = Math.floor((frames * rate) / format.rate), out = Buffer.alloc(44 + total * 2);
  out.write("RIFF", 0); out.writeUInt32LE(36 + total * 2, 4); out.write("WAVEfmt ", 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22);
  out.writeUInt32LE(rate, 24); out.writeUInt32LE(rate * 2, 28); out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34); out.write("data", 36); out.writeUInt32LE(total * 2, 40);
  for (let i = 0; i < total; i++) {
    const from = Math.floor((i * format.rate) / rate), to = Math.max(from + 1, Math.floor(((i + 1) * format.rate) / rate));
    let sum = 0;
    for (let f = from; f < to; f++) sum += sample(Math.min(f, frames - 1));
    out.writeInt16LE(Math.round(sum / (to - from)), 44 + i * 2);
  }
  return out;
}
