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
  readFileSync,
  rmSync,
  writeFileSync,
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

// The markdown-it browser bundle is not just markdown-it: its dependencies
// are inlined into the file we ship, and minification strips their header
// comments. MIT and BSD-2-Clause both require the copyright and permission
// notices to travel with every copy, so collect them into one file that is
// published alongside the bundle. (argparse is not listed: markdown-it uses
// it only in its CLI, which is not part of the browser bundle.)
const BUNDLED_LICENSES = [
  ["markdown-it", "markdown-it/LICENSE"],
  ["entities", "entities/LICENSE"],
  ["linkify-it", "linkify-it/LICENSE"],
  ["mdurl", "mdurl/LICENSE"],
  ["punycode.js", "punycode.js/LICENSE-MIT.txt"],
  ["uc.micro", "uc.micro/LICENSE.txt"],
];

function writeBundledLicenses(relDest) {
  const sections = BUNDLED_LICENSES.map(([name, relLicense]) => {
    const src = path.join(rootDir, "node_modules", relLicense);
    if (!existsSync(src)) {
      console.error(`License file not found for ${name}: ${relLicense}`);
      process.exit(1);
    }
    const text = readFileSync(src, "utf8").trimEnd();
    const rule = "=".repeat(70);
    return `${rule}
${name}
${rule}

${text}
`;
  });

  const header = [
    "LICENSES",
    "",
    "mdpad bundles markdown-it and its runtime dependencies into",
    "vendor/markdown-it/markdown-it.min.js. Their licenses follow.",
    "",
    "",
  ].join("\n");

  const dest = path.join(distDir, relDest);
  mkdirSync(path.dirname(dest), { recursive: true });
  writeFileSync(dest, header + sections.join("\n"));
  console.log(`Wrote dist/${relDest} (${BUNDLED_LICENSES.length} licenses)`);
}

writeBundledLicenses("vendor/LICENSES.txt");

console.log("\nBuild complete: dist/");
