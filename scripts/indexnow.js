// Tells the search engines that support IndexNow, such as Bing, which pages changed.
// Usage: node scripts/indexnow.js <commit before the push>
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { SITE } from './pages.js';

const KEY = '50b3c99aadae2dbeaf7f74e984d52040'; // not a secret: site/<key>.txt shows that we own the site
const before = process.argv[2];
const { recipes } = JSON.parse(readFileSync(new URL('../dist/recipes.json', import.meta.url)));

function changed() {
  try {
    const files = execFileSync('git', ['diff', '--name-only', before, 'HEAD'], { encoding: 'utf8' }).split('\n');
    if (files.includes('scripts/indexnow.js')) return recipes; // first run: every page is new to them
    return recipes.filter((r) => files.includes(`recipes/${r.id}.yaml`));
  } catch {
    return []; // a forced push or a first push has nothing to compare with
  }
}

const urlList = changed().map((r) => `${SITE}${r.id}/`);
if (urlList.length) {
  const body = JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}${KEY}.txt`, urlList: [SITE, ...urlList] });
  const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body });
  console.log(`Told IndexNow about ${urlList.length} pages: ${res.status}`);
  if (!res.ok) process.exitCode = 1;
} else console.log('No page changed.');
