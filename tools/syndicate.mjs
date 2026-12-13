#!/usr/bin/env node
// Cross-post a blog article to dev.to with canonical_url back to suikit.dev
// (SEO-safe syndication — dev.to ranks, suikit.dev keeps the authority).
//
// Setup (one time):
//   1. Create a dev.to account, then get an API key:
//      https://dev.to/settings/extensions -> "DEV Community API Keys"
//   2. export DEVTO_API_KEY=...
//
// Usage:
//   node tools/syndicate.mjs blog/deepbook-inspector-oss.html [--publish]
//   (default creates a DRAFT on dev.to; --publish makes it live)

import { readFileSync } from 'node:fs';

const file = process.argv[2];
const publish = process.argv.includes('--publish');
if (!file) { console.error('usage: node tools/syndicate.mjs <article.html> [--publish]'); process.exit(1); }
const KEY = process.env.DEVTO_API_KEY;
if (!KEY) { console.error('DEVTO_API_KEY not set — see header comment'); process.exit(1); }

const html = readFileSync(file, 'utf8');
const title = html.match(/<h1>([^<]+)<\/h1>/)?.[1];
const canon = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
const m = html.match(/<article class="post container">([\s\S]*?)<p class="post-outro">/);
if (!title || !m) { console.error('could not parse article:', file); process.exit(1); }

// very small html -> markdown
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
