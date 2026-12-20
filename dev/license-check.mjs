#!/usr/bin/env node
/**
 * dev/license-check.mjs — license-registration guard for China Battery Brief.
 *
 * The project keeps its own license in LICENSE and the third-party inventory
 * in THIRD_PARTY_NOTICES.md. This check catches drift between that inventory
 * and the repository:
 *
 *   1. Every direct dependency in app/package.json must be listed under the
 *      matching runtime / development group in THIRD_PARTY_NOTICES.md.
 *   2. Every image, font, model weight, archive, or similar asset file must
 *      be either matched by a project-owned pattern in
 *      dev/license-assets.json or named in THIRD_PARTY_NOTICES.md.
 *   3. LICENSE and the README License section must exist.
 *
 * It does not detect copied prose, so text quotations still need a manual
 * entry in THIRD_PARTY_NOTICES.md.
 *
 * Usage:
 *   node dev/license-check.mjs
 *   cd app && npm run license:check   # also runs as part of `npm run check`
 *
 * Exit code: 0 when everything is registered, 1 otherwise.
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGE_JSON = path.join(ROOT, "app", "package.json");
const NOTICES_PATH = path.join(ROOT, "THIRD_PARTY_NOTICES.md");
const ASSET_MANIFEST_PATH = path.join(ROOT, "dev", "license-assets.json");
const LICENSE_PATH = path.join(ROOT, "LICENSE");
const README_PATH = path.join(ROOT, "README.md");

const PACKAGE_NAME =
  /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/;
const ASSET_EXTENSIONS =
  /\.(?:png|jpe?g|webp|gif|svg|ico|bmp|avif|tiff?|woff2?|ttf|otf|eot|mp3|wav|ogg|flac|mp4|webm|mov|pdf|docx?|xlsx?|pptx?|onnx|pt|pth|task|bin|safetensors|gguf|tflite|h5|csv|tsv|parquet|arrow|zip|tar|gz|tgz|7z|rar)$/i;

const errors = [];
const warnings = [];

function addError(message) {
  errors.push(message);
}

function addWarning(message) {
  warnings.push(message);
}

function readText(file, label) {
  try {
    return fs.readFileSync(file, "utf8");
  } catch (err) {
    addError(`${label} cannot be read: ${err.message}`);
    return null;
  }
}

function globToRegExp(glob) {
  let source = "^";
  for (let i = 0; i < glob.length; i += 1) {
    const char = glob[i];
    if (char === "*") {
      if (glob[i + 1] === "*") {
        source += ".*";
        i += 1;
      } else {
        source += "[^/]*";
      }
    } else if (char === "?") {
      source += "[^/]";
    } else {
      source += char.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }
  }
  return new RegExp(`${source}$`);
}

function packageNamesIn(section) {
  const names = new Set();
  for (const match of section.matchAll(/`([^`\n]+)`/g)) {
    if (PACKAGE_NAME.test(match[1])) names.add(match[1]);
  }
  return names;
}

function dependencySections(notices) {
  const runtimeMarker = /^Runtime dependencies:\s*$/m.exec(notices);
  const devMarker = /^Development-only dependencies:\s*$/m.exec(notices);
  if (!runtimeMarker || !devMarker) {
    addError(
      "THIRD_PARTY_NOTICES.md must contain the lines `Runtime dependencies:` and `Development-only dependencies:`"
    );
    return null;
  }
  if (runtimeMarker.index > devMarker.index) {
    addError(
      "THIRD_PARTY_NOTICES.md lists Development-only dependencies before Runtime dependencies"
    );
    return null;
  }
  const runtimeStart = runtimeMarker.index + runtimeMarker[0].length;
  const devStart = devMarker.index;
  const devSectionStart = devStart + devMarker[0].length;
  const nextHeading = notices.slice(devSectionStart).search(/\n##\s+/);
  const devEnd =
    nextHeading === -1 ? notices.length : devSectionStart + nextHeading;
  return {
    runtime: notices.slice(runtimeStart, devStart),
    dev: notices.slice(devSectionStart, devEnd),
  };
}

function repoFiles() {
  try {
    const output = execFileSync(
      "git",
      [
        "-C",
        ROOT,
        "ls-files",
        "--cached",
        "--others",
        "--exclude-standard",
        "-z",
      ],
      { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
    );
    return [...new Set(output.split("\0").filter(Boolean))];
  } catch (err) {
    addError(`Could not list repository files with git: ${err.message}`);
    return [];
  }
}

function assetManifest() {
  const raw = readText(ASSET_MANIFEST_PATH, "dev/license-assets.json");
  if (raw === null) return [];
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data.projectAssets)) {
      addError(
        "dev/license-assets.json must contain a `projectAssets` array of path patterns"
      );
      return [];
    }
    return data.projectAssets.map(pattern => {
      if (typeof pattern !== "string" || pattern.length === 0) {
        addError("dev/license-assets.json contains a non-string path pattern");
        return { pattern: String(pattern), regex: /$^/ };
      }
      return { pattern, regex: globToRegExp(pattern) };
    });
  } catch (err) {
    addError(`dev/license-assets.json is not valid JSON: ${err.message}`);
    return [];
  }
}

function checkRequiredFiles() {
  if (!fs.existsSync(LICENSE_PATH)) addError("LICENSE is missing");
  const readme = readText(README_PATH, "README.md");
  if (readme !== null && !/^##\s+License\s*$/m.test(readme)) {
    addError("README.md has no `## License` section");
  }
}

function checkDependencies(notices) {
  const raw = readText(PACKAGE_JSON, "app/package.json");
  if (raw === null) return { runtime: 0, dev: 0 };
  let pkg;
  try {
    pkg = JSON.parse(raw);
  } catch (err) {
    addError(`app/package.json is not valid JSON: ${err.message}`);
    return { runtime: 0, dev: 0 };
  }

  const runtime = new Set(Object.keys(pkg.dependencies || {}));
  const dev = new Set(Object.keys(pkg.devDependencies || {}));
  const sections = dependencySections(notices);
  if (sections) {
    const listedRuntime = packageNamesIn(sections.runtime);
    const listedDev = packageNamesIn(sections.dev);
    const missingRuntime = [...runtime].filter(name => !listedRuntime.has(name));
    const missingDev = [...dev].filter(name => !listedDev.has(name));

    if (missingRuntime.length || missingDev.length) {
      const details = [];
      if (missingRuntime.length) {
        details.push(`  dependencies: ${missingRuntime.join(", ")}`);
      }
      if (missingDev.length) {
        details.push(`  devDependencies: ${missingDev.join(", ")}`);
      }
      addError(
        "Unregistered direct dependencies (add them to THIRD_PARTY_NOTICES.md):\n" +
          details.join("\n")
      );
    }

    const declared = new Set([...runtime, ...dev]);
    const listed = new Set([...listedRuntime, ...listedDev]);
    const stale = [...listed].filter(name => !declared.has(name));
    if (stale.length) {
      addWarning(
        `THIRD_PARTY_NOTICES.md lists packages that are no longer direct dependencies: ${stale.join(", ")}`
      );
    }
  }
  return { runtime: runtime.size, dev: dev.size };
}

function checkAssets(notices) {
  const manifest = assetManifest();
  const files = repoFiles();
  const assetFiles = files.filter(file => ASSET_EXTENSIONS.test(file));
  const unclassified = [];
  let projectCount = 0;
  let registeredCount = 0;

  for (const file of assetFiles) {
    const fullPath = path.join(ROOT, file);
    if (!fs.existsSync(fullPath)) continue;
    if (manifest.some(({ regex }) => regex.test(file))) {
      projectCount += 1;
    } else if (notices.includes(file)) {
      registeredCount += 1;
    } else {
      unclassified.push(file);
    }
  }

  for (const { pattern, regex } of manifest) {
    if (!assetFiles.some(file => regex.test(file))) {
      addWarning(
        `dev/license-assets.json pattern "${pattern}" matches no asset file`
      );
    }
  }

  if (unclassified.length) {
    addError(
      "Unclassified asset files (list third-party assets in THIRD_PARTY_NOTICES.md, or add project-owned patterns to dev/license-assets.json):\n" +
        unclassified.map(file => `  - ${file}`).join("\n")
    );
  }
  return { projectCount, registeredCount };
}

checkRequiredFiles();
const notices = readText(NOTICES_PATH, "THIRD_PARTY_NOTICES.md") || "";
const dependencyCounts = checkDependencies(notices);
const assetCounts = checkAssets(notices);

if (warnings.length) {
  console.warn(`license check warnings (${warnings.length}):`);
  for (const warning of warnings) console.warn(`  - ${warning}`);
}

if (errors.length) {
  console.error(`\nlicense check failed (${errors.length}):`);
  for (const error of errors) console.error(`\n${error}`);
  console.error(
    "\nUpdate THIRD_PARTY_NOTICES.md for new dependencies or third-party assets; " +
      "add newly confirmed project-owned artwork to dev/license-assets.json."
  );
  process.exitCode = 1;
} else {
  console.log(
    `license check ok: ${dependencyCounts.runtime} runtime + ${dependencyCounts.dev} dev dependencies registered; ` +
      `${assetCounts.projectCount} project assets, ${assetCounts.registeredCount} registered third-party assets`
  );
}
