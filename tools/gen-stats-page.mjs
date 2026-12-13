#!/usr/bin/env node
// Regenerate blog/deepbook-v3-stats{,.pt,.ko}.html with fresh live data from
// the public DeepBook indexer. Runs locally or from CI (GitHub Actions):
//   node tools/gen-stats-page.mjs
// Requires Node 20+ (global fetch). No dependencies.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TICKER = 'https://deepbook-indexer.mainnet.mystenlabs.com/ticker';
const TOP_N = 12;
const SLUG = 'deepbook-v3-stats';

// ---------- fetch live pool stats
const res = await fetch(TICKER);
if (!res.ok) throw new Error(`ticker fetch failed: ${res.status}`);
const ticker = await res.json();

const rows = Object.entries(ticker)
  .filter(([, v]) => !v.isFrozen && v.quote_volume > 0)
  .sort((a, b) => b[1].quote_volume - a[1].quote_volume)
  .slice(0, TOP_N);

const now = new Date();
const isoDate = now.toISOString().slice(0, 10);
const stamp = {
  en: now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
  pt: now.toLocaleDateString('pt-BR', { year: 'numeric', month: 'long', day: 'numeric' }),
  ko: now.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' }),
};

const fmt = (n, dp = 6) => {
  if (n >= 1000) return n.toLocaleString('en-US', { maximumFractionDigits: 0 });
  if (n >= 1) return n.toLocaleString('en-US', { maximumFractionDigits: 4 });
  return n.toLocaleString('en-US', { maximumFractionDigits: dp });
};

const tableRows = rows.map(([pool, v]) =>
  `    <tr><td><code>${pool}</code></td><td>${fmt(v.last_price)}</td>` +
  `<td>${fmt(v.base_volume, 0)}</td><td>${fmt(v.quote_volume, 0)}</td></tr>`
).join('\n');

