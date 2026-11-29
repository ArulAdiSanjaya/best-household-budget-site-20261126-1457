// HearthLedger entrypoint (Node 22, standard library only).
//
// Hands the site in: copies this repository's app/ and screenshots/ into the
// output directory and writes /output/dossier.json with buildDossier from the
// kit's vendored library. The grader runs this twice and both runs must write
// the same bytes, so nothing here depends on the clock, randomness or the
// order a directory happens to list in.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { closeSync, cpSync, existsSync, mkdirSync, openSync, readSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDossier,
  DossierError,
  APP_PATH_MAX_BYTES,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The caps the scorer enforces: app/ at most 993 entries and 16 MiB,
// index.html at most 1 MiB, at most 4 screenshots of 256 KiB each, and the
// dossier text at most 160 KiB. buildDossier refuses anything past them.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function isDir(path: string): boolean {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

function fmt(n: number): string {
  return n.toLocaleString("en-US");
}

/**
 * Every way this entry would fail buildDossier's caps, found by walking the
 * copied output the same way buildDossier walks it — so a local run reports
 * all of them at once instead of stopping at the first.
 */
function findProblems(dir: string): string[] {
  const problems: string[] = [];
  const appDir = join(dir, "app");
  if (!isDir(appDir)) {
    problems.push("app/ is missing or not a directory");
    return problems;
  }
  let entries = 0;
  let bytes = 0;
  const stack: string[] = [""];
  while (stack.length > 0) {
    const rel = stack.pop() as string;
    const folder = rel === "" ? appDir : join(appDir, rel);
    let listing;
    try {
      listing = readdirSync(folder, { withFileTypes: true });
    } catch {
      problems.push(`app/${rel} cannot be read`);
      continue;
    }
    for (const entry of listing) {
      const path = rel === "" ? entry.name : `${rel}/${entry.name}`;
      if (Buffer.byteLength(path) > APP_PATH_MAX_BYTES) {
        problems.push(`app/${path} is a path of ${fmt(Buffer.byteLength(path))} bytes (max ${fmt(APP_PATH_MAX_BYTES)})`);
      }
      entries++;
      if (entry.isDirectory()) {
        stack.push(path);
      } else if (entry.isFile()) {
        bytes += statSync(join(appDir, path)).size;
      } else {
        problems.push(`app/${path} is a link or special file, not a plain file`);
      }
    }
  }
  if (entries > 993) problems.push(`app/ has ${fmt(entries)} files and directories (max 993)`);
  if (bytes > 16777216) problems.push(`app/ files come to ${fmt(bytes)} bytes (max 16 MiB)`);
  const index = join(appDir, "index.html");
  if (!existsSync(index)) {
    problems.push("app/index.html is missing");
  } else if (statSync(index).size > INDEX_HTML_MAX_BYTES) {
    problems.push(`app/index.html is ${fmt(statSync(index).size)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
  }

  const shotsDir = join(dir, "screenshots");
  if (!isDir(shotsDir)) {
    problems.push("screenshots/ is missing or not a directory");
    return problems;
  }
  const shots = readdirSync(shotsDir, { withFileTypes: true })
    .filter((e) => e.isFile() && !e.name.startsWith("."))
    .map((e) => e.name)
    .sort();
  if (shots.length === 0) problems.push("screenshots/ holds no image");
  if (shots.length > DOSSIER_MAX_IMAGES) {
    problems.push(`screenshots/ has ${shots.length} files (max ${DOSSIER_MAX_IMAGES})`);
  }
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of shots) {
    const path = join(shotsDir, name);
    const size = statSync(path).size;
    if (size > DOSSIER_MAX_BYTES) {
      problems.push(`screenshots/${name} is ${fmt(size)} bytes (max ${fmt(DOSSIER_MAX_BYTES)})`);
    }
    const head = Buffer.alloc(8);
    const fd = openSync(path, "r");
    try {
      readSync(fd, head, 0, 8, 0);
    } finally {
      closeSync(fd);
    }
    const isPng = head.equals(pngMagic);
    const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!isPng && !isJpeg) problems.push(`screenshots/${name} is neither a PNG nor a JPEG`);
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      problems.push(`screenshots/${name} has a name the gate will not take`);
    }
  }
  return problems;
}

// Copy first, then build the dossier from the copy, so the dossier always
// describes exactly what the grader receives.
mkdirSync(outDir, { recursive: true });
cpSync(join(here, "app"), join(outDir, "app"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(outDir, "screenshots"), { recursive: true });
}

try {
  writeFileSync(join(outDir, "dossier.json"), buildDossier(outDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const problems = findProblems(outDir);
  const lines = ["main.ts: no dossier.json written — buildDossier refuses this entry:"];
  for (const p of problems) lines.push(`  - ${p}`);
  lines.push(`(buildDossier stopped at: ${err.message})`);
  console.error(lines.join("\n"));
  process.exitCode = 1;
}
