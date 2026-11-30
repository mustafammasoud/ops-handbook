// Writes dist/stats.json after the Astro build, so other sites can read
// live counts without downloading the whole search index.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const indexFile = 'dist/search-index.json';
if (!existsSync(indexFile)) {
  console.warn('[stats] dist/search-index.json not found, skipped');
  process.exit(0);
}

const list = JSON.parse(readFileSync(indexFile, 'utf8'));
const count = (type) => list.filter((item) => item && item.type === type).length;

const stats = {
  articles: count('docs'),
  cheatSheets: count('cheat'),
  questions: count('interview'),
  total: list.length,
  updated: new Date().toISOString(),
};

writeFileSync('dist/stats.json', JSON.stringify(stats, null, 2) + '\n');
console.log('[stats] dist/stats.json', stats);
