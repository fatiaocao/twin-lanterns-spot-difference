// Twin Lanterns — Spot the Difference, entered on make.fun.
// The game itself is the static site under game/ (one self-contained index.html,
// no network requests, no build step). This program is the hand-in: it copies
// game/ and screenshots/ into the output directory and writes dossier.json
// with the vendored make.fun library, exactly as the competition kit expects.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:      python3 -m http.server 8080 --directory game

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(root, "game"), join(out, "game"), { recursive: true });
if (existsSync(join(root, "screenshots"))) {
  cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The scorer's caps, mirrored so a local run refuses what the gate would refuse
// (at most 4 screenshots of 256 KiB, game/ within 993 entries and 48 MiB).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, "dossier.json"), dossier);
  console.log(`dossier.json written (${dossier.length} bytes) to ${out}`);
} catch (err) {
  console.error(`no dossier written: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
}
