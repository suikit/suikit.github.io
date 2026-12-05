// WebMCP — expose read-only tools to in-browser AI agents.
// Spec: webmachinelearning.github.io/webmcp — document.modelContext
// (navigator.modelContext kept as a Chrome 149-era fallback alias).
// No-ops silently on browsers without the API.

const POSTS = [
  { id: 'what-is-suikit-how-to-buy', title: 'What is Sui Kit and how to buy it', url: 'https://suikit.dev/blog/what-is-suikit-how-to-buy.html' },
  { id: 'sui-jsonrpc-graphql-migration', title: 'Sui JSON-RPC deprecation → gRPC/GraphQL migration guide', url: 'https://suikit.dev/blog/sui-jsonrpc-graphql-migration.html' },
  { id: 'deepbook-moveabort-paywithdeep', title: 'DeepBook V3 MoveAbort code 3 — the silent pay_with_deep failure', url: 'https://suikit.dev/blog/deepbook-moveabort-paywithdeep.html' },
  { id: 'deepbook-balancemanager-locked-balances', title: 'BalanceManager free/locked/settled balances and the settled-sweep pattern', url: 'https://suikit.dev/blog/deepbook-balancemanager-locked-balances.html' },
  { id: 'inside-the-kit-readme', title: 'Inside the kit — verbatim excerpts from the actual README', url: 'https://suikit.dev/blog/inside-the-kit-readme.html' },
];

const FAQ = [
  { q: 'Does this bot make money?', a: 'No claims are made. The kit sells execution infrastructure and implementation know-how for DeepBook V3. Bundled strategies are reference implementations, not a promise of profit.' },
  { q: 'What do I need to run it?', a: 'Node.js 20+, a Sui wallet with a DeepBook V3 BalanceManager object, and a small amount of SUI for gas. DeepSeek API key and Ollama are optional — the deterministic quant engine runs without any LLM.' },
  { q: 'How is access delivered?', a: 'Pay $100 USDC on Sui mainnet, submit the transaction digest and your GitHub username via the Telegram bot. The bot verifies the digest on-chain and sends the private-repo invite within seconds.' },
  { q: 'What is the refund policy?', a: 'On-chain USDC payments cannot be reversed; all sales are final once verified. Exception: payment verified but invite never delivered.' },
  { q: 'How can I ask a question before buying?', a: 'Telegram @sui_kit_bot for fastest reply, or the contact form at https://suikit.dev/contact.html.' },
];

const PRODUCT = {
  name: 'Sui DeepBook V3 Bot Kit',
  price: '$100 USDC one-time (early access; regular $199 planned)',
  delivery: 'Private GitHub repository invite (read access to main) after on-chain payment verification',
  license: 'Personal use; redistribution/resale prohibited',
  includes: 'DeepBook V3 execution engine (BalanceManager lifecycle, atomic cancel+place, MoveAbort code 3 mitigation, gas-reserve logic), deterministic 5-phase quant decision layer, ops tooling (dashboard, Telegram alerts, fill detection, cost-basis tracking)',
  not: 'Not a profit machine, signal service, or managed product',
  site: 'https://suikit.dev/',
  openSourceSample: 'https://github.com/suikit/deepbook-inspector',
  contact: 'https://suikit.dev/contact.html',
};

export function initWebMCP() {
  const mc = document.modelContext || navigator.modelContext;
  if (!mc || typeof mc.registerTool !== 'function') return;

  const ro = { readOnlyHint: true };
  const tools = [
    {
      name: 'get_product_overview',
      description: 'Get an overview of the Sui DeepBook V3 Bot Kit: what it includes, price, delivery method, and license terms.',
      inputSchema: { type: 'object', properties: {} },
      annotations: ro,
      execute: () => PRODUCT,
    },
    {
      name: 'list_engineering_articles',
      description: 'List the engineering blog articles published by Sui Kit (DeepBook V3 / Sui technical notes).',
      inputSchema: { type: 'object', properties: {} },
      annotations: ro,
      execute: () => POSTS,
    },
    {
      name: 'get_faq',
      description: 'Get the pre-purchase FAQ for Sui Kit: pricing, requirements, delivery, refund policy, contact.',
      inputSchema: { type: 'object', properties: {} },
      annotations: ro,
      execute: () => FAQ,
    },
    {
      name: 'get_purchase_flow',
      description: 'Get the step-by-step purchase flow for the kit (connect Sui wallet, pay USDC, submit digest, receive GitHub invite).',
      inputSchema: { type: 'object', properties: {} },
      annotations: ro,
      execute: () => [
        'Connect a Sui wallet (Slush, Sui Wallet, etc.) on https://suikit.dev/',
        'Pay $100 USDC on Sui mainnet',
        'Send the transaction digest and GitHub username via the Telegram bot link shown after payment',
        'The bot verifies the payment on-chain and invites you to the private repo within seconds',
      ],
    },
  ];

  for (const t of tools) {
    Promise.resolve(mc.registerTool(t)).catch(() => {});
  }
}
