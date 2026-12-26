// Builds the Ringback pages: reads pages.src.mjs, turns each §{ back into a template slot, and runs it.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const slot = String.fromCharCode(36) + "{";
const src = readFileSync(join(here, "pages.src.mjs"), "utf8").split("§{").join(slot)
  .replace('"__DATA__"', JSON.stringify(pathToFileURL(join(here, "data.mjs")).href))
  .replace('"__OUT__"', JSON.stringify(join(here, "..")));
const dir = mkdtempSync(join(tmpdir(), "ringback-"));
const file = join(dir, "pages.mjs");
writeFileSync(file, src);
try { await import(pathToFileURL(file).href); } finally { rmSync(dir, { recursive: true, force: true }); }
