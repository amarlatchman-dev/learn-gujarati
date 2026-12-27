// Tiny local server. Only the app's own files are served, and only to this computer.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const js = "text/javascript";
const files = { "index.html": "text/html", "styles.css": "text/css", "app.js": js, "audio.js": js, "content.js": js, "session.js": js, "feedback.js": js, "sw.js": js, "manifest.webmanifest": "application/manifest+json", "icon-180.png": "image/png", "icon-512.png": "image/png" };
const port = Number(process.env.PORT) || 4173;

createServer(async (req, res) => {
  const name = req.url.split("?")[0].slice(1) || "index.html";
  if (!Object.hasOwn(files, name)) return res.writeHead(404).end("Not found");
  try {
    const body = await readFile(new URL(name, import.meta.url));
    res.writeHead(200, { "Content-Type": `${files[name]}; charset=utf-8`, "Cache-Control": "no-cache" }).end(body);
  } catch {
    res.writeHead(500).end("Could not read file");
  }
}).listen(port, "127.0.0.1", () => console.log(`Learn Gujarati: http://localhost:${port}`));
