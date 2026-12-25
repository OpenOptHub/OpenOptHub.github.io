import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = new URL('../dist/', import.meta.url);
const origin = 'https://openopthub.github.io';
const projectWebsite = `${origin}/MetaBench/`;
const routes = ['/', '/projects/', '/ecosystem/', '/research/', '/about/', '/contribute/', '/updates/'];
const pageFiles = new Map();
const outputFile = (name) => new URL(name, root);
const indexFile = (path) => `${path.slice(1)}index.html`;
const htmlFor = (path) => readFile(outputFile(indexFile(path)), 'utf8');

for (const path of routes) {
  const html = await htmlFor(path);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  assert.ok(title, `Missing page title at ${path}`);
  assert.ok(!pageFiles.has(title), `Duplicate page title at ${path}`);
  assert.ok(html.includes(`rel="canonical" href="${origin}${path}"`), `Incorrect canonical at ${path}`);
  assert.match(html, /<meta name="description" content="[^"]+"/, `Missing description at ${path}`);
  assert.ok(html.includes(`property="og:image" content="${origin}/brand/social.png"`), `Incorrect social image at ${path}`);
  assert.match(html, /<script type="application\/ld\+json">/, `Missing structured data at ${path}`);
  pageFiles.set(title, { path, html });
}

async function checkLinks(html, path) {
  const matches = html.matchAll(/\b(?:href|src)="(\/(?!\/)[^"]*|#[^"]+)"/g);
  for (const [, link] of matches) {
    const destination = new URL(link.replaceAll('&amp;', '&'), `${origin}${path}`);
    const file = destination.pathname.endsWith('/') ? indexFile(destination.pathname) : destination.pathname.slice(1);
    const info = await stat(outputFile(file)).catch(() => undefined);
    assert.ok(info?.isFile(), `${path} links to missing local file ${link}`);
    if (destination.hash && file.endsWith('.html')) {
      const target = destination.pathname === path ? html : await readFile(outputFile(file), 'utf8');
      assert.ok(target.includes(`id="${decodeURIComponent(destination.hash.slice(1))}"`), `${path} links to missing anchor ${link}`);
    }
  }
}

for (const { html, path } of pageFiles.values()) await checkLinks(html, path);
const notFound = await readFile(outputFile('404.html'), 'utf8');
assert.match(notFound, /<meta name="robots" content="noindex"/);
await checkLinks(notFound, '/404.html');

const home = await htmlFor('/');
assert.ok(home.includes(`href="${projectWebsite}"`), 'Missing exact MetaBench website link');
assert.ok(home.includes('Advancing') && home.includes('open science.'), 'The homepage is missing its static mission headline');
assert.ok(!(await readdir(root)).some((entry) => entry.toLowerCase() === 'metabench'), 'The output contains a competing MetaBench route');

const robots = await readFile(outputFile('robots.txt'), 'utf8');
const sitemapIndex = await readFile(outputFile('sitemap-index.xml'), 'utf8');
const sitemap = await readFile(outputFile('sitemap-0.xml'), 'utf8');
assert.ok(robots.includes(`${origin}/sitemap-index.xml`));
assert.ok(sitemapIndex.includes(`${origin}/sitemap-0.xml`));
for (const path of routes) assert.ok(sitemap.includes(`<loc>${origin}${path}</loc>`), `Sitemap missing ${path}`);

const social = await readFile(outputFile('brand/social.png'));
assert.equal(social.subarray(1, 4).toString(), 'PNG');
assert.equal(social.readUInt32BE(16), 1200);
assert.equal(social.readUInt32BE(20), 630);

console.log(`Verified ${routes.length} static routes, 404.html, links, metadata, assets, and sitemap in ${resolve('dist')}`);
