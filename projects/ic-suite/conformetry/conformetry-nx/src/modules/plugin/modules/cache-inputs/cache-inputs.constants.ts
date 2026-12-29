// 🔐 Private Constants

// 🔑 Public Constants

/** Marks an inferred command, before the configuration it was inferred from. */
export const CONFIGURATION_MARK = "conformetry:";

/** The longest command, as `cmd.exe` takes 8191 characters with what Nx adds. */
export const MAXIMUM_COMMAND_LENGTH = 8000;

// Nx hashes even a failed command by its output, so a failure prints what never repeats.
/** Hashes a seed with files, links to nothing by their target, and folders recursively. */
export const CONTENT_HASH_SOURCE = String.raw`
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const list = (location) =>
  fs.existsSync(location) && fs.statSync(location).isDirectory()
    ? fs
        .readdirSync(location)
        .sort()
        .flatMap((name) => list(path.join(location, name)))
    : [location];
try {
  const hash = crypto.createHash("sha256").update(SEED);
  for (const location of LOCATIONS) {
    if (!fs.existsSync(location)) continue;
    for (const file of list(location)) {
      hash.update(file + "\0");
      hash.update(fs.existsSync(file) ? fs.readFileSync(file) : fs.readlinkSync(file));
    }
  }
  process.stdout.write(hash.digest("base64"));
} catch {
  process.stdout.write(crypto.randomUUID());
}
`;
