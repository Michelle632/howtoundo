import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const DIR = fileURLToPath(new URL('../recipes', import.meta.url));

export function load() {
  const tools = {};
  const recipes = [];
  const errors = [];
  for (const dir of readdirSync(DIR).sort()) {
    if (!statSync(join(DIR, dir)).isDirectory()) continue;
    for (const file of readdirSync(join(DIR, dir)).sort()) {
      const path = join(DIR, dir, file);
      const shown = `recipes/${relative(DIR, path)}`;
      if (!file.endsWith('.yaml')) { errors.push(`${shown}: recipe files must end in .yaml`); continue; }
      try {
        const doc = parse(readFileSync(path, 'utf8'));
        if (!doc || typeof doc !== 'object') throw new Error('file is empty');
        if (file === '_tool.yaml') tools[doc.tool ?? dir] = doc;
        else recipes.push({ id: `${dir}/${file.slice(0, -5)}`, ...doc });
      } catch (e) {
        errors.push(`${shown}: ${e.message}`);
      }
    }
  }
  return { tools, recipes, errors };
}
