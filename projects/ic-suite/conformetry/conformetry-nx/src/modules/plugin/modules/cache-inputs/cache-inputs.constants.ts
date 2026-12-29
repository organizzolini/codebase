// 🔐 Private Constants

// 🔑 Public Constants

/** How many files one command hashes, as Windows takes 8191 characters. */
export const FILES_PER_COMMAND = 200;

/** Hashes a seed with files, and folders recursively in name order. */
export const CONTENT_HASH_SOURCE = String.raw`
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const list = (location) =>
  fs.statSync(location).isDirectory()
    ? fs
        .readdirSync(location)
        .sort()
        .flatMap((name) => list(path.join(location, name)))
    : [location];
const hash = crypto.createHash("sha256").update(SEED);
for (const location of LOCATIONS) {
  if (!fs.existsSync(location)) continue;
  for (const file of list(location)) {
    hash.update(file + "\0");
    hash.update(fs.readFileSync(file));
  }
}
process.stdout.write(hash.digest("base64"));
`;
