// The home page plays a whisper before and after our fix. The players show only when both clips are there.
const box = document.getElementById("versus");
const there = await Promise.all([...box.querySelectorAll("audio")].map(a => fetch(a.dataset.src, { method: "HEAD" }).then(r => r.ok && a.dataset.src, () => false)));
if (there.every(Boolean)) {
  box.querySelectorAll("audio").forEach((a, i) => {
    a.src = there[i];
    a.addEventListener("play", () => box.querySelectorAll("audio").forEach(b => { if (b !== a) b.pause(); }));
  });
  box.hidden = false;
}