// ---------- per-language copy
const L = {
  en: {
    file: `${SLUG}.html`, lang: 'en', inLang: 'en', home: '/blog/',
    title: 'DeepBook V3 pool stats — live leaderboard of the busiest markets',
    desc: `Live DeepBook V3 pool leaderboard — top ${TOP_N} markets by 24h quote volume, with last price and base volume. Auto-updated weekly from the public indexer.`,
    meta: 'Live data · auto-updated weekly',
    h2a: 'This week on the book',
    pa: 'The table below ranks DeepBook V3 pools by 24h <strong>quote volume</strong> — the amount of quote asset (USDC or SUI) that actually changed hands. Data comes from the public indexer endpoint and refreshes every week.',
    h2b: 'How this data is pulled',
    pb: 'One GET request — no auth, no key:',
    pc: 'Each entry carries <code>last_price</code>, <code>base_volume</code>, <code>quote_volume</code>, and <code>isFrozen</code>. Frozen pools and zero-volume rows are filtered out before ranking.',
    h2c: 'Want balances, not volumes?',
    pd: 'Pool volumes tell you where the flow is; your own BalanceManager tells you what you actually control. Our open-sourced <a href="/blog/deepbook-inspector-oss.html">deepbook-inspector</a> dumps a manager\'s free/locked/settled balances and DEEP fee health — read-only, MIT-licensed.',
    cols: ['Pool', 'Last price', '24h base volume', '24h quote volume'],
    back: '← Back to all posts', share: 'Share:',
    outro: 'SuiKit is a DeepBook V3 bot source kit — the execution and inspection tooling described here ships in the box. <a href="/">See the kit →</a>',
  },
  pt: {
    file: `${SLUG}.pt.html`, lang: 'pt-BR', inLang: 'pt-BR', home: '/blog/index.pt.html',
    title: 'Estatísticas dos pools DeepBook V3 — ranking dos mercados mais ativos',
    desc: `Ranking ao vivo dos pools DeepBook V3 — top ${TOP_N} mercados por volume de quote em 24h, com último preço e volume base. Atualizado automaticamente toda semana a partir do indexador público.`,
    meta: 'Dados ao vivo · atualizado semanalmente',
    h2a: 'Esta semana no livro',
    pa: 'A tabela abaixo ordena os pools do DeepBook V3 por <strong>volume de quote em 24h</strong> — a quantidade de quote asset (USDC ou SUI) que realmente mudou de mãos. Os dados vêm do endpoint público do indexador e atualizam toda semana.',
    h2b: 'Como estes dados são obtidos',
    pb: 'Uma requisição GET — sem auth, sem chave:',
    pc: 'Cada entrada traz <code>last_price</code>, <code>base_volume</code>, <code>quote_volume</code> e <code>isFrozen</code>. Pools congelados e linhas sem volume são filtrados antes do ranking.',
    h2c: 'Quer saldos, não volumes?',
    pd: 'Volume de pool diz onde está o fluxo; seu BalanceManager diz o que você realmente controla. Nosso <a href="/blog/deepbook-inspector-oss.pt.html">deepbook-inspector</a> open-source despeja os saldos free/locked/settled de um manager e a saúde de taxa DEEP — somente leitura, licença MIT.',
    cols: ['Pool', 'Último preço', 'Volume base 24h', 'Volume quote 24h'],
    back: '← Voltar aos posts', share: 'Compartilhar:',
    outro: 'O SuiKit é um source kit de bot para DeepBook V3 — as ferramentas de execução e inspeção descritas aqui já vêm na caixa. <a href="/">Ver o kit →</a>',
  },
  ko: {
    file: `${SLUG}.ko.html`, lang: 'ko', inLang: 'ko', home: '/blog/index.ko.html',
    title: 'DeepBook V3 풀 통계 — 가장 활발한 마켓 실시간 랭킹',
    desc: `DeepBook V3 풀 실시간 랭킹 — 24시간 quote 거래량 기준 상위 ${TOP_N}개 마켓의 최종가와 base 거래량. 공개 인덱서에서 매주 자동 갱신됩니다.`,
    meta: '실시간 데이터 · 매주 자동 갱신',
    h2a: '이번 주 오더북',
    pa: '아래 표는 DeepBook V3 풀을 24시간 <strong>quote 거래량</strong> 순으로 정렬합니다 — 실제로 손을 바꾼 quote asset(USDC 또는 SUI)의 양입니다. 데이터는 공개 인덱서 엔드포인트에서 가져오며 매주 갱신됩니다.',
    h2b: '이 데이터를 가져오는 방법',
    pb: 'GET 요청 하나 — 인증도 키도 없습니다:',
    pc: '각 항목은 <code>last_price</code>, <code>base_volume</code>, <code>quote_volume</code>, <code>isFrozen</code>을 담고 있습니다. 동결된 풀과 거래량 0인 행은 랭킹 전에 제외됩니다.',
    h2c: '거래량이 아니라 잔액이 필요하다면?',
    pd: '풀 거래량은 흐름을 보여주고, BalanceManager는 당신이 실제로 통제하는 것을 보여줍니다. 오픈소스 <a href="/blog/deepbook-inspector-oss.ko.html">deepbook-inspector</a>가 매니저의 free/locked/settled 잔액과 DEEP 수수료 상태를 덤프합니다 — 읽기 전용, MIT 라이선스.',
    cols: ['풀', '최종가', '24h base 거래량', '24h quote 거래량'],
    back: '← 모든 글로', share: '공유:',
    outro: 'SuiKit은 DeepBook V3 봇 소스 키트입니다 — 여기서 설명한 실행과 검사 도구가 그대로 포함되어 있습니다. <a href="/">키트 보기 →</a>',
  },
};

// ---------- skeleton parts reused from an existing post (same language)
const TPL = {
  en: 'deepbook-balancemanager-locked-balances.html',
  pt: 'deepbook-balancemanager-locked-balances.pt.html',
  ko: 'deepbook-balancemanager-locked-balances.ko.html',
};
const TPL_SLUG = 'deepbook-balancemanager-locked-balances';

