// How close the spoken words are to the written line, from 0 to 1. Spaces and punctuation do not count.
const letters = (s) => [...String(s).normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "")].slice(0, 500);

export function closeness(spoken, written) {
  const a = letters(spoken), b = letters(written);
  if (!a.length || !b.length) return 0;
  let row = b.map((_, i) => i + 1);
  a.forEach((x, i) => {
    let corner = i, left = i + 1;
    row = row.map((up, j) => { left = Math.min(up + 1, left + 1, corner + (x === b[j] ? 0 : 1)); corner = up; return left; });
  });
  return 1 - row.at(-1) / Math.max(a.length, b.length);
}
