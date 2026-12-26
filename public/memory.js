// Joins the answers. A very short answer ("1962", "my brother") only makes sense with its question, so that is kept too.
export function toMemory(talk) {
  const out = [];
  let question = "";
  const bare = (words) => words.replace(/[\s.,!?।]+$/u, "");
  // When both speak at once, a phrase can arrive in part first and then again in full. Only the full one is kept.
  const heard = talk.filter((line, i) => line.role !== "user" || !talk.slice(i + 1).filter((l) => l.role === "user").slice(0, 2).some((l) => l.text.startsWith(bare(line.text))));
  for (const { role, text } of heard) {
    if (role !== "user") { question = text; continue; }
    out.push(text.split(/\s+/).length < 5 && question.includes("?") ? `(${question.match(/[^.!?।]*\?/g).at(-1).trim()}) ${text}` : text);
    question = "";
  }
  return out.join(" ");
}
