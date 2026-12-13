#!/usr/bin/env node
// Post a tweet via X API v2 (OAuth 1.0a user context — works on the free tier).
//   node tools/tweet.mjs "post text here"
// Env: TWITTER_API_KEY TWITTER_API_SECRET TWITTER_ACCESS_TOKEN TWITTER_ACCESS_SECRET

import { createHmac, randomBytes } from 'node:crypto';

const [,, ...rest] = process.argv;
const text = rest.join(' ');
if (!text) { console.error('usage: node tools/tweet.mjs "text"'); process.exit(1); }
const { TWITTER_API_KEY, TWITTER_API_SECRET, TWITTER_ACCESS_TOKEN, TWITTER_ACCESS_SECRET } = process.env;
if (!TWITTER_API_KEY || !TWITTER_API_SECRET || !TWITTER_ACCESS_TOKEN || !TWITTER_ACCESS_SECRET) {
  console.error('TWITTER_* env vars missing'); process.exit(1);
}

const enc = s => encodeURIComponent(s).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
const url = 'https://api.twitter.com/2/tweets';
const params = {
  oauth_consumer_key: TWITTER_API_KEY,
  oauth_nonce: randomBytes(16).toString('hex'),
  oauth_signature_method: 'HMAC-SHA1',
  oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
  oauth_token: TWITTER_ACCESS_TOKEN,
  oauth_version: '1.0',
};
const base = 'POST&' + enc(url) + '&' + enc(
  Object.keys(params).sort().map(k => `${enc(k)}=${enc(params[k])}`).join('&'));
params.oauth_signature = createHmac('sha1', `${TWITTER_API_SECRET}&${TWITTER_ACCESS_SECRET}`)
  .update(base).digest('base64');

const auth = 'OAuth ' + Object.keys(params).map(k => `${enc(k)}="${enc(params[k])}"`).join(', ');
const res = await fetch(url, {
  method: 'POST',
  headers: { Authorization: auth, 'Content-Type': 'application/json' },
  body: JSON.stringify({ text }),
});
const out = await res.json();
if (!res.ok) { console.error('X API error:', res.status, JSON.stringify(out).slice(0, 400)); process.exit(1); }
console.log('tweeted:', out.data.id);
