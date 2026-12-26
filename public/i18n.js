// Shows Kissa's own words (buttons, instructions, messages) in the visitor's language.
// The English text is the key. A text without a translation simply stays in English.
let words = {};
const values = new WeakMap(); // What to fill in for {names} in a text.
const loose = []; // Texts beside another element, and labels for screen readers.

export const t = (english, fill = {}) => (words[english] ?? english).replace(/\{(\w+)\}/g, (all, name) => fill[name] ?? all);
// Puts a text in an element and remembers it, so it can change when the language does.
export function put(element, english = "", fill) {
  element.dataset.en = english; values.set(element, fill);
  element.textContent = t(english, fill);
}
// Remembers the words that are already on the page.
export function learnPage(root = document.body) {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (const node of [...(function* () { while (walk.nextNode()) yield walk.currentNode; })()]) {
    const english = node.data.trim(), parent = node.parentElement;
    if (!/[a-z]{2}/i.test(english) || parent.closest("script, select, [data-same]")) continue;
    if (parent.childNodes.length === 1) parent.dataset.en = english;
    else loose.push((say) => { node.data = node.data.replace(/\S[\s\S]*\S/, () => say(english)); });
  }
  for (const name of ["placeholder", "aria-label"]) for (const el of root.querySelectorAll(`[${name}]`)) {
    const english = el.getAttribute(name);
    if (el.dataset.same === undefined) loose.push((say) => el.setAttribute(name, say(english)));
  }
}
export async function useLanguage(code) {
  words = code === "en-IN" ? {} : await fetch(`/i18n/${code}.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  document.documentElement.lang = code.slice(0, 2) === "od" ? "or" : code.slice(0, 2);
  for (const el of document.querySelectorAll("[data-en]")) el.textContent = t(el.dataset.en, values.get(el));
  for (const change of loose) change(t);
}
