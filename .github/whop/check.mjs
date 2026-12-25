// Tests the built Whop site. Any problem stops the publish.
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const client = join(here, "dist/client");
const ORIGIN = "https://digiclickai.whop.site";
const { default: pages } = await import("./src/pages.gen.js");
const { default: worker } = await import("./dist/server/index.js");
const problems = [];
const external = new Map();

const isFile = (p) => existsSync(p) && statSync(p).isFile();
const resolves = (path) => {
  const p = normalize(join(client, decodeURIComponent(path)));
  if (!p.startsWith(client)) return false;
  return isFile(p) || isFile(join(p, "index.html"));
};

for (const [path, html] of Object.entries(pages)) {
  const address = ORIGIN + path.replace(/index\.html$/, "");
  if (!html.includes(`<link rel="canonical" href="${address}">`)) problems.push(`${path}: Google address is not ${address}`);
  if (!/<title>[^<]+<\/title>/.test(html)) problems.push(`${path}: no title`);
  const markup = html.replace(/<script\b(?![^>]*\bsrc=)[\s\S]*?<\/script>/g, "");
  const refs = [...markup.matchAll(/\s(?:href|src|poster|action)="([^"]*)"/g)].map((m) => m[1]);
  for (const m of markup.matchAll(/\ssrcset="([^"]*)"/g)) refs.push(...m[1].split(",").map((r) => r.trim().split(/\s+/)[0]));
  for (const ref of refs) {
    if (ref === "") { problems.push(`${path}: empty link`); continue; }
    if (/^(mailto:|tel:|data:|#|javascript:)/.test(ref)) continue;
    const url = new URL(ref, address);
    if (url.origin === ORIGIN) {
      if (!resolves(url.pathname)) problems.push(`${path}: missing ${url.pathname}`);
    } else if (/(^|\.)(whop\.com|stripe\.com|gumroad\.com|discord\.gg)$/.test(url.hostname)) {
      external.set(url.href, path); // links people pay or join through
    }
  }
  const direct = await worker.fetch(new Request(ORIGIN + path));
  const folder = await worker.fetch(new Request(address));
  if (direct.status !== 200 || folder.status !== 200) problems.push(`${path}: page does not open`);
}
if ((await worker.fetch(new Request(`${ORIGIN}/no-such-page`))).status !== 404) problems.push("missing pages do not return 404");
const sitemap = isFile(join(client, "sitemap.xml")) ? readFileSync(join(client, "sitemap.xml"), "utf8") : "";
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!listed.includes(`${ORIGIN}/`)) problems.push("sitemap.xml: the homepage is missing");
for (const u of listed) if (!u.startsWith(`${ORIGIN}/`) || !resolves(new URL(u).pathname)) problems.push(`sitemap.xml: bad address ${u}`);
if (!readFileSync(join(client, "robots.txt"), "utf8").includes(`${ORIGIN}/sitemap.xml`)) problems.push("robots.txt: no sitemap line");
const bots = pages["/bots/index.html"] ?? "";
for (const words of ["1-800-GAMBLER", "21 or older", "digiclickai.github.io/bots/record.json"]) {
  if (!bots.includes(words)) problems.push(`/bots/: "${words}" is missing`);
}

for (const [href, path] of external) {
  try {
    const r = await fetch(href, { redirect: "follow", signal: AbortSignal.timeout(20000), headers: { "user-agent": "Mozilla/5.0 (DigiClick link check)" } });
    if (r.status === 404 || r.status === 410) problems.push(`${path}: dead link ${href}`);
    else console.log(`${r.status} ${href}`);
  } catch (e) {
    console.log(`Could not check ${href}: ${e.message}`);
  }
}

if (problems.length) {
  console.error(`Not publishing. ${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(`All ${Object.keys(pages).length} pages passed.`);
