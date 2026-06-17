// Tiny static file server for local testing of the built addon.
// Serves docs/ with permissive CORS (so Stremio Web can load it too).
// Run: npm run serve   then install  http://127.0.0.1:7000/manifest.json  in Stremio.

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DOCS = join(__dirname, "..", "docs");
const PORT = process.env.PORT || 7000;

const TYPES = {
	".json": "application/json; charset=utf-8",
	".html": "text/html; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".css": "text/css; charset=utf-8",
};

const server = createServer(async (req, res) => {
	res.setHeader("Access-Control-Allow-Origin", "*");
	res.setHeader("Access-Control-Allow-Headers", "*");
	let urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
	if (urlPath === "/") urlPath = "/index.html";
	// prevent path traversal
	const filePath = normalize(join(DOCS, urlPath));
	if (!filePath.startsWith(DOCS)) {
		res.writeHead(403).end("forbidden");
		return;
	}
	try {
		const data = await readFile(filePath);
		res.writeHead(200, { "Content-Type": TYPES[extname(filePath)] || "application/octet-stream" });
		res.end(data);
	} catch {
		res.writeHead(404, { "Content-Type": "text/plain" }).end("not found");
	}
});

server.listen(PORT, () => {
	console.log(`[serve] docs/ at http://127.0.0.1:${PORT}`);
	console.log(`[serve] install URL: http://127.0.0.1:${PORT}/manifest.json`);
});
