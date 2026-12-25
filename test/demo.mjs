// Runs Kissa against the stand-in API: node test/demo.mjs
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { startFake } from "./fake-sarvam.mjs";
import { toWav } from "../public/audio.js";

const fake = await startFake();
const hum = Float32Array.from({ length: 24000 }, (_, i) => Math.sin(i / 12) * 0.15 * Math.sin((i / 24000) * Math.PI));
fake.state.audio = Buffer.from(await toWav(hum).arrayBuffer()).toString("base64");
Object.assign(process.env, { KISSA_SKIP_DOTENV: "1", SARVAM_API_KEY: "demo", SARVAM_BASE_URL: fake.url, DATA_DIR: mkdtempSync(path.join(tmpdir(), "kissa-demo-")), PORT: process.env.PORT || "3111" });
await import("../server.mjs");
