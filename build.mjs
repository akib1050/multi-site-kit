// Builds every folder in sites/ into dist/<site>/ using the shared theme.
// Usage: node build.mjs            build all sites
//        node build.mjs <slug>     build one site
import { readFile, writeFile, mkdir, readdir, rm, cp } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { markdown, parsePage } from './lib/markdown.mjs';
import { renderPage, renderIndex, themeCss } from './theme/layout.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const sitesDir = path.join(root, 'sites');
const distDir = path.join(root, 'dist');

const REQUIRED = [
  'name', 'domain', 'tagline', 'description', 'theme.primary', 'theme.accent',
  'theme.bg', 'theme.surface', 'theme.text', 'cta.label', 'cta.href',
  'hero.heading', 'hero.secondary.href', 'highlights', 'services', 'servicesHeading',
  'testimonial.quote', 'closing.heading', 'contact.address', 'contact.phone',
  'contact.email', 'hours',
];

function validate(site, slug) {
  const missing = REQUIRED.filter(
    (key) => key.split('.').reduce((value, part) => value?.[part], site) == null
  );
  if (missing.length) {
    throw new Error(`sites/${slug}/site.json is missing: ${missing.join(', ')}`);
  }
}

async function buildSite(slug) {
  const siteDir = path.join(sitesDir, slug);
  const outDir = path.join(distDir, slug);
  const site = JSON.parse(await readFile(path.join(siteDir, 'site.json'), 'utf8'));
  validate(site, slug);
  site.slug = slug;

  const pagesDir = path.join(siteDir, 'pages');
  const files = (await readdir(pagesDir)).filter((f) => f.endsWith('.md'));
  const pages = [];
  for (const file of files) {
    const { meta, body } = parsePage(await readFile(path.join(pagesDir, file), 'utf8'));
    const name = path.basename(file, '.md');
    if (!meta.title) throw new Error(`sites/${slug}/pages/${file} needs a title`);
    pages.push({
      file: `${name}.html`,
      title: meta.title,
      description: meta.description ?? '',
      nav: meta.nav ?? '',
      order: Number(meta.order ?? 99),
      layout: meta.layout ?? 'page',
      html: markdown(body),
    });
  }
  pages.sort((a, b) => a.order - b.order);
  if (!pages.some((p) => p.file === 'index.html')) {
    throw new Error(`sites/${slug}/pages needs an index.md`);
  }

  await rm(outDir, { recursive: true, force: true });
  await mkdir(path.join(outDir, 'assets'), { recursive: true });

  const known = new Set(pages.map((p) => p.file));
  for (const page of pages) {
    const html = renderPage(site, page, pages);
    for (const [, href] of html.matchAll(/href="([^"#:]+\.html)"/g)) {
      if (!known.has(href)) {
        throw new Error(`${slug}/${page.file} links to "${href}", which does not exist`);
      }
    }
    await writeFile(path.join(outDir, page.file), html);
  }

  const baseCss = await readFile(path.join(root, 'theme', 'base.css'), 'utf8');
  await writeFile(path.join(outDir, 'assets', 'site.css'), themeCss(site.theme) + baseCss);

  // Optional per-site files (images, downloads) are copied as-is.
  const publicDir = path.join(siteDir, 'public');
  if (existsSync(publicDir)) await cp(publicDir, outDir, { recursive: true });

  const base = `https://${site.domain}/`;
  const urls = pages
    .map((p) => `  <url><loc>${base}${p.file === 'index.html' ? '' : p.file}</loc></url>`)
    .join('\n');
  await writeFile(
    path.join(outDir, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
  );
  await writeFile(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${base}sitemap.xml\n`);

  console.log(`  ${slug.padEnd(24)} ${pages.length} pages  ->  ${site.domain}`);
  return site;
}

const only = process.argv[2];
const slugs = (await readdir(sitesDir, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
  .map((entry) => entry.name)
  .filter((slug) => !only || slug === only);

if (!slugs.length) {
  console.error(only ? `No site named "${only}" in sites/` : 'No sites found in sites/');
  process.exit(1);
}

try {
  console.log('Building sites:');
  const built = [];
  for (const slug of slugs) built.push(await buildSite(slug));
  if (!only) await writeFile(path.join(distDir, 'index.html'), renderIndex(built));
  console.log(`Done. Output in dist/`);
} catch (error) {
  console.error(`Build failed: ${error.message}`);
  process.exit(1);
}
