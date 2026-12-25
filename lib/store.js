// Saves stories as private files. Anyone with a story's long random link can open it.
import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = () => process.env.DATA_DIR || fileURLToPath(new URL("../data", import.meta.url));
const ID = /^[A-Za-z0-9_-]{22}$/;
export const validId = (id) => ID.test(id ?? "");
export const newId = () => randomBytes(16).toString("base64url");
const file = (id) => path.join(root(), `${id}.json`);

export async function readStory(id) {
  if (!validId(id)) return null;
  try {
    return JSON.parse(await readFile(file(id), "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return null;
    throw e;
  }
}

export async function writeStory(story) {
  await mkdir(root(), { recursive: true });
  const temp = `${file(story.id)}.${randomBytes(4).toString("hex")}.tmp`;
  await writeFile(temp, JSON.stringify(story));
  await rename(temp, file(story.id));
}

export const deleteStory = (id) => rm(file(id), { force: true });

// One change at a time, so two replies sent together are both kept.
let queue = Promise.resolve();
export function updateStory(id, change) {
  const job = queue.then(async () => {
    const story = await readStory(id);
    if (!story) return null;
    const result = change(story);
    await writeStory(story);
    return result;
  });
  queue = job.catch(() => {});
  return job;
}
