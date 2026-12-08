import { readFile } from "node:fs/promises";

const [worker, html] = await Promise.all([
  readFile(new URL("../worker.js", import.meta.url), "utf8"),
  readFile(new URL("../index.html", import.meta.url), "utf8")
]);

const marker = "const HOME_HTML = ";
const markerIndex = worker.indexOf(marker);
if (markerIndex < 0) {
  console.error("Could not find the HOME_HTML assignment in worker.js.");
  process.exit(1);
}

const stringStart = markerIndex + marker.length;
let escaped = false;
let stringEnd = -1;
for (let index = stringStart + 1; index < worker.length; index += 1) {
  const character = worker[index];
  if (escaped) {
    escaped = false;
    continue;
  }
  if (character === "\\") {
    escaped = true;
    continue;
  }
  if (character === '"') {
    stringEnd = index;
    break;
  }
}

if (stringEnd < 0 || worker[stringEnd + 1] !== ";") {
  console.error("HOME_HTML is not terminated as a JavaScript string assignment.");
  process.exit(1);
}

let embeddedHtml;
try {
  embeddedHtml = JSON.parse(worker.slice(stringStart, stringEnd + 1));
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

console.log("Source checks passed: embedded HTML matches index.html and PWA routes are present.");
