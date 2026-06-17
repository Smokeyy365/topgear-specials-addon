// Build script for the Top Gear & Grand Tour Specials Stremio addon.
//
// Reads data/specials.json and emits a fully static Stremio addon into docs/
// (the folder GitHub Pages serves):
//
//   docs/manifest.json                 - addon manifest
//   docs/catalog/series/<cat>.json     - one catalog row per category
//   docs/meta/series/<id>.json         - one detail page per special
//   docs/index.html                    - install landing page
//
// Each special is modelled as a single-episode "series" whose ONE video carries
// the real IMDb episode id (tt...:season:episode). Stremio passes that id to the
// user's stream addons (Torrentio, etc.), so playback is handled by their setup
// while this addon only supplies the curated list + metadata.
//
// Run: npm run build   (or: node scripts/build.mjs)

import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const DOCS = join(ROOT, "docs");

const ID_PREFIX = "tgspec-"; // colon-free so ids are valid filenames + URL paths

// Catalog rows, in display order. `id` is matched against each special.category.
const CATALOGS = [
	{ id: "adventure", name: "Top Gear — Adventure Specials" },
	{ id: "other", name: "Top Gear — Other Specials" },
	{ id: "grand-tour", name: "The Grand Tour — Specials" },
];

// Per-show artwork used for the detail-page backdrop.
const SHOW_BACKGROUND = {
	"Top Gear": "https://images.metahub.space/background/medium/tt1628033/img",
	"The Grand Tour": "https://images.metahub.space/background/medium/tt5712554/img",
};

const MANIFEST = {
	id: "com.smokeyy365.topgearspecials",
	version: "1.0.0",
	name: "Top Gear & Grand Tour Specials",
	description:
		"A hand-curated catalog of the Top Gear and Grand Tour specials — the big foreign adventures, the festive one-offs, and every Grand Tour special. Browse them as tidy lists; playback is left to your existing stream addons via each special's real IMDb episode id.",
	logo: "https://images.metahub.space/logo/medium/tt1628033/img",
	background: "https://images.metahub.space/background/medium/tt5712554/img",
	resources: ["catalog", "meta"],
	types: ["series"],
	idPrefixes: [ID_PREFIX],
	catalogs: CATALOGS.map((c) => ({ type: "series", id: c.id, name: c.name })),
	behaviorHints: { configurable: false, configurationRequired: false },
};

const EPISODE_ID_RE = /^tt\d+:\d+:\d+$/;

function loadSpecials() {
	const raw = JSON.parse(readFileSync(join(ROOT, "data", "specials.json"), "utf8"));
	const specials = raw.specials || [];
	const slugs = new Set();
	const validCats = new Set(CATALOGS.map((c) => c.id));

	for (const s of specials) {
		for (const field of ["slug", "category", "show", "name", "year", "episodeId", "poster", "description"]) {
			if (s[field] === undefined || s[field] === null || s[field] === "") {
				throw new Error(`Special "${s.slug || s.name || "?"}" is missing required field "${field}"`);
			}
		}
		if (slugs.has(s.slug)) throw new Error(`Duplicate slug "${s.slug}"`);
		slugs.add(s.slug);
		if (!validCats.has(s.category)) {
			throw new Error(`Special "${s.slug}" has unknown category "${s.category}" (expected one of ${[...validCats].join(", ")})`);
		}
		if (!EPISODE_ID_RE.test(s.episodeId)) {
			throw new Error(`Special "${s.slug}" episodeId "${s.episodeId}" is not a valid tt<digits>:<season>:<episode> id`);
		}
	}
	return specials;
}

const metaId = (s) => ID_PREFIX + s.slug;

// Compact tile shown in a catalog row.
function toPreview(s) {
	return {
		id: metaId(s),
		type: "series",
		name: s.name,
		poster: s.poster,
		posterShape: "landscape",
		background: SHOW_BACKGROUND[s.show],
		description: s.description,
		releaseInfo: String(s.year),
		genres: [s.show, "Specials"],
	};
}

// Full detail page. The single video carries the REAL IMDb episode id so the
// user's stream addons can resolve it; season/episode here are cosmetic.
function toMeta(s) {
	const released = s.released ? `${s.released}T00:00:00.000Z` : undefined;
	return {
		id: metaId(s),
		type: "series",
		name: s.name,
		poster: s.poster,
		posterShape: "landscape",
		background: SHOW_BACKGROUND[s.show],
		logo: MANIFEST.logo,
		description: s.description,
		releaseInfo: String(s.year),
		genres: [s.show, "Specials"],
		videos: [
			{
				id: s.episodeId,
				title: s.name,
				season: 1,
				episode: 1,
				released,
				thumbnail: s.poster,
				overview: s.description,
			},
		],
	};
}

