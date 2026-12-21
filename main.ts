// Boost X 20261220 hand-in: validate the four post addresses, then copy
// POSTS.json unchanged into the output folder the harness reads.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const sourcePath = join(botDir, "POSTS.json");
const raw = readFileSync(sourcePath, "utf8");

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch {
  throw new Error("POSTS.json is not valid JSON");
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("POSTS.json must list between 1 and 4 posts");
}

const addressPattern =
  /^https:\/\/(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/;
const handles = new Set<string>();
const ids = new Set<string>();
const roundHandle = "zkii_gr";

for (const post of posts) {
  if (typeof post !== "string") {
    throw new Error("every post address must be a string");
  }
  const match = addressPattern.exec(post.trim());
  if (!match) {
    throw new Error(`not an X post address: ${post}`);
  }
  handles.add(match[1].toLowerCase());
  if (ids.has(match[2])) {
    throw new Error(`duplicate post id: ${match[2]}`);
  }
  ids.add(match[2]);
}

if (handles.size !== 1) {
  throw new Error("all posts must come from one X account");
}
if (!handles.has(roundHandle)) {
  throw new Error(`posts must come from @${roundHandle} for this round`);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw);
console.log(
  `boost-x-20261220: handed in ${posts.length} post(s) from @${[...handles][0]}`,
);
