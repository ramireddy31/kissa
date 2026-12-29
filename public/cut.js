// Cuts a long line into pieces that a whisper can last. The same rules as lib/perform.js, which acts the stories, and a test keeps the two alike.
export const clean = (text) => String(text ?? "").replace(/<[^>]*>|\[[^\]]*\]/g, "").replace(/[<>[\]*_#`]/g, "").replace(/।{2,}/g, "।").replace(/\s+/g, " ").trim();

const join = (parts, piece, near) => { if (parts.length && near(parts.at(-1))) parts[parts.length - 1] += ` ${piece}`; else parts.push(piece); return parts; };
export function cut(text, least = 18, most = 60) {
  const sentences = clean(text).split(/(?<=[.।!?…])\s+/).reduce((all, s) => join(all, s, (last) => s.length < least || last.length < least), []);
  return sentences.flatMap((s) => (s.length <= most ? [s] : s.split(/(?<=[,;،])\s+/).reduce((all, p) => join(all, p, (last) => last.length + p.length < most || p.length < 12), []))).filter(Boolean);
}
