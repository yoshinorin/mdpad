// Assembles the deployable static site into dist/.
//
// This copies the source files (index.html, css/, js/) plus the
// markdown-it UMD browser bundle from node_modules (so the published
// page never loads markdown-it from a CDN) into dist/. Nothing else
// from node_modules is included.
//
// Usage: npm run build   (run after `npm install`)

import {
  copyFileSync,
  mkdirSync,
  existsSync,
  rmSync,
} from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const distDir = path.join(rootDir, "dist");
const mdItDir = path.join(rootDir, "node_modules", "markdown-it");

function copy(relSrc, relDest) {
  const src = path.join(rootDir, relSrc);
  const dest = path.join(distDir, relDest);
  if (!existsSync(src)) {
    console.error(`Expected file not found: ${relSrc}`);
    process.exit(1);
  }
  mkdirSync(path.dirname(dest), { recursive: true });
  copyFileSync(src, dest);
  console.log(`Copied ${relSrc} -> dist/${relDest}`);
}

if (!existsSync(mdItDir)) {
  console.error(
    "markdown-it was not found in node_modules. Run `npm install` first."
  );
  process.exit(1);
}

if (existsSync(distDir)) {
  rmSync(distDir, { recursive: true, force: true });
}
mkdirSync(distDir, { recursive: true });

copy("index.html", "index.html");
copy("favicon.svg", "favicon.svg");
copy("css/style.css", "css/style.css");
copy("js/app.js", "js/app.js");
copy("LICENSE", "LICENSE");
copy(
  "node_modules/markdown-it/dist/browser/markdown-it.umd.min.js",
  "vendor/markdown-it/markdown-it.min.js"
);
copy("node_modules/markdown-it/LICENSE", "vendor/markdown-it/LICENSE");

console.log("\nBuild complete: dist/");
