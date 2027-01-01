import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { loadManifest } from "../engine/cli/src/manifest.ts";
import { packageProject } from "../engine/cli/src/package.ts";

const project = resolve(import.meta.dirname, "..");
const manifest = loadManifest(project);
const out = resolve(project, "dist/threert/v1");
const staging = mkdtempSync(join(tmpdir(), "walk-street-package-"));
const exclude = ["engine", "dist", "docs", "scene", "tools"];
const result = await packageProject(project, manifest, { out: staging, exclude });

cpSync(staging, out, { recursive: true });
rmSync(staging, { recursive: true, force: true });
console.log(`Published package staged at ${out} (${result.files} files, ${(result.bytes / 1048576).toFixed(1)} MiB)`);
