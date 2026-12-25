// Uploads the tested build to Whop, makes it live, checks the live site,
// and puts the previous version back if the live site is wrong.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const APP = "app_szcQXQvNQTLjcR";
const SITE = "https://digiclickai.whop.site";
const { commit } = JSON.parse(readFileSync(join(here, "public/version.json"), "utf8"));

const whop = (...args) => {
  const out = execFileSync(join(here, "node_modules/.bin/whop"), [...args, "--format", "json"], {
    cwd: here, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], maxBuffer: 64 * 1024 * 1024,
  });
  return JSON.parse(out);
};
const builds = () => {
  const r = whop("apps", "builds", "list", "--app_id", APP, "--first", "50");
  return Array.isArray(r) ? r : (r.data ?? []);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function liveProblem() {
  try {
    const get = (p) => fetch(`${SITE}${p}${p.includes("?") ? "&" : "?"}check=${Date.now()}`, { cache: "no-store", signal: AbortSignal.timeout(20000) });
    const version = await get("/version.json");
    if (!version.ok) return `version file returned ${version.status}`;
    if ((await version.json()).commit !== commit) return "the live site still shows another version";
    const { default: pages } = await import("./src/pages.gen.js");
    for (const path of Object.keys(pages)) {
      const address = path.replace(/index\.html$/, "");
      const r = await get(address);
      if (!r.ok) return `${address} returned ${r.status}`;
      if (!(await r.text()).includes(`rel="canonical" href="${SITE}${address}"`)) return `${address} is not the new page`;
    }
    return null;
  } catch (e) {
    return e.message;
  }
}

const previous = builds().find((b) => b.is_production)?.id;
console.log(`Live now: ${previous ?? "unknown"}`);
const build = whop("apps", "deploy", "--app", APP, "--dir", here, "--preview", "--skip_build");
if (!build.id) throw new Error("Whop did not return a build ID");
console.log(`Uploaded ${build.id}`);
whop("apps", "builds", "promote", build.id);

let problem = "not checked";
for (let i = 0; i < 20 && problem; i++) {
  await wait(15000);
  problem = await liveProblem();
  if (problem) console.log(`Waiting: ${problem}`);
}
if (!problem) {
  console.log(`Live: ${SITE} is running ${commit.slice(0, 7)} (${build.id})`);
} else {
  console.error(`The live check failed: ${problem}`);
  if (previous && previous !== build.id) {
    whop("apps", "builds", "promote", previous);
    console.error(`Put the previous version back (${previous}).`);
  }
  process.exit(1);
}
