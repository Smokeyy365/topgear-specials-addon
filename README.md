# Top Gear & Grand Tour Specials — Stremio addon

A **static** Stremio addon that adds a hand-curated catalog of every *Top Gear*
and *The Grand Tour* special to your Stremio. It's just JSON files served over
HTTPS by **GitHub Pages** — no server to run, no hosting cost, works on desktop,
phone, TV and Stremio Web.

It's **catalog-only**: it gives you tidy, browsable lists with artwork and
descriptions. Playback is handled by your *existing* stream addons (Torrentio,
etc.) — see [How playback works](#how-playback-works).

## What's in it

Three catalog rows (24 specials total):

| Row | Count | Examples |
| --- | --- | --- |
| **Top Gear — Adventure Specials** | 13 | US, Polar, Botswana, Vietnam, Bolivia, Middle East, India, Africa (1–2), Burma (1–2), Patagonia (1–2) |
| **Top Gear — Other Specials** | 3 | Winter Olympics, 50 Years of Bond Cars, The Worst Car in the History of the World |
| **The Grand Tour — Specials** | 8 | Seamen, A Massive Hunt, Lochdown, Carnage a Trois, A Scandi Flick, Eurocrash, Sand Job, One for the Road |

## How playback works

The famous adventure specials don't exist as standalone titles on IMDb — they're
**episodes** of their parent series (*Top Gear* = `tt1628033`, *The Grand Tour* =
`tt5712554`). So each special here is modelled as a single-episode "series"
whose one episode carries the **real IMDb episode id** (e.g. the Vietnam Special
is `tt1628033:12:8`).

When you open a special and press play, Stremio asks your installed stream
addons for that id. If you have something like Torrentio installed, it'll look
for a matching source.

**This is best-effort, not guaranteed.** Whether a stream appears depends on
your stream addons and on what's actually available for that episode. A few
specials (Polar, Middle East, India, Patagonia, 50 Years of Bond, Worst Car) are
catalogued by IMDb under its "specials" season (`S0`) rather than a normal
season/episode, so automatic matching for those is the least reliable. Either
way, the **catalog itself always works** as a browsable reference list.

## Project layout

```
topgear-specials-addon/
├── data/specials.json     ← the source of truth (edit this)
├── scripts/build.mjs      ← generates the static addon into docs/
├── scripts/serve.mjs      ← local preview server (npm run serve)
├── docs/                  ← GENERATED — this is what GitHub Pages serves
│   ├── manifest.json
│   ├── catalog/series/*.json
│   ├── meta/series/*.json
│   ├── index.html         ← install landing page
│   └── .nojekyll
└── package.json
```

## Editing the list

1. Edit `data/specials.json`. Each entry needs:
   - `slug` — unique, kebab-case (becomes the addon id `tgspec-<slug>`)
   - `category` — `adventure`, `other`, or `grand-tour`
   - `show` — `Top Gear` or `The Grand Tour`
   - `name`, `year`, `released` (`YYYY-MM-DD`), `description`
   - `episodeId` — the real IMDb episode id, `tt<digits>:<season>:<episode>`
   - `poster` — an image URL (episode stills follow
     `https://episodes.metahub.space/<seriesId>/<season>/<episode>/w780.jpg`)
2. Run `npm run build`.
3. Commit the changed files in `docs/` and push (GitHub Pages redeploys).

> **Finding an episode id:** open the series in Cinemeta —
> `https://v3-cinemeta.strem.io/meta/series/tt1628033.json` — and read the
> `videos` array. The `id` field there is exactly what `episodeId` expects.

## Local testing (before you push)

```bash
npm run build
npm run serve
```

Then in the **Stremio desktop app**: search bar → paste
`http://127.0.0.1:7000/manifest.json` → **Install**. Walk the three rows, open a
special, confirm the detail page renders and (if you have a stream addon) that a
Streams section appears.

## Deploying to GitHub Pages

See [DEPLOY.md](DEPLOY.md) for copy-paste steps. Once live, your install URL is:

```
https://smokeyy365.github.io/topgear-specials-addon/manifest.json
```

(Replace the repo name if you call it something else. The landing page at
`https://smokeyy365.github.io/topgear-specials-addon/` has an **Install in
Stremio** button that builds the right URL automatically.)

## Notes

- **Public repo required** for free GitHub Pages. The addon contains no secrets.
- GitHub Pages serves these files with `Access-Control-Allow-Origin: *`, which is
  what lets Stremio Web load the addon. The desktop/mobile apps don't need it.
- This addon hosts **no video** and links to **no streams** itself — it only
  publishes a list of titles and their public IMDb episode ids.

## License

MIT — see [LICENSE](LICENSE).
