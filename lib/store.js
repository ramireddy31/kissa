// Keeps stories, replies and daily counts as JSON, each under a key such as "stories/<id>".
// They go to files on this computer (files.js), or to Netlify Blobs on the live site. Neither place
// protects two changes made at the same moment, so nothing is ever changed: only added or removed.
import { randomBytes } from "node:crypto";

export const validId = (id) => /^[A-Za-z0-9_-]{22}$/.test(id ?? "");
export const newId = () => randomBytes(16).toString("base64url");

export const blobs = (store) => ({
  read: (key) => store.get(key, { type: "json", consistency: "strong" }),
  write: (key, value) => store.setJSON(key, value),
  remove: (key) => store.delete(key),
  keys: async (folder) => (await store.list({ prefix: `${folder}/` })).blobs.map((b) => b.key),
});

let place;
export const usePlace = (chosen) => { place = chosen; };

export const read = (key) => place.read(key);
export const write = (key, value) => place.write(key, value);
export const remove = (key) => place.remove(key);
export const keys = (folder) => place.keys(folder);
