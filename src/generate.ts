import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { renderIndex } from "./render.js";
import type { SiteData } from "./types.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dataPath = resolve(root, "data/navigation.json");
const indexPath = resolve(root, "index.html");

const raw = await readFile(dataPath, "utf8");
const data = JSON.parse(raw) as SiteData;

await writeFile(indexPath, renderIndex(data), "utf8");
console.log(`Generated ${indexPath}`);
