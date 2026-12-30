// Bundles recipes/ into dist/recipes.json (for the CLI) and dist/site/ (for the website).
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { load } from './load.js';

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
console.log(`Built ${recipes.length} recipes.`);
