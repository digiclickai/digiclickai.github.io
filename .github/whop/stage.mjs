// Builds the Whop copy of the site from the pages in this repo.
// GitHub is the only place pages are edited. Never edit the generated files.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const out = join(here, "public");
const WHOP = "https://digiclickai.whop.site/";
const GITHUB = "https://digiclickai.github.io/";
// Whop takes at most 50 MB a build, so its copy of the 3D cities loads their pictures from GitHub.
const PICS = "cities/img/";
// The bots write bots/record.json to GitHub, so the Whop page reads it from there.
const SKIP = new Set(["sitemap.xml", "robots.txt", "bots/record.json"]);

rmSync(out, { recursive: true, force: true });
const files = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" })
  .split("\0")
  .filter((f) => f && !f.split("/").some((part) => part.startsWith(".")) && !SKIP.has(f) && !f.startsWith(PICS));

const once = (text, from, to, file) => {
  if (text.split(from).length !== 2) throw new Error(`${file}: expected exactly one "${from}"`);
  return text.replace(from, () => to);
};

const pages = {};
for (const f of files) {
  mkdirSync(dirname(join(out, f)), { recursive: true });
  if (!f.endsWith(".html") && f !== "llms.txt") {
    cpSync(join(root, f), join(out, f));
    continue;
  }
  let s = readFileSync(join(root, f), "utf8");
  // Page addresses move to Whop. Image and data files keep their GitHub address.
  s = s.replace(/https:\/\/digiclickai\.github\.io(?:\/([^"'\s<)]*))?/g, (m, path = "") =>
    /\.(png|jpe?g|webp|svg|json)$/.test(path) ? m : WHOP + path);
  if (f.endsWith(".html")) {
    s = s.replace(/<link rel="canonical"[^>]*>\s*/g, "");
    s = once(s, "</title>", `</title>\n<link rel="canonical" href="${WHOP + f.replace(/index\.html$/, "")}">`, f);
    if (f === "bots/index.html") s = once(s, "fetch('record.json'", `fetch('${GITHUB}bots/record.json'`, f);
    if (f === "cities/index.html") s = once(s, "const PICS='img/'", `const PICS='${GITHUB}${PICS}'`, f);
    pages["/" + f] = s;
  }
  writeFileSync(join(out, f), s);
}
// Every page Google may list, with the dates from the repo's sitemap.xml where it has one.
const dates = new Map([...readFileSync(join(root, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)</g)]
  .map((m) => [m[1].replace(GITHUB, WHOP), m[2]]));
const listed = Object.keys(pages)
  .filter((p) => p !== "/thanks.html" && !/<meta name="robots"[^>]*noindex/i.test(pages[p]))
  .map((p) => WHOP + p.slice(1).replace(/index\.html$/, ""));
writeFileSync(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed.map((u) => `  <url><loc>${u}</loc>${dates.has(u) ? `<lastmod>${dates.get(u)}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`);
// Proves to Google Search Console that digiclickai@gmail.com owns the site. Keep this file.
const google = "googleb2a88071249d526e.html";
writeFileSync(join(out, google), `google-site-verification: ${google}`);
writeFileSync(join(out, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${WHOP}sitemap.xml\n`);
const sha = execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
writeFileSync(join(out, "version.json"), JSON.stringify({ commit: sha }) + "\n");
writeFileSync(join(here, "src/pages.gen.js"), `export default ${JSON.stringify(pages)};\n`);
console.log(`Staged ${files.length} files, ${Object.keys(pages).length} pages, commit ${sha.slice(0, 7)}`);
