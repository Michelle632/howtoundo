// Bundles recipes/ into dist/recipes.json (for the CLI) and dist/site/ (for the website).
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import { load } from './load.js';
import { pages } from './pages.js';

const { tools, recipes, errors } = load();
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
const json = JSON.stringify({
  tools,
  recipes: recipes.map(({ proof, examples, not_examples, ...r }) => ({ ...r, example: examples?.[0], proven: proof ? (proof.steps ?? r.steps.map((_, i) => i + 1)) : [] })),
});
const root = fileURLToPath(new URL('..', import.meta.url));
rmSync(`${root}dist`, { recursive: true, force: true });
mkdirSync(`${root}dist/site`, { recursive: true });
writeFileSync(`${root}dist/recipes.json`, json);
cpSync(`${root}site`, `${root}dist/site`, { recursive: true });
writeFileSync(`${root}dist/site/recipes.json`, json);
for (const f of ['engine.js', 'links.js']) cpSync(`${root}src/${f}`, `${root}dist/site/${f}`);
for (const [path, contents] of pages({ tools, recipes }, readFileSync(`${root}site/index.html`, 'utf8'))) {
  mkdirSync(dirname(`${root}dist/site/${path}`), { recursive: true });
  writeFileSync(`${root}dist/site/${path}`, contents);
}
console.log(`Built ${recipes.length} recipes.`);
