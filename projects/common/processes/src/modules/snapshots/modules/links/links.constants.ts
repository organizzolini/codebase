// 🔐 Private Constants

// 🔑 Public Constants

/** The manifest fields that declare a dependency. */
export const DEPENDENCY_FIELDS = [
  "dependencies",
  "devDependencies",
  "optionalDependencies",
  "peerDependencies",
] as const;

/** Entries of `node_modules` shared with the checkout; caches never are. */
export const SHARED_ENTRIES = [".bin", ".modules.yaml", ".pnpm"];

/** Folders that hold no package of a snapshot. */
export const SKIPPED_FOLDERS = new Set([".git", "node_modules"]);

/** Marks a template's folder, which pnpm never installs. */
export const PLACEHOLDER = "{{";

/** A package's name, which can name no other place on disk. */
export const PACKAGE_NAME = /^(@[\w~-][\w.~-]*\/)?[\w~-][\w.~-]*$/;

// 🚨 Errors

/** Raised when a checkout has no installed packages to link to. */
export class NotInstalledError extends Error {
  constructor(root: string) {
    super(
      `${root} has no node_modules: install packages first, with \`pnpm install\`.`,
    );
    this.name = "NotInstalledError";
  }
}
