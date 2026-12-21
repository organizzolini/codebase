import type { EphemerisFileSpec } from "./ephemeris-download.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Core files for planets, Moon, and the first asteroids; `18` is the century. */
const CORE_FILENAMES = ["seas_18.se1", "sepl_18.se1", "semo_18.se1"] as const;

/** Long-range files for minor planets, relative to the data directory. */
const ASTEROID_FILENAMES = [
  "ast0/se00005.se1",
  "ast0/se00006.se1",
  "ast0/se00010.se1",
  "ast7/se07066.se1",
  "ast28/se28978.se1",
  "ast42/se42355.se1",
  "ast50/se50000.se1",
  "ast90/se90377.se1",
  "ast90/se90482.se1",
  "ast136/s136108.se1",
  "ast136/s136199.se1",
  "ast136/s136472.se1",
  "ast225/s225088.se1",
] as const;

/** Every data file, relative to the data directory. */
export const EPHEMERIS_FILENAMES = [
  ...CORE_FILENAMES,
  ...ASTEROID_FILENAMES,
] as const;

/** Where the core files are published. */
export const EPHEMERIS_BASE_URL =
  "https://raw.githubusercontent.com/aloistr/swisseph/master/ephe";

/** Where the long asteroid files are published. */
export const ASTEROID_EPHEMERIS_BASE_URL = "https://ephe.scryr.io/ephe";

/** Each data file with the host it is downloaded from. */
export const EPHEMERIS_FILES: readonly EphemerisFileSpec[] = [
  ...CORE_FILENAMES.map((filename) => ({
    baseUrl: EPHEMERIS_BASE_URL,
    filename,
  })),
  ...ASTEROID_FILENAMES.map((filename) => ({
    baseUrl: ASTEROID_EPHEMERIS_BASE_URL,
    filename,
  })),
];

/** Where the files live, relative to the directory the CLI runs from. */
export const EPHEMERIS_DIRECTORY = "./data/ephemeris";

/** Suffix marking a file mid-download, so partials never pass. */
export const PARTIAL_FILE_SUFFIX = ".part";

/** The command that fetches the files, named in every error about them. */
export const DOWNLOAD_COMMAND = "nx run caelundas-cli:download-ephemeris";

/** The first year the data files cover. */
export const EPHEMERIS_FIRST_YEAR = 1800;

/** The last year the data files cover. */
export const EPHEMERIS_LAST_YEAR = 2399;

/**
 * Data files that are absent or empty. Without them the Swiss Ephemeris falls
 * back to a less precise built-in one without saying so, so a run stops here
 * instead.
 */
export class EphemerisFilesMissingError extends Error {
  constructor(directory: string, missing: readonly string[]) {
    super(
      `Swiss Ephemeris files are missing from ${directory}: ${missing.join(", ")}. Download them with \`${DOWNLOAD_COMMAND}\`.`,
    );
    this.name = EphemerisFilesMissingError.name;
    this.directory = directory;
    this.missing = missing;
  }
  readonly directory: string;
  readonly missing: readonly string[];
}
