// 🔐 Private Constants

// 🔑 Public Constants

/** The manifest fields that declare a dependency. */
export const DEPENDENCY_FIELDS = [
  "dependencies",
  "devDependencies",
  "optionalDependencies",
  "peerDependencies",
] as const;

/** Begins a range naming a folder, relative to the manifest's own. */
export const FOLDER_RANGE = /^(file|link|portal):/;

/** Entries of `node_modules` shared with the checkout; caches never are. */
export const SHARED_ENTRIES = [".bin", ".modules.yaml", ".pnpm"];

/** Folders that hold no package of a snapshot. */
export const SKIPPED_FOLDERS = new Set([".git", "node_modules"]);

/** Yarn's map of packages, which Plug'n'Play has in place of folders. */
export const PNP_FILE = ".pnp.cjs";

/** Marks a template's folder, whose packages are never installed. */
export const PLACEHOLDER = "{{";

/** A package's name, which can name no other place on disk. */
export const PACKAGE_NAME = /^(@[\w~-][\w.~-]*\/)?[\w~-][\w.~-]*$/;

// 🚨 Errors

/** Raised when no folder of installed packages is there to link to. */
export class NotInstalledError extends Error {
  constructor(directory: string, isPnp: boolean) {
    super(
      isPnp
        ? `${directory} uses Yarn Plug'n'Play, which is not supported: a comparison needs a node_modules folder.`
        : `No node_modules folder in ${directory} or above it holds packages: install them first.`,
    );
    this.name = "NotInstalledError";
  }
}
