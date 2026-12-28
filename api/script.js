import { COST, spend } from "../lib/budget.js";
import { need, route } from "../lib/http.js";
import { isLanguage } from "../lib/languages.js";
import { checkAgainstMemory, createScript, keepTrue, openQuestions } from "../lib/script.js";

export const POST = route("script", 8, async (request) => {
  const { memory, language, teller } = await request.json();
  need(typeof memory === "string" && memory.trim().length >= 30, "Please tell a little more. One or two sentences is enough.");
  need(memory.length <= 6000, "That memory is too long. Try one moment from it.");
  need(isLanguage(language), "Please choose a language to hear it in.");
  await spend(request, COST.script);
  const script = await createScript({ memory: memory.trim(), language, teller: String(teller ?? "").slice(0, 60) });
  const asking = openQuestions(memory, script).catch(() => []); // For the call home. Without them, the page has its own.
  // A failed check must not lose the script. The page says when lines were not checked.
  try {
    const checks = await checkAgainstMemory(memory, script.lines, script.characters);
    script.lines = keepTrue(script.lines.map((line, i) => ({ ...line, ...checks[i], check: checks[i].check || line.check === true })));
    script.checked = checks.every((c) => c.faithful !== null);
  } catch {
    script.checked = false;
  }
  script.questions = await asking;
  return script;
});
