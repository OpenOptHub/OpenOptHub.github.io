import { execFile } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const cli = fileURLToPath(new URL('../node_modules/lighthouse/cli/index.js', import.meta.url));
const url = new URL(process.argv[2] ?? 'http://127.0.0.1:4321/');
const directory = resolve('artifacts/lighthouse');
await mkdir(directory, { recursive: true });

for (const profile of ['mobile', 'desktop']) {
  const destination = resolve(directory, profile);
  const preset = profile === 'desktop' ? ['--preset=desktop'] : [];
  console.log(`Auditing ${url.href} in Lighthouse (${profile})`);
  await run(process.execPath, [cli, url.href, ...preset, '--quiet', '--chrome-flags=--headless --disable-dev-shm-usage',
    '--only-categories=performance,accessibility,best-practices,seo', '--output=json', '--output=html', `--output-path=${destination}`],
  { timeout: 90_000 });

  const { categories, audits } = JSON.parse(await readFile(`${destination}.report.json`, 'utf8'));
  for (const category of Object.values(categories)) console.log(`${category.title} ${Math.round(category.score * 100)}`);
  for (const metric of ['largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift']) {
    console.log(`${audits[metric].title} ${audits[metric].displayValue}`);
  }
}
