#!/usr/bin/env node
// Cross-post a blog article to dev.to (EN, canonical back) or TabNews (PT).
// Canonical URL keeps SEO authority on suikit.dev.
//
// Setup (one time):
//   dev.to:  https://dev.to/settings/extensions -> API key -> export DEVTO_API_KEY=...
//   TabNews: create account -> export TABNEWS_EMAIL=... TABNEWS_PASSWORD=...
//
// Usage:
//   node tools/syndicate.mjs blog/<slug>.html [--publish]          -> dev.to
//   node tools/syndicate.mjs blog/<slug>.pt.html --tabnews         -> TabNews
//   (default is a DRAFT where the platform allows it; --publish makes it live)

import { readFileSync } from 'node:fs';

const file = process.argv[2];
const publish = process.argv.includes('--publish');
const tabnews = process.argv.includes('--tabnews');
if (!file) { console.error('usage: node tools/syndicate.mjs <article.html> [--tabnews] [--publish]'); process.exit(1); }

const html = readFileSync(file, 'utf8');
const title = html.match(/<h1>([^<]+)<\/h1>/)?.[1];
const canon = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
const m = html.match(/<article class="post container">([\s\S]*?)<p class="post-outro">/);
if (!title || !m) { console.error('could not parse article:', file); process.exit(1); }

let md = m[1]
  .replace(/<p class="post-meta">[\s\S]*?<\/p>/, '')
  .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/g, '\n# $1\n')
  .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g, '\n## $1\n')
  .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/g, '\n### $1\n')
  .replace(/<pre><code>([\s\S]*?)<\/code><\/pre>/g, (x, c) =>
    '\n```\n' + c.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') + '\n```\n')
  .replace(/<li[^>]*>([\s\S]*?)<\/li>/g, '\n- $1')
  .replace(/<code>([\s\S]*?)<\/code>/g, '`$1`')
  .replace(/<strong>([\s\S]*?)<\/strong>/g, '**$1**')
  .replace(/<em>([\s\S]*?)<\/em>/g, '*$1*')
  .replace(/<a [^>]*href="(\/[^"]*)"[^>]*>([\s\S]*?)<\/a>/g, '[$2](https://suikit.dev$1)')
  .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, '[$2]($1)')
  .replace(/<img [^>]*src="(\/[^"]*)"[^>]*>/g, '![](https://suikit.dev$1)')
  .replace(/<p[^>]*>/g, '\n\n')
  .replace(/<br\s*\/?>/g, '\n')
  .replace(/<[^>]+>/g, '')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/\n{3,}/g, '\n\n')
  .trim();

if (tabnews) {
  // ---- TabNews (PT-BR community)
  const { TABNEWS_EMAIL, TABNEWS_PASSWORD } = process.env;
  if (!TABNEWS_EMAIL || !TABNEWS_PASSWORD) {
    console.error('TABNEWS_EMAIL / TABNEWS_PASSWORD not set'); process.exit(1);
  }
  const login = await fetch('https://www.tabnews.com.br/api/v1/sessions', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: TABNEWS_EMAIL, password: TABNEWS_PASSWORD }),
  });
  const sess = await login.json();
  if (!login.ok) { console.error('tabnews login failed:', login.status, JSON.stringify(sess).slice(0, 300)); process.exit(1); }
  const cookie = login.headers.get('set-cookie')?.split(';')[0];

  md += `\n\n---\n\n*Publicado originalmente em [suikit.dev](${canon}). O SuiKit é um source kit de bot para DeepBook V3 — $100, entregue como convite para repositório privado.*`;
  const res = await fetch('https://www.tabnews.com.br/api/v1/contents', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ title, body: md, status: publish ? 'published' : 'draft', source_url: canon }),
  });
  const out = await res.json();
  if (!res.ok) { console.error('tabnews error:', res.status, JSON.stringify(out).slice(0, 400)); process.exit(1); }
  console.log(`tabnews ${publish ? 'published' : 'draft'}: https://www.tabnews.com.br/${out.owner_username}/${out.slug}`);
} else {
  // ---- dev.to (EN community)
  const KEY = process.env.DEVTO_API_KEY;
  if (!KEY) { console.error('DEVTO_API_KEY not set — see header comment'); process.exit(1); }
  md += `\n\n---\n\n*Originally published at [suikit.dev](${canon}). SuiKit is a DeepBook V3 bot source kit — $100, delivered as a private GitHub repo invite.*`;
  const res = await fetch('https://dev.to/api/articles', {
    method: 'POST',
    headers: { 'api-key': KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ article: {
      title, body_markdown: md, published: publish,
      canonical_url: canon,
      tags: ['sui', 'web3', 'javascript', 'trading'],
      description: title,
    }}),
  });
  const out = await res.json();
  if (!res.ok) { console.error('dev.to error:', res.status, JSON.stringify(out).slice(0, 400)); process.exit(1); }
  console.log(`${publish ? 'published' : 'draft created'}: ${out.url}`);
}
