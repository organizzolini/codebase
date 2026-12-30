// 🔐 Private Constants

// 🔑 Public Constants

/** Asks by the rules alone, whatever is committed. */
export const CHECK_IGNORE_ARGUMENTS: readonly string[] = [
  "check-ignore",
  "--no-index",
  "--stdin",
  "-z",
];

/** The ignore file only Nx reads, one in any folder. */
export const NX_IGNORE_FILENAME = ".nxignore";

/** What git says of a folder in no repository, untranslated. */
export const NO_REPOSITORY = "not a git repository";