for (const lang of ['en', 'pt', 'ko']) {
  const c = L[lang];
  const tpl = readFileSync(join(ROOT, 'blog', TPL[lang]), 'utf8');
  const fname = c.file;
  const url = `https://suikit.dev/blog/${fname}`;
  const en = `${SLUG}.html`, pt = `${SLUG}.pt.html`, ko = `${SLUG}.ko.html`;

  let nav = tpl.slice(tpl.indexOf('<nav>'), tpl.indexOf('</nav>') + '</nav>'.length)
    .replaceAll(TPL_SLUG, SLUG)
    .replace(' selected', '');
  nav = nav.replace(`<option value="/blog/${fname}">`, `<option value="/blog/${fname}" selected>`);
  const tail = tpl.slice(tpl.indexOf('</article>'));

  const ld = {
    '@context': 'https://schema.org', '@type': 'BlogPosting',
    headline: c.title, description: c.desc,
    datePublished: '2026-12-13', dateModified: isoDate, inLanguage: c.inLang,
    image: `https://suikit.dev/blog/img/og-${SLUG}.png`,
    mainEntityOfPage: url,
    author: { '@type': 'Organization', name: 'SuiKit', url: 'https://suikit.dev/',
      sameAs: ['https://github.com/suikit', 'https://github.com/suikit/deepbook-inspector'] },
    publisher: { '@type': 'Organization', name: 'SuiKit', url: 'https://suikit.dev/',
      sameAs: ['https://github.com/suikit', 'https://github.com/suikit/deepbook-inspector'] },
    isPartOf: { '@type': 'Blog', name: 'SuiKit Blog', url: 'https://suikit.dev/blog/' },
  };
  const crumbs = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://suikit.dev/' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://suikit.dev/blog/' },
      { '@type': 'ListItem', position: 3, name: c.title, item: url },
    ],
  };

  const body = `<article class="post container">
  <p class="post-meta"><time datetime="${isoDate}">${stamp[lang]}</time> · ${c.meta}</p>
  <h1>${c.title}</h1>

  <h2>${c.h2a}</h2>

  <p>${c.pa}</p>

  <div class="post-table-wrap"><table class="post-table">
    <thead><tr>${c.cols.map(x => `<th>${x}</th>`).join('')}</tr></thead>
    <tbody>
${tableRows}
    </tbody>
  </table></div>

  <h2>${c.h2b}</h2>

  <p>${c.pb}</p>

  <pre><code>GET ${TICKER}</code></pre>

  <p>${c.pc}</p>

  <h2>${c.h2c}</h2>

  <p>${c.pd}</p>

  <p class="post-outro">${c.outro}</p>
  <p><a href="${c.home}">${c.back}</a></p>
  <p class="share">${c.share} <a href="https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(c.title)}" target="_blank" rel="noopener">X</a></p>
</article>`;

  const html = `<!DOCTYPE html>
<html lang="${c.lang}">
<head>
<meta charset="UTF-8">
<meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="author" content="SuiKit">
<title>${c.title} | SuiKit Blog</title>
<meta name="description" content="${c.desc}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="https://suikit.dev/blog/${en}">
<link rel="alternate" hreflang="pt" href="https://suikit.dev/blog/${pt}">
<link rel="alternate" hreflang="ko" href="https://suikit.dev/blog/${ko}">
<link rel="alternate" hreflang="x-default" href="https://suikit.dev/blog/${en}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png">
<link rel="alternate" type="application/rss+xml" title="SuiKit Blog" href="/blog/feed.xml">
<link rel="stylesheet" href="/css/style.css?v=20261130">
<meta property="og:type" content="article">
<meta property="og:locale" content="${c.inLang === 'en' ? 'en_US' : c.inLang === 'pt-BR' ? 'pt_BR' : 'ko_KR'}">
<meta property="og:title" content="${c.title}">
<meta property="og:description" content="${c.desc}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="https://suikit.dev/blog/img/og-${SLUG}.png">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
</script>
<script type="application/ld+json">${JSON.stringify(crumbs)}</script>
</head>
<body>

${nav}

${body}
${tail}`;
  writeFileSync(join(ROOT, 'blog', fname), html);
  console.log('wrote', fname, `(${rows.length} pools, ${isoDate})`);
}
