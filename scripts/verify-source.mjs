import { readFile } from "node:fs/promises";

const [worker, html] = await Promise.all([
  readFile(new URL("../worker.js", import.meta.url), "utf8"),
  readFile(new URL("../index.html", import.meta.url), "utf8")
]);

const match = worker.match(/^const HOME_HTML = ("(?:\\\\.|[^"\\\\])*");$/m);
if (!match) {
  console.error("Could not find the JSON-encoded HOME_HTML assignment in worker.js.");
  process.exit(1);
}

let embeddedHtml;
try {
  embeddedHtml = JSON.parse(match[1]);
} catch (error) {
  console.error("HOME_HTML is not a valid JSON string:", error.message);
  process.exit(1);
}

if (embeddedHtml !== html) {
  console.error("index.html and worker.js HOME_HTML are out of sync.");
  process.exit(1);
}

const requiredWorkerRoutes = [
  'url.pathname === "/manifest.webmanifest"',
  'url.pathname === "/icon.svg"',
  'url.pathname === "/sw.js"'
];
for (const route of requiredWorkerRoutes) {
  if (!worker.includes(route)) {
    console.error("Missing PWA route in worker.js:", route);
    process.exit(1);
  }
}

if (!html.includes('rel="manifest"') || !html.includes('serviceWorker.register("/sw.js"')) {
  console.error("PWA manifest link or service-worker registration is missing from index.html.");
  process.exit(1);
}

console.log("Source checks passed: Worker syntax is checked separately, embedded HTML matches index.html, and PWA routes are present.");
