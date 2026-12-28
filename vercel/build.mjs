// Lays out the site the way Vercel wants it: node vercel/build.mjs, then npx vercel deploy --prebuilt --prod
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { SECURITY } from "../lib/security.js";

const root = new URL("../", import.meta.url), out = new URL(".vercel/output/", root), api = new URL("functions/api.func/", out);
rmSync(out, { recursive: true, force: true }); mkdirSync(api, { recursive: true });
cpSync(new URL("public/", root), new URL("static/", out), { recursive: true });
cpSync(new URL("docs/scenes.jpg", root), new URL("static/preview.jpg", out)); // The picture beside a shared link.
for (const folder of ["lib", "api", "vercel"]) cpSync(new URL(`${folder}/`, root), new URL(`${folder}/`, api), { recursive: true });
rmSync(new URL("vercel/build.mjs", api)); // Only needed here.
const json = (file, base, data) => writeFileSync(new URL(file, base), JSON.stringify(data, null, 1));
json("package.json", api, { type: "module" });
json(".vc-config.json", api, { runtime: "nodejs22.x", handler: "vercel/api.mjs", launcherType: "Nodejs", shouldAddHelpers: false, supportsResponseStreaming: true, maxDuration: 60, regions: ["bom1"] });
json("config.json", out, { version: 3, routes: [
  { src: "/.*", headers: SECURITY, continue: true },
  { src: "/api/.*", dest: "/api" },
  { src: "/s/[\\w-]+", dest: "/index.html" },
  { src: "/lab", dest: "/lab.html" },
  { handle: "filesystem" },
] });
console.log("ready in .vercel/output");
