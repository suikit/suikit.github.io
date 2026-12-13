
## Asset cache-busting
`css/style.css`, `js/main.js`, and the `./pay.js` import in main.js carry a `?v=YYYYMMDD` query. Bump the version string site-wide whenever CSS or JS changes, so returning visitors never run stale cached assets (GitHub Pages serves `max-age=600` but some browsers heuristic-cache longer).

## Automation
- `.github/workflows/weekly-stats.yml` regenerates `blog/deepbook-v3-stats.{html,pt.html,ko.html}` every Monday from the public DeepBook indexer (`node tools/gen-stats-page.mjs`) and commits the diff. Run locally any time to force-refresh.
- `.github/workflows/tweet-new-posts.yml` tweets new `blog/*.html` files via `tools/tweet.mjs` (needs TWITTER_* secrets).
- `tools/syndicate.mjs blog/<slug>.html` cross-posts an article to dev.to with canonical back to suikit.dev (needs `DEVTO_API_KEY`; drafts unless `--publish`). `--tabnews` posts the `.pt.html` variant to TabNews instead (needs `TABNEWS_EMAIL`/`TABNEWS_PASSWORD`).
