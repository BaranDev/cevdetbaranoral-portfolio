// Runs after `vite build` and the SSR build of src/entry-server.tsx (see the
// "build" script). Bakes the home page HTML into dist/index.html so crawlers
// that do not run JavaScript see the content, and writes the files that are
// derived from the data: a real 404 page, sitemap.xml and llms.txt.
import { readFileSync, writeFileSync, rmSync } from "node:fs";

const at = (f) => new URL(`./${f}`, import.meta.url);
const { render } = await import(at("dist-ssr/entry-server.js").href);
const data = JSON.parse(readFileSync(at("src/data/portfolioData.json"), "utf8"));
const SITE = "https://cevdetbaran.com";

const tpl = readFileSync(at("dist/index.html"), "utf8");
const ROOT = '<div id="root"></div>';
if (!tpl.includes(ROOT)) throw new Error("dist/index.html has no empty #root to fill");

// Cloudflare Pages serves 404.html with a 404 status for unknown paths
// (without it every path answers 200 with the home page); the client router
// then replaces the URL with /404, which shows NotFound.
writeFileSync(
  at("dist/404.html"),
  tpl.replace('content="index, follow"', 'content="noindex"').replace(ROOT, `<div id="root">${render("/404")}</div>`),
);
writeFileSync(at("dist/index.html"), tpl.replace(ROOT, `<div id="root">${render("/")}</div>`));

const today = new Date().toISOString().slice(0, 10);
const cvAlternates = `
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}/assets/cv.pdf"/>
    <xhtml:link rel="alternate" hreflang="tr" href="${SITE}/assets/cv_tr.pdf"/>`;
writeFileSync(at("dist/sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>${SITE}/</loc>
    <lastmod>${today}</lastmod>
  </url>
  <url>
    <loc>${SITE}/assets/cv.pdf</loc>${cvAlternates}
  </url>
  <url>
    <loc>${SITE}/assets/cv_tr.pdf</loc>${cvAlternates}
  </url>
</urlset>
`);

const p = data.personal;
const list = (items) => items.map((s) => `- ${s}`).join("\n");
writeFileSync(at("dist/llms.txt"), `# ${p.name}

> ${p.title} in ${p.location}. ${p.tagline}

${p.bio}

- Site: ${SITE}/
- GitHub: ${p.socialLinks.github}
- LinkedIn: ${p.socialLinks.linkedin}
- Email: ${p.email}
- CV (PDF): ${SITE}/assets/cv.pdf

## Experience

${list(data.experience.map((e) => `${e.title}, ${e.company} (${e.duration}, ${e.location}): ${e.description}`))}

## Projects

${list(data.projects.map((x) => `${x.title}${x.award ? ` (${x.award})` : ""}: ${x.description}${x.repo ? ` Code: ${x.repo}` : ""}`))}

## Education

${list(data.education.map((e) => `${e.degree}, ${e.school} (${e.duration})`))}

## Awards and certifications

${list([...data.awards, ...data.certifications])}

## Skills

${list(Object.entries(data.skills).map(([group, v]) => `${group}: ${v.skills.join(", ")}`))}

## Languages

${list(data.languages.map((l) => `${l.name}: ${l.level}`))}
`);

rmSync(at("dist-ssr"), { recursive: true, force: true });
console.log("prerendered dist/index.html, wrote 404.html, sitemap.xml, llms.txt");
