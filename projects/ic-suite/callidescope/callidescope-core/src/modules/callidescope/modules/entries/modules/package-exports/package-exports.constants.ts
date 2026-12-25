import { PACKAGE_MANIFEST_NAME } from "../../../../../workspace/workspace.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** Characters a regular expression reads as syntax rather than as text. */
export const REGULAR_EXPRESSION_SYNTAX = /[$()*+.?[\\\]^{|}]/g;

/** A TypeScript file holding code, which a declaration file does not. */
export const TYPESCRIPT_SOURCE_PATTERN = /(?<!\.d)\.(?:[cm]?ts|tsx)$/;

// 🚨 Errors

/** Raised when a project's `package.json` cannot be read. */
export class PackageManifestError extends Error {
  constructor(project: string, cause: unknown) {
    super(
      `Could not read ${project}/${PACKAGE_MANIFEST_NAME}: ${String(cause)}`,
      { cause },
    );
    this.name = "PackageManifestError";
  }
}
