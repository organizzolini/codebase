import type { ProjectLoadFailure } from "./typescript-loader.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The Node.js versions that can load a project, matching each manifest's `engines`. */
export const SUPPORTED_NODE = "22.15 or newer in the 22 line, or 24 or newer";

/** Marks the URL of a file a program compiled, imported anew. */
export const PROGRAM_QUERY = "?program";

/** Name of the global function an import's first statement calls. */
export const START_LISTENER = "codependixImportStarted";

/** Precedes an import's first module, so it runs once all are linked. */
export const describeStart = (count: number): string =>
  `import "data:text/javascript,globalThis.${START_LISTENER}?.()//${String(count)}";`;

/** Code of the error for an import that leads nowhere. */
export const MODULE_NOT_FOUND = "ERR_MODULE_NOT_FOUND";

/** What the process says when it ends while loading a project. */
export const describeExit = ({
  fileName,
  projectName,
}: Pick<ProjectLoadFailure, "fileName" | "projectName">): string =>
  `❌ Stopped while loading ${projectName}${fileName === undefined ? "" : `, at ${fileName}`}: its code ended the process, or waits for something that never comes. Name the project in \`exclude\` to leave it out.\n`;

// 🚨 Errors

/** Raised when a project's code cannot be imported, or its container built. */
export class ProjectLoadError extends Error {
  constructor({ error, fileName, projectName }: ProjectLoadFailure) {
    const message = error instanceof Error ? error.message : String(error);
    // The lines after the first list what required the file.
    const [reason = message] = message.split("\n");

    super(
      `Could not load ${projectName}${fileName === undefined ? "" : `, at ${fileName}`}: ${reason.replace(/\.$/u, "")}. Name the project in \`exclude\` to leave it out.`,
      { cause: error },
    );
    this.name = "ProjectLoadError";
  }
}

/** Raised where Node.js is too old to load a project's TypeScript. */
export class UnsupportedNodeError extends Error {
  constructor(version: string) {
    super(
      `Node.js ${version} cannot load NestJS modules, which needs Node.js ${SUPPORTED_NODE}`,
    );
    this.name = "UnsupportedNodeError";
  }
}
