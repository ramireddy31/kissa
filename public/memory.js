// Joins the answers. A very short answer ("1962", "my brother") only makes sense with its question, so that is kept too.
export function toMemory(talk) {
  const out = [];
  let question = "";
  for (const { role, text } of talk) {
    if (role !== "user") { question = text; continue; }
    out.push(text.split(/\s+/).length < 5 && question.includes("?") ? `(${question.match(/[^.!?।]*\?/g).at(-1).trim()}) ${text}` : text);
    question = "";
  }
  return out.join(" ");
}
