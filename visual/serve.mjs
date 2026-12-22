// Serves the built Storybook for the visual tests. A file:// URL won't do:
// browsers block ES modules there. Plain node:http, so CI needs nothing new.
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";

const root = path.resolve(
  process.argv[2] ?? "packages/components/storybook-static",
);
const port = Number(process.argv[3] ?? 6008);
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  let file;
  try {
    file = path.join(root, decodeURIComponent(url.pathname));
  } catch {
    return res.writeHead(400).end();
  }
  // The separator, so a sibling such as storybook-static-x doesn't match.
  if (file !== root && !file.startsWith(root + path.sep))
    return res.writeHead(403).end();
  try {
    if (statSync(file).isDirectory()) file = path.join(file, "index.html");
    statSync(file);
  } catch {
    return res.writeHead(404).end();
  }
  res.writeHead(200, {
    "Content-Type": types[path.extname(file)] ?? "application/octet-stream",
  });
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`Storybook on http://localhost:${port}`));
