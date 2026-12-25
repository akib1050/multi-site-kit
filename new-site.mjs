// Scaffolds a new site from sites/_template.
// Usage: npm run new -- <slug> "Business Name" <domain>
import { cp, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const [slug, name, domain] = process.argv.slice(2);

if (!slug || !name || !/^[a-z0-9-]+$/.test(slug)) {
  console.error('Usage: npm run new -- <slug> "Business Name" <domain>\nThe slug may contain lowercase letters, numbers and hyphens.');
  process.exit(1);
}

const target = path.join(root, 'sites', slug);
if (existsSync(target)) {
  console.error(`sites/${slug} already exists.`);
  process.exit(1);
}

await cp(path.join(root, 'sites', '_template'), target, { recursive: true });

const configPath = path.join(target, 'site.json');
const config = JSON.parse(await readFile(configPath, 'utf8'));
config.name = name;
config.domain = domain ?? `${slug}.example`;
await writeFile(configPath, JSON.stringify(config, null, 2) + '\n');

console.log(`Created sites/${slug}. Edit site.json and pages/*.md, then run: npm run dev`);
