#!/usr/bin/env node
// Configure generated public URLs for GitHub Pages, Sites, or another static host.
// This script has no dependencies and does not change the game's daily data.
import { readFile, writeFile, access } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isIP } from 'node:net';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const usage = 'Usage: node scripts/configure-url.mjs <public-base-url> [--directory <site-folder>]';
const escapeMarkup = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

export function validateBaseUrl(value) {
  let url;
  try { url = new URL(value); }
  catch { throw new Error('Provide the full published URL, beginning with https:// or http://.'); }
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error('Use an HTTP(S) site URL without credentials, query parameters, or a fragment.');
  }
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (isIP(host) || !host.includes('.') || /\.(localhost|local|internal|invalid|test|example)$/.test(host)) {
    throw new Error('Use the public hostname of the published site, not a local address or IP address.');
  }
  if (/\.(html?|xml|txt)$/i.test(url.pathname)) {
    throw new Error('Use the site base URL ending in a directory, not an individual file.');
  }
  if (!url.pathname.endsWith('/')) url.pathname += '/';
  return url;
}

function attribute(tag, name) {
  const pattern = new RegExp('\\b' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s"\'=<>]+))', 'i');
  const match = tag.match(pattern);
  return match ? (match[1] ?? match[2] ?? match[3]) : null;
}

function upsertHeadTag(head, tagName, key, value, markup) {
  let found = false;
  const tags = new RegExp('<' + tagName + '\\b[^>]*>', 'gi');
  const updated = head.replace(tags, (tag) => {
    const existing = attribute(tag, key);
    const matches = key === 'rel'
      ? existing?.toLowerCase().split(/\s+/).includes(value)
      : existing?.toLowerCase() === value;
    if (!matches) return tag;
    if (found) return '';
    found = true;
    return markup;
  });
  return found ? updated : updated.replace(/\s*$/, '\n  ' + markup + '\n');
}

export function configureHtml(html, pageUrl, imageUrl) {
  if (!/<head\b[^>]*>[\s\S]*?<\/head>/i.test(html)) throw new Error('An HTML page is missing its head element.');
  return html.replace(/(<head\b[^>]*>)([\s\S]*?)(<\/head>)/i, (_, start, head, end) => {
    head = upsertHeadTag(head, 'link', 'rel', 'canonical', '<link rel="canonical" href="' + escapeMarkup(pageUrl) + '">');
    head = upsertHeadTag(head, 'meta', 'property', 'og:url', '<meta property="og:url" content="' + escapeMarkup(pageUrl) + '">');
    head = upsertHeadTag(head, 'meta', 'property', 'og:image', '<meta property="og:image" content="' + escapeMarkup(imageUrl) + '">');
    head = upsertHeadTag(head, 'meta', 'name', 'twitter:image', '<meta name="twitter:image" content="' + escapeMarkup(imageUrl) + '">');
    return start + head + end;
  });
}

async function exists(path) {
  try { await access(path); return true; }
  catch (error) { if (error.code === 'ENOENT') return false; throw error; }
}

export async function configureSite(baseUrl, siteDirectory = resolve(projectRoot, 'dist')) {
  const base = validateBaseUrl(baseUrl);
  const directory = resolve(siteDirectory);
  if (!await exists(resolve(directory, 'index.html'))) throw new Error('The site folder must contain index.html.');
  if (!await exists(resolve(directory, 'og-image.png'))) throw new Error('The site folder must contain og-image.png.');
  const imageUrl = new URL('og-image.png', base).href;
  const writes = [];
  const urls = [];
  for (const name of ['index.html', 'about.html', 'privacy.html']) {
    const file = resolve(directory, name);
    if (!await exists(file)) continue;
    const url = name === 'index.html' ? base.href : new URL(name, base).href;
    const html = await readFile(file, 'utf8');
    writes.push([file, configureHtml(html, url, imageUrl)]);
    urls.push(url);
  }
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + urls.map((url) => '  <url><loc>' + escapeMarkup(url) + '</loc></url>').join('\n')
    + '\n</urlset>\n';
  writes.push([resolve(directory, 'sitemap.xml'), sitemap]);
  const robotsPath = resolve(directory, 'robots.txt');
  const existingRobots = await exists(robotsPath) ? await readFile(robotsPath, 'utf8') : 'User-agent: *\nAllow: /\n';
  const rules = existingRobots.replace(/^\s*Sitemap:[^\r\n]*$/gim, '').trimEnd();
  writes.push([robotsPath, rules + '\n\nSitemap: ' + new URL('sitemap.xml', base).href + '\n']);
  // Read and validate every input before writing, so malformed HTML fails first.
  for (const [file, content] of writes) await writeFile(file, content);
  return { baseUrl: base.href, pages: urls.length, directory };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    if (![1, 3].includes(args.length) || (args.length === 3 && args[1] !== '--directory')) throw new Error(usage);
    const result = await configureSite(args[0], args[2] ? resolve(args[2]) : undefined);
    console.log('Configured ' + result.pages + ' Tiltally pages for ' + result.baseUrl);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