function writeJson(relPath, obj) {
	const full = join(DOCS, relPath);
	mkdirSync(dirname(full), { recursive: true });
	writeFileSync(full, JSON.stringify(obj, null, "\t") + "\n", "utf8");
}

function buildIndexHtml(specials) {
	const counts = CATALOGS.map((c) => {
		const n = specials.filter((s) => s.category === c.id).length;
		return `<li><strong>${n}</strong> · ${c.name}</li>`;
	}).join("\n\t\t\t\t");

	// The install link is computed from window.location at runtime, so it is
	// always correct no matter what the repo is named.
	return `<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<title>${MANIFEST.name} — Stremio addon</title>
	<style>
		:root { color-scheme: dark; }
		body {
			margin: 0; min-height: 100vh; display: grid; place-items: center;
			font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
			background: #0b0d10 url("${MANIFEST.background}") center/cover no-repeat fixed;
			color: #f2f4f7;
		}
		.scrim { position: fixed; inset: 0; background: rgba(8,10,13,.78); }
		main {
			position: relative; max-width: 620px; margin: 6vh 20px; padding: 32px;
			background: rgba(18,21,26,.92); border: 1px solid #262b33; border-radius: 16px;
			box-shadow: 0 20px 60px rgba(0,0,0,.5);
		}
		h1 { margin: 0 0 4px; font-size: 1.7rem; }
		p.sub { margin: 0 0 20px; color: #9aa4b2; }
		ul { padding-left: 20px; line-height: 1.7; color: #c8d0da; }
		.btns { display: flex; flex-wrap: wrap; gap: 12px; margin: 24px 0 8px; }
		a.btn, button.btn {
			font: inherit; font-weight: 600; cursor: pointer; text-decoration: none;
			padding: 12px 20px; border-radius: 10px; border: 1px solid transparent;
		}
		a.install { background: #7b5cff; color: #fff; }
		button.copy { background: #232833; color: #f2f4f7; border-color: #333a45; }
		code {
			display: block; margin-top: 14px; padding: 12px 14px; word-break: break-all;
			background: #0e1116; border: 1px solid #262b33; border-radius: 8px; color: #8ad;
		}
		small { color: #7c8696; }
	</style>
</head>
<body>
	<div class="scrim"></div>
	<main>
		<h1>${MANIFEST.name}</h1>
		<p class="sub">${MANIFEST.description}</p>
		<ul>
			${counts}
		</ul>
		<div class="btns">
			<a class="btn install" id="install" href="#">➕ Install in Stremio</a>
			<button class="btn copy" id="copy" type="button">Copy manifest URL</button>
		</div>
		<code id="url">manifest.json</code>
		<p><small>Catalog only — playback is provided by your other Stremio addons (e.g. Torrentio) using each special's IMDb episode id.</small></p>
	</main>
	<script>
		var base = location.href.replace(/index\\.html?$/, "").replace(/[^/]*$/, "");
		var manifest = base + "manifest.json";
		document.getElementById("url").textContent = manifest;
		document.getElementById("install").href = "stremio://" + manifest.replace(/^https?:\\/\\//, "");
		document.getElementById("copy").addEventListener("click", function () {
			navigator.clipboard.writeText(manifest).then(function () {
				var b = document.getElementById("copy");
				var t = b.textContent; b.textContent = "Copied!";
				setTimeout(function () { b.textContent = t; }, 1500);
			});
		});
	</script>
</body>
</html>
`;
}

function build() {
	const specials = loadSpecials();

	// Fresh docs/ each build so removed specials don't leave stale files behind.
	rmSync(DOCS, { recursive: true, force: true });
	mkdirSync(DOCS, { recursive: true });

	// .nojekyll so GitHub Pages serves the JSON/paths verbatim (no Jekyll processing).
	writeFileSync(join(DOCS, ".nojekyll"), "", "utf8");

	writeJson("manifest.json", MANIFEST);

	for (const c of CATALOGS) {
		const metas = specials.filter((s) => s.category === c.id).map(toPreview);
		writeJson(join("catalog", "series", `${c.id}.json`), { metas });
	}

	for (const s of specials) {
		writeJson(join("meta", "series", `${metaId(s)}.json`), { meta: toMeta(s) });
	}

	writeFileSync(join(DOCS, "index.html"), buildIndexHtml(specials), "utf8");

	const byCat = CATALOGS.map((c) => `${specials.filter((s) => s.category === c.id).length} ${c.id}`).join(", ");
	console.log(`[build] ${specials.length} specials (${byCat})`);
	console.log(`[build] wrote manifest, ${CATALOGS.length} catalogs, ${specials.length} meta files, index.html -> docs/`);
}

build();
