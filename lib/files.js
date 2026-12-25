// Keeps saved stories in the "data" folder of this computer. The live site never loads this file,
// so stories saved here are not packed into it.
import { randomBytes } from "node:crypto";
import { mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = () => process.env.DATA_DIR || fileURLToPath(new URL("../data", import.meta.url));
const file = (key) => path.join(root(), `${key}.json`);

export const files = {
  async read(key) {
    try {
      return JSON.parse(await readFile(file(key), "utf8"));
    } catch (e) {
      if (e.code === "ENOENT") return null;
      throw e;
    }
  },
  async write(key, value) {
    const temp = `${file(key)}.${randomBytes(4).toString("hex")}.tmp`;
    await mkdir(path.dirname(temp), { recursive: true });
    await writeFile(temp, JSON.stringify(value));
    await rename(temp, file(key));
  },
  remove: (key) => rm(file(key), { force: true }),
  async keys(folder) {
    const names = await readdir(path.join(root(), folder)).catch(() => []);
    return names.filter((n) => n.endsWith(".json")).map((n) => `${folder}/${n.slice(0, -5)}`);
  },
};
