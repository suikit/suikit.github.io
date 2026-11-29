
## Asset cache-busting
`css/style.css`, `js/main.js`, and the `./pay.js` import in main.js carry a `?v=YYYYMMDD` query. Bump the version string site-wide whenever CSS or JS changes, so returning visitors never run stale cached assets (GitHub Pages serves `max-age=600` but some browsers heuristic-cache longer).
